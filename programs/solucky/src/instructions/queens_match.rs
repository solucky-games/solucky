//! Queens: a match between two players, from its opening to its payout. The
//! rules of the board are in `crate::queens`.

use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};
use solana_sha256_hasher::hashv;

use crate::{
    constants::{
        CONFIG_SEED, DRAW_DELAY_SLOTS, GAME_SEED, MATCH_SEED, PRUNE_DELAY_SECONDS, QUEENS,
        QUEENS_CLOCKS, QUEENS_MAX_PLIES, QUEENS_STAKES, QUEENS_START_SLOTS, QUEENS_WAIT_SLOTS,
        SLOT_HASHES_ID,
    },
    error::SoluckyError,
    events::{MatchDealt, MatchEnded, MatchJoined, MatchOpened},
    queens::{apply, can_mate, deal, is_legal, opens, standing, Standing, EMPTY},
    state::{Config, EndReason, Game, Match, MatchResult, MatchStatus},
    utils::{find_slot_hash, slot_hash_expired},
};

fn pin(slot: u64) -> Result<u64> {
    slot.checked_add(DRAW_DELAY_SLOTS)
        .ok_or(error!(SoluckyError::Overflow))
}

fn ended(key: Pubkey, game: &Match) {
    emit!(MatchEnded {
        queens_match: key,
        result: game.result,
        reason: game.reason,
        plies: game.plies,
        payout: game.payout,
        fee: game.fee,
    });
}

/// A player opens a match in one of the nine modes and stakes on it. The
/// opener pays its rent and gets it back when the match closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenMatch<'info> {
    #[account(mut)]
    pub opener: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[QUEENS]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = opener,
        space = 8 + Match::INIT_SPACE,
        seeds = [MATCH_SEED, opener.key().as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub queens_match: Account<'info, Match>,
    pub system_program: Program<'info, System>,
}

pub fn handle_open_match(
    ctx: Context<OpenMatch>,
    nonce: u64,
    stake_tier: u8,
    time_tier: u8,
    delegate: Pubkey,
    invited: Pubkey,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let multiple = QUEENS_STAKES
        .get(stake_tier as usize)
        .ok_or(SoluckyError::InvalidMode)?;
    require!(
        (time_tier as usize) < QUEENS_CLOCKS.len(),
        SoluckyError::InvalidMode
    );
    let opener = ctx.accounts.opener.key();
    require!(invited != opener, SoluckyError::OwnMatch);
    // The pot is both stakes: it must fit, so the payout can never fail on it.
    let stake = ctx
        .accounts
        .game
        .ticket_price
        .checked_mul(*multiple)
        .filter(|stake| stake.checked_mul(2).is_some())
        .ok_or(SoluckyError::Overflow)?;
    let fee_bps = ctx.accounts.game.fee_bps;

    ctx.accounts.queens_match.set_inner(Match {
        status: MatchStatus::Waiting,
        stake_tier,
        time_tier,
        players: [opener, invited],
        delegates: [delegate, Pubkey::default()],
        nonce,
        stake,
        fee_bps,
        expires_slot: Clock::get()?.slot.saturating_add(QUEENS_WAIT_SLOTS),
        target_slot: 0,
        draw_slot: 0,
        slot_hash: [0; 32],
        armies: [0; 2],
        board: [EMPTY; 64],
        turn: 0,
        plies: 0,
        last_move: [0; 2],
        clocks: [0; 2],
        turn_slot: 0,
        draw_offer: 0,
        result: MatchResult::Pending,
        reason: EndReason::Pending,
        payout: 0,
        fee: 0,
        ended_at: 0,
        bump: ctx.bumps.queens_match,
    });

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.opener.to_account_info(),
                to: ctx.accounts.queens_match.to_account_info(),
            },
        ),
        stake,
    )?;

    emit!(MatchOpened {
        queens_match: ctx.accounts.queens_match.key(),
        opener,
        stake,
        fee_bps,
        time_tier,
    });
    Ok(())
}

/// A second player takes the other seat with the same stake, and pins the
/// slot whose hash, unknown to everyone now, will deal the match. `stake` and
/// `fee_bps` are what the joiner saw: a match cancelled and opened again at
/// the same address with other terms is refused.
#[derive(Accounts)]
pub struct JoinMatch<'info> {
    #[account(mut)]
    pub joiner: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Waiting @ SoluckyError::MatchNotWaiting
    )]
    pub queens_match: Account<'info, Match>,
    pub system_program: Program<'info, System>,
}

