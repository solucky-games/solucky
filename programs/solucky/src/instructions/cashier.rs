//! The cashier: chips for SOL at Pyth's SOL/USD price, and SOL for chips
//! less `SELL_FEE_BPS`. Its lamports above rent are what backs the chips.

use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{
        CASHIER_SEED, CHEST_CASH, CHEST_CHIPS, CONFIG_SEED, MAX_SESSION_SECONDS, PURSE_SEED,
        SOL_USD_PRICE,
    },
    error::SoluckyError,
    events::{ChipsBought, ChipsSold},
    state::{Cashier, Config, Purse},
    utils::{pay_from_cashier, read_sol_price, SolPrice},
};

/// The authority opens the cashier, or changes the chests on sale.
#[derive(Accounts)]
pub struct SetCashier<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = authority @ SoluckyError::Unauthorized
    )]
    pub config: Account<'info, Config>,
    #[account(
        init_if_needed,
        payer = authority,
        space = 8 + Cashier::INIT_SPACE,
        seeds = [CASHIER_SEED],
        bump
    )]
    pub cashier: Account<'info, Cashier>,
    pub system_program: Program<'info, System>,
}

pub fn handle_set_cashier(ctx: Context<SetCashier>, chests: u16) -> Result<()> {
    ctx.accounts.cashier.chests = chests;
    ctx.accounts.cashier.bump = ctx.bumps.cashier;
    Ok(())
}

/// The authority widens a cashier opened when its chests fitted in a byte.
#[derive(Accounts)]
pub struct WidenCashier<'info> {
    pub authority: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = authority @ SoluckyError::Unauthorized
    )]
    pub config: Account<'info, Config>,
    /// CHECK: the cashier as it was, read by hand: it no longer reads as a `Cashier`.
    #[account(mut, seeds = [CASHIER_SEED], bump, owner = crate::ID)]
    pub cashier: UncheckedAccount<'info>,
}

/// Grows the cashier's account a byte, its chests now two: those on sale
/// stay on sale, the two added since (7 and 8) start off. The cashier's own
/// lamports pay the byte's rent. A cashier already wide is left as it is.
pub fn handle_widen_cashier(ctx: Context<WidenCashier>) -> Result<()> {
    let info = ctx.accounts.cashier.to_account_info();
    let wide = 8 + Cashier::INIT_SPACE;
    if info.data_len() >= wide {
        return Ok(());
    }
    let (chests, bump) = {
        let data = info.try_borrow_data()?;
        require!(
            data.len() == wide - 1 && &data[..8] == Cashier::DISCRIMINATOR,
            ErrorCode::AccountDidNotDeserialize
        );
        (data[8], data[9])
    };
    require!(
        info.lamports() >= Rent::get()?.minimum_balance(wide),
        SoluckyError::CashierLow
    );
    info.resize(wide)?;
    let mut data = info.try_borrow_mut_data()?;
    data[8..10].copy_from_slice(&u16::from(chests).to_le_bytes());
    data[10] = bump;
    Ok(())
}

fn sol_price(info: &AccountInfo) -> Result<SolPrice> {
    read_sol_price(
        info.owner,
        &info.try_borrow_data()?,
        Clock::get()?.unix_timestamp,
    )
}

/// A player buys a chest of chips with SOL. The first purchase opens their
/// purse, whose rent they pay.
#[derive(Accounts)]
pub struct BuyChips<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + Purse::INIT_SPACE,
        seeds = [PURSE_SEED, owner.key().as_ref()],
        bump
    )]
    pub purse: Account<'info, Purse>,
    /// CHECK: Pyth's SOL/USD price update, read by hand.
    #[account(address = SOL_USD_PRICE)]
    pub price: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

