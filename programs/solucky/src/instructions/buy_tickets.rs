use anchor_lang::{
    prelude::*,
    system_program::{allocate, assign, Allocate, Assign},
};
use solana_sha256_hasher::hashv;

use crate::{
    constants::{
        CASHIER_SEED, CONFIG_SEED, GAME_SEED, MAX_LOTTERY_TICKETS, ROULETTE, ROULETTE_MAX_NUMBER,
        ROUND_SEED, TICKET_SEED,
    },
    error::SoluckyError,
    events::TicketPurchased,
    state::{Cashier, Config, Game, Purse, Round, RoundStatus, Ticket},
    utils::{insert_many_sorted, is_valid_country, pay_from_cashier, period_of, period_seconds},
};

/// The ticket accounts follow these, one per number and in the same order,
/// as remaining accounts.
#[derive(Accounts)]
#[instruction(kind: u8, period: u32)]
pub struct BuyTickets<'info> {
    /// The purse's owner or its browser key. It fronts the rent of a round
    /// it opens, which the cashier pays back, so it only spends network fees.
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// Pays for the tickets, bonus chips first; the tickets are its owner's.
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    /// Pays the rent of the tickets and of the round's new bytes.
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// Opened by the round's first buyer. A lottery round grows by 4 bytes a
    /// ticket, and `init_if_needed` wants an existing account's size to match
    /// `space`, hence the `max`.
    #[account(
        init_if_needed,
        payer = buyer,
        space = (8 + Round::INIT_SPACE).max(round.data_len()),
        seeds = [ROUND_SEED, &kind.to_le_bytes(), &period.to_le_bytes()],
        bump
    )]
    pub round: Account<'info, Round>,
    pub system_program: Program<'info, System>,
}