pub fn handle_join_match(
    ctx: Context<JoinMatch>,
    delegate: Pubkey,
    stake: u64,
    fee_bps: u16,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let slot = Clock::get()?.slot;
    let joiner = ctx.accounts.joiner.key();
    let game = &ctx.accounts.queens_match;
    // An opener who went away must not be sat down to lose on time.
    require!(slot <= game.expires_slot, SoluckyError::MatchExpired);
    require!(
        stake == game.stake && fee_bps == game.fee_bps,
        SoluckyError::MatchChanged
    );
    require!(
        game.players[1] == Pubkey::default() || game.players[1] == joiner,
        SoluckyError::NotInvited
    );
    // Each key answers for one seat only.
    let taken = [game.players[0], game.delegates[0]];
    require!(
        !taken.contains(&joiner) && !taken.contains(&delegate) && delegate != joiner,
        SoluckyError::OwnMatch
    );
    require!(delegate != Pubkey::default(), SoluckyError::OwnMatch);

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.joiner.to_account_info(),
                to: ctx.accounts.queens_match.to_account_info(),
            },
        ),
        stake,
    )?;

    let game = &mut ctx.accounts.queens_match;
    game.players[1] = joiner;
    game.delegates[1] = delegate;
    game.status = MatchStatus::Dealing;
    game.target_slot = pin(slot)?;

    emit!(MatchJoined {
        queens_match: game.key(),
        joiner,
        target_slot: game.target_slot,
    });
    Ok(())
}

/// What a seat does in its match, signed by its wallet or by its browser
/// key: keep it waiting, move, offer a draw, resign.
#[derive(Accounts)]
pub struct SeatAction<'info> {
    pub signer: Signer<'info>,
    #[account(
        mut,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump
    )]
    pub queens_match: Account<'info, Match>,
}

impl SeatAction<'_> {
    /// The signer's seat in a match being played.
    fn seat(&self) -> Result<u8> {
        require!(
            self.queens_match.status == MatchStatus::Playing,
            SoluckyError::MatchNotPlaying
        );
        self.queens_match
            .seat_of(self.signer.key)
            .ok_or(error!(SoluckyError::NotInMatch))
    }
}

pub fn handle_keep_match(ctx: Context<SeatAction>) -> Result<()> {
    let game = &mut ctx.accounts.queens_match;
    require!(
        game.status == MatchStatus::Waiting,
        SoluckyError::MatchNotWaiting
    );
    // Seat 1 of a waiting match is only invited: it has no say yet.
    let signer = ctx.accounts.signer.key();
    require!(
        signer == game.players[0] || signer == game.delegates[0],
        SoluckyError::NotInMatch
    );
    game.expires_slot = Clock::get()?.slot.saturating_add(QUEENS_WAIT_SLOTS);
    Ok(())
}

/// A match nobody joined goes back to its opener, stake and rent: on the
/// opener's word (wallet or browser key) at any time, on anyone's once it
/// expired. Open during a pause too.
#[derive(Accounts)]
pub struct CancelMatch<'info> {
    pub signer: Signer<'info>,
    #[account(
        mut,
        close = opener,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Waiting @ SoluckyError::MatchNotWaiting
    )]
    pub queens_match: Account<'info, Match>,
    /// CHECK: the match's opener, who gets the stake and the rent back.
    #[account(mut, address = queens_match.players[0])]
    pub opener: UncheckedAccount<'info>,
}

pub fn handle_cancel_match(ctx: Context<CancelMatch>) -> Result<()> {
    let game = &ctx.accounts.queens_match;
    let signer = ctx.accounts.signer.key();
    require!(
        signer == game.players[0]
            || signer == game.delegates[0]
            || Clock::get()?.slot > game.expires_slot,
        SoluckyError::MatchStillWaiting
    );
    Ok(())
}

/// Anyone deals a joined match once its pinned slot has passed. If nobody
/// dealt while the slot's hash was readable, this pins a new slot instead.
#[derive(Accounts)]
pub struct DealMatch<'info> {
    #[account(
        mut,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Dealing @ SoluckyError::MatchNotDealing
    )]
    pub queens_match: Account<'info, Match>,
    /// CHECK: the SlotHashes sysvar, read by hand because it is too large to
    /// deserialize on-chain.
    #[account(address = SLOT_HASHES_ID)]
    pub slot_hashes: UncheckedAccount<'info>,
}