/// Sells chest `chest` for its dollar price in SOL at the bid. Fails if that
/// is more than `max_lamports`, what the buyer accepted.
pub fn handle_buy_chips(ctx: Context<BuyChips>, chest: u8, max_lamports: u64) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let i = usize::from(chest);
    require!(
        i < CHEST_CHIPS.len() && ctx.accounts.cashier.chests >> i & 1 == 1,
        SoluckyError::ChestNotOnSale
    );
    let (chips, cash) = (CHEST_CHIPS[i], CHEST_CASH[i]);
    let lamports = sol_price(&ctx.accounts.price)?.buy_lamports(cash)?;
    require!(lamports <= max_lamports, SoluckyError::PriceChanged);

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.owner.to_account_info(),
                to: ctx.accounts.cashier.to_account_info(),
            },
        ),
        lamports,
    )?;

    let owner = ctx.accounts.owner.key();
    let purse = &mut ctx.accounts.purse;
    // A new account is all zeros.
    if purse.owner == Pubkey::default() {
        purse.owner = owner;
        purse.bump = ctx.bumps.purse;
    }
    purse.chips = purse
        .chips
        .checked_add(cash)
        .ok_or(SoluckyError::Overflow)?;
    purse.bonus = purse
        .bonus
        .checked_add(chips - cash)
        .ok_or(SoluckyError::Overflow)?;

    emit!(ChipsBought {
        owner,
        chest,
        chips: cash,
        bonus: chips - cash,
        lamports,
    });
    Ok(())
}

/// The owner sells chips back. Open during a pause too, so no chips wait on
/// anyone.
#[derive(Accounts)]
pub struct SellChips<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(
        mut,
        seeds = [PURSE_SEED, owner.key().as_ref()],
        bump = purse.bump
    )]
    pub purse: Account<'info, Purse>,
    /// CHECK: Pyth's SOL/USD price update, read by hand.
    #[account(address = SOL_USD_PRICE)]
    pub price: UncheckedAccount<'info>,
}

/// Pays `chips` chips (never bonus) in SOL at the ask, less the cashier's
/// fee. Fails if that is less than `min_lamports`, what the seller accepted.
pub fn handle_sell_chips(ctx: Context<SellChips>, chips: u64, min_lamports: u64) -> Result<()> {
    require!(chips > 0, SoluckyError::NotEnoughChips);
    let lamports = sol_price(&ctx.accounts.price)?.sell_lamports(chips)?;
    require!(lamports >= min_lamports, SoluckyError::PriceChanged);
    ctx.accounts.purse.spend(chips, false)?;
    pay_from_cashier(
        &ctx.accounts.cashier.to_account_info(),
        &ctx.accounts.owner.to_account_info(),
        lamports,
    )?;
    emit!(ChipsSold {
        owner: ctx.accounts.owner.key(),
        chips,
        lamports,
    });
    Ok(())
}

/// The owner approves a key their browser keeps to play their chips until
/// `expires_at`, without asking the wallet each time; a time already past
/// stops it.
#[derive(Accounts)]
pub struct SetDelegate<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + Purse::INIT_SPACE,
        seeds = [PURSE_SEED, owner.key().as_ref()],
        bump
    )]
    pub purse: Account<'info, Purse>,
    pub system_program: Program<'info, System>,
}

pub fn handle_set_delegate(
    ctx: Context<SetDelegate>,
    delegate: Pubkey,
    expires_at: i64,
) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    require!(
        expires_at.saturating_sub(now) <= MAX_SESSION_SECONDS,
        SoluckyError::InvalidSessionExpiry
    );
    let purse = &mut ctx.accounts.purse;
    if purse.owner == Pubkey::default() {
        purse.owner = ctx.accounts.owner.key();
        purse.bump = ctx.bumps.purse;
    }
    purse.delegate = delegate;
    purse.expires_at = expires_at;
    Ok(())
}

/// The authority takes SOL out of the cashier, to the treasury.
// ponytail: nothing on-chain checks the chips it backs; `bun run admin cashier status` does before a withdrawal.
#[derive(Accounts)]
pub struct WithdrawCashier<'info> {
    pub authority: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = authority @ SoluckyError::Unauthorized
    )]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    /// CHECK: must be the treasury in the config.
    #[account(mut, address = config.treasury)]
    pub treasury: UncheckedAccount<'info>,
}

pub fn handle_withdraw_cashier(ctx: Context<WithdrawCashier>, lamports: u64) -> Result<()> {
    pay_from_cashier(
        &ctx.accounts.cashier.to_account_info(),
        &ctx.accounts.treasury.to_account_info(),
        lamports,
    )
}