pub fn handle_buy_tickets<'info>(
    ctx: Context<'info, BuyTickets<'info>>,
    kind: u8,
    period: u32,
    numbers: Vec<u32>,
    country: [u8; 2],
    max_price: u64,
) -> Result<()> {
    let tickets = ctx.remaining_accounts;
    require!(
        !numbers.is_empty() && numbers.len() == tickets.len(),
        SoluckyError::TicketsMismatch
    );
    require!(is_valid_country(&country), SoluckyError::InvalidCountry);
    let clock = Clock::get()?;
    let program_id = ctx.program_id;
    let accounts = &mut *ctx.accounts;
    accounts
        .purse
        .check_player(accounts.buyer.key, clock.unix_timestamp)?;
    let owner = accounts.purse.owner;

    // The roulette takes stakes (`place_bets`), not tickets.
    require!(kind != ROULETTE, SoluckyError::InvalidGame);
    let opened = prepare_round(
        &mut accounts.round,
        &accounts.config,
        &accounts.game,
        kind,
        period,
        ctx.bumps.round,
        &clock,
    )?;
    let round = &mut accounts.round;
    let round_key = round.key();
    let round_info = round.to_account_info();
    let price = round.ticket_price;
    // The first ticket opens the round at the game's price; the buyer never
    // pays more than the price they were shown.
    require!(price <= max_price, SoluckyError::PriceChanged);
    let lottery = round.is_lottery();

    let rent = Rent::get()?;
    let space = 8 + Ticket::INIT_SPACE;
    let ticket_rent = rent.minimum_balance(space);
    let mut bought: Vec<u32> = Vec::with_capacity(numbers.len());
    // What each new ticket still needs for its rent. The cashier pays it once
    // every ticket exists: lamports moved by hand before a system call would
    // unbalance that call.
    let mut unfunded: Vec<(&AccountInfo<'info>, u64)> = Vec::new();

    for (&number, info) in numbers.iter().zip(tickets) {
        require!(number <= round.max_number, SoluckyError::NumberOutOfRange);
        let number_bytes = number.to_le_bytes();
        let (address, bump) = Pubkey::find_program_address(
            &[TICKET_SEED, round_key.as_ref(), &number_bytes],
            program_id,
        );
        require_keys_eq!(*info.key, address, SoluckyError::WrongTicketAccount);
        // Someone holds the number already, or it is listed twice: the rest
        // of the batch goes ahead without it.
        if info.owner == program_id {
            continue;
        }
        let index = round.ticket_count;
        require!(
            !lottery || index < MAX_LOTTERY_TICKETS,
            SoluckyError::RoundFull
        );

        // Less what someone may have sent to the address first.
        unfunded.push((info, ticket_rent.saturating_sub(info.lamports())));
        let seeds: &[&[u8]] = &[TICKET_SEED, round_key.as_ref(), &number_bytes, &[bump]];
        allocate(
            CpiContext::new_with_signer(
                System::id(),
                Allocate {
                    account_to_allocate: info.clone(),
                },
                &[seeds],
            ),
            space as u64,
        )?;
        assign(
            CpiContext::new_with_signer(
                System::id(),
                Assign {
                    account_to_assign: info.clone(),
                },
                &[seeds],
            ),
            program_id,
        )?;

        round.ticket_count = index.checked_add(1).ok_or(SoluckyError::Overflow)?;
        round.pot = round.pot.checked_add(price).ok_or(SoluckyError::Overflow)?;
        // A sealed Guess batch is drawn from the entropy it was sealed with.
        if round.status == RoundStatus::Open {
            round.entropy = hashv(&[
                &round.entropy,
                owner.as_ref(),
                &number_bytes,
                &clock.slot.to_le_bytes(),
                info.key.as_ref(),
            ])
            .to_bytes();
        }
        let ticket = Ticket {
            round: round_key,
            owner,
            number,
            index,
            country,
            created_at: clock.unix_timestamp,
            bump,
        };
        ticket.try_serialize(&mut &mut info.try_borrow_mut_data()?[..])?;

        emit!(TicketPurchased {
            kind,
            period,
            owner,
            number,
            index,
            country,
            pot: round.pot,
        });
        bought.push(number);
    }
    require!(!bought.is_empty(), SoluckyError::AllTaken);

    let cost = price
        .checked_mul(bought.len() as u64)
        .ok_or(SoluckyError::Overflow)?;
    let bonus = accounts.purse.spend(cost, true)?;
    round.bonus += bonus;

    // A lottery round keeps its numbers sorted after its fields.
    let mut numbers_rent = 0;
    if lottery {
        let old_len = round_info.data_len();
        let new_len = old_len + 4 * bought.len();
        numbers_rent = rent.minimum_balance(new_len) - rent.minimum_balance(old_len);
        round_info.resize(new_len)?;
        bought.sort_unstable();
        insert_many_sorted(
            &mut round_info.try_borrow_mut_data()?[8 + Round::INIT_SPACE..],
            &bought,
        );
    }

    // The cashier pays every rent, and gives back the rent of a round the
    // buyer opened.
    let cashier = accounts.cashier.to_account_info();
    for (info, lamports) in unfunded {
        pay_from_cashier(&cashier, info, lamports)?;
    }
    pay_from_cashier(&cashier, &round_info, numbers_rent)?;
    if opened {
        pay_from_cashier(
            &cashier,
            &accounts.buyer.to_account_info(),
            rent.minimum_balance(8 + Round::INIT_SPACE),
        )?;
    }
    Ok(())
}

/// Checks that `period` is the game's round on sale and that it still takes
/// tickets, opening it at the game's price if it is new. Returns whether it
/// was opened now. A pause only stops new rounds from opening: a round
/// already on sale keeps selling until it ends, so a pause can never hold
/// up a pot (a Guess round only ends when a guess finds its number).
pub(crate) fn prepare_round(
    round: &mut Account<Round>,
    config: &Config,
    game: &Game,
    kind: u8,
    period: u32,
    bump: u8,
    clock: &Clock,
) -> Result<bool> {
    // The lotteries only: the other games have tables or matches, never rounds.
    require!(kind <= ROULETTE, SoluckyError::InvalidGame);
    let on_sale = match period_seconds(kind) {
        Some(seconds) => period_of(clock.unix_timestamp, seconds)?,
        None => game.current_round,
    };
    require!(period == on_sale, SoluckyError::WrongRound);

    // A new account is all zeros, and a round's price is never zero.
    let opened = round.ticket_price == 0;
    if opened {
        require!(!config.paused, SoluckyError::Paused);
        let round_key = round.key();
        round.set_inner(Round {
            kind,
            period,
            status: RoundStatus::Open,
            ticket_price: game.ticket_price,
            fee_bps: game.fee_bps,
            max_number: if kind == ROULETTE {
                ROULETTE_MAX_NUMBER
            } else {
                config.max_number
            },
            ticket_count: 0,
            pot: 0,
            entropy: hashv(&[
                b"solucky",
                &[kind],
                &period.to_le_bytes(),
                round_key.as_ref(),
            ])
            .to_bytes(),
            target_slot: 0,
            checked: 0,
            sealed_count: 0,
            draw_slot: 0,
            slot_hash: [0; 32],
            randomness: [0; 32],
            drawn_number: 0,
            winning_index: 0,
            winning_number: 0,
            winner: Pubkey::default(),
            winner_country: [0; 2],
            payout: 0,
            fee: 0,
            bonus: 0,
            payout_bonus: 0,
            bump,
        });
    }
    match round.status {
        RoundStatus::Open => {}
        // Guess: sales go on while the last guesses wait for their check, but
        // stop once the pinned slot's hash, and so the check's result, is out.
        RoundStatus::Closed if !round.is_lottery() => {
            require!(clock.slot <= round.target_slot, SoluckyError::BatchSealed)
        }
        _ => return err!(SoluckyError::RoundNotOpen),
    }
    Ok(opened)
}