pub fn handle_deal_match(ctx: Context<DealMatch>) -> Result<()> {
    let slot_now = Clock::get()?.slot;
    let key = ctx.accounts.queens_match.key();
    let game = &mut ctx.accounts.queens_match;
    require!(
        slot_now > game.target_slot,
        SoluckyError::TargetSlotNotReached
    );

    let found = {
        let data = ctx.accounts.slot_hashes.try_borrow_data()?;
        match find_slot_hash(&data, game.target_slot) {
            Some(found) => Some(found),
            // Nobody dealt in time: a new slot, still unknown to everyone.
            None if slot_hash_expired(&data, game.target_slot) => None,
            None => return err!(SoluckyError::RandomnessUnavailable),
        }
    };
    let Some((slot, slot_hash)) = found else {
        game.target_slot = pin(slot_now)?;
        emit!(MatchJoined {
            queens_match: key,
            joiner: game.players[1],
            target_slot: game.target_slot,
        });
        return Ok(());
    };

    let seed = hashv(&[b"queens", &slot_hash, &slot.to_le_bytes(), key.as_ref()]).to_bytes();
    let dealt = deal(&seed);
    game.draw_slot = slot;
    game.slot_hash = slot_hash;
    game.armies = dealt.armies;
    game.board = dealt.board;
    game.turn = dealt.first;
    game.clocks = [QUEENS_CLOCKS[game.time_tier as usize]; 2];
    // The first clock starts a little later: time to read the board.
    game.turn_slot = slot_now.saturating_add(QUEENS_START_SLOTS);
    game.status = MatchStatus::Playing;

    emit!(MatchDealt {
        queens_match: key,
        slot,
        slot_hash,
        armies: dealt.armies,
        first: dealt.first,
    });
    Ok(())
}

pub fn handle_play_move(ctx: Context<SeatAction>, ply: u16, from: u8, to: u8) -> Result<()> {
    let seat = ctx.accounts.seat()?;
    let clock = Clock::get()?;
    let key = ctx.accounts.queens_match.key();
    let game = &mut *ctx.accounts.queens_match;
    require!(seat == game.turn, SoluckyError::NotYourTurn);
    // A move is for one position: sent twice, or late, it never lands on another.
    require!(ply == game.plies, SoluckyError::StaleMove);
    // Out of time is `claim_timeout`'s to decide, in one place.
    let used = game.elapsed(clock.slot);
    require!(used <= game.clocks[seat as usize], SoluckyError::OutOfTime);

    let (from, to) = (from as usize, to as usize);
    require!(
        is_legal(&mut game.board, seat, from, to)
            // No match is won before both seats have seen the board.
            && (game.plies > 0 || opens(&game.board, seat, from, to)),
        SoluckyError::IllegalMove
    );
    apply(&mut game.board, from, to);
    game.clocks[seat as usize] -= used;
    game.plies += 1;
    game.last_move = [from as u8, to as u8];
    game.turn = 1 - seat;
    game.turn_slot = clock.slot;
    // Moving turns down the other seat's offer; the mover's own stands.
    if game.draw_offer == 2 - seat {
        game.draw_offer = 0;
    }

    let end = match standing(&mut game.board, 1 - seat) {
        Standing::Mate => Some((MatchResult::won_by(seat), EndReason::Checkmate)),
        Standing::Stalemate => Some((MatchResult::Draw, EndReason::Stalemate)),
        Standing::Dead => Some((MatchResult::Draw, EndReason::Material)),
        Standing::Play if game.plies >= QUEENS_MAX_PLIES => {
            Some((MatchResult::Draw, EndReason::MoveCap))
        }
        Standing::Play => None,
    };
    if let Some((result, reason)) = end {
        game.finish(result, reason, clock.unix_timestamp);
        ended(key, game);
    }
    Ok(())
}

pub fn handle_offer_draw(ctx: Context<SeatAction>, ply: u16) -> Result<()> {
    let seat = ctx.accounts.seat()?;
    let clock = Clock::get()?;
    let key = ctx.accounts.queens_match.key();
    let game = &mut *ctx.accounts.queens_match;
    // An offer is for one position: an old one never lands as a yes to a new one.
    require!(ply == game.plies, SoluckyError::StaleMove);
    // A seat whose clock ran out cannot save itself with a draw.
    require!(
        seat != game.turn || !game.flag_fell(clock.slot),
        SoluckyError::OutOfTime
    );
    if game.draw_offer == 2 - seat {
        game.finish(MatchResult::Draw, EndReason::Agreed, clock.unix_timestamp);
        ended(key, game);
    } else {
        game.draw_offer = 1 + seat;
    }
    Ok(())
}

