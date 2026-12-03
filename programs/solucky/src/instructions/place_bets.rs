use anchor_lang::{
    prelude::*,
    system_program::{allocate, assign, transfer, Allocate, Assign, Transfer},
};
use solana_sha256_hasher::hashv;

use crate::{
    constants::{BET_SEED, CONFIG_SEED, GAME_SEED, MAX_BET_ENTRIES, POCKETS, ROULETTE, ROUND_SEED},
    error::SoluckyError,
    events::BetPlaced,
    instructions::buy_ticket::prepare_round,
    state::{Bet, Config, Game, Round, Session, Stake},
    utils::{is_valid_country, Board, BOARD_LEN},
};

#[derive(Accounts)]
#[instruction(period: u32)]
pub struct PlaceBets<'info> {
    /// Pays the network fee and opens the round if needed. Without a session
    /// it pays for the bets and owns them.
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// A quick-buy session whose key is `buyer`: the bets are paid from it
    /// and belong to its owner.
    #[account(
        mut,
        constraint = session.delegate == buyer.key() @ SoluckyError::NotSessionKey
    )]
    pub session: Option<Account<'info, Session>>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    /// Its weekly pot pays the rent of a round the buyer opens, when it holds
    /// that much; `prune_round` gives it back.
    #[account(mut, seeds = [GAME_SEED, &[ROULETTE]], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// Opened by the round's first bet, which also adds its board.
    #[account(
        init_if_needed,
        payer = buyer,
        space = (8 + Round::INIT_SPACE).max(round.data_len()),
        seeds = [ROUND_SEED, &[ROULETTE], &period.to_le_bytes()],
        bump
    )]
    pub round: Account<'info, Round>,
    /// CHECK: the owner's bet in this round (`["bet", round, owner]`),
    /// checked and opened by hand because its owner may be the session's.
    #[account(mut)]
    pub bet: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