pub fn handle_resign_match(ctx: Context<SeatAction>) -> Result<()> {
    let seat = ctx.accounts.seat()?;
    let key = ctx.accounts.queens_match.key();
    let game = &mut *ctx.accounts.queens_match;
    game.finish(
        MatchResult::won_by(1 - seat),
        EndReason::Resigned,
        Clock::get()?.unix_timestamp,
    );
    ended(key, game);
    Ok(())
}

/// Anyone ends a match whose seat to move ran out of time: the other seat
/// wins, or it is a draw if that seat has nothing left that can mate.
#[derive(Accounts)]
pub struct ClaimTimeout<'info> {
    #[account(
        mut,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Playing @ SoluckyError::MatchNotPlaying
    )]
    pub queens_match: Account<'info, Match>,
}

pub fn handle_claim_timeout(ctx: Context<ClaimTimeout>) -> Result<()> {
    let clock = Clock::get()?;
    let key = ctx.accounts.queens_match.key();
    let game = &mut *ctx.accounts.queens_match;
    require!(game.flag_fell(clock.slot), SoluckyError::ClockRunning);
    let other = 1 - game.turn;
    let result = if can_mate(&game.board, other) {
        MatchResult::won_by(other)
    } else {
        MatchResult::Draw
    };
    game.finish(result, EndReason::Time, clock.unix_timestamp);
    ended(key, game);
    Ok(())
}

/// Anyone pays a finished match: the winner both stakes less the fee, or
/// each player their stake on a draw.
#[derive(Accounts)]
pub struct SettleMatch<'info> {
    #[account(
        mut,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Over @ SoluckyError::MatchNotOver
    )]
    pub queens_match: Account<'info, Match>,
    /// CHECK: the match's opener, paid on a win or a draw.
    #[account(mut, address = queens_match.players[0])]
    pub opener: UncheckedAccount<'info>,
    /// CHECK: the match's joiner, paid on a win or a draw.
    #[account(mut, address = queens_match.players[1])]
    pub joiner: UncheckedAccount<'info>,
}

pub fn handle_settle_match(ctx: Context<SettleMatch>) -> Result<()> {
    let game = &mut ctx.accounts.queens_match;
    // From the stored amounts, never the balance: anyone can send lamports to the match.
    let payout = game.payout;
    let (opener_gets, joiner_gets) = match game.result {
        MatchResult::Seat0 => (payout, 0),
        MatchResult::Seat1 => (0, payout),
        _ => (payout, payout),
    };
    game.status = MatchStatus::Settled;

    // Every credit is at least a stake, above an empty wallet's rent.
    game.sub_lamports(opener_gets + joiner_gets)?;
    if opener_gets > 0 {
        ctx.accounts.opener.add_lamports(opener_gets)?;
    }
    if joiner_gets > 0 {
        ctx.accounts.joiner.add_lamports(joiner_gets)?;
    }
    Ok(())
}

/// Anyone closes a paid match an hour after it ended: the fee goes to the
/// treasury in the config, the rent back to the opener. The players were
/// paid by `settle_match`, so a treasury that cannot be paid only holds up
/// the rent.
// ponytail: an opener who makes their own address uncreditable blocks only this close (one fee).
#[derive(Accounts)]
pub struct CloseMatch<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        close = opener,
        seeds = [MATCH_SEED, queens_match.players[0].as_ref(), &queens_match.nonce.to_le_bytes()],
        bump = queens_match.bump,
        constraint = queens_match.status == MatchStatus::Settled @ SoluckyError::MatchNotSettled
    )]
    pub queens_match: Account<'info, Match>,
    /// CHECK: the match's opener, who paid its rent.
    #[account(mut, address = queens_match.players[0])]
    pub opener: UncheckedAccount<'info>,
    /// CHECK: must be the treasury in the config.
    #[account(mut, address = config.treasury)]
    pub treasury: UncheckedAccount<'info>,
}

pub fn handle_close_match(ctx: Context<CloseMatch>) -> Result<()> {
    let game = &ctx.accounts.queens_match;
    require!(
        Clock::get()?.unix_timestamp >= game.ended_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::MatchCloseTooEarly
    );
    let fee = game.fee;
    if fee > 0 {
        ctx.accounts.queens_match.sub_lamports(fee)?;
        ctx.accounts.treasury.add_lamports(fee)?;
    }
    Ok(())
}