/// Stakes lamports on numbers of the roulette's round on sale: each entry
/// puts its stake on every number of its mask, on top of what the player
/// already has there. The whole call must reach the round's minimum bet.
pub fn handle_place_bets(
    ctx: Context<PlaceBets>,
    period: u32,
    bets: Vec<Stake>,
    country: [u8; 2],
) -> Result<()> {
    require!(
        !bets.is_empty() && bets.len() <= usize::from(MAX_BET_ENTRIES),
        SoluckyError::InvalidBet
    );
    require!(is_valid_country(&country), SoluckyError::InvalidCountry);
    let clock = Clock::get()?;
    let program_id = ctx.program_id;
    let accounts = &mut *ctx.accounts;
    let session = accounts.session.as_ref();
    if let Some(session) = session {
        require!(
            clock.unix_timestamp < session.expires_at,
            SoluckyError::SessionExpired
        );
    }
    let owner = session.map_or(accounts.buyer.key(), |session| session.owner);

    let opened = prepare_round(
        &mut accounts.round,
        &accounts.config,
        &accounts.game,
        ROULETTE,
        period,
        ctx.bumps.round,
        &clock,
    )?;
    let round = &mut accounts.round;
    let round_key = round.key();
    let round_info = round.to_account_info();
    let buyer_info = accounts.buyer.to_account_info();
    let rent = Rent::get()?;

    // A new round gets its board. The weekly pot pays the round's rent when
    // it holds that much; otherwise whoever pays for the bets does.
    let round_len = 8 + Round::INIT_SPACE + BOARD_LEN;
    let base_rent = rent.minimum_balance(8 + Round::INIT_SPACE);
    let round_rent = rent.minimum_balance(round_len);
    if opened {
        round_info.resize(round_len)?;
    }
    // A round opened before the roulette had a board cannot take bets.
    require!(
        round_info.data_len() == round_len,
        SoluckyError::RoundNotOpen
    );
    let fronted = opened && accounts.game.carry >= round_rent;
    let board_rent = if opened && !fronted {
        round_rent - base_rent
    } else {
        0
    };

    // The player's bet in this round, opened by their first stake.
    let bet_info = accounts.bet.to_account_info();
    let (address, bump) =
        Pubkey::find_program_address(&[BET_SEED, round_key.as_ref(), owner.as_ref()], program_id);
    require_keys_eq!(bet_info.key(), address, SoluckyError::WrongTicketAccount);
    let mut bet_rent = 0;
    let mut bet = if bet_info.owner == program_id {
        Box::new(Bet::try_deserialize(&mut &bet_info.try_borrow_data()?[..])?)
    } else {
        let space = 8 + Bet::INIT_SPACE;
        // Less what someone may have sent to the address first.
        bet_rent = rent
            .minimum_balance(space)
            .saturating_sub(bet_info.lamports());
        // A session pays it at the end: lamports moved by hand before a
        // system call would unbalance that call.
        if session.is_none() && bet_rent > 0 {
            transfer(
                CpiContext::new(
                    System::id(),
                    Transfer {
                        from: buyer_info.clone(),
                        to: bet_info.clone(),
                    },
                ),
                bet_rent,
            )?;
        }
        let seeds: &[&[u8]] = &[BET_SEED, round_key.as_ref(), owner.as_ref(), &[bump]];
        allocate(
            CpiContext::new_with_signer(
                System::id(),
                Allocate {
                    account_to_allocate: bet_info.clone(),
                },
                &[seeds],
            ),
            space as u64,
        )?;
        assign(
            CpiContext::new_with_signer(
                System::id(),
                Assign {
                    account_to_assign: bet_info.clone(),
                },
                &[seeds],
            ),
            program_id,
        )?;
        Box::new(Bet {
            round: round_key,
            owner,
            country,
            stakes: [0; POCKETS],
            bump,
        })
    };

    let mut staked: u64 = 0;
    {
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        for entry in &bets {
            require!(
                entry.stake > 0 && entry.mask != 0 && entry.mask >> POCKETS == 0,
                SoluckyError::InvalidBet
            );
            for n in (0..POCKETS).filter(|n| entry.mask >> n & 1 == 1) {
                let stake = bet.stakes[n]
                    .checked_add(entry.stake)
                    .ok_or(SoluckyError::Overflow)?;
                bet.stakes[n] = stake;
                board.raise(n, stake);
                staked = staked
                    .checked_add(entry.stake)
                    .ok_or(SoluckyError::Overflow)?;
            }
        }
    }
    require!(staked >= round.ticket_price, SoluckyError::BetTooLow);
    bet.try_serialize(&mut &mut bet_info.try_borrow_mut_data()?[..])?;

    round.ticket_count = round
        .ticket_count
        .checked_add(1)
        .ok_or(SoluckyError::Overflow)?;
    round.pot = round
        .pot
        .checked_add(staked)
        .ok_or(SoluckyError::Overflow)?;
    let entries: Vec<u8> = bets
        .iter()
        .flat_map(|entry| [&entry.mask.to_le_bytes()[..], &entry.stake.to_le_bytes()].concat())
        .collect();
    round.entropy = hashv(&[
        &round.entropy,
        owner.as_ref(),
        &entries,
        &clock.slot.to_le_bytes(),
    ])
    .to_bytes();
    let pot = round.pot;

    let cost = staked + board_rent;
    match session {
        None => transfer(
            CpiContext::new(
                System::id(),
                Transfer {
                    from: buyer_info.clone(),
                    to: round_info.clone(),
                },
            ),
            cost,
        )?,
        Some(session) => {
            // The key paid the rent of the new round's fields; the session
            // pays it back unless the weekly pot does, so the key only ever
            // spends network fees.
            let refund = if opened && !fronted { base_rent } else { 0 };
            let total = cost + bet_rent + refund;
            let floor = rent.minimum_balance(session.to_account_info().data_len());
            require!(
                session.get_lamports() >= floor.saturating_add(total),
                SoluckyError::SessionBudgetLow
            );
            session.sub_lamports(total)?;
            round_info.add_lamports(cost)?;
            bet_info.add_lamports(bet_rent)?;
            buyer_info.add_lamports(refund)?;
        }
    }
    // After the last system call: the weekly pot pays the board's rent to
    // the round, and gives back what the opener paid for the round's fields.
    if fronted {
        let game = &mut accounts.game;
        game.carry -= round_rent;
        game.sub_lamports(round_rent)?;
        round_info.add_lamports(round_rent - base_rent)?;
        buyer_info.add_lamports(base_rent)?;
    }

    emit!(BetPlaced {
        period,
        owner,
        country,
        bets,
        staked,
        pot,
    });
    Ok(())
}
