//! End-to-end tests of the program on LiteSVM. Run `anchor build` first: the
//! tests load `target/deploy/solucky.so`.

// LiteSVM's failed-transaction metadata is large; it only lives in tests.
#![allow(clippy::result_large_err)]

use {
    anchor_lang::{
        error::ErrorCode,
        prelude::Pubkey,
        solana_program::{
            bpf_loader_upgradeable::{get_program_data_address, UpgradeableLoaderState},
            clock::Clock,
            instruction::{AccountMeta, Instruction},
            system_program,
        },
        AccountDeserialize, AccountSerialize, Discriminator, InstructionData, Space,
        ToAccountMetas,
    },
    litesvm::{
        types::{FailedTransactionMetadata, TransactionMetadata},
        LiteSVM,
    },
    solana_account::Account,
    solana_hash::Hash,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_sha256_hasher::hashv,
    solana_signer::Signer,
    solana_slot_hashes::SlotHashes,
    solana_transaction::{versioned::VersionedTransaction, InstructionError},
    solana_transaction_error::TransactionError,
    solucky::{
        accounts,
        error::SoluckyError,
        instruction,
        utils::{guess_outcome, odds_win, Board, BOARD_LEN},
        Bank, Bet, Cashier, Config, ConfigUpdate, Game, Purse, Round, RoundStatus, Stake, Ticket,
        Username, BANK_SEED, BET_SEED, CASHIER_SEED, CHEST_CASH, CHEST_CHIPS, CONFIG_SEED, DAILY,
        DAY_SECONDS, DEFAULT_CHESTS, DRAW_DELAY_SLOTS, DRAW_WINDOW_SLOTS, GAME_SEED, GUESS, HOURLY,
        HOUR_SECONDS, MAX_LOTTERY_TICKETS, MAX_SESSION_SECONDS, MINUTE_SECONDS, MIN_TICKET_PRICE,
        NO_COUNTRY, PRICE_MAX_AGE_SECONDS, PRUNE_DELAY_SECONDS, PURSE_SEED, PYTH_RECEIVER,
        ROULETTE, ROULETTE_MAX_NUMBER, ROUND_SEED, SLOT_HASHES_ID, SOL_USD_FEED_ID, SOL_USD_PRICE,
        TICKET_SEED, USERNAME_SEED,
    },
};

/// A ticket, and the least stake of a roulette round: 100 chips, a dollar.
const PRICE: u64 = 100;
const FEE_BPS: u16 = 500;
const MAX_NUMBER: u32 = 21_000_000;
const DAY: u32 = 20_000;
/// The clock starts at 01:00 on `DAY`, inside this hour.
const HOUR: u32 = DAY * 24 + 1;
/// And at the first minute of that hour.
const MINUTE: u32 = HOUR * 60;
const START_SLOT: u64 = 1_000;
const SOL: u64 = 1_000_000_000;
const TX_FEE: u64 = 5_000;
/// The chips in a player's purse.
const CHIPS: u64 = 1_000_000;
/// The chips the roulette's bank opens with: it may owe a tenth of them.
const BANK: u64 = 10_000_000;
/// Pyth's SOL/USD price: $60.00 ± $0.30, as (price, confidence, exponent).
const SOL_PRICE: (i64, u64, i32) = (6_000_000_000, 30_000_000, -8);
const COMPUTE_BUDGET_ID: Pubkey =
    Pubkey::from_str_const("ComputeBudget111111111111111111111111111111");

type TxResult = Result<TransactionMetadata, FailedTransactionMetadata>;

fn config_pda() -> Pubkey {
    Pubkey::find_program_address(&[CONFIG_SEED], &solucky::ID).0
}

fn cashier_pda() -> Pubkey {
    Pubkey::find_program_address(&[CASHIER_SEED], &solucky::ID).0
}

fn purse_pda(owner: &Pubkey) -> Pubkey {
    Pubkey::find_program_address(&[PURSE_SEED, owner.as_ref()], &solucky::ID).0
}

fn bank_pda() -> Pubkey {
    Pubkey::find_program_address(&[BANK_SEED], &solucky::ID).0
}

fn game_pda(kind: u8) -> Pubkey {
    Pubkey::find_program_address(&[GAME_SEED, &[kind]], &solucky::ID).0
}

fn round_pda(kind: u8, period: u32) -> Pubkey {
    Pubkey::find_program_address(&[ROUND_SEED, &[kind], &period.to_le_bytes()], &solucky::ID).0
}

fn ticket_pda(kind: u8, period: u32, number: u32) -> Pubkey {
    Pubkey::find_program_address(
        &[
            TICKET_SEED,
            round_pda(kind, period).as_ref(),
            &number.to_le_bytes(),
        ],
        &solucky::ID,
    )
    .0
}

fn username_pda(name: &str) -> Pubkey {
    Pubkey::find_program_address(&[USERNAME_SEED, name.as_bytes()], &solucky::ID).0
}

fn ix(data: impl InstructionData, accounts: impl ToAccountMetas) -> Instruction {
    Instruction::new_with_bytes(solucky::ID, &data.data(), accounts.to_account_metas(None))
}

/// Adds `purses` after an instruction's accounts, for the games that pay
/// players from their remaining accounts.
fn with_purses(mut instruction: Instruction, owners: &[Pubkey]) -> Instruction {
    instruction.accounts.extend(
        owners
            .iter()
            .map(|owner| AccountMeta::new(purse_pda(owner), false)),
    );
    instruction
}

/// Deterministic stand-in for a block hash.
fn slot_hash(slot: u64) -> Hash {
    hashv(&[b"block", &slot.to_le_bytes()])
}

fn randomness(round: &Round, address: &Pubkey, slot: u64, hash: &Hash) -> [u8; 32] {
    hashv(&[
        &round.entropy,
        hash.as_ref(),
        &slot.to_le_bytes(),
        address.as_ref(),
    ])
    .to_bytes()
}

fn first_u64(bytes: &[u8; 32]) -> u64 {
    u64::from_le_bytes(bytes[..8].try_into().unwrap())
}

fn payout_of(pot: u64) -> u64 {
    pot * 8 / 10
}

fn fee_of(pot: u64, fee_bps: u16) -> u64 {
    pot * u64::from(fee_bps) / 10_000
}

fn second_u64(bytes: &[u8; 32]) -> u64 {
    u64::from_le_bytes(bytes[8..16].try_into().unwrap())
}

/// A roulette bet's mask: a bit for each of `numbers`.
fn mask(numbers: impl IntoIterator<Item = u32>) -> u128 {
    numbers.into_iter().fold(0, |mask, n| mask | 1 << n)
}

fn bet_pda(period: u32, owner: &Pubkey) -> Pubkey {
    let round = round_pda(ROULETTE, period);
    Pubkey::find_program_address(&[BET_SEED, round.as_ref(), owner.as_ref()], &solucky::ID).0
}

#[track_caller]
fn assert_code(result: TxResult, code: u32) {
    match result {
        Ok(_) => panic!("expected custom error {code}, the transaction succeeded"),
        Err(failed) => assert_eq!(
            failed.err,
            TransactionError::InstructionError(0, InstructionError::Custom(code)),
            "logs: {:#?}",
            failed.meta.logs
        ),
    }
}

#[track_caller]
fn assert_error(result: TxResult, error: SoluckyError) {
    assert_code(result, u32::from(error));
}

#[track_caller]
fn assert_ok(result: TxResult) -> TransactionMetadata {
    result.unwrap_or_else(|failed| panic!("{:?}\n{:#?}", failed.err, failed.meta.logs))
}

struct Env {
    svm: LiteSVM,
    admin: Keypair,
    cranker: Keypair,
    treasury: Pubkey,
    /// `(kind, period, number)` of every ticket sold, to find Guess winners.
    sold: Vec<(u8, u32, u32)>,
    /// `(period, owner)` of every roulette bet, to find the winners.
    bettors: Vec<(u32, Pubkey)>,
    /// What Pyth posts for SOL/USD as the clock moves: (price, confidence,
    /// exponent).
    price: (i64, u64, i32),
    /// A compute unit limit to ask for, as wallets do for big transactions;
    /// without it, an instruction gets the runtime's 200,000.
    compute_units: Option<u32>,
}

impl Env {
    /// A program deployed by `admin`, with no config yet, on `DAY` at 01:00.
    fn deployed() -> Self {
        let mut svm = LiteSVM::new();
        let program = include_bytes!(concat!(
            env!("CARGO_MANIFEST_DIR"),
            "/../../target/deploy/solucky.so"
        ));
        svm.add_program(solucky::ID, program).unwrap();

        let admin = Keypair::new();
        let cranker = Keypair::new();
        let treasury = Keypair::new().pubkey();
        for account in [admin.pubkey(), cranker.pubkey(), treasury] {
            svm.airdrop(&account, 100 * SOL).unwrap();
        }

        // LiteSVM deploys without an upgrade authority; make it `admin`.
        let program_data = get_program_data_address(&solucky::ID);
        let mut account = svm.get_account(&program_data).unwrap();
        let header = bincode::serialize(&UpgradeableLoaderState::ProgramData {
            slot: 0,
            upgrade_authority_address: Some(admin.pubkey()),
        })
        .unwrap();
        account.data[..header.len()].copy_from_slice(&header);
        svm.set_account(program_data, account).unwrap();

        let mut env = Self {
            svm,
            admin,
            cranker,
            treasury,
            sold: Vec::new(),
            bettors: Vec::new(),
            price: SOL_PRICE,
            compute_units: None,
        };
        env.set_time(i64::from(DAY) * DAY_SECONDS + HOUR_SECONDS);
        env.set_slot(START_SLOT, &[START_SLOT - 1]);
        env
    }

    /// A deployed and initialized program, with the cashier and the four
    /// games open, and `BANK` chips in the roulette's bank.
    fn new() -> Self {
        let mut env = Self::deployed();
        let admin = env.admin.insecure_clone();
        assert_ok(env.initialize(&admin, MAX_NUMBER));
        env.open_cashier();
        for kind in [DAILY, HOURLY, GUESS, ROULETTE] {
            assert_ok(env.set_game(&admin, kind, PRICE, FEE_BPS));
        }
        env.give_chips(&admin.pubkey(), BANK, 0);
        assert_ok(env.fund_bank(&admin, BANK));
        env
    }

    /// Opens the cashier with the usual chests, and the SOL that backs the
    /// chips the tests hand out and fronts the games' rent.
    fn open_cashier(&mut self) {
        let admin = self.admin.insecure_clone();
        assert_ok(self.set_cashier(&admin, DEFAULT_CHESTS));
        self.svm.airdrop(&cashier_pda(), 1_000 * SOL).unwrap();
    }

    fn send(
        &mut self,
        instruction: Instruction,
        payer: &Keypair,
        signers: &[&Keypair],
    ) -> TxResult {
        // A fresh blockhash keeps retried transactions from being deduplicated.
        self.svm.expire_blockhash();
        let blockhash = self.svm.latest_blockhash();
        let mut instructions = vec![instruction];
        // After the program's instruction, so errors keep its index 0.
        if let Some(units) = self.compute_units {
            let mut data = vec![2];
            data.extend_from_slice(&units.to_le_bytes());
            instructions.push(Instruction::new_with_bytes(
                COMPUTE_BUDGET_ID,
                &data,
                vec![],
            ));
        }
        let message = Message::new_with_blockhash(&instructions, Some(&payer.pubkey()), &blockhash);
        let mut all_signers = vec![payer];
        all_signers.extend(signers.iter().filter(|s| s.pubkey() != payer.pubkey()));
        let tx =
            VersionedTransaction::try_new(VersionedMessage::Legacy(message), &all_signers).unwrap();
        self.svm.send_transaction(tx)
    }

    fn crank(&mut self, instruction: Instruction) -> TxResult {
        let cranker = self.cranker.insecure_clone();
        self.send(instruction, &cranker, &[])
    }

    /// A wallet with SOL for its network fees, and no purse.
    fn wallet(&mut self) -> Keypair {
        let wallet = Keypair::new();
        self.svm.airdrop(&wallet.pubkey(), 10 * SOL).unwrap();
        wallet
    }

    /// A wallet whose purse holds `CHIPS` chips.
    fn player(&mut self) -> Keypair {
        let player = self.wallet();
        self.give_chips(&player.pubkey(), CHIPS, 0);
        player
    }

    /// Adds chips and bonus chips to `owner`'s purse, opening it if needed:
    /// what buying chests does, without the SOL.
    fn give_chips(&mut self, owner: &Pubkey, chips: u64, bonus: u64) {
        let (address, bump) =
            Pubkey::find_program_address(&[PURSE_SEED, owner.as_ref()], &solucky::ID);
        let mut account = self.svm.get_account(&address).unwrap_or_else(|| Account {
            lamports: self.min_rent(8 + Purse::INIT_SPACE),
            data: vec![],
            owner: solucky::ID,
            executable: false,
            rent_epoch: 0,
        });
        let mut purse = if account.data.is_empty() {
            Purse {
                owner: *owner,
                delegate: Pubkey::default(),
                expires_at: 0,
                chips: 0,
                bonus: 0,
                bump,
            }
        } else {
            Purse::try_deserialize(&mut account.data.as_slice()).unwrap()
        };
        purse.chips += chips;
        purse.bonus += bonus;
        account.owner = solucky::ID;
        account.data.clear();
        purse.try_serialize(&mut account.data).unwrap();
        self.svm.set_account(address, account).unwrap();
    }

    fn purse(&self, owner: &Pubkey) -> Purse {
        self.fetch(&purse_pda(owner))
    }

    /// The chips and the bonus chips in `owner`'s purse.
    fn chips(&self, owner: &Pubkey) -> (u64, u64) {
        let purse = self.purse(owner);
        (purse.chips, purse.bonus)
    }

    fn cashier_balance(&self) -> u64 {
        self.balance(&cashier_pda())
    }

    /// Moves the clock; Pyth keeps posting the price.
    fn set_time(&mut self, unix_timestamp: i64) {
        let mut clock = self.svm.get_sysvar::<Clock>();
        clock.unix_timestamp = unix_timestamp;
        self.svm.set_sysvar(&clock);
        self.post_price(unix_timestamp);
    }

    /// Pyth's `PriceUpdateV2` of SOL/USD at `self.price`, fully verified and
    /// published at `publish_time`.
    fn price_update(&self, publish_time: i64) -> Vec<u8> {
        let (price, conf, exponent) = self.price;
        let mut data = hashv(&[b"account:PriceUpdateV2"]).to_bytes()[..8].to_vec();
        // The write authority, then the verification level: Full.
        data.extend_from_slice(&[0; 32]);
        data.push(1);
        data.extend_from_slice(&SOL_USD_FEED_ID);
        data.extend_from_slice(&price.to_le_bytes());
        data.extend_from_slice(&conf.to_le_bytes());
        data.extend_from_slice(&exponent.to_le_bytes());
        data.extend_from_slice(&publish_time.to_le_bytes());
        // The previous publish time, the moving average and the posted slot.
        data.extend_from_slice(&publish_time.to_le_bytes());
        data.extend_from_slice(&price.to_le_bytes());
        data.extend_from_slice(&conf.to_le_bytes());
        data.extend_from_slice(&self.svm.get_sysvar::<Clock>().slot.to_le_bytes());
        data
    }

    /// Writes an account holding `data` at `address`.
    fn put(&mut self, address: Pubkey, owner: Pubkey, data: Vec<u8>) {
        let lamports = self.min_rent(data.len());
        let account = Account {
            lamports,
            data,
            owner,
            executable: false,
            rent_epoch: 0,
        };
        self.svm.set_account(address, account).unwrap();
    }

    /// Pyth's receiver posts the price, published at `publish_time`.
    fn post_price(&mut self, publish_time: i64) {
        let data = self.price_update(publish_time);
        self.put(SOL_USD_PRICE, PYTH_RECEIVER, data);
    }

    /// SOL/USD moves to `price ± conf` in units of `10^exponent` dollars.
    fn set_price(&mut self, price: i64, conf: u64, exponent: i32) {
        self.price = (price, conf, exponent);
        self.post_price(self.now());
    }

    /// Moves the clock to the end of a lottery round.
    fn end_of(&mut self, kind: u8, period: u32) {
        let seconds = match kind {
            DAILY => DAY_SECONDS,
            ROULETTE => MINUTE_SECONDS,
            _ => HOUR_SECONDS,
        };
        self.set_time((i64::from(period) + 1) * seconds);
    }

    /// The roulette round on sale.
    fn minute(&self) -> u32 {
        (self.now() / MINUTE_SECONDS) as u32
    }

    fn min_rent(&self, len: usize) -> u64 {
        self.svm.minimum_balance_for_rent_exemption(len)
    }

    /// The game holds its rent alone: its carry is chips.
    #[track_caller]
    fn assert_balanced(&self, kind: u8) {
        assert_eq!(self.balance(&game_pda(kind)), self.rent(&game_pda(kind)));
    }

    /// Moves to `slot`, with `produced` (newest first) as the recorded slots.
    fn set_slot(&mut self, slot: u64, produced: &[u64]) {
        let entries: Vec<(u64, Hash)> = produced.iter().map(|s| (*s, slot_hash(*s))).collect();
        self.set_slot_hashes(slot, &entries);
    }

    fn set_slot_hashes(&mut self, slot: u64, entries: &[(u64, Hash)]) {
        self.svm.warp_to_slot(slot);
        self.svm.set_sysvar(&SlotHashes::new(entries));
    }

    fn balance(&self, address: &Pubkey) -> u64 {
        self.svm.get_balance(address).unwrap_or(0)
    }

    fn rent(&self, address: &Pubkey) -> u64 {
        let len = self.svm.get_account(address).unwrap().data.len();
        self.svm.minimum_balance_for_rent_exemption(len)
    }

    fn fetch<T: AccountDeserialize>(&self, address: &Pubkey) -> T {
        let account = self.svm.get_account(address).expect("account exists");
        T::try_deserialize(&mut account.data.as_slice()).unwrap()
    }

    fn config(&self) -> Config {
        self.fetch(&config_pda())
    }

    fn game(&self, kind: u8) -> Game {
        self.fetch(&game_pda(kind))
    }

    fn round(&self, kind: u8, period: u32) -> Round {
        self.fetch(&round_pda(kind, period))
    }

    /// The sorted numbers stored after a lottery round.
    fn numbers(&self, kind: u8, period: u32) -> Vec<u32> {
        let account = self.svm.get_account(&round_pda(kind, period)).unwrap();
        account.data[8 + Round::INIT_SPACE..]
            .chunks(4)
            .map(|n| u32::from_le_bytes(n.try_into().unwrap()))
            .collect()
    }

    fn ticket(&self, kind: u8, period: u32, number: u32) -> Ticket {
        self.fetch(&ticket_pda(kind, period, number))
    }

    fn initialize(&mut self, authority: &Keypair, max_number: u32) -> TxResult {
        let treasury = self.treasury;
        self.send(
            ix(
                instruction::Initialize { max_number },
                accounts::Initialize {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    treasury,
                    program: solucky::ID,
                    program_data: get_program_data_address(&solucky::ID),
                    system_program: system_program::ID,
                },
            ),
            authority,
            &[],
        )
    }

    fn set_game(&mut self, authority: &Keypair, kind: u8, price: u64, fee_bps: u16) -> TxResult {
        self.send(
            ix(
                instruction::SetGame {
                    kind,
                    ticket_price: price,
                    fee_bps,
                },
                accounts::SetGame {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    game: game_pda(kind),
                    system_program: system_program::ID,
                },
            ),
            authority,
            &[],
        )
    }

    fn update(&mut self, authority: &Keypair, update: ConfigUpdate) -> TxResult {
        self.send(
            ix(
                instruction::UpdateConfig { update },
                accounts::UpdateConfig {
                    authority: authority.pubkey(),
                    config: config_pda(),
                },
            ),
            authority,
            &[],
        )
    }

    fn set_max_number(&mut self, max_number: u32) {
        let admin = self.admin.insecure_clone();
        assert_ok(self.update(
            &admin,
            ConfigUpdate {
                max_number: Some(max_number),
                ..Default::default()
            },
        ));
    }

    fn pause(&mut self, paused: bool) {
        let admin = self.admin.insecure_clone();
        assert_ok(self.update(
            &admin,
            ConfigUpdate {
                paused: Some(paused),
                ..Default::default()
            },
        ));
    }

    fn set_cashier(&mut self, authority: &Keypair, chests: u16) -> TxResult {
        self.send(
            ix(
                instruction::SetCashier { chests },
                accounts::SetCashier {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    cashier: cashier_pda(),
                    system_program: system_program::ID,
                },
            ),
            authority,
            &[],
        )
    }

    fn widen_cashier(&mut self, authority: &Keypair) -> TxResult {
        self.send(
            ix(
                instruction::WidenCashier {},
                accounts::WidenCashier {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    cashier: cashier_pda(),
                },
            ),
            authority,
            &[],
        )
    }

    /// Buys chest `chest`, reading the price from `price`.
    fn buy_chest_with(
        &mut self,
        owner: &Keypair,
        chest: u8,
        max_lamports: u64,
        price: Pubkey,
    ) -> TxResult {
        self.send(
            ix(
                instruction::BuyChips {
                    chest,
                    max_lamports,
                },
                accounts::BuyChips {
                    owner: owner.pubkey(),
                    config: config_pda(),
                    cashier: cashier_pda(),
                    purse: purse_pda(&owner.pubkey()),
                    price,
                    system_program: system_program::ID,
                },
            ),
            owner,
            &[],
        )
    }

    fn buy_chest(&mut self, owner: &Keypair, chest: u8) -> TxResult {
        self.buy_chest_with(owner, chest, u64::MAX, SOL_USD_PRICE)
    }

    /// `owner` sells `chips` of the purse `purse`, reading the price from `price`.
    fn sell_chips_with(
        &mut self,
        owner: &Keypair,
        purse: Pubkey,
        chips: u64,
        min_lamports: u64,
        price: Pubkey,
    ) -> TxResult {
        self.send(
            ix(
                instruction::SellChips {
                    chips,
                    min_lamports,
                },
                accounts::SellChips {
                    owner: owner.pubkey(),
                    cashier: cashier_pda(),
                    purse,
                    price,
                },
            ),
            owner,
            &[],
        )
    }

    fn sell_chips(&mut self, owner: &Keypair, chips: u64, min_lamports: u64) -> TxResult {
        let purse = purse_pda(&owner.pubkey());
        self.sell_chips_with(owner, purse, chips, min_lamports, SOL_USD_PRICE)
    }

    fn set_delegate(&mut self, owner: &Keypair, delegate: Pubkey, expires_at: i64) -> TxResult {
        self.send(
            ix(
                instruction::SetDelegate {
                    delegate,
                    expires_at,
                },
                accounts::SetDelegate {
                    owner: owner.pubkey(),
                    purse: purse_pda(&owner.pubkey()),
                    system_program: system_program::ID,
                },
            ),
            owner,
            &[],
        )
    }

    /// A browser key `owner` approves for a day.
    fn delegate(&mut self, owner: &Keypair) -> Keypair {
        let key = self.wallet();
        let expires_at = self.now() + DAY_SECONDS;
        assert_ok(self.set_delegate(owner, key.pubkey(), expires_at));
        key
    }

    fn withdraw_cashier_to(
        &mut self,
        authority: &Keypair,
        treasury: Pubkey,
        lamports: u64,
    ) -> TxResult {
        self.send(
            ix(
                instruction::WithdrawCashier { lamports },
                accounts::WithdrawCashier {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    cashier: cashier_pda(),
                    treasury,
                },
            ),
            authority,
            &[],
        )
    }

    fn withdraw_cashier(&mut self, authority: &Keypair, lamports: u64) -> TxResult {
        let treasury = self.config().treasury;
        self.withdraw_cashier_to(authority, treasury, lamports)
    }

    fn buy(&mut self, buyer: &Keypair, kind: u8, period: u32, number: u32) -> TxResult {
        self.buy_full(buyer, kind, period, number, *b"ES", u64::MAX)
    }

    /// Buys `number` alone.
    fn buy_full(
        &mut self,
        buyer: &Keypair,
        kind: u8,
        period: u32,
        number: u32,
        country: [u8; 2],
        max_price: u64,
    ) -> TxResult {
        let tickets = [ticket_pda(kind, period, number)];
        self.buy_tickets(
            buyer,
            None,
            kind,
            period,
            &[number],
            &tickets,
            country,
            max_price,
        )
    }

    /// Buys `numbers` in one `buy_tickets`, signed by `buyer` and paid from
    /// its purse or, with `owner`, from the purse of the wallet whose key
    /// `buyer` is.
    fn buy_many(
        &mut self,
        buyer: &Keypair,
        owner: Option<Pubkey>,
        kind: u8,
        period: u32,
        numbers: &[u32],
    ) -> TxResult {
        let tickets: Vec<Pubkey> = numbers
            .iter()
            .map(|n| ticket_pda(kind, period, *n))
            .collect();
        self.buy_many_with(buyer, owner, kind, period, numbers, &tickets, u64::MAX)
    }

    #[allow(clippy::too_many_arguments)]
    fn buy_many_with(
        &mut self,
        buyer: &Keypair,
        owner: Option<Pubkey>,
        kind: u8,
        period: u32,
        numbers: &[u32],
        tickets: &[Pubkey],
        max_price: u64,
    ) -> TxResult {
        self.buy_tickets(
            buyer, owner, kind, period, numbers, tickets, *b"FR", max_price,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn buy_tickets(
        &mut self,
        buyer: &Keypair,
        owner: Option<Pubkey>,
        kind: u8,
        period: u32,
        numbers: &[u32],
        tickets: &[Pubkey],
        country: [u8; 2],
        max_price: u64,
    ) -> TxResult {
        let owner = owner.unwrap_or(buyer.pubkey());
        let mut instruction = ix(
            instruction::BuyTickets {
                kind,
                period,
                numbers: numbers.to_vec(),
                country,
                max_price,
            },
            accounts::BuyTickets {
                buyer: buyer.pubkey(),
                purse: purse_pda(&owner),
                cashier: cashier_pda(),
                config: config_pda(),
                game: game_pda(kind),
                round: round_pda(kind, period),
                system_program: system_program::ID,
            },
        );
        instruction
            .accounts
            .extend(tickets.iter().map(|t| AccountMeta::new(*t, false)));
        let before: Vec<bool> = numbers
            .iter()
            .map(|n| {
                self.svm
                    .get_account(&ticket_pda(kind, period, *n))
                    .is_some_and(|a| a.owner == solucky::ID)
            })
            .collect();
        let result = self.send(instruction, buyer, &[]);
        if result.is_ok() {
            for (number, held) in numbers.iter().zip(before) {
                let entry = (kind, period, *number);
                if !held && !self.sold.contains(&entry) {
                    self.sold.push(entry);
                }
            }
        }
        result
    }

    /// Places roulette bets, `(mask, stake)` each, signed by `buyer` and paid
    /// from its purse or, with `owner`, from the purse of the wallet whose
    /// key `buyer` is.
    fn bet(
        &mut self,
        buyer: &Keypair,
        owner: Option<Pubkey>,
        period: u32,
        bets: &[(u128, u64)],
    ) -> TxResult {
        let owner = owner.unwrap_or(buyer.pubkey());
        let result = self.send(
            ix(
                instruction::PlaceBets {
                    period,
                    bets: bets
                        .iter()
                        .map(|&(mask, stake)| Stake { mask, stake })
                        .collect(),
                    country: *b"PT",
                },
                accounts::PlaceBets {
                    buyer: buyer.pubkey(),
                    purse: purse_pda(&owner),
                    cashier: cashier_pda(),
                    config: config_pda(),
                    game: game_pda(ROULETTE),
                    bank: bank_pda(),
                    round: round_pda(ROULETTE, period),
                    bet: bet_pda(period, &owner),
                    system_program: system_program::ID,
                },
            ),
            buyer,
            &[],
        );
        if result.is_ok() && !self.bettors.contains(&(period, owner)) {
            self.bettors.push((period, owner));
        }
        result
    }

    /// Stakes `stake` on one number of the roulette.
    fn stake(&mut self, buyer: &Keypair, period: u32, number: u32, stake: u64) -> TxResult {
        self.bet(buyer, None, period, &[(mask([number]), stake)])
    }

    fn fund_bank(&mut self, funder: &Keypair, amount: u64) -> TxResult {
        self.send(
            ix(
                instruction::FundBank { amount },
                accounts::FundBank {
                    funder: funder.pubkey(),
                    purse: purse_pda(&funder.pubkey()),
                    bank: bank_pda(),
                    system_program: system_program::ID,
                },
            ),
            funder,
            &[],
        )
    }

    fn withdraw_bank(&mut self, authority: &Keypair, amount: u64) -> TxResult {
        self.send(
            ix(
                instruction::WithdrawBank { amount },
                accounts::WithdrawBank {
                    authority: authority.pubkey(),
                    config: config_pda(),
                    bank: bank_pda(),
                    purse: purse_pda(&authority.pubkey()),
                },
            ),
            authority,
            &[],
        )
    }

    fn bank(&self) -> Bank {
        self.fetch(&bank_pda())
    }

    /// The crank opens the roulette's round for `period` before any bet.
    fn open_round(&mut self, period: u32) -> TxResult {
        let cranker = self.cranker.pubkey();
        self.crank(ix(
            instruction::OpenRound { period },
            accounts::OpenRound {
                payer: cranker,
                cashier: cashier_pda(),
                config: config_pda(),
                game: game_pda(ROULETTE),
                round: round_pda(ROULETTE, period),
                system_program: system_program::ID,
            },
        ))
    }

    fn board(&self, period: u32) -> Board<Vec<u8>> {
        let account = self.svm.get_account(&round_pda(ROULETTE, period)).unwrap();
        Board(account.data[8 + Round::INIT_SPACE..].to_vec())
    }

    fn bet_of(&self, period: u32, owner: &Pubkey) -> Bet {
        self.fetch(&bet_pda(period, owner))
    }

    /// Pays `owner`'s bet into the purse `purse`.
    fn claim_bet_to(&mut self, period: u32, owner: Pubkey, purse: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::ClaimBet {},
            accounts::ClaimBet {
                round: round_pda(ROULETTE, period),
                bet: bet_pda(period, &owner),
                purse,
                cashier: cashier_pda(),
                bank: bank_pda(),
            },
        ))
    }

    fn claim_bet(&mut self, period: u32, owner: Pubkey) -> TxResult {
        self.claim_bet_to(period, owner, purse_pda(&owner))
    }

    fn close_bet(&mut self, period: u32, owner: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::CloseBet {},
            accounts::CloseBet {
                round: round_pda(ROULETTE, period),
                bet: bet_pda(period, &owner),
                cashier: cashier_pda(),
            },
        ))
    }

    /// Ends a roulette round, draws it from randomness whose first number
    /// passes `wanted`, pays its winning bets and closes the others. Returns
    /// the winners.
    fn settle_roulette(&mut self, period: u32, wanted: impl Fn(u64) -> bool) -> Vec<Pubkey> {
        self.settle_roulette_bytes(period, |bytes| wanted(first_u64(bytes)))
    }

    fn settle_roulette_bytes(
        &mut self,
        period: u32,
        wanted: impl Fn(&[u8; 32]) -> bool,
    ) -> Vec<Pubkey> {
        self.end_of(ROULETTE, period);
        assert_ok(self.close(ROULETTE, period));
        assert_ok(self.draw_bytes_where(ROULETTE, period, wanted));
        let number = self.round(ROULETTE, period).winning_number as usize;
        let bettors: Vec<Pubkey> = self
            .bettors
            .iter()
            .filter(|(p, _)| *p == period)
            .map(|(_, owner)| *owner)
            .collect();
        let mut winners = Vec::new();
        for owner in bettors {
            if self.bet_of(period, &owner).wins[number] > 0 {
                assert_ok(self.claim_bet(period, owner));
                winners.push(owner);
            } else {
                assert_ok(self.close_bet(period, owner));
            }
        }
        winners
    }

    fn claim_username(&mut self, owner: &Keypair, name: &str) -> TxResult {
        self.send(
            ix(
                instruction::ClaimUsername {
                    name: name.to_string(),
                },
                accounts::ClaimUsername {
                    owner: owner.pubkey(),
                    username: username_pda(name),
                    system_program: system_program::ID,
                },
            ),
            owner,
            &[],
        )
    }

    fn release_username(&mut self, owner: &Keypair, name: &str) -> TxResult {
        self.send(
            ix(
                instruction::ReleaseUsername {},
                accounts::ReleaseUsername {
                    owner: owner.pubkey(),
                    username: username_pda(name),
                },
            ),
            owner,
            &[],
        )
    }

    fn now(&self) -> i64 {
        self.svm.get_sysvar::<Clock>().unix_timestamp
    }

    fn close(&mut self, kind: u8, period: u32) -> TxResult {
        self.crank(ix(
            instruction::CloseRound {},
            accounts::CloseRound {
                round: round_pda(kind, period),
                slot_hashes: SLOT_HASHES_ID,
            },
        ))
    }

    fn draw(&mut self, kind: u8, period: u32) -> TxResult {
        self.crank(ix(
            instruction::DrawRound {},
            accounts::DrawRound {
                round: round_pda(kind, period),
                game: game_pda(kind),
                slot_hashes: SLOT_HASHES_ID,
                bank: (kind == ROULETTE).then(bank_pda),
            },
        ))
    }

    /// Draws a closed round from a slot hash picked so that the randomness
    /// passes `wanted`: the test plays the slot leader to force an outcome.
    fn draw_where(&mut self, kind: u8, period: u32, wanted: impl Fn(u64) -> bool) -> TxResult {
        self.draw_bytes_where(kind, period, |bytes| wanted(first_u64(bytes)))
    }

    fn draw_bytes_where(
        &mut self,
        kind: u8,
        period: u32,
        wanted: impl Fn(&[u8; 32]) -> bool,
    ) -> TxResult {
        let round = self.round(kind, period);
        let target = round.target_slot;
        let hash = (0u64..)
            .map(|salt| hashv(&[b"leader", &salt.to_le_bytes()]))
            .find(|hash| wanted(&randomness(&round, &round_pda(kind, period), target, hash)))
            .unwrap();
        self.set_slot_hashes(target + 1, &[(target, hash)]);
        self.draw(kind, period)
    }

    /// Pays a winning ticket into the purse `purse`.
    fn claim_with(&mut self, kind: u8, period: u32, number: u32, purse: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::ClaimPrize {},
            accounts::ClaimPrize {
                round: round_pda(kind, period),
                ticket: ticket_pda(kind, period, number),
                purse,
            },
        ))
    }

    fn claim(&mut self, kind: u8, period: u32, number: u32) -> TxResult {
        let owner = self.ticket(kind, period, number).owner;
        self.claim_with(kind, period, number, purse_pda(&owner))
    }

    fn close_ticket(&mut self, kind: u8, period: u32, number: u32) -> TxResult {
        self.crank(ix(
            instruction::CloseTicket {},
            accounts::CloseTicket {
                round: round_pda(kind, period),
                ticket: ticket_pda(kind, period, number),
                cashier: cashier_pda(),
            },
        ))
    }

    fn prune(&mut self, kind: u8, period: u32) -> TxResult {
        self.crank(ix(
            instruction::PruneRound {},
            accounts::PruneRound {
                round: round_pda(kind, period),
                cashier: cashier_pda(),
            },
        ))
    }

    fn fund_pot(&mut self, funder: &Keypair, kind: u8, amount: u64) -> TxResult {
        self.send(
            ix(
                instruction::FundPot { amount },
                accounts::FundPot {
                    funder: funder.pubkey(),
                    purse: purse_pda(&funder.pubkey()),
                    game: game_pda(kind),
                },
            ),
            funder,
            &[],
        )
    }

    /// Draws and pays a lottery round.
    fn settle(&mut self, kind: u8, period: u32) -> Ticket {
        let winner = self.close_and_draw(kind, period);
        assert_ok(self.claim(kind, period, winner.number));
        winner
    }

    /// Closes a lottery round and draws it from the pinned slot. Returns the
    /// winning ticket.
    fn close_and_draw(&mut self, kind: u8, period: u32) -> Ticket {
        self.end_of(kind, period);
        assert_ok(self.close(kind, period));
        let target = self.round(kind, period).target_slot;
        self.set_slot(target + 1, &[target, target - 1]);
        assert_ok(self.draw(kind, period));
        self.winning_ticket(kind, period)
    }

    fn winning_ticket(&self, kind: u8, period: u32) -> Ticket {
        let round = self.round(kind, period);
        if round.is_lottery() {
            return self.ticket(kind, period, round.winning_number);
        }
        self.sold
            .iter()
            .filter(|(k, p, _)| (*k, *p) == (kind, period))
            .map(|(_, _, number)| self.ticket(kind, period, *number))
            .find(|ticket| ticket.index == round.winning_index)
            .expect("the winning ticket exists")
    }
}

#[test]
fn initialize_is_reserved_to_the_upgrade_authority() {
    let mut env = Env::deployed();
    let stranger = env.player();
    assert_error(
        env.initialize(&stranger, MAX_NUMBER),
        SoluckyError::Unauthorized,
    );

    let admin = env.admin.insecure_clone();
    assert_error(env.initialize(&admin, 0), SoluckyError::InvalidMaxNumber);
    assert_ok(env.initialize(&admin, MAX_NUMBER));
    let config = env.config();
    assert_eq!(config.authority, admin.pubkey());
    assert_eq!(config.treasury, env.treasury);
    assert_eq!(config.max_number, MAX_NUMBER);
    assert!(!config.paused);

    // The config can only be created once.
    assert!(env.initialize(&admin, MAX_NUMBER).is_err());
}

#[test]
fn games_are_set_by_the_authority() {
    let mut env = Env::deployed();
    let admin = env.admin.insecure_clone();
    assert_ok(env.initialize(&admin, MAX_NUMBER));
    env.open_cashier();

    let stranger = env.player();
    assert_error(
        env.set_game(&stranger, DAILY, PRICE, FEE_BPS),
        SoluckyError::Unauthorized,
    );
    assert_error(
        env.set_game(&admin, DAILY, PRICE, 2_001),
        SoluckyError::FeeTooHigh,
    );
    assert_error(
        env.set_game(&admin, DAILY, MIN_TICKET_PRICE - 1, FEE_BPS),
        SoluckyError::InvalidTicketPrice,
    );
    // The games after the roulette have tables or matches; 255 is no game.
    assert_error(
        env.set_game(&admin, u8::MAX, PRICE, FEE_BPS),
        SoluckyError::InvalidGame,
    );

    assert_ok(env.set_game(&admin, HOURLY, MIN_TICKET_PRICE, 2_000));
    let game = env.game(HOURLY);
    assert_eq!(game.kind, HOURLY);
    assert_eq!(game.ticket_price, MIN_TICKET_PRICE);
    assert_eq!(game.fee_bps, 2_000);
    assert_eq!((game.carry, game.carry_bonus), (0, 0));

    // A game that is not open sells nothing.
    let alice = env.player();
    assert_code(
        env.buy(&alice, DAILY, DAY, 1),
        u32::from(ErrorCode::AccountNotInitialized),
    );
    assert_ok(env.buy(&alice, HOURLY, HOUR, 1));
}

#[test]
fn buying_tickets_fills_the_pot_and_sorts_the_numbers() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let before = env.balance(&alice.pubkey());
    let cashier = env.cashier_balance();

    assert_ok(env.buy(&alice, DAILY, DAY, 7));
    let round = env.round(DAILY, DAY);
    assert_eq!((round.kind, round.period), (DAILY, DAY));
    assert_eq!(round.status, RoundStatus::Open);
    assert_eq!(round.ticket_price, PRICE);
    assert_eq!(round.fee_bps, FEE_BPS);
    assert_eq!(round.max_number, MAX_NUMBER);
    assert_eq!(round.ticket_count, 1);
    assert_eq!((round.pot, round.bonus), (PRICE, 0));

    let ticket = env.ticket(DAILY, DAY, 7);
    assert_eq!(ticket.round, round_pda(DAILY, DAY));
    assert_eq!(ticket.owner, alice.pubkey());
    assert_eq!((ticket.number, ticket.index), (7, 0));
    assert_eq!(&ticket.country, b"ES");

    // Alice paid the ticket in chips and the network fee in SOL: the cashier
    // paid both accounts' rent, and gave back what she fronted for the
    // round's. The round holds its rent alone.
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.balance(&ticket_pda(DAILY, DAY, 7));
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - PRICE, 0));
    assert_eq!(env.balance(&alice.pubkey()), before - TX_FEE);
    assert_eq!(env.balance(&round_pda(DAILY, DAY)), round_rent);
    assert_eq!(cashier - env.cashier_balance(), round_rent + ticket_rent);

    // A number is sold once per round.
    assert_error(env.buy(&bob, DAILY, DAY, 7), SoluckyError::AllTaken);
    // The same number in another game is another ticket.
    assert_ok(env.buy(&bob, HOURLY, HOUR, 7));

    for number in [MAX_NUMBER, 0, 3, 8] {
        assert_ok(env.buy(&bob, DAILY, DAY, number));
    }
    let round = env.round(DAILY, DAY);
    assert_eq!(round.ticket_count, 5);
    assert_eq!(round.pot, 5 * PRICE);
    assert_eq!(env.ticket(DAILY, DAY, MAX_NUMBER).index, 1);
    assert_eq!(env.numbers(DAILY, DAY), [0, 3, 7, 8, MAX_NUMBER]);
    assert_eq!(env.chips(&bob.pubkey()), (CHIPS - 5 * PRICE, 0));
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY))
    );
}

#[test]
fn tickets_are_validated() {
    let mut env = Env::new();
    let carol = env.player();
    assert_error(env.buy(&carol, DAILY, DAY + 1, 1), SoluckyError::WrongRound);
    assert_error(env.buy(&carol, DAILY, DAY - 1, 1), SoluckyError::WrongRound);
    assert_error(
        env.buy(&carol, HOURLY, HOUR + 1, 1),
        SoluckyError::WrongRound,
    );
    assert_error(env.buy(&carol, GUESS, 1, 1), SoluckyError::WrongRound);
    assert_error(
        env.buy(&carol, DAILY, DAY, MAX_NUMBER + 1),
        SoluckyError::NumberOutOfRange,
    );
    assert_error(
        env.buy_full(&carol, DAILY, DAY, 1, *b"es", u64::MAX),
        SoluckyError::InvalidCountry,
    );
    assert_error(
        env.buy_full(&carol, DAILY, DAY, 1, [b'E', 0], u64::MAX),
        SoluckyError::InvalidCountry,
    );

    env.pause(true);
    assert_error(env.buy(&carol, GUESS, 0, 1), SoluckyError::Paused);
    env.pause(false);
    assert_ok(env.buy_full(&carol, DAILY, DAY, 1, NO_COUNTRY, u64::MAX));

    // Chips pay, bonus chips first; a purse short of both buys nothing.
    let dave = env.wallet();
    env.give_chips(&dave.pubkey(), PRICE / 2, PRICE / 2 - 1);
    assert_error(env.buy(&dave, DAILY, DAY, 2), SoluckyError::NotEnoughChips);
    env.give_chips(&dave.pubkey(), 0, 1);
    assert_ok(env.buy(&dave, DAILY, DAY, 2));
    assert_eq!(env.chips(&dave.pubkey()), (0, 0));
    assert_eq!(env.round(DAILY, DAY).bonus, PRICE / 2);
    // A wallet that never bought chips has no purse.
    let eve = env.wallet();
    assert_code(
        env.buy(&eve, DAILY, DAY, 3),
        u32::from(ErrorCode::AccountNotInitialized),
    );
}

#[test]
fn a_pause_stops_new_rounds_but_lets_rounds_on_sale_finish() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, GUESS, 0, 1));
    assert_ok(env.buy(&alice, DAILY, DAY, 1));
    env.pause(true);

    // Rounds already on sale keep selling: a Guess round only ends with a
    // hit, so stopping its guesses would hold up its pot.
    assert_ok(env.buy(&alice, GUESS, 0, 2));
    assert_ok(env.buy(&alice, DAILY, DAY, 2));
    // No new round opens.
    assert_error(env.buy(&alice, HOURLY, HOUR, 1), SoluckyError::Paused);
    env.end_of(DAILY, DAY);
    assert_error(env.buy(&alice, DAILY, DAY + 1, 1), SoluckyError::Paused);
    // The finished round still closes.
    assert_ok(env.close(DAILY, DAY));

    env.pause(false);
    assert_ok(env.buy(&alice, DAILY, DAY + 1, 1));
}

/// A crank built before the roulette's bank sends a draw its first three
/// accounts only: a lottery still draws without the bank.
#[test]
fn a_lottery_draws_without_the_bank_account() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 7));
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    let target = env.round(DAILY, DAY).target_slot;
    env.set_slot(target + 2, &[target + 1, target, target - 1]);
    let mut draw = ix(
        instruction::DrawRound {},
        accounts::DrawRound {
            round: round_pda(DAILY, DAY),
            game: game_pda(DAILY),
            slot_hashes: SLOT_HASHES_ID,
            bank: None,
        },
    );
    draw.accounts.pop();
    assert_ok(env.crank(draw));
    assert_eq!(env.round(DAILY, DAY).status, RoundStatus::Drawn);
}

#[test]
fn the_closest_number_wins_80_percent() {
    let mut env = Env::new();
    let players: Vec<Keypair> = (0..5).map(|_| env.player()).collect();
    let numbers = [1_000, 5_000_000, 10_000_000, 15_000_000, 20_000_000];
    for (player, number) in players.iter().zip(numbers) {
        assert_ok(env.buy(player, DAILY, DAY, number));
    }

    // Too early.
    assert_error(env.close(DAILY, DAY), SoluckyError::RoundNotOver);
    assert_error(env.draw(DAILY, DAY), SoluckyError::RoundNotClosed);

    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.status, RoundStatus::Closed);
    assert_eq!(round.target_slot, START_SLOT + DRAW_DELAY_SLOTS);
    // No more tickets for a closed day, and no second pin.
    assert_error(
        env.buy(&players[0], DAILY, DAY, 1),
        SoluckyError::WrongRound,
    );
    assert_error(env.close(DAILY, DAY), SoluckyError::DrawStillPossible);

    // The pinned slot has not been produced yet.
    let target = round.target_slot;
    env.set_slot(target, &[target - 1]);
    assert_error(env.draw(DAILY, DAY), SoluckyError::TargetSlotNotReached);

    env.set_slot(target + 2, &[target + 1, target, target - 1]);
    assert_ok(env.draw(DAILY, DAY));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.status, RoundStatus::Drawn);

    // Anyone can check the draw.
    let expected = randomness(&round, &round_pda(DAILY, DAY), target, &slot_hash(target));
    assert_eq!(round.randomness, expected);
    assert_eq!(round.draw_slot, target);
    assert_eq!(round.slot_hash, slot_hash(target).to_bytes());
    let drawn = (first_u64(&expected) % (u64::from(MAX_NUMBER) + 1)) as u32;
    assert_eq!(round.drawn_number, drawn);
    let closest = *numbers
        .iter()
        .min_by_key(|n| (n.abs_diff(drawn), **n))
        .unwrap();
    assert_eq!(round.winning_number, closest);

    let pot = 5 * PRICE;
    let fee = fee_of(pot, FEE_BPS);
    let carry = pot - payout_of(pot) - fee;
    assert_eq!(round.payout, payout_of(pot));
    assert_eq!(round.fee, fee);
    // 80% to the winner, 5% to the house, 15% to the next round.
    assert_eq!(carry, pot * 15 / 100);
    assert_eq!(env.game(DAILY).carry, carry);
    env.assert_balanced(DAILY);

    assert_error(env.close(DAILY, DAY), SoluckyError::RoundAlreadyDrawn);
    assert_error(env.draw(DAILY, DAY), SoluckyError::RoundNotClosed);

    let winner = env.winning_ticket(DAILY, DAY);
    let loser = *numbers.iter().find(|n| **n != closest).unwrap();
    assert_error(env.claim(DAILY, DAY, loser), SoluckyError::NotWinningTicket);

    // The prize can only go to the ticket's owner's purse.
    let stranger = env.player().pubkey();
    for purse in [purse_pda(&stranger), stranger] {
        assert_error(
            env.claim_with(DAILY, DAY, winner.number, purse),
            SoluckyError::WrongPurse,
        );
    }
    assert!(env
        .claim_with(DAILY, DAY, winner.number, config_pda())
        .is_err());

    let (chips, bonus) = env.chips(&winner.owner);
    let treasury = env.balance(&env.treasury);
    assert_ok(env.claim(DAILY, DAY, winner.number));
    assert_eq!(env.chips(&winner.owner), (chips + payout_of(pot), bonus));
    // The fee is chips that are no more: the SOL behind them stays in the
    // cashier.
    assert_eq!(env.balance(&env.treasury), treasury);

    let round = env.round(DAILY, DAY);
    assert_eq!(round.status, RoundStatus::Settled);
    assert_eq!(round.winner, winner.owner);
    assert_eq!(round.winning_index, winner.index);
    assert_eq!(&round.winner_country, b"ES");
    assert_error(
        env.claim(DAILY, DAY, winner.number),
        SoluckyError::RoundNotDrawn,
    );
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY))
    );
}

#[test]
fn ties_go_to_the_lower_number() {
    let mut env = Env::new();
    // A small range keeps the search for a fitting slot hash short.
    env.set_max_number(400);
    let alice = env.player();
    let bob = env.player();
    assert_ok(env.buy(&bob, DAILY, DAY, 300));
    assert_ok(env.buy(&alice, DAILY, DAY, 100));
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    assert_ok(env.draw_where(DAILY, DAY, |x| x % 401 == 200));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.drawn_number, 200);
    assert_eq!(round.winning_number, 100);
    assert_eq!(env.winning_ticket(DAILY, DAY).owner, alice.pubkey());
}

#[test]
fn the_carry_joins_the_next_round_of_the_same_game() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 1));
    assert_ok(env.buy(&alice, DAILY, DAY, 2));
    assert_ok(env.buy(&alice, HOURLY, HOUR, 1));
    let first = 2 * PRICE;
    let carry = first - payout_of(first) - fee_of(first, FEE_BPS);

    // The draw sets the carry aside; the claim does not touch it.
    env.close_and_draw(DAILY, DAY);
    assert_eq!(env.game(DAILY).carry, carry);
    assert_ok(env.claim(DAILY, DAY, env.round(DAILY, DAY).winning_number));
    assert_eq!(env.game(DAILY).carry, carry);
    // Each game keeps its own.
    assert_eq!(env.game(HOURLY).carry, 0);

    assert_ok(env.buy(&alice, DAILY, DAY + 1, 9));
    assert_eq!(env.round(DAILY, DAY + 1).pot, PRICE);
    let winner = env.close_and_draw(DAILY, DAY + 1);
    let pot = PRICE + carry;
    let round = env.round(DAILY, DAY + 1);
    assert_eq!(round.pot, pot);
    assert_eq!(round.payout, payout_of(pot));
    assert_eq!(
        env.game(DAILY).carry,
        pot - payout_of(pot) - fee_of(pot, FEE_BPS)
    );

    let (chips, _) = env.chips(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY + 1, winner.number));
    assert_eq!(env.chips(&alice.pubkey()), (chips + payout_of(pot), 0));
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY + 1)),
        env.rent(&round_pda(DAILY, DAY + 1))
    );
    env.assert_balanced(DAILY);
}

#[test]
fn hourly_rounds_follow_the_hour() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, HOURLY, HOUR, 5));
    assert_ok(env.buy(&alice, DAILY, DAY, 5));

    env.end_of(HOURLY, HOUR);
    assert_error(env.buy(&alice, HOURLY, HOUR, 6), SoluckyError::WrongRound);
    assert_ok(env.buy(&alice, HOURLY, HOUR + 1, 6));
    // The day is not over yet.
    assert_error(env.close(DAILY, DAY), SoluckyError::RoundNotOver);

    let winner = env.close_and_draw(HOURLY, HOUR);
    assert_eq!(winner.number, 5);
    assert_ok(env.claim(HOURLY, HOUR, 5));
}

#[test]
fn guesses_are_checked_in_batches_until_one_finds_the_number() {
    let mut env = Env::new();
    // Numbers 0 to 9, so the test can find slot hashes for a miss and a hit.
    let max = 9;
    env.set_max_number(max);
    let alice = env.player();
    let bob = env.player();
    let carol = env.player();
    assert_ok(env.buy(&alice, GUESS, 0, 5));
    assert_ok(env.buy(&bob, GUESS, 0, 6));
    assert_eq!(env.round(GUESS, 0).ends_at(), None);

    // Seal the first two guesses.
    assert_ok(env.close(GUESS, 0));
    let round = env.round(GUESS, 0);
    assert_eq!(round.status, RoundStatus::Closed);
    assert_eq!((round.checked, round.sealed_count), (0, 2));

    // Sales go on while the batch waits, without touching its entropy.
    assert_ok(env.buy(&carol, GUESS, 0, 7));
    let after = env.round(GUESS, 0);
    assert_eq!(after.ticket_count, 3);
    assert_eq!(after.entropy, round.entropy);
    assert_eq!(after.sealed_count, 2);

    // A miss: those two numbers are out, the round goes on.
    assert_ok(env.draw_where(GUESS, 0, |x| guess_outcome(x, 0, 2, max).is_none()));
    let round = env.round(GUESS, 0);
    assert_eq!(round.status, RoundStatus::Open);
    assert_eq!(round.checked, 2);
    assert_eq!(env.game(GUESS).current_round, 0);
    assert_eq!(env.game(GUESS).carry, 0);
    assert_error(env.draw(GUESS, 0), SoluckyError::RoundNotClosed);

    // Carol's guess is next. A hit, with odds 1 in 8.
    assert_ok(env.close(GUESS, 0));
    assert_eq!(env.round(GUESS, 0).sealed_count, 3);
    assert_ok(env.draw_where(GUESS, 0, |x| x % 8 == 0));
    let round = env.round(GUESS, 0);
    assert_eq!(round.status, RoundStatus::Drawn);
    assert_eq!(round.winning_index, 2);
    let pot = 3 * PRICE;
    assert_eq!(round.payout, payout_of(pot));
    assert_eq!(
        env.game(GUESS).carry,
        pot - payout_of(pot) - fee_of(pot, FEE_BPS)
    );

    // The next round is on sale at once.
    assert_eq!(env.game(GUESS).current_round, 1);
    assert_error(env.buy(&alice, GUESS, 0, 8), SoluckyError::WrongRound);
    assert_ok(env.buy(&alice, GUESS, 1, 7));

    assert_error(env.claim(GUESS, 0, 5), SoluckyError::NotWinningTicket);
    assert_ok(env.claim(GUESS, 0, 7));
    assert_eq!(
        env.chips(&carol.pubkey()),
        (CHIPS - PRICE + payout_of(pot), 0)
    );
    let round = env.round(GUESS, 0);
    assert_eq!(round.winner, carol.pubkey());
    assert_eq!(round.winning_number, 7);
    assert_eq!(
        env.balance(&round_pda(GUESS, 0)),
        env.rent(&round_pda(GUESS, 0))
    );
}

#[test]
fn a_guess_check_cannot_be_gamed() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    assert_code(
        env.close(GUESS, 0),
        u32::from(ErrorCode::AccountNotInitialized),
    );
    assert_ok(env.buy(&alice, GUESS, 0, 5));
    assert_ok(env.close(GUESS, 0));
    let target = env.round(GUESS, 0).target_slot;

    // Once the pinned slot's hash is out, the result is known: no more sales
    // until the draw lands.
    env.set_slot(target, &[target - 1]);
    assert_ok(env.buy(&bob, GUESS, 0, 6));
    env.set_slot(target + 1, &[target]);
    assert_error(env.buy(&bob, GUESS, 0, 9), SoluckyError::BatchSealed);

    // A pinned slot that expired is replaced, but the batch stays the same:
    // Bob's guess does not join it.
    let now = target + DRAW_WINDOW_SLOTS + 1;
    env.set_slot(now, &[now - 1, now - 2]);
    assert_error(env.draw(GUESS, 0), SoluckyError::RandomnessUnavailable);
    assert_ok(env.close(GUESS, 0));
    let round = env.round(GUESS, 0);
    assert_eq!(round.target_slot, now + DRAW_DELAY_SLOTS);
    assert_eq!((round.checked, round.sealed_count), (0, 1));

    assert_ok(env.draw_where(GUESS, 0, |x| guess_outcome(x, 0, 1, MAX_NUMBER).is_none()));
    assert_eq!(env.round(GUESS, 0).checked, 1);
    // Bob's guess is checked next; then there is nothing left to check.
    assert_ok(env.close(GUESS, 0));
    assert_ok(env.draw_where(GUESS, 0, |x| guess_outcome(x, 1, 2, MAX_NUMBER).is_none()));
    assert_error(env.close(GUESS, 0), SoluckyError::NothingToCheck);
}

#[test]
fn the_number_range_is_fixed_when_a_round_opens() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 1));

    env.set_max_number(1);
    // The open round keeps its range; new rounds get the new one.
    assert_ok(env.buy(&alice, DAILY, DAY, 99));
    assert_error(
        env.buy(&alice, HOURLY, HOUR, 2),
        SoluckyError::NumberOutOfRange,
    );

    // With every number of a Guess round tried, the check must hit.
    assert_ok(env.buy(&alice, GUESS, 0, 0));
    assert_ok(env.buy(&alice, GUESS, 0, 1));
    assert_error(env.buy(&alice, GUESS, 0, 2), SoluckyError::NumberOutOfRange);
    assert_ok(env.close(GUESS, 0));
    let target = env.round(GUESS, 0).target_slot;
    env.set_slot(target + 1, &[target]);
    assert_ok(env.draw(GUESS, 0));
    assert_eq!(env.round(GUESS, 0).status, RoundStatus::Drawn);
}

#[test]
fn tickets_can_be_closed_once_the_round_is_settled() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 1));
    assert_ok(env.buy(&bob, DAILY, DAY, 2));
    assert_error(
        env.close_ticket(DAILY, DAY, 1),
        SoluckyError::RoundNotSettled,
    );

    let winner = env.close_and_draw(DAILY, DAY);
    assert_error(
        env.close_ticket(DAILY, DAY, 1),
        SoluckyError::RoundNotSettled,
    );
    assert_ok(env.claim(DAILY, DAY, winner.number));

    // Anyone closes it; the rent goes back to the cashier, which paid it.
    let rent = env.balance(&ticket_pda(DAILY, DAY, 1));
    let (cashier, before) = (env.cashier_balance(), env.balance(&alice.pubkey()));
    assert_ok(env.close_ticket(DAILY, DAY, 1));
    assert_eq!(env.cashier_balance(), cashier + rent);
    assert_eq!(env.balance(&alice.pubkey()), before);
    assert!(env
        .svm
        .get_account(&ticket_pda(DAILY, DAY, 1))
        .is_none_or(|a| a.lamports == 0));
    assert!(env.close_ticket(DAILY, DAY, 1).is_err());
}

#[test]
fn a_skipped_slot_uses_the_next_produced_one() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 42));
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    let target = env.round(DAILY, DAY).target_slot;

    // The target slot and the one after it were skipped.
    env.set_slot(target + 5, &[target + 4, target + 2, target - 1]);
    assert_ok(env.draw(DAILY, DAY));
    let round = env.round(DAILY, DAY);
    let expected = randomness(
        &round,
        &round_pda(DAILY, DAY),
        target + 2,
        &slot_hash(target + 2),
    );
    assert_eq!(round.randomness, expected);
    assert_eq!(round.draw_slot, target + 2);
    assert_eq!(round.winning_number, 42);
}

#[test]
fn an_expired_slot_can_be_pinned_again() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 42));
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    let target = env.round(DAILY, DAY).target_slot;

    // Nobody drew in time: the sysvar no longer reaches the pinned slot.
    let now = target + DRAW_WINDOW_SLOTS + 1;
    env.set_slot(now, &[now - 1, now - 2]);
    assert_error(env.draw(DAILY, DAY), SoluckyError::RandomnessUnavailable);

    assert_ok(env.close(DAILY, DAY));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.status, RoundStatus::Closed);
    assert_eq!(round.target_slot, now + DRAW_DELAY_SLOTS);

    let target = round.target_slot;
    env.set_slot(target + 1, &[target, target - 1]);
    assert_ok(env.draw(DAILY, DAY));
    assert_ok(env.claim(DAILY, DAY, 42));
}

#[test]
fn a_readable_slot_cannot_be_pinned_again() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 42));
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    let target = env.round(DAILY, DAY).target_slot;

    // Past the nominal window, but SlotHashes still holds the pinned slot:
    // its result is known, so it must be drawn, not replaced.
    let now = target + DRAW_WINDOW_SLOTS + 11;
    env.set_slot(now, &[now - 1, target]);
    assert_error(env.close(DAILY, DAY), SoluckyError::DrawStillPossible);
    assert_ok(env.draw(DAILY, DAY));
}

#[test]
fn price_and_fee_changes_wait_for_the_next_round() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 1));

    let admin = env.admin.insecure_clone();
    assert_ok(env.set_game(&admin, DAILY, 2 * PRICE, 0));

    // Same day, same price.
    assert_ok(env.buy(&alice, DAILY, DAY, 2));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.pot, 2 * PRICE);
    assert_eq!(round.fee_bps, FEE_BPS);

    // The next day opens at the new price.
    env.set_time(i64::from(DAY + 1) * DAY_SECONDS + 60);
    assert_ok(env.buy(&alice, DAILY, DAY + 1, 1));
    let next = env.round(DAILY, DAY + 1);
    assert_eq!(next.ticket_price, 2 * PRICE);
    assert_eq!(next.pot, 2 * PRICE);
    assert_eq!(next.fee_bps, 0);
    // Other games keep their own price.
    assert_ok(env.buy(&alice, GUESS, 0, 1));
    assert_eq!(env.round(GUESS, 0).ticket_price, PRICE);

    // A zero fee: the whole 20% carries over.
    let winner = env.close_and_draw(DAILY, DAY + 1);
    let (chips, _) = env.chips(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY + 1, winner.number));
    assert_eq!(
        env.chips(&alice.pubkey()),
        (chips + payout_of(2 * PRICE), 0)
    );
    assert_eq!(env.round(DAILY, DAY + 1).fee, 0);
    assert_eq!(env.game(DAILY).carry, 2 * PRICE / 5);
}

#[test]
fn only_the_authority_can_update_the_config() {
    let mut env = Env::new();
    let stranger = env.player();
    assert_error(
        env.update(
            &stranger,
            ConfigUpdate {
                paused: Some(true),
                ..Default::default()
            },
        ),
        SoluckyError::Unauthorized,
    );

    let admin = env.admin.insecure_clone();
    assert_error(
        env.update(
            &admin,
            ConfigUpdate {
                max_number: Some(0),
                ..Default::default()
            },
        ),
        SoluckyError::InvalidMaxNumber,
    );

    // Hand over the authority.
    let next = env.player();
    let treasury = Keypair::new().pubkey();
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            authority: Some(next.pubkey()),
            treasury: Some(treasury),
            max_number: Some(99),
            ..Default::default()
        },
    ));
    let config = env.config();
    assert_eq!(config.authority, next.pubkey());
    assert_eq!(config.treasury, treasury);
    assert_eq!(config.max_number, 99);
    assert_error(
        env.update(&admin, ConfigUpdate::default()),
        SoluckyError::Unauthorized,
    );
    assert_error(
        env.set_game(&admin, DAILY, PRICE, FEE_BPS),
        SoluckyError::Unauthorized,
    );
    assert_error(
        env.set_cashier(&admin, DEFAULT_CHESTS),
        SoluckyError::Unauthorized,
    );
    assert_ok(env.update(&next, ConfigUpdate::default()));
    assert_ok(env.set_game(&next, DAILY, PRICE, FEE_BPS));
    assert_ok(env.set_cashier(&next, DEFAULT_CHESTS));
}

#[test]
fn buyers_never_pay_more_than_they_accepted() {
    let mut env = Env::new();
    let alice = env.player();
    let admin = env.admin.insecure_clone();
    // The price goes up before the round's first ticket opens it.
    assert_ok(env.set_game(&admin, HOURLY, 3 * PRICE, FEE_BPS));
    assert_error(
        env.buy_full(&alice, HOURLY, HOUR, 1, *b"ES", PRICE),
        SoluckyError::PriceChanged,
    );
    assert_ok(env.buy_full(&alice, HOURLY, HOUR, 1, *b"ES", 3 * PRICE));
    assert_eq!(env.round(HOURLY, HOUR).pot, 3 * PRICE);
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - 3 * PRICE, 0));
}

#[test]
fn a_full_lottery_round_stays_cheap_and_refuses_more_tickets() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 0));

    // Fill the round up to one ticket short of the cap with the even numbers
    // (the ticket accounts themselves do not matter to the round).
    let address = round_pda(DAILY, DAY);
    let mut account = env.svm.get_account(&address).unwrap();
    let mut round = env.round(DAILY, DAY);
    round.ticket_count = MAX_LOTTERY_TICKETS - 1;
    round.pot = u64::from(round.ticket_count) * PRICE;
    account.data.truncate(8 + Round::INIT_SPACE);
    round
        .try_serialize(&mut account.data.as_mut_slice())
        .unwrap();
    account
        .data
        .extend((0..round.ticket_count).flat_map(|i| (2 * i).to_le_bytes()));
    account.lamports = env
        .svm
        .minimum_balance_for_rent_exemption(account.data.len());
    env.svm.set_account(address, account).unwrap();

    // Number 1 goes second: almost the whole list moves.
    let meta = assert_ok(env.buy(&alice, DAILY, DAY, 1));
    println!(
        "buy into a full lottery round: {} CU",
        meta.compute_units_consumed
    );
    assert!(meta.compute_units_consumed < 150_000);
    assert_eq!(&env.numbers(DAILY, DAY)[..3], [0, 1, 2]);
    assert_eq!(env.balance(&address), env.rent(&address));
    assert_eq!(
        env.round(DAILY, DAY).pot,
        u64::from(MAX_LOTTERY_TICKETS) * PRICE
    );

    assert_error(env.buy(&alice, DAILY, DAY, 3), SoluckyError::RoundFull);
}

#[test]
fn many_numbers_sell_in_one_transaction() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let before = env.balance(&alice.pubkey());
    let cashier = env.cashier_balance();

    let meta = assert_ok(env.buy_many(&alice, None, DAILY, DAY, &[9, 3, 1_000, 5]));
    println!(
        "buy 4 numbers in a new round: {} CU",
        meta.compute_units_consumed
    );
    let round = env.round(DAILY, DAY);
    assert_eq!(round.ticket_count, 4);
    assert_eq!(round.pot, 4 * PRICE);
    assert_eq!(env.numbers(DAILY, DAY), [3, 5, 9, 1_000]);
    // Indexes follow the order the numbers were given in.
    for (index, number) in [9, 3, 1_000, 5].into_iter().enumerate() {
        let ticket = env.ticket(DAILY, DAY, number);
        assert_eq!(ticket.owner, alice.pubkey());
        assert_eq!(ticket.round, round_pda(DAILY, DAY));
        assert_eq!((ticket.number, ticket.index), (number, index as u32));
        assert_eq!(&ticket.country, b"FR");
    }

    // Alice paid the tickets in chips and one network fee; the cashier paid
    // every account's rent, and the round holds that alone.
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.balance(&ticket_pda(DAILY, DAY, 9));
    assert_eq!(env.balance(&round_pda(DAILY, DAY)), round_rent);
    assert_eq!(env.balance(&alice.pubkey()), before - TX_FEE);
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - 4 * PRICE, 0));
    assert_eq!(
        cashier - env.cashier_balance(),
        round_rent + 4 * ticket_rent
    );

    // Taken numbers and repeats are skipped; Bob pays for 4 and 7 only.
    let before = env.balance(&bob.pubkey());
    let cashier = env.cashier_balance();
    let rent_before = env.rent(&round_pda(DAILY, DAY));
    assert_ok(env.buy_many(&bob, None, DAILY, DAY, &[3, 4, 4, 9, 7]));
    let round = env.round(DAILY, DAY);
    assert_eq!(round.ticket_count, 6);
    assert_eq!(round.pot, 6 * PRICE);
    assert_eq!(env.numbers(DAILY, DAY), [3, 4, 5, 7, 9, 1_000]);
    assert_eq!(env.ticket(DAILY, DAY, 3).owner, alice.pubkey());
    assert_eq!(env.ticket(DAILY, DAY, 4).owner, bob.pubkey());
    assert_eq!(env.ticket(DAILY, DAY, 4).index, 4);
    assert_eq!(env.ticket(DAILY, DAY, 7).index, 5);
    let growth = env.rent(&round_pda(DAILY, DAY)) - rent_before;
    assert_eq!(env.balance(&bob.pubkey()), before - TX_FEE);
    assert_eq!(env.chips(&bob.pubkey()), (CHIPS - 2 * PRICE, 0));
    assert_eq!(cashier - env.cashier_balance(), 2 * ticket_rent + growth);
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY))
    );

    // Nothing left to buy: the transaction fails instead of charging nothing.
    assert_error(
        env.buy_many(&bob, None, DAILY, DAY, &[3, 4]),
        SoluckyError::AllTaken,
    );
    // Single and batch purchases share one list.
    assert_error(env.buy(&bob, DAILY, DAY, 5), SoluckyError::AllTaken);
    assert_ok(env.buy(&bob, DAILY, DAY, 6));
    assert_eq!(env.numbers(DAILY, DAY), [3, 4, 5, 6, 7, 9, 1_000]);
}

#[test]
fn batches_are_validated() {
    let mut env = Env::new();
    let carol = env.player();
    assert_error(
        env.buy_many(&carol, None, DAILY, DAY, &[]),
        SoluckyError::TicketsMismatch,
    );
    let one = [ticket_pda(DAILY, DAY, 1)];
    assert_error(
        env.buy_many_with(&carol, None, DAILY, DAY, &[1, 2], &one, u64::MAX),
        SoluckyError::TicketsMismatch,
    );
    let swapped = [ticket_pda(DAILY, DAY, 2), ticket_pda(DAILY, DAY, 1)];
    assert_error(
        env.buy_many_with(&carol, None, DAILY, DAY, &[1, 2], &swapped, u64::MAX),
        SoluckyError::WrongTicketAccount,
    );
    assert_error(
        env.buy_many(&carol, None, DAILY, DAY, &[1, MAX_NUMBER + 1]),
        SoluckyError::NumberOutOfRange,
    );
    assert_error(
        env.buy_many(&carol, None, DAILY, DAY + 1, &[1]),
        SoluckyError::WrongRound,
    );
    let tickets = [ticket_pda(DAILY, DAY, 1)];
    assert_error(
        env.buy_many_with(&carol, None, DAILY, DAY, &[1], &tickets, PRICE - 1),
        SoluckyError::PriceChanged,
    );
    // Another wallet's purse needs that wallet, or its browser key, to sign.
    let dave = env.player();
    assert_error(
        env.buy_many(&carol, Some(dave.pubkey()), DAILY, DAY, &[1]),
        SoluckyError::NotSessionKey,
    );
    assert_ok(env.buy_many(&carol, None, DAILY, DAY, &[1, 2]));
    assert_eq!(env.chips(&dave.pubkey()), (CHIPS, 0));
}

#[test]
fn twenty_numbers_fit_in_one_transaction() {
    let mut env = Env::new();
    env.compute_units = Some(1_400_000);
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 0));
    let numbers: Vec<u32> = (1..=24).map(|i| i * 100_000).collect();
    let meta = assert_ok(env.buy_many(&alice, None, DAILY, DAY, &numbers));
    println!(
        "buy 24 numbers in one transaction: {} CU",
        meta.compute_units_consumed
    );
    assert!(meta.compute_units_consumed < 600_000);
    assert_eq!(env.round(DAILY, DAY).ticket_count, 25);
    let mut expected = vec![0];
    expected.extend(&numbers);
    assert_eq!(env.numbers(DAILY, DAY), expected);
}

#[test]
fn a_batch_buys_guesses_too() {
    let mut env = Env::new();
    env.set_max_number(9);
    let alice = env.player();
    let bob = env.player();
    assert_ok(env.buy_many(&alice, None, GUESS, 0, &[4, 2]));
    assert_ok(env.buy(&bob, GUESS, 0, 9));
    assert_ok(env.close(GUESS, 0));
    // Sales go on while the batch waits for its check.
    assert_ok(env.buy_many(&bob, None, GUESS, 0, &[8, 2]));
    let round = env.round(GUESS, 0);
    assert_eq!((round.ticket_count, round.sealed_count), (4, 3));
    assert_eq!(env.ticket(GUESS, 0, 8).index, 3);
    // Guess rounds keep no list of numbers.
    assert_eq!(
        env.svm
            .get_account(&round_pda(GUESS, 0))
            .unwrap()
            .data
            .len(),
        8 + Round::INIT_SPACE
    );

    // Alice's first guess finds it.
    assert_ok(env.draw_where(GUESS, 0, |x| guess_outcome(x, 0, 3, 9) == Some(0)));
    assert_ok(env.claim(GUESS, 0, 4));
    assert_eq!(
        env.chips(&alice.pubkey()),
        (CHIPS - 2 * PRICE + payout_of(4 * PRICE), 0)
    );
}

#[test]
fn a_prefunded_ticket_address_still_sells() {
    let mut env = Env::new();
    let alice = env.player();
    // Someone sends lamports to the addresses of numbers 1 and 2 first: the
    // least an empty account can hold, and more than a ticket's rent.
    let empty = env.svm.minimum_balance_for_rent_exemption(0);
    env.svm.airdrop(&ticket_pda(DAILY, DAY, 1), empty).unwrap();
    env.svm.airdrop(&ticket_pda(DAILY, DAY, 2), SOL).unwrap();
    let cashier = env.cashier_balance();
    assert_ok(env.buy_many(&alice, None, DAILY, DAY, &[1, 3]));
    let ticket_rent = env.rent(&ticket_pda(DAILY, DAY, 3));
    assert_eq!(env.balance(&ticket_pda(DAILY, DAY, 1)), ticket_rent);
    assert_eq!(env.ticket(DAILY, DAY, 1).owner, alice.pubkey());
    // The cashier only paid what the ticket was short of.
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    assert_eq!(
        cashier - env.cashier_balance(),
        round_rent + 2 * ticket_rent - empty
    );

    // Her browser key buys a number someone overfunded: the cashier pays
    // nothing for it.
    let key = env.delegate(&alice);
    let cashier = env.cashier_balance();
    let growth = env.min_rent(8 + Round::INIT_SPACE + 16) - round_rent;
    assert_ok(env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[2, 4]));
    assert_eq!(env.balance(&ticket_pda(DAILY, DAY, 2)), SOL);
    assert_eq!(env.ticket(DAILY, DAY, 2).owner, alice.pubkey());
    assert_eq!(env.numbers(DAILY, DAY), [1, 2, 3, 4]);
    assert_eq!(cashier - env.cashier_balance(), ticket_rent + growth);
}

#[test]
fn a_browser_key_buys_for_its_owner_from_the_purse() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.give_chips(&alice.pubkey(), 4 * PRICE, PRICE);
    let key = env.wallet();
    let expires = env.now() + DAY_SECONDS;
    let before = env.balance(&alice.pubkey());
    assert_ok(env.set_delegate(&alice, key.pubkey(), expires));
    let purse = env.purse(&alice.pubkey());
    assert_eq!(
        (purse.owner, purse.delegate, purse.expires_at),
        (alice.pubkey(), key.pubkey(), expires)
    );
    assert_eq!(env.balance(&alice.pubkey()), before - TX_FEE);

    // The key opens the round and buys three numbers: Alice's purse pays,
    // bonus chips first, the cashier the rent, the key its network fee,
    // and Alice owns the tickets.
    let key_before = env.balance(&key.pubkey());
    let cashier = env.cashier_balance();
    assert_ok(env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[30, 10, 20]));
    assert_eq!(env.balance(&key.pubkey()), key_before - TX_FEE);
    assert_eq!(env.chips(&alice.pubkey()), (2 * PRICE, 0));
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.rent(&ticket_pda(DAILY, DAY, 10));
    assert_eq!(
        cashier - env.cashier_balance(),
        round_rent + 3 * ticket_rent
    );
    assert_eq!(env.round(DAILY, DAY).bonus, PRICE);
    for number in [10, 20, 30] {
        let ticket = env.ticket(DAILY, DAY, number);
        assert_eq!(ticket.owner, alice.pubkey());
        assert_eq!(env.balance(&ticket_pda(DAILY, DAY, number)), ticket_rent);
    }
    assert_eq!(env.numbers(DAILY, DAY), [10, 20, 30]);

    // In an open round, the key still pays nothing but the fee.
    let key_before = env.balance(&key.pubkey());
    assert_ok(env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[40]));
    assert_eq!(env.balance(&key.pubkey()), key_before - TX_FEE);

    // Another key cannot spend it.
    let mallory = env.player();
    assert_error(
        env.buy_many(&mallory, Some(alice.pubkey()), DAILY, DAY, &[50]),
        SoluckyError::NotSessionKey,
    );
    // The purse is the limit: one ticket's chips are left, not two.
    assert_error(
        env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[50, 60]),
        SoluckyError::NotEnoughChips,
    );

    // A ticket bought with the key wins for Alice, into her purse, in the
    // pot's mix of chips and bonus.
    let winner = env.close_and_draw(DAILY, DAY);
    assert_eq!(winner.owner, alice.pubkey());
    assert_ok(env.claim(DAILY, DAY, winner.number));
    let round = env.round(DAILY, DAY);
    let payout = payout_of(4 * PRICE);
    assert_eq!((round.payout, round.payout_bonus), (payout, payout / 4));
    assert_eq!(
        env.chips(&alice.pubkey()),
        (PRICE + payout - payout / 4, payout / 4)
    );
    // And the rent of its tickets goes back to the cashier.
    let cashier = env.cashier_balance();
    assert_ok(env.close_ticket(DAILY, DAY, 10));
    assert_eq!(env.cashier_balance(), cashier + ticket_rent);
}

#[test]
fn a_username_is_minted_once_and_its_owner_can_release_it() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();

    for name in ["ab", "lucky-pirate", "Lucky_Pirate", "a234567890123456"] {
        assert_error(
            env.claim_username(&alice, name),
            SoluckyError::InvalidUsername,
        );
    }

    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim_username(&alice, "lucky_pirate"));
    let minted: Username = env.fetch(&username_pda("lucky_pirate"));
    assert_eq!(minted.owner, alice.pubkey());
    assert_eq!(minted.name, "lucky_pirate");

    // Taken.
    assert!(env.claim_username(&bob, "lucky_pirate").is_err());

    // Only its owner frees it, and the rent goes back to them.
    assert_error(
        env.release_username(&bob, "lucky_pirate"),
        SoluckyError::Unauthorized,
    );
    assert_ok(env.release_username(&alice, "lucky_pirate"));
    assert_eq!(env.balance(&alice.pubkey()), before - 2 * TX_FEE);
    assert_ok(env.claim_username(&bob, "lucky_pirate"));
}

#[test]
fn a_browser_key_stops_on_time_and_its_owner_can_stop_it() {
    let mut env = Env::new();
    let alice = env.player();
    let key = env.wallet();
    let now = env.now();

    // Thirty days at most.
    assert_error(
        env.set_delegate(&alice, key.pubkey(), now + MAX_SESSION_SECONDS + 1),
        SoluckyError::InvalidSessionExpiry,
    );
    assert_ok(env.set_delegate(&alice, key.pubkey(), now + MAX_SESSION_SECONDS));
    assert_ok(env.set_delegate(&alice, key.pubkey(), now + HOUR_SECONDS));

    // Up to its end, the key plays; from then on, it cannot.
    env.set_time(now + HOUR_SECONDS - 1);
    assert_ok(env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[1]));
    env.set_time(now + HOUR_SECONDS);
    assert_error(
        env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[2]),
        SoluckyError::SessionExpired,
    );

    // Setting it again moves it to a new key and end; the old key is out.
    let other = env.wallet();
    assert_ok(env.set_delegate(&alice, other.pubkey(), now + 2 * HOUR_SECONDS));
    assert_error(
        env.buy_many(&key, Some(alice.pubkey()), DAILY, DAY, &[2]),
        SoluckyError::NotSessionKey,
    );
    assert_ok(env.buy_many(&other, Some(alice.pubkey()), DAILY, DAY, &[2]));

    // Nobody else sets it: a purse is found from its owner's key.
    let mallory = env.player();
    assert_ok(env.set_delegate(&mallory, mallory.pubkey(), now + 2 * HOUR_SECONDS));
    assert_eq!(env.purse(&alice.pubkey()).delegate, other.pubkey());
    let instruction = ix(
        instruction::SetDelegate {
            delegate: mallory.pubkey(),
            expires_at: now + 2 * HOUR_SECONDS,
        },
        accounts::SetDelegate {
            owner: mallory.pubkey(),
            purse: purse_pda(&alice.pubkey()),
            system_program: system_program::ID,
        },
    );
    assert_code(
        env.send(instruction, &mallory, &[]),
        u32::from(ErrorCode::ConstraintSeeds),
    );
    // And a key never sells: selling is its owner's.
    assert_code(
        env.sell_chips(&other, 1, 0),
        u32::from(ErrorCode::AccountNotInitialized),
    );
    assert_code(
        env.sell_chips_with(&other, purse_pda(&alice.pubkey()), 1, 0, SOL_USD_PRICE),
        u32::from(ErrorCode::ConstraintSeeds),
    );

    // A time already past stops it at once.
    assert_ok(env.set_delegate(&alice, other.pubkey(), now));
    assert_error(
        env.buy_many(&other, Some(alice.pubkey()), DAILY, DAY, &[3]),
        SoluckyError::SessionExpired,
    );
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - 2 * PRICE, 0));

    // Approving a key first opens the purse, its owner paying the rent.
    let dave = env.wallet();
    let before = env.balance(&dave.pubkey());
    let expires = env.now() + HOUR_SECONDS;
    assert_ok(env.set_delegate(&dave, key.pubkey(), expires));
    let purse = env.purse(&dave.pubkey());
    assert_eq!(
        (purse.owner, purse.delegate, purse.chips, purse.bonus),
        (dave.pubkey(), key.pubkey(), 0, 0)
    );
    assert_eq!(
        env.balance(&dave.pubkey()),
        before - TX_FEE - env.min_rent(8 + Purse::INIT_SPACE)
    );
}

#[test]
fn a_batch_into_a_crowded_round_stays_cheap() {
    let mut env = Env::new();
    env.compute_units = Some(1_400_000);
    let alice = env.player();
    assert_ok(env.buy(&alice, DAILY, DAY, 0));

    // Fill the round to 20 tickets short of the cap with the even numbers.
    let address = round_pda(DAILY, DAY);
    let mut account = env.svm.get_account(&address).unwrap();
    let mut round = env.round(DAILY, DAY);
    round.ticket_count = MAX_LOTTERY_TICKETS - 20;
    round.pot = u64::from(round.ticket_count) * PRICE;
    account.data.truncate(8 + Round::INIT_SPACE);
    round
        .try_serialize(&mut account.data.as_mut_slice())
        .unwrap();
    account
        .data
        .extend((0..round.ticket_count).flat_map(|i| (2 * i).to_le_bytes()));
    account.lamports = env
        .svm
        .minimum_balance_for_rent_exemption(account.data.len());
    env.svm.set_account(address, account).unwrap();

    // Twenty odd numbers spread over the list: every number moves once.
    let numbers: Vec<u32> = (0..20).map(|i| 100_001 * i * 2 + 1).collect();
    let meta = assert_ok(env.buy_many(&alice, None, DAILY, DAY, &numbers));
    println!(
        "buy 20 numbers into a full lottery round: {} CU",
        meta.compute_units_consumed
    );
    assert!(meta.compute_units_consumed < 400_000);
    let list = env.numbers(DAILY, DAY);
    assert_eq!(list.len(), MAX_LOTTERY_TICKETS as usize);
    assert!(list.windows(2).all(|pair| pair[0] < pair[1]));
    assert_eq!(&list[..3], [0, 1, 2]);
    assert_error(
        env.buy_many(&alice, None, DAILY, DAY, &[3]),
        SoluckyError::RoundFull,
    );
}

#[test]
fn the_roulette_takes_bets_every_minute_against_the_house() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    // The roulette takes stakes, not tickets.
    assert_error(
        env.buy(&alice, ROULETTE, MINUTE, 10),
        SoluckyError::InvalidGame,
    );
    assert_error(
        env.buy_many(&alice, None, ROULETTE, MINUTE, &[10]),
        SoluckyError::InvalidGame,
    );
    assert_error(env.bet(&alice, None, MINUTE, &[]), SoluckyError::InvalidBet);
    assert_error(
        env.bet(&alice, None, MINUTE, &[(1 << 100, PRICE)]),
        SoluckyError::InvalidBet,
    );
    assert_error(
        env.bet(&alice, None, MINUTE, &[(0, PRICE)]),
        SoluckyError::InvalidBet,
    );
    assert_error(
        env.bet(&alice, None, MINUTE, &[(1, PRICE), (2, 0)]),
        SoluckyError::InvalidBet,
    );
    assert_error(
        env.stake(&alice, MINUTE, 10, PRICE - 1),
        SoluckyError::BetTooLow,
    );
    assert_error(
        env.stake(&alice, MINUTE + 1, 10, PRICE),
        SoluckyError::WrongRound,
    );

    // The first bet opens the round: the cashier pays its rent, board
    // included, and the bet's, and pays Alice back what she fronted.
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
    assert_ok(env.stake(&alice, MINUTE, 10, PRICE));
    assert_eq!(env.balance(&alice.pubkey()), before - TX_FEE);
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - PRICE, 0));
    assert_eq!(cashier - env.cashier_balance(), round_rent + bet_rent);
    assert_eq!(env.balance(&round_pda(ROULETTE, MINUTE)), round_rent);
    assert_ok(env.stake(&bob, MINUTE, 80, PRICE));
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!(round.max_number, ROULETTE_MAX_NUMBER);
    assert_eq!((round.pot, round.ticket_count), (2 * PRICE, 2));

    // A number pays 95 times the stake at the tests' 5% edge. The jackpot
    // takes 1% of each bet and the bank the rest, holding the worst case:
    // one number's win.
    let win = odds_win(PRICE, 1, FEE_BPS).unwrap();
    assert_eq!(win, 95 * PRICE);
    let board = env.board(MINUTE);
    assert_eq!(
        (
            board.owed(10),
            board.owed(80),
            board.owed(11),
            board.worst()
        ),
        (win, win, 0, win)
    );
    assert_eq!(env.bet_of(MINUTE, &bob.pubkey()).wins[80], win);
    let slice = PRICE / 100;
    assert_eq!(
        (round.fee, env.game(ROULETTE).carry),
        (2 * slice, 2 * slice)
    );
    let bank = env.bank();
    assert_eq!((bank.chips, bank.held), (BANK + 2 * (PRICE - slice), win));
    assert_error(env.close(ROULETTE, MINUTE), SoluckyError::RoundNotOver);
    assert_error(
        env.close_bet(MINUTE, bob.pubkey()),
        SoluckyError::RoundNotDrawn,
    );

    // A minute later, the next round is on sale; the bank holds both.
    env.end_of(ROULETTE, MINUTE);
    assert_error(
        env.stake(&alice, MINUTE, 20, PRICE),
        SoluckyError::WrongRound,
    );
    assert_ok(env.stake(&alice, MINUTE + 1, 20, PRICE));
    assert_eq!(env.bank().held, 2 * win);

    // The ball stops on 10: Alice wins her odds.
    assert_ok(env.close(ROULETTE, MINUTE));
    assert_ok(env.draw_where(ROULETTE, MINUTE, |x| x % 100 == 10));
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!(
        (round.drawn_number, round.winning_number, round.payout),
        (10, 10, win)
    );
    assert_eq!(round.status, RoundStatus::Drawn);
    env.assert_balanced(ROULETTE);

    // Anyone sends the claim and the closes: the win goes to the winner's
    // purse, the bets' rent back to the cashier.
    assert_error(
        env.claim_bet(MINUTE, bob.pubkey()),
        SoluckyError::NotWinningBet,
    );
    assert_error(env.close_bet(MINUTE, alice.pubkey()), SoluckyError::BetWon);
    assert_error(
        env.claim_bet_to(MINUTE, alice.pubkey(), purse_pda(&bob.pubkey())),
        SoluckyError::WrongPurse,
    );
    let cashier = env.cashier_balance();
    assert_ok(env.close_bet(MINUTE, bob.pubkey()));
    assert_eq!(env.cashier_balance(), cashier + bet_rent);
    assert_ok(env.claim_bet(MINUTE, alice.pubkey()));
    assert_eq!(env.cashier_balance(), cashier + 2 * bet_rent);
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - 2 * PRICE + win, 0));
    assert_eq!(env.chips(&bob.pubkey()), (CHIPS - PRICE, 0));
    assert!(env.claim_bet(MINUTE, alice.pubkey()).is_err());
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!(round.status, RoundStatus::Settled);
    assert_eq!(
        (round.winner, round.winner_country),
        (alice.pubkey(), *b"PT")
    );
    assert_eq!(env.balance(&round_pda(ROULETTE, MINUTE)), round_rent);

    // The bank paid her from the stakes and its own chips, and now holds
    // the next round alone. No chip was made or lost on the way.
    let bank = env.bank();
    assert_eq!(
        (bank.chips, bank.held),
        (BANK + 3 * (PRICE - slice) - win, win)
    );
    let carry = env.game(ROULETTE).carry;
    assert_eq!(carry, 3 * slice);
    assert_eq!(
        env.chips(&alice.pubkey()).0 + env.chips(&bob.pubkey()).0 + bank.chips + carry,
        2 * CHIPS + BANK
    );
}

#[test]
fn every_winning_bet_is_paid_its_odds_and_the_last_claim_settles() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let carol = env.player();
    let odds = |stake| odds_win(stake, 1, FEE_BPS).unwrap();
    // Alice and Bob on 7, Bob in two bets; Carol's bigger stake on 50.
    assert_ok(env.stake(&alice, MINUTE, 7, 2 * PRICE));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE + 1));
    assert_ok(env.stake(&carol, MINUTE, 50, 5 * PRICE));
    let on_7 = odds(2 * PRICE) + odds(PRICE) + odds(PRICE + 1);
    let board = env.board(MINUTE);
    assert_eq!((board.owed(7), board.owed(50)), (on_7, odds(5 * PRICE)));
    // The worst case is Carol's number, not the sum of both.
    assert_eq!(board.worst(), odds(5 * PRICE));
    assert_eq!(env.bank().held, odds(5 * PRICE));

    // The ball stops on 7: the bank lets go of the rest.
    env.end_of(ROULETTE, MINUTE);
    assert_ok(env.close(ROULETTE, MINUTE));
    assert_ok(env.draw_where(ROULETTE, MINUTE, |x| x % 100 == 7));
    assert_eq!(env.round(ROULETTE, MINUTE).payout, on_7);
    assert_eq!(env.bank().held, on_7);
    assert_error(
        env.claim_bet(MINUTE, carol.pubkey()),
        SoluckyError::NotWinningBet,
    );
    let mut paid = 0;
    for (winner, win) in [
        (&alice, odds(2 * PRICE)),
        (&bob, odds(PRICE) + odds(PRICE + 1)),
    ] {
        assert_eq!(env.round(ROULETTE, MINUTE).status, RoundStatus::Drawn);
        assert_eq!(env.board(MINUTE).paid(), paid);
        let (chips, bonus) = env.chips(&winner.pubkey());
        assert_ok(env.claim_bet(MINUTE, winner.pubkey()));
        assert_eq!(env.chips(&winner.pubkey()), (chips + win, bonus));
        paid += win;
    }
    assert_eq!(env.round(ROULETTE, MINUTE).status, RoundStatus::Settled);
    assert_eq!(env.bank().held, 0);
    assert_ok(env.close_bet(MINUTE, carol.pubkey()));
    assert_eq!(
        env.balance(&round_pda(ROULETTE, MINUTE)),
        env.rent(&round_pda(ROULETTE, MINUTE))
    );
}

#[test]
fn a_colour_bet_stakes_once_and_pays_its_odds_on_each_of_its_numbers() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    // Red is the 50 odd numbers: one entry, one stake, one transaction.
    let red = mask((1..=ROULETTE_MAX_NUMBER).step_by(2));
    let (before, cashier) = (env.balance(&bob.pubkey()), env.cashier_balance());
    let meta = assert_ok(env.bet(&bob, None, MINUTE, &[(red, PRICE), (mask([0]), PRICE)]));
    println!("bet on red: {} CU", meta.compute_units_consumed);
    assert!(meta.compute_units_consumed < 200_000);
    let rents = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN) + env.min_rent(8 + Bet::INIT_SPACE);
    assert_eq!(env.balance(&bob.pubkey()), before - TX_FEE);
    assert_eq!(env.chips(&bob.pubkey()), (CHIPS - 2 * PRICE, 0));
    assert_eq!(cashier - env.cashier_balance(), rents);
    // 1.9 times on each red number, 95 times on 0.
    let on_red = odds_win(PRICE, 50, FEE_BPS).unwrap();
    let on_zero = odds_win(PRICE, 1, FEE_BPS).unwrap();
    assert_eq!(on_red, 190);
    let board = env.board(MINUTE);
    assert_eq!(
        (board.owed(99), board.owed(98), board.owed(0)),
        (on_red, 0, on_zero)
    );
    assert_eq!(env.round(ROULETTE, MINUTE).pot, 2 * PRICE);

    // A number on top of its colour adds up.
    assert_ok(env.stake(&alice, MINUTE, 3, PRICE));
    assert_eq!(env.board(MINUTE).owed(3), on_red + on_zero);
    assert_eq!(
        env.settle_roulette(MINUTE, |x| x % 100 == 3),
        [bob.pubkey(), alice.pubkey()]
    );
    assert_eq!(env.chips(&bob.pubkey()).0, CHIPS - 2 * PRICE + on_red);
    assert_eq!(env.chips(&alice.pubkey()).0, CHIPS - PRICE + on_zero);

    // A spin nobody wins is settled by its draw.
    let next = env.minute();
    assert_ok(env.bet(&bob, None, next, &[(red, PRICE)]));
    assert_ok(env.stake(&alice, next, 3, PRICE));
    assert_eq!(env.settle_roulette(next, |x| x % 100 == 4), []);
    let round = env.round(ROULETTE, next);
    assert_eq!((round.payout, round.status), (0, RoundStatus::Settled));
    assert_eq!(env.bank().held, 0);
    env.assert_balanced(ROULETTE);
}

#[test]
fn the_jackpot_grows_with_every_bet_and_a_hit_pays_its_winners_90_percent() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let carol = env.player();
    let funder = env.wallet();
    env.give_chips(&funder.pubkey(), 10_000, 0);
    assert_ok(env.fund_pot(&funder, ROULETTE, 10_000));
    let hits = |number: u64, hit: bool| {
        move |r: &[u8; 32]| {
            first_u64(r) % 100 == number && second_u64(r).is_multiple_of(1_440) == hit
        }
    };

    // 1% of every bet feeds it. A spin that misses it pays the odds alone.
    assert_ok(env.stake(&alice, MINUTE, 1, 10 * PRICE));
    assert_ok(env.stake(&bob, MINUTE, 1, 30 * PRICE));
    assert_ok(env.stake(&carol, MINUTE, 2, PRICE));
    assert_eq!(env.game(ROULETTE).carry, 10_000 + 41 * PRICE / 100);
    let winners = env.settle_roulette_bytes(MINUTE, hits(1, false));
    assert_eq!(winners, [alice.pubkey(), bob.pubkey()]);
    assert_eq!(env.board(MINUTE).jackpot(), (0, 0));

    // A spin that hits it with no winning bet leaves it whole.
    let next = env.minute();
    assert_ok(env.stake(&carol, next, 2, PRICE));
    let carry = env.game(ROULETTE).carry;
    assert_eq!(env.settle_roulette_bytes(next, hits(3, true)), []);
    assert_eq!(env.game(ROULETTE).carry, carry);

    // One with winning bets pays them 90% of it, by what they win; 10% stays.
    let next = env.minute();
    assert_ok(env.stake(&alice, next, 1, 10 * PRICE));
    assert_ok(env.stake(&bob, next, 1, 30 * PRICE));
    assert_ok(env.stake(&carol, next, 2, PRICE));
    let carry = env.game(ROULETTE).carry;
    let before = [&alice, &bob].map(|player| env.chips(&player.pubkey()).0);
    let winners = env.settle_roulette_bytes(next, hits(1, true));
    assert_eq!(winners, [alice.pubkey(), bob.pubkey()]);
    let jackpot = carry * 9 / 10;
    assert_eq!(env.board(next).jackpot(), (jackpot, 0));
    let wins = [10 * PRICE, 30 * PRICE].map(|stake| odds_win(stake, 1, FEE_BPS).unwrap());
    assert_eq!(env.round(ROULETTE, next).payout, wins[0] + wins[1]);
    // Alice wins a quarter of the odds, so a quarter of the jackpot; Bob
    // the rest, rounding included.
    let shares = [jackpot / 4, jackpot - jackpot / 4];
    for (i, player) in [&alice, &bob].into_iter().enumerate() {
        assert_eq!(
            env.chips(&player.pubkey()).0,
            before[i] + wins[i] + shares[i]
        );
    }
    assert_eq!(env.game(ROULETTE).carry, carry - jackpot);
    env.assert_balanced(ROULETTE);
}

#[test]
fn the_bank_never_owes_more_than_a_tenth_of_its_chips() {
    let mut env = Env::new();
    let alice = env.player();
    // A number pays 95 times: 11,000 on one is more than a tenth of the bank
    // with the stake in it, 10,000 is not.
    assert_error(
        env.stake(&alice, MINUTE, 7, 11_000),
        SoluckyError::BankLimit,
    );
    assert_ok(env.stake(&alice, MINUTE, 7, 10_000));
    // On another number it only adds its stake: the worst case is one
    // number. On the same one it adds up.
    assert_ok(env.stake(&alice, MINUTE, 8, 10_000));
    assert_eq!(env.bank().held, 950_000);
    assert_error(env.stake(&alice, MINUTE, 7, 1_000), SoluckyError::BankLimit);

    // Anyone can add chips to the bank, never bonus; then it covers more.
    let funder = env.wallet();
    env.give_chips(&funder.pubkey(), 1_000_000, 500);
    assert_ok(env.fund_bank(&funder, 1_000_000));
    assert_eq!(env.chips(&funder.pubkey()), (0, 500));
    assert_error(env.fund_bank(&funder, 1), SoluckyError::NotEnoughChips);
    assert_ok(env.stake(&alice, MINUTE, 7, 1_000));
    assert_eq!(env.bank().held, 1_045_000);

    // The draw lets go of all the spin does not owe; the bank keeps the
    // stakes less the jackpot's 1%.
    assert_eq!(env.settle_roulette(MINUTE, |x| x % 100 == 9), []);
    let bank = env.bank();
    assert_eq!(
        (bank.chips, bank.held),
        (BANK + 1_000_000 + 21_000 - 210, 0)
    );
}

#[test]
fn the_authority_takes_the_bank_s_winnings_but_never_what_its_bets_need() {
    let mut env = Env::new();
    let alice = env.player();
    let admin = env.admin.insecure_clone();
    // 10,000 on 7 pays 950,000: the bank holds it, so it keeps ten times that.
    assert_ok(env.stake(&alice, MINUTE, 7, 10_000));
    let bank = env.bank();
    assert_eq!(bank.held, 950_000);
    let spare = bank.chips - 9_500_000;

    // Only the authority, and never into what the bets need.
    assert_error(env.withdraw_bank(&alice, 1), SoluckyError::Unauthorized);
    assert_error(env.withdraw_bank(&admin, spare + 1), SoluckyError::BankHeld);
    let before = env.chips(&admin.pubkey());
    assert_ok(env.withdraw_bank(&admin, spare));
    assert_eq!(env.chips(&admin.pubkey()), (before.0 + spare, before.1));
    assert_eq!(env.bank().chips, 9_500_000);

    // Once the spin has let go of what it held (the stake was the bank's
    // from the bet), all of it can go.
    assert_eq!(env.settle_roulette(MINUTE, |x| x % 100 != 7), []);
    let left = env.bank().chips;
    assert_eq!((left, env.bank().held), (9_500_000, 0));
    assert_error(env.withdraw_bank(&admin, left + 1), SoluckyError::BankHeld);
    assert_ok(env.withdraw_bank(&admin, left));
    assert_eq!(env.bank().chips, 0);
}

#[test]
fn bonus_chips_win_in_bonus_and_never_reach_the_bank() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.give_chips(&alice.pubkey(), PRICE, 3 * PRICE);
    // Bonus chips go first: her first bet is all bonus, and only feeds the
    // jackpot its share.
    assert_ok(env.stake(&alice, MINUTE, 5, 2 * PRICE));
    assert_eq!(env.chips(&alice.pubkey()), (PRICE, PRICE));
    assert_eq!(env.bank().chips, BANK);
    let game = env.game(ROULETTE);
    assert_eq!((game.carry, game.carry_bonus), (2, 2));
    // Her second is half bonus.
    assert_ok(env.stake(&alice, MINUTE, 5, 2 * PRICE));
    assert_eq!(env.chips(&alice.pubkey()), (0, 0));
    let bet = env.bet_of(MINUTE, &alice.pubkey());
    assert_eq!((bet.staked, bet.bonus), (4 * PRICE, 3 * PRICE));
    let game = env.game(ROULETTE);
    assert_eq!((game.carry, game.carry_bonus), (4, 3));
    assert_eq!(env.bank().chips, BANK + PRICE - 1);

    // She wins 95 times her stakes, three quarters of it in bonus: the bank
    // pays the chips.
    assert_eq!(
        env.settle_roulette(MINUTE, |x| x % 100 == 5),
        [alice.pubkey()]
    );
    let win = odds_win(4 * PRICE, 1, FEE_BPS).unwrap();
    let bonus = win * 3 / 4;
    assert_eq!(env.chips(&alice.pubkey()), (win - bonus, bonus));
    assert_eq!(env.bank().chips, BANK + PRICE - 1 - (win - bonus));
}

#[test]
fn only_settled_roulette_rounds_are_pruned() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let carol = env.player();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    // The other games keep their records.
    assert_ok(env.buy(&alice, HOURLY, HOUR, 1));
    env.settle(HOURLY, HOUR);
    env.set_time(env.now() + 2 * PRUNE_DELAY_SECONDS);
    assert_error(env.prune(HOURLY, HOUR), SoluckyError::NotPrunable);

    let minute = env.minute();
    assert_ok(env.stake(&alice, minute, 1, PRICE));
    assert_ok(env.stake(&bob, minute, 1, 2 * PRICE));
    assert_ok(env.stake(&carol, minute, 2, PRICE));
    assert_error(env.prune(ROULETTE, minute), SoluckyError::RoundNotSettled);
    env.end_of(ROULETTE, minute);
    assert_ok(env.close(ROULETTE, minute));
    assert_ok(env.draw_where(ROULETTE, minute, |x| x % 100 == 1));
    let ends = i64::from(minute + 1) * MINUTE_SECONDS;
    env.set_time(ends + PRUNE_DELAY_SECONDS);
    assert_error(env.prune(ROULETTE, minute), SoluckyError::RoundNotSettled);
    assert_ok(env.claim_bet(minute, bob.pubkey()));
    assert_error(env.prune(ROULETTE, minute), SoluckyError::RoundNotSettled);
    assert_ok(env.claim_bet(minute, alice.pubkey()));

    // The record stays an hour after the round ends; then its rent goes
    // back to the cashier.
    env.set_time(ends + PRUNE_DELAY_SECONDS - 1);
    assert_error(env.prune(ROULETTE, minute), SoluckyError::PruneTooEarly);
    env.set_time(ends + PRUNE_DELAY_SECONDS);
    let cashier = env.cashier_balance();
    assert_ok(env.prune(ROULETTE, minute));
    assert_eq!(env.balance(&round_pda(ROULETTE, minute)), 0);
    assert_eq!(env.cashier_balance(), cashier + round_rent);
    assert!(env.prune(ROULETTE, minute).is_err());
    env.assert_balanced(ROULETTE);

    // A bet that lost still gives its rent back to the cashier, even after
    // someone sends lamports to the round's old address.
    env.svm.airdrop(&round_pda(ROULETTE, minute), SOL).unwrap();
    let cashier = env.cashier_balance();
    assert_ok(env.close_bet(minute, carol.pubkey()));
    assert_eq!(
        env.cashier_balance(),
        cashier + env.min_rent(8 + Bet::INIT_SPACE)
    );
}

#[test]
fn every_minute_spins_even_when_nobody_bets() {
    let mut env = Env::new();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let minute = env.minute();
    // Only the minute on sale opens.
    assert_error(env.open_round(minute + 1), SoluckyError::WrongRound);
    assert_error(env.open_round(minute - 1), SoluckyError::WrongRound);
    // Nor a new one while the games are paused.
    env.pause(true);
    assert_error(env.open_round(minute), SoluckyError::Paused);
    env.pause(false);

    // The crank opens it and only spends network fees: the cashier pays its
    // rent, board included.
    let cranker = env.cranker.pubkey();
    let (before, cashier) = (env.balance(&cranker), env.cashier_balance());
    assert_ok(env.open_round(minute));
    assert_eq!(env.balance(&cranker), before - TX_FEE);
    assert_eq!(cashier - env.cashier_balance(), round_rent);
    assert_eq!(env.balance(&round_pda(ROULETTE, minute)), round_rent);
    let round = env.round(ROULETTE, minute);
    assert!(round.status == RoundStatus::Open);
    assert_eq!((round.ticket_count, round.pot), (0, 0));
    // Opening it again changes nothing.
    let cashier = env.cashier_balance();
    assert_ok(env.open_round(minute));
    assert_eq!(env.cashier_balance(), cashier);

    // Nobody bets: the ball stops all the same, nothing is paid, the jackpot
    // stays, and the round is settled at its draw.
    let carry = env.game(ROULETTE).carry;
    env.end_of(ROULETTE, minute);
    assert_ok(env.close(ROULETTE, minute));
    assert_ok(env.draw_where(ROULETTE, minute, |_| true));
    let round = env.round(ROULETTE, minute);
    assert!(round.status == RoundStatus::Settled);
    assert_eq!(
        (round.payout, round.winning_number),
        (0, round.drawn_number)
    );
    assert!(round.drawn_number < 100);
    assert_eq!(env.game(ROULETTE).carry, carry);
    assert_eq!(env.bank().held, 0);

    // An hour after it ends, its rent goes back to the cashier.
    env.set_time(i64::from(minute + 1) * MINUTE_SECONDS + PRUNE_DELAY_SECONDS);
    let cashier = env.cashier_balance();
    assert_ok(env.prune(ROULETTE, minute));
    assert_eq!(env.cashier_balance(), cashier + round_rent);
    env.assert_balanced(ROULETTE);
}

#[test]
fn bets_join_the_round_the_crank_opened_and_the_crank_leaves_a_bet_s_round_alone() {
    let mut env = Env::new();
    let alice = env.player();
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    let minute = env.minute();
    assert_ok(env.open_round(minute));
    // The round is paid for: a bet only costs the cashier its own rent.
    let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
    assert_ok(env.stake(&alice, minute, 7, PRICE));
    assert_eq!(env.balance(&alice.pubkey()), before - TX_FEE);
    assert_eq!(cashier - env.cashier_balance(), bet_rent);
    let round = env.round(ROULETTE, minute);
    assert_eq!((round.ticket_count, round.pot), (1, PRICE));
    // The ball stops on 7.
    assert_eq!(
        env.settle_roulette(minute, |x| x % 100 == 7),
        [alice.pubkey()]
    );

    // A bet opened the next minute first: the crank's open leaves it as it is.
    let next = env.minute();
    assert_ok(env.stake(&alice, next, 8, PRICE));
    let (round, cashier) = (env.round(ROULETTE, next), env.cashier_balance());
    assert_ok(env.open_round(next));
    assert_eq!(env.round(ROULETTE, next).entropy, round.entropy);
    assert_eq!(env.round(ROULETTE, next).pot, PRICE);
    assert_eq!(env.cashier_balance(), cashier);
    assert_eq!(
        env.board(next).owed(8),
        odds_win(PRICE, 1, FEE_BPS).unwrap()
    );
}

#[test]
fn a_browser_key_bets_for_its_owner_and_only_spends_network_fees() {
    let mut env = Env::new();
    let alice = env.player();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    let key = env.delegate(&alice);

    // The key opens the round: Alice's purse pays the stakes, the cashier
    // the rent, and the key gets back what it fronted.
    let (key_before, cashier) = (env.balance(&key.pubkey()), env.cashier_balance());
    assert_ok(env.bet(
        &key,
        Some(alice.pubkey()),
        MINUTE,
        &[(mask([5, 50]), PRICE)],
    ));
    assert_eq!(env.balance(&key.pubkey()), key_before - TX_FEE);
    assert_eq!(cashier - env.cashier_balance(), round_rent + bet_rent);
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - PRICE, 0));
    let split = odds_win(PRICE, 2, FEE_BPS).unwrap();
    let bet = env.bet_of(MINUTE, &alice.pubkey());
    assert_eq!((bet.owner, bet.wins[50]), (alice.pubkey(), split));
    // A second bet adds to the same account.
    let cashier = env.cashier_balance();
    assert_ok(env.bet(&key, Some(alice.pubkey()), MINUTE, &[(mask([5]), PRICE)]));
    assert_eq!(env.cashier_balance(), cashier);
    let on_5 = split + odds_win(PRICE, 1, FEE_BPS).unwrap();
    assert_eq!(env.bet_of(MINUTE, &alice.pubkey()).wins[5], on_5);
    // The ball stops on 5.
    assert_eq!(
        env.settle_roulette(MINUTE, |x| x % 100 == 5),
        [alice.pubkey()]
    );
    assert_eq!(env.chips(&alice.pubkey()), (CHIPS - 2 * PRICE + on_5, 0));

    // Another wallet's key cannot spend Alice's chips.
    let mallory = env.player();
    let next = env.minute();
    assert_error(
        env.bet(&mallory, Some(alice.pubkey()), next, &[(mask([5]), PRICE)]),
        SoluckyError::NotSessionKey,
    );
    // Nor her key once its day is over.
    env.set_time(env.now() + DAY_SECONDS);
    let next = env.minute();
    assert_error(
        env.bet(&key, Some(alice.pubkey()), next, &[(mask([5]), PRICE)]),
        SoluckyError::SessionExpired,
    );
}

#[test]
fn prefunded_roulette_addresses_still_open_and_the_cashier_breaks_even() {
    let mut env = Env::new();
    let alice = env.player();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let base_rent = env.min_rent(8 + Round::INIT_SPACE);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);

    // Someone sends lamports to a round's address, and to a bet's, before
    // they open. The bet only needs the rest of its rent; the opener fronts
    // what the round's fields still need, and is paid back their rent.
    env.svm
        .airdrop(&round_pda(ROULETTE, MINUTE), round_rent / 2)
        .unwrap();
    env.svm
        .airdrop(&bet_pda(MINUTE, &alice.pubkey()), bet_rent / 2)
        .unwrap();
    let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
    assert_ok(env.stake(&alice, MINUTE, 2, PRICE));
    let fronted = base_rent.saturating_sub(round_rent / 2);
    assert_eq!(
        env.balance(&alice.pubkey()),
        before - TX_FEE - fronted + base_rent
    );
    let paid = round_rent + bet_rent - bet_rent / 2;
    assert_eq!(cashier - env.cashier_balance(), paid);
    env.assert_balanced(ROULETTE);

    // The bet's close and the round's prune give the cashier all they hold.
    env.settle_roulette(MINUTE, |_| true);
    env.set_time(env.now() + PRUNE_DELAY_SECONDS);
    let held = env.balance(&round_pda(ROULETTE, MINUTE));
    assert!(held >= round_rent);
    assert_ok(env.prune(ROULETTE, MINUTE));
    assert_eq!(env.cashier_balance(), cashier - paid + bet_rent + held);
    assert!(env.cashier_balance() > cashier);
    env.assert_balanced(ROULETTE);
}

#[test]
fn each_chest_costs_its_dollars_at_the_bid_and_gives_its_discount_as_bonus() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.svm.airdrop(&alice.pubkey(), 200 * SOL).unwrap();
    // At $60.00 ± $0.30 a SOL the cashier sells at the bid, $59.70, rounding up.
    let costs = [
        (0, 1_675_042),
        (1, 16_750_419),
        (2, 150_753_769),
        (3, 1_340_033_501),
        (7, 6_281_407_036),
        (4, 11_725_293_133),
        (8, 54_438_860_972),
        (5, 100_502_512_563),
    ];
    let purse_rent = env.min_rent(8 + Purse::INIT_SPACE);
    let (mut chips, mut bonus) = (0, 0);
    for (chest, cost) in costs {
        // Never more than the buyer accepted.
        assert_error(
            env.buy_chest_with(&alice, chest as u8, cost - 1, SOL_USD_PRICE),
            SoluckyError::PriceChanged,
        );
        let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
        assert_ok(env.buy_chest_with(&alice, chest as u8, cost, SOL_USD_PRICE));
        // The first chest opens the purse, its owner paying the rent.
        let rent = if chest == 0 { purse_rent } else { 0 };
        assert_eq!(env.balance(&alice.pubkey()), before - cost - rent - TX_FEE);
        assert_eq!(env.cashier_balance(), cashier + cost);
        // The dollars paid are chips; the discount, bonus chips.
        chips += CHEST_CASH[chest];
        bonus += CHEST_CHIPS[chest] - CHEST_CASH[chest];
        assert_eq!(env.chips(&alice.pubkey()), (chips, bonus));
    }
    assert_eq!((chips, bonus), (1_041_510, 619_600));
    let purse = env.purse(&alice.pubkey());
    assert_eq!(
        (purse.owner, purse.delegate, purse.expires_at),
        (alice.pubkey(), Pubkey::default(), 0)
    );
}

#[test]
fn the_premium_chest_is_sold_only_while_the_admin_opens_it() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.svm.airdrop(&alice.pubkey(), 1_000 * SOL).unwrap();
    let admin = env.admin.insecure_clone();
    let cashier: Cashier = env.fetch(&cashier_pda());
    assert_eq!(cashier.chests, DEFAULT_CHESTS);
    assert_error(env.buy_chest(&alice, 6), SoluckyError::ChestNotOnSale);

    let stranger = env.player();
    assert_error(
        env.set_cashier(&stranger, u16::MAX),
        SoluckyError::Unauthorized,
    );
    // Every bit set: there are nine chests all the same.
    assert_ok(env.set_cashier(&admin, u16::MAX));
    assert_error(env.buy_chest(&alice, 9), SoluckyError::ChestNotOnSale);

    // Ten million chips for the dollars of half as many.
    let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
    assert_ok(env.buy_chest(&alice, 6));
    let cost = 837_520_938_024;
    let purse_rent = env.min_rent(8 + Purse::INIT_SPACE);
    assert_eq!(
        env.balance(&alice.pubkey()),
        before - cost - purse_rent - TX_FEE
    );
    assert_eq!(env.cashier_balance(), cashier + cost);
    assert_eq!(env.chips(&alice.pubkey()), (5_000_000, 5_000_000));

    // Any chest closes the same way.
    assert_ok(env.set_cashier(&admin, DEFAULT_CHESTS & !1));
    assert_error(env.buy_chest(&alice, 6), SoluckyError::ChestNotOnSale);
    assert_error(env.buy_chest(&alice, 0), SoluckyError::ChestNotOnSale);
    assert_ok(env.buy_chest(&alice, 1));
}

#[test]
fn a_cashier_opened_with_seven_chests_widens_and_keeps_those_on_sale() {
    let mut env = Env::new();
    let admin = env.admin.insecure_clone();
    let alice = env.wallet();
    env.svm.airdrop(&alice.pubkey(), 200 * SOL).unwrap();
    // The cashier as the first chips release wrote it: its chests in a byte, then its bump.
    let mut account = env.svm.get_account(&cashier_pda()).unwrap();
    let bump = account.data[10];
    account.data = [Cashier::DISCRIMINATOR, &[0b0011_1111, bump][..]].concat();
    env.svm.set_account(cashier_pda(), account).unwrap();
    // Until it widens, it no longer reads.
    assert!(env.buy_chest(&alice, 1).is_err());

    let stranger = env.player();
    assert_error(env.widen_cashier(&stranger), SoluckyError::Unauthorized);
    let before = env.cashier_balance();
    assert_ok(env.widen_cashier(&admin));
    let cashier: Cashier = env.fetch(&cashier_pda());
    assert_eq!((cashier.chests, cashier.bump), (0b0011_1111, bump));
    assert_eq!(
        env.svm.get_account(&cashier_pda()).unwrap().data.len(),
        8 + Cashier::INIT_SPACE
    );
    // Its own lamports paid the byte's rent.
    assert_eq!(env.cashier_balance(), before);
    // Twice is the same as once.
    assert_ok(env.widen_cashier(&admin));
    assert_eq!(env.fetch::<Cashier>(&cashier_pda()).chests, 0b0011_1111);

    // The chests on sale sell; the new ones wait for the authority.
    assert_ok(env.buy_chest(&alice, 1));
    assert_error(env.buy_chest(&alice, 7), SoluckyError::ChestNotOnSale);
    assert_ok(env.set_cashier(&admin, DEFAULT_CHESTS));
    assert_ok(env.buy_chest(&alice, 7));
    assert_eq!(env.chips(&alice.pubkey()), (100 + 37_500, 12_500));
}

#[test]
fn the_cashier_only_trusts_a_fresh_verified_sol_usd_price() {
    let mut env = Env::new();
    let alice = env.player();
    let now = env.now();

    // Two minutes old at most.
    env.post_price(now - PRICE_MAX_AGE_SECONDS - 1);
    assert_error(env.buy_chest(&alice, 0), SoluckyError::PriceStale);
    assert_error(env.sell_chips(&alice, PRICE, 0), SoluckyError::PriceStale);
    env.post_price(now - PRICE_MAX_AGE_SECONDS);
    assert_ok(env.buy_chest(&alice, 0));

    // No wider than 2% of the price, and the bid is the price less that.
    env.set_price(6_000_000_000, 120_000_001, -8);
    assert_error(env.buy_chest(&alice, 0), SoluckyError::PriceUncertain);
    assert_error(
        env.sell_chips(&alice, PRICE, 0),
        SoluckyError::PriceUncertain,
    );
    env.set_price(6_000_000_000, 120_000_000, -8);
    assert_error(
        env.buy_chest_with(&alice, 0, 1_700_680, SOL_USD_PRICE),
        SoluckyError::PriceChanged,
    );
    assert_ok(env.buy_chest_with(&alice, 0, 1_700_681, SOL_USD_PRICE));

    // A positive price, at an exponent the cashier can scale; the same price
    // at another exponent costs the same.
    for (price, exponent) in [(0, -8), (-6_000_000_000, -8), (60, 1), (60, -13)] {
        env.set_price(price, 0, exponent);
        assert_error(env.buy_chest(&alice, 0), SoluckyError::BadPrice);
    }
    env.set_price(60_000_000_000_000, 300_000_000_000, -12);
    assert_error(
        env.buy_chest_with(&alice, 0, 1_675_041, SOL_USD_PRICE),
        SoluckyError::PriceChanged,
    );
    assert_ok(env.buy_chest_with(&alice, 0, 1_675_042, SOL_USD_PRICE));
    env.set_price(60, 0, 0);
    assert_ok(env.buy_chest_with(&alice, 0, 1_666_667, SOL_USD_PRICE));

    let (price, conf, exponent) = SOL_PRICE;
    env.set_price(price, conf, exponent);
    let good = env.price_update(env.now());
    // Only the SOL/USD feed.
    let mut other_feed = good.clone();
    other_feed[41] ^= 1;
    env.put(SOL_USD_PRICE, PYTH_RECEIVER, other_feed);
    assert_error(env.buy_chest(&alice, 0), SoluckyError::BadPrice);
    // Only an update the receiver verified in full: a partial one carries
    // its signature count after the level.
    let mut partial = good.clone();
    partial[40] = 0;
    partial.insert(41, 13);
    env.put(SOL_USD_PRICE, PYTH_RECEIVER, partial);
    assert_error(env.buy_chest(&alice, 0), SoluckyError::BadPrice);
    // Only an account Pyth's receiver holds, whole.
    env.put(SOL_USD_PRICE, Keypair::new().pubkey(), good.clone());
    assert_error(env.buy_chest(&alice, 0), SoluckyError::BadPrice);
    env.put(SOL_USD_PRICE, PYTH_RECEIVER, good[..100].to_vec());
    assert_error(env.buy_chest(&alice, 0), SoluckyError::BadPrice);
    // Only the SOL/USD price account, even if another holds the same bytes.
    let copy = Keypair::new().pubkey();
    env.put(copy, PYTH_RECEIVER, good.clone());
    env.put(SOL_USD_PRICE, PYTH_RECEIVER, good);
    assert_code(
        env.buy_chest_with(&alice, 0, u64::MAX, copy),
        ErrorCode::ConstraintAddress.into(),
    );
    assert_code(
        env.sell_chips_with(&alice, purse_pda(&alice.pubkey()), PRICE, 0, copy),
        ErrorCode::ConstraintAddress.into(),
    );
    assert_ok(env.buy_chest(&alice, 0));
    assert_ok(env.sell_chips(&alice, PRICE, 0));
}

#[test]
fn selling_pays_ninety_percent_at_the_ask_and_never_bonus() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.give_chips(&alice.pubkey(), 1_000, 500);

    // At $60.00 ± $0.30 a SOL the cashier buys at the ask, $60.30, less its
    // tenth, rounding down: 100 chips are 14,925,373 lamports.
    assert_error(
        env.sell_chips(&alice, PRICE, 14_925_374),
        SoluckyError::PriceChanged,
    );
    let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());
    assert_ok(env.sell_chips(&alice, PRICE, 14_925_373));
    assert_eq!(env.balance(&alice.pubkey()), before + 14_925_373 - TX_FEE);
    assert_eq!(env.cashier_balance(), cashier - 14_925_373);
    assert_eq!(env.chips(&alice.pubkey()), (900, 500));

    // Bonus chips are never sold, and nothing is no sale.
    assert_error(env.sell_chips(&alice, 901, 0), SoluckyError::NotEnoughChips);
    assert_error(env.sell_chips(&alice, 0, 0), SoluckyError::NotEnoughChips);

    // The cashier pays out of what it holds above its rent.
    let admin = env.admin.insecure_clone();
    let spare = env.cashier_balance() - env.rent(&cashier_pda());
    assert_ok(env.withdraw_cashier(&admin, spare - 1_000_000));
    assert_error(env.sell_chips(&alice, 900, 0), SoluckyError::CashierLow);
    assert_ok(env.sell_chips(&alice, 6, 895_522));
    assert_eq!(env.chips(&alice.pubkey()), (894, 500));
    assert_eq!(
        env.cashier_balance(),
        env.rent(&cashier_pda()) + 1_000_000 - 895_522
    );
}

#[test]
fn a_pause_stops_chip_sales_but_never_the_buyback() {
    let mut env = Env::new();
    let alice = env.wallet();
    assert_ok(env.buy_chest(&alice, 1));
    env.pause(true);
    assert_error(env.buy_chest(&alice, 1), SoluckyError::Paused);
    assert_ok(env.sell_chips(&alice, PRICE, 0));
    env.pause(false);
    assert_ok(env.buy_chest(&alice, 1));
    assert_eq!(env.chips(&alice.pubkey()), (PRICE, 0));
}

#[test]
fn the_cashier_pays_out_to_the_treasury_and_keeps_its_rent() {
    let mut env = Env::new();
    let admin = env.admin.insecure_clone();
    let stranger = env.player();
    let treasury = env.treasury;
    assert_error(
        env.withdraw_cashier_to(&stranger, treasury, SOL),
        SoluckyError::Unauthorized,
    );
    assert_code(
        env.withdraw_cashier_to(&admin, stranger.pubkey(), SOL),
        ErrorCode::ConstraintAddress.into(),
    );

    let spare = env.cashier_balance() - env.rent(&cashier_pda());
    assert_error(
        env.withdraw_cashier(&admin, spare + 1),
        SoluckyError::CashierLow,
    );
    let before = env.balance(&treasury);
    assert_ok(env.withdraw_cashier(&admin, spare));
    assert_eq!(env.balance(&treasury), before + spare);
    assert_eq!(env.cashier_balance(), env.rent(&cashier_pda()));

    // An empty cashier fronts no rent: the games wait for it.
    let alice = env.player();
    assert_error(env.buy(&alice, DAILY, DAY, 1), SoluckyError::CashierLow);
    assert_error(
        env.stake(&alice, MINUTE, 1, PRICE),
        SoluckyError::CashierLow,
    );
    // Chips sold fill it again.
    assert_ok(env.buy_chest(&alice, 3));
    assert_ok(env.buy(&alice, DAILY, DAY, 1));
    assert_ok(env.stake(&alice, MINUTE, 1, PRICE));
}

#[test]
fn bonus_chips_only_ever_win_back_bonus_chips() {
    let mut env = Env::new();
    let alice = env.wallet();
    env.give_chips(&alice.pubkey(), 0, 10 * PRICE);

    // Alone in a round with bonus chips, the pot is all bonus...
    assert_ok(env.buy_many(&alice, None, DAILY, DAY, &[1, 2]));
    assert_eq!(env.round(DAILY, DAY).bonus, 2 * PRICE);
    let winner = env.close_and_draw(DAILY, DAY);
    assert_ok(env.claim(DAILY, DAY, winner.number));
    // ...and so is the prize: playing against yourself makes nothing to sell.
    let payout = payout_of(2 * PRICE);
    assert_eq!(env.round(DAILY, DAY).payout_bonus, payout);
    assert_eq!(env.chips(&alice.pubkey()), (0, 8 * PRICE + payout));
    // With no chips in the pot the fee burns bonus; the carry is bonus too.
    let carry = 2 * PRICE - payout - fee_of(2 * PRICE, FEE_BPS);
    let game = env.game(DAILY);
    assert_eq!((game.carry, game.carry_bonus), (carry, carry));

    // The same at the roulette, staking on every number: the house pays the
    // stake back less its edge, all of it bonus.
    let minute = env.minute();
    assert_ok(env.bet(
        &alice,
        None,
        minute,
        &[(mask(0..=ROULETTE_MAX_NUMBER), PRICE)],
    ));
    assert_eq!(env.settle_roulette(minute, |_| true), [alice.pubkey()]);
    let win = odds_win(PRICE, 100, FEE_BPS).unwrap();
    assert_eq!(env.round(ROULETTE, minute).payout, win);
    assert_eq!(
        env.chips(&alice.pubkey()),
        (0, 8 * PRICE + payout - PRICE + win)
    );
    assert_error(env.sell_chips(&alice, 1, 0), SoluckyError::NotEnoughChips);
}

#[test]
fn a_mixed_pot_pays_its_winner_in_its_own_mix() {
    let mut env = Env::new();
    // A small range keeps the search for a fitting slot hash short.
    env.set_max_number(400);
    let alice = env.wallet();
    env.give_chips(&alice.pubkey(), PRICE, 0);
    let bob = env.wallet();
    env.give_chips(&bob.pubkey(), 0, PRICE);
    assert_ok(env.buy(&alice, DAILY, DAY, 100));
    assert_ok(env.buy(&bob, DAILY, DAY, 300));
    let round = env.round(DAILY, DAY);
    assert_eq!((round.pot, round.bonus), (2 * PRICE, PRICE));

    // Bob's bonus chips win half chips, half bonus: Alice's chips are his
    // to sell now.
    env.end_of(DAILY, DAY);
    assert_ok(env.close(DAILY, DAY));
    assert_ok(env.draw_where(DAILY, DAY, |x| x % 401 == 300));
    let payout = payout_of(2 * PRICE);
    let round = env.round(DAILY, DAY);
    assert_eq!(
        (round.winning_number, round.payout, round.payout_bonus),
        (300, payout, payout / 2)
    );
    assert_ok(env.claim(DAILY, DAY, 300));
    assert_eq!(env.chips(&bob.pubkey()), (payout / 2, payout / 2));
    assert_ok(env.sell_chips(&bob, payout / 2, 0));

    // The fee burns chips first: the carry keeps the bonus nobody won.
    let fee = fee_of(2 * PRICE, FEE_BPS);
    let game = env.game(DAILY);
    assert_eq!(
        (game.carry, game.carry_bonus),
        (2 * PRICE - payout - fee, PRICE - payout / 2)
    );

    // And takes it to the next round, whose winner gets their share of it.
    let carol = env.player();
    assert_ok(env.buy(&carol, DAILY, DAY + 1, 7));
    let winner = env.close_and_draw(DAILY, DAY + 1);
    assert_eq!(winner.owner, carol.pubkey());
    let pot = PRICE + game.carry;
    let round = env.round(DAILY, DAY + 1);
    assert_eq!((round.pot, round.bonus), (pot, game.carry_bonus));
    let payout = payout_of(pot);
    let payout_bonus = (payout * game.carry_bonus).div_ceil(pot);
    assert_eq!((round.payout, round.payout_bonus), (payout, payout_bonus));
    assert_ok(env.claim(DAILY, DAY + 1, 7));
    assert_eq!(
        env.chips(&carol.pubkey()),
        (CHIPS - PRICE + payout - payout_bonus, payout_bonus)
    );
}

#[test]
fn anyone_can_fund_a_lottery_games_carry_with_chips() {
    let mut env = Env::new();
    let funder = env.wallet();
    env.give_chips(&funder.pubkey(), 3_000, 500);
    let before = env.balance(&funder.pubkey());

    assert_ok(env.fund_pot(&funder, ROULETTE, 3_000));
    let game = env.game(ROULETTE);
    assert_eq!((game.carry, game.carry_bonus), (3_000, 0));
    assert_eq!(env.balance(&funder.pubkey()), before - TX_FEE);
    env.assert_balanced(ROULETTE);
    // Chips only: bonus chips never fund a pot.
    assert_eq!(env.chips(&funder.pubkey()), (0, 500));
    assert_error(
        env.fund_pot(&funder, ROULETTE, 1),
        SoluckyError::NotEnoughChips,
    );
    // SOL sent to the game is not chips: the carry stays as it is.
    env.svm.airdrop(&game_pda(ROULETTE), SOL).unwrap();
    assert_ok(env.fund_pot(&funder, ROULETTE, 0));
    assert_eq!(env.game(ROULETTE).carry, 3_000);

    let admin = env.admin.insecure_clone();
    assert_ok(env.set_game(&admin, solucky::BACCARAT, PRICE, FEE_BPS));
    assert_error(
        env.fund_pot(&funder, solucky::BACCARAT, 0),
        SoluckyError::InvalidGame,
    );
}

/// Baccarat, one side against the other: tables of 1 to 4 seats a side.
mod baccarat_tables {
    use super::*;
    use solucky::{
        baccarat::deal, Outcome, Side, Table, TableStatus, BACCARAT, TABLE_ROYALTY_BPS, TABLE_SEED,
    };

    const ENTRY: u64 = 10 * PRICE;

    fn table_pda(creator: &Pubkey, nonce: u64) -> Pubkey {
        Pubkey::find_program_address(
            &[TABLE_SEED, creator.as_ref(), &nonce.to_le_bytes()],
            &solucky::ID,
        )
        .0
    }

    fn table_randomness(table: &Pubkey, slot: u64, hash: &Hash, round: u16) -> [u8; 32] {
        hashv(&[
            hash.as_ref(),
            &slot.to_le_bytes(),
            table.as_ref(),
            &round.to_le_bytes(),
        ])
        .to_bytes()
    }

    /// The winners' prize, the creator's royalty and the house's fee of a pot.
    fn split(pot: u64, fee_bps: u16) -> (u64, u64, u64) {
        let (royalty, fee) = (fee_of(pot, TABLE_ROYALTY_BPS), fee_of(pot, fee_bps));
        (pot - royalty - fee, royalty, fee)
    }

    impl Env {
        /// `Env::new` with baccarat open too: `PRICE` is the minimum entry.
        fn with_baccarat() -> Self {
            let mut env = Self::new();
            let admin = env.admin.insecure_clone();
            assert_ok(env.set_game(&admin, BACCARAT, PRICE, FEE_BPS));
            env
        }

        fn table(&self, address: &Pubkey) -> Table {
            self.fetch(address)
        }

        fn open_table(
            &mut self,
            creator: &Keypair,
            nonce: u64,
            entry: u64,
            sides: [u8; 2],
            rounds: u16,
            side: Option<Side>,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::OpenTable {
                        nonce,
                        entry,
                        sides,
                        rounds,
                        side,
                    },
                    accounts::OpenTable {
                        signer: creator.pubkey(),
                        purse: purse_pda(&creator.pubkey()),
                        cashier: cashier_pda(),
                        config: config_pda(),
                        game: game_pda(BACCARAT),
                        table: table_pda(&creator.pubkey(), nonce),
                        system_program: system_program::ID,
                    },
                ),
                creator,
                &[],
            )
        }

        /// Joins for the purse of `owner`, signed by `signer`.
        fn join_with(
            &mut self,
            signer: &Keypair,
            owner: Pubkey,
            table: Pubkey,
            side: Side,
            entry: u64,
            fee_bps: u16,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::JoinTable {
                        side,
                        entry,
                        fee_bps,
                    },
                    accounts::JoinTable {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        config: config_pda(),
                        table,
                    },
                ),
                signer,
                &[],
            )
        }

        fn join_table(&mut self, player: &Keypair, table: Pubkey, side: Side) -> TxResult {
            self.join_with(player, player.pubkey(), table, side, ENTRY, FEE_BPS)
        }

        fn leave_as(&mut self, signer: &Keypair, owner: Pubkey, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::LeaveTable {},
                    accounts::LeaveTable {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        table,
                    },
                ),
                signer,
                &[],
            )
        }

        fn leave_table(&mut self, player: &Keypair, table: Pubkey) -> TxResult {
            self.leave_as(player, player.pubkey(), table)
        }

        /// Starts a table for the creator `owner`, signed by `signer`.
        fn start_as(&mut self, signer: &Keypair, owner: Pubkey, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::StartTable {},
                    accounts::StartTable {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        table,
                    },
                ),
                signer,
                &[],
            )
        }

        fn start_table(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            self.start_as(creator, creator.pubkey(), table)
        }

        fn seated(&self, table: &Pubkey) -> Vec<Pubkey> {
            self.table(table).seated().copied().collect()
        }

        /// Cancels for the purse of `signer`, refunding the purses of `owners`.
        fn cancel_with(&mut self, signer: &Keypair, table: Pubkey, owners: &[Pubkey]) -> TxResult {
            self.send(
                with_purses(
                    ix(
                        instruction::CancelTable {},
                        accounts::CancelTable {
                            signer: signer.pubkey(),
                            purse: purse_pda(&signer.pubkey()),
                            table,
                            cashier: cashier_pda(),
                        },
                    ),
                    owners,
                ),
                signer,
                &[],
            )
        }

        fn cancel_table(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            // After a deal the seats are that hand's players: nobody to refund.
            let owners = if self.table(&table).status == TableStatus::Open {
                self.seated(&table)
            } else {
                vec![]
            };
            self.cancel_with(creator, table, &owners)
        }

        /// Deals, paying the royalty to `creator`'s purse and the hand to the
        /// purses of `owners`.
        fn deal_with(&mut self, table: Pubkey, creator: Pubkey, owners: &[Pubkey]) -> TxResult {
            self.crank(with_purses(
                ix(
                    instruction::DealTable {},
                    accounts::DealTable {
                        table,
                        creator_purse: purse_pda(&creator),
                        slot_hashes: SLOT_HASHES_ID,
                    },
                ),
                owners,
            ))
        }

        fn deal_table(&mut self, table: Pubkey) -> TxResult {
            let (creator, owners) = (self.table(&table).creator, self.seated(&table));
            self.deal_with(table, creator, &owners)
        }

        /// Moves past the pinned slot, with a hash picked so the hand ends in `wanted`.
        fn rig_deal(&mut self, table: Pubkey, wanted: Outcome) {
            let Table {
                target_slot: target,
                round,
                ..
            } = self.table(&table);
            let hash = (0u64..)
                .map(|salt| hashv(&[b"leader", &salt.to_le_bytes()]))
                .find(|hash| deal(&table_randomness(&table, target, hash, round)).outcome == wanted)
                .unwrap();
            self.set_slot_hashes(target + 1, &[(target, hash)]);
        }

        fn deal_table_where(&mut self, table: Pubkey, wanted: Outcome) -> TxResult {
            self.rig_deal(table, wanted);
            self.deal_table(table)
        }

        fn close_table(&mut self, table: Pubkey) -> TxResult {
            self.crank(ix(
                instruction::CloseTable {},
                accounts::CloseTable {
                    table,
                    cashier: cashier_pda(),
                },
            ))
        }

        /// A host who does not play opens `sides` for `rounds` hands, and
        /// new players fill `player` and `banker` seats.
        fn hosted(
            &mut self,
            sides: [u8; 2],
            rounds: u16,
            player: usize,
            banker: usize,
        ) -> (Keypair, Vec<Keypair>, Vec<Keypair>, Pubkey) {
            let host = self.player();
            assert_ok(self.open_table(&host, 7, ENTRY, sides, rounds, None));
            let table = table_pda(&host.pubkey(), 7);
            let players: Vec<_> = (0..player).map(|_| self.player()).collect();
            let bankers: Vec<_> = (0..banker).map(|_| self.player()).collect();
            for seat in &players {
                assert_ok(self.join_table(seat, table, Side::Player));
            }
            for seat in &bankers {
                assert_ok(self.join_table(seat, table, Side::Banker));
            }
            (host, players, bankers, table)
        }
    }

    #[test]
    fn one_against_one_pays_the_winner_and_the_creator() {
        let mut env = Env::with_baccarat();
        let alice = env.player();
        let bob = env.player();
        let (alice_start, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());

        assert_ok(env.open_table(&alice, 7, ENTRY, [1, 1], 1, Some(Side::Player)));
        let table = table_pda(&alice.pubkey(), 7);
        // The cashier fronts the rent, and the table holds that alone: the
        // entry left Alice's purse.
        let rent = env.rent(&table);
        assert_eq!(env.balance(&table), rent);
        assert_eq!(cashier - env.cashier_balance(), rent);
        assert_eq!(env.balance(&alice.pubkey()), alice_start - TX_FEE);
        assert_eq!(env.chips(&alice.pubkey()), (CHIPS - ENTRY, 0));
        let opened = env.table(&table);
        assert_eq!(opened.status, TableStatus::Open);
        assert_eq!(opened.creator, alice.pubkey());
        assert_eq!(opened.seats[0], alice.pubkey());
        assert_eq!((opened.entry, opened.fee_bps), (ENTRY, FEE_BPS));

        let slot = env.svm.get_sysvar::<Clock>().slot;
        assert_ok(env.join_table(&bob, table, Side::Banker));
        let joined = env.table(&table);
        assert_eq!(joined.status, TableStatus::Joined);
        assert_eq!(joined.seats[4], bob.pubkey());
        assert_eq!(joined.target_slot, slot + DRAW_DELAY_SLOTS);
        assert_eq!(env.chips(&bob.pubkey()), (CHIPS - ENTRY, 0));
        assert_error(env.deal_table(table), SoluckyError::TargetSlotNotReached);

        // A gift to the table never changes what the players get.
        env.svm.airdrop(&table, 3 * SOL).unwrap();

        // The royalty only goes to the creator's purse.
        env.rig_deal(table, Outcome::Player);
        let seated = env.seated(&table);
        assert_error(
            env.deal_with(table, bob.pubkey(), &seated),
            SoluckyError::WrongPurse,
        );
        assert_ok(env.deal_table(table));
        let dealt = env.table(&table);
        let randomness = table_randomness(&table, joined.target_slot, &dealt.slot_hash.into(), 0);
        assert_eq!(dealt.randomness, randomness);
        let hand = deal(&randomness);
        assert_eq!(
            (dealt.player_cards, dealt.banker_cards),
            (hand.player, hand.banker)
        );
        assert_eq!(dealt.outcome, Outcome::Player);
        assert_eq!(dealt.status, TableStatus::Dealt);
        assert_eq!(dealt.round, 1);
        let (prize, royalty, fee) = split(2 * ENTRY, FEE_BPS);
        assert_eq!(
            (dealt.pot, dealt.payout, dealt.fee),
            (2 * ENTRY, prize, fee)
        );
        // Alice won and is the creator: the prize and the royalty.
        assert_eq!(
            env.chips(&alice.pubkey()),
            (CHIPS - ENTRY + prize + royalty, 0)
        );
        assert_eq!(env.chips(&bob.pubkey()), (CHIPS - ENTRY, 0));
        assert_eq!(env.balance(&table), rent + 3 * SOL);
        assert_error(env.deal_table(table), SoluckyError::TableNotJoined);
        // Its only hand is played.
        let carol = env.player();
        assert_error(
            env.join_table(&carol, table, Side::Banker),
            SoluckyError::TableNotOpen,
        );

        // An hour later anyone closes it: the rent, and the gift, go to the
        // cashier.
        assert_error(env.close_table(table), SoluckyError::TableCloseTooEarly);
        env.set_time(dealt.dealt_at + PRUNE_DELAY_SECONDS);
        let cashier = env.cashier_balance();
        assert_ok(env.close_table(table));
        assert_eq!(env.cashier_balance(), cashier + rent + 3 * SOL);
        assert!(env.svm.get_account(&table).is_none_or(|a| a.lamports == 0));
    }

    #[test]
    fn the_winning_side_shares_eighty_percent_with_a_ten_percent_fee() {
        let mut env = Env::new();
        let admin = env.admin.insecure_clone();
        assert_ok(env.set_game(&admin, BACCARAT, PRICE, 1_000));
        let host = env.player();
        assert_ok(env.open_table(&host, 7, ENTRY, [3, 1], 1, None));
        let table = table_pda(&host.pubkey(), 7);
        let players: Vec<_> = (0..3).map(|_| env.player()).collect();
        let banker = env.player();
        for seat in &players {
            assert_ok(env.join_with(seat, seat.pubkey(), table, Side::Player, ENTRY, 1_000));
        }
        assert_ok(env.join_with(&banker, banker.pubkey(), table, Side::Banker, ENTRY, 1_000));

        assert_ok(env.deal_table_where(table, Outcome::Player));
        // 4,000 chips: 3,200 to the three winners, 400 to the host, 400 to the house.
        let each = 3_200 / 3;
        let dust = 3_200 % 3;
        let after = |env: &Env, player: &Keypair| env.chips(&player.pubkey()).0;
        assert_eq!(after(&env, &players[0]), CHIPS - ENTRY + each + dust);
        assert_eq!(after(&env, &players[1]), CHIPS - ENTRY + each);
        assert_eq!(after(&env, &players[2]), CHIPS - ENTRY + each);
        assert_eq!(after(&env, &banker), CHIPS - ENTRY);
        assert_eq!(after(&env, &host), CHIPS + 400);
        let dealt = env.table(&table);
        assert_eq!((dealt.payout, dealt.fee), (each, 400));
        assert_eq!(env.balance(&table), env.rent(&table));
    }

    #[test]
    fn one_against_three_takes_the_whole_prize() {
        let mut env = Env::with_baccarat();
        let (_host, players, bankers, table) = env.hosted([3, 1], 1, 3, 1);
        assert_ok(env.deal_table_where(table, Outcome::Banker));
        let (prize, _, _) = split(4 * ENTRY, FEE_BPS);
        assert_eq!(env.chips(&bankers[0].pubkey()), (CHIPS - ENTRY + prize, 0));
        assert_eq!(env.chips(&players[0].pubkey()), (CHIPS - ENTRY, 0));
    }

    #[test]
    fn a_tie_gives_every_entry_back_and_takes_nothing() {
        let mut env = Env::with_baccarat();
        let (host, players, bankers, table) = env.hosted([2, 2], 1, 2, 2);
        assert_ok(env.deal_table_where(table, Outcome::Tie));
        for seat in players.iter().chain(&bankers) {
            assert_eq!(env.chips(&seat.pubkey()), (CHIPS, 0));
        }
        assert_eq!(env.chips(&host.pubkey()), (CHIPS, 0));
        let dealt = env.table(&table);
        assert_eq!((dealt.payout, dealt.fee), (ENTRY, 0));
        assert_eq!(env.balance(&table), env.rent(&table));
    }

    #[test]
    fn the_creator_starts_early_once_each_side_has_a_player() {
        let mut env = Env::with_baccarat();
        let (host, players, _, table) = env.hosted([3, 3], 1, 2, 0);
        assert_error(env.deal_table(table), SoluckyError::TableNotJoined);
        assert_error(env.start_table(&host, table), SoluckyError::TableNotReady);
        let banker = env.player();
        assert_ok(env.join_table(&banker, table, Side::Banker));
        assert_error(env.start_table(&banker, table), SoluckyError::Unauthorized);
        // The host's browser key starts it for them; no other key does.
        let key = env.delegate(&host);
        assert_error(
            env.start_as(&banker, host.pubkey(), table),
            SoluckyError::NotSessionKey,
        );
        assert_ok(env.start_as(&key, host.pubkey(), table));
        assert_eq!(env.table(&table).status, TableStatus::Joined);
        // The hand is on: nobody comes or goes.
        let late = env.player();
        assert_error(
            env.join_table(&late, table, Side::Banker),
            SoluckyError::TableNotOpen,
        );
        assert_error(env.leave_table(&banker, table), SoluckyError::TableNotOpen);
        assert_error(env.cancel_table(&host, table), SoluckyError::TableNotOpen);

        assert_ok(env.deal_table_where(table, Outcome::Player));
        let (prize, _, _) = split(3 * ENTRY, FEE_BPS);
        assert_eq!(
            env.chips(&players[1].pubkey()),
            (CHIPS - ENTRY + prize / 2, 0)
        );
    }

    #[test]
    fn a_player_leaves_before_the_hand_even_while_paused() {
        let mut env = Env::with_baccarat();
        let (_host, players, _, table) = env.hosted([2, 2], 1, 2, 0);
        let outsider = env.player();
        assert_error(env.leave_table(&outsider, table), SoluckyError::NotSeated);
        env.pause(true);
        let before = env.balance(&players[0].pubkey());
        assert_ok(env.leave_table(&players[0], table));
        assert_eq!(env.chips(&players[0].pubkey()), (CHIPS, 0));
        assert_eq!(env.balance(&players[0].pubkey()), before - TX_FEE);
        env.pause(false);
        // The seat is free again, and nobody sits twice.
        assert_error(
            env.join_table(&players[1], table, Side::Banker),
            SoluckyError::AlreadySeated,
        );
        assert_ok(env.join_table(&outsider, table, Side::Player));
        assert_eq!(env.table(&table).seats[0], outsider.pubkey());
        let extra = env.player();
        assert_error(
            env.join_table(&extra, table, Side::Player),
            SoluckyError::TableFull,
        );
    }

    #[test]
    fn a_seat_is_paid_in_chips_never_bonus() {
        let mut env = Env::with_baccarat();
        let host = env.player();
        assert_ok(env.open_table(&host, 7, ENTRY, [1, 1], 1, None));
        let table = table_pda(&host.pubkey(), 7);
        // Bonus chips only play the house's games.
        let alice = env.wallet();
        env.give_chips(&alice.pubkey(), ENTRY - 1, 10 * ENTRY);
        assert_error(
            env.join_table(&alice, table, Side::Player),
            SoluckyError::NotEnoughChips,
        );
        assert_error(
            env.open_table(&alice, 1, ENTRY, [1, 1], 1, Some(Side::Player)),
            SoluckyError::NotEnoughChips,
        );
        env.give_chips(&alice.pubkey(), 1, 0);

        // Her browser key sits and leaves for her; no other key can.
        let key = env.delegate(&alice);
        let mallory = env.player();
        assert_error(
            env.join_with(
                &mallory,
                alice.pubkey(),
                table,
                Side::Player,
                ENTRY,
                FEE_BPS,
            ),
            SoluckyError::NotSessionKey,
        );
        assert_ok(env.join_with(&key, alice.pubkey(), table, Side::Player, ENTRY, FEE_BPS));
        assert_eq!(env.table(&table).seats[0], alice.pubkey());
        assert_eq!(env.chips(&alice.pubkey()), (0, 10 * ENTRY));
        assert_error(
            env.leave_as(&mallory, alice.pubkey(), table),
            SoluckyError::NotSessionKey,
        );
        assert_ok(env.leave_as(&key, alice.pubkey(), table));
        assert_eq!(env.chips(&alice.pubkey()), (ENTRY, 10 * ENTRY));
    }

    #[test]
    fn a_cancel_gives_the_seated_their_entries_back() {
        let mut env = Env::with_baccarat();
        let host = env.player();
        let start = env.balance(&host.pubkey());
        assert_ok(env.open_table(&host, 7, ENTRY, [2, 2], 0, Some(Side::Banker)));
        let table = table_pda(&host.pubkey(), 7);
        let bob = env.player();
        assert_ok(env.join_table(&bob, table, Side::Player));

        assert_error(
            env.cancel_with(&bob, table, &[bob.pubkey(), host.pubkey()]),
            SoluckyError::Unauthorized,
        );
        assert_error(
            env.cancel_with(&host, table, &[bob.pubkey()]),
            SoluckyError::WrongSeats,
        );
        // In seat order: Player's seats come first.
        assert_error(
            env.cancel_with(&host, table, &[host.pubkey(), bob.pubkey()]),
            SoluckyError::WrongPurse,
        );
        env.pause(true);
        let (cashier, rent) = (env.cashier_balance(), env.rent(&table));
        assert_ok(env.cancel_table(&host, table));
        assert_eq!(env.chips(&bob.pubkey()), (CHIPS, 0));
        assert_eq!(env.chips(&host.pubkey()), (CHIPS, 0));
        assert_eq!(env.cashier_balance(), cashier + rent);
        // The host's two refused cancels cost their network fee too.
        assert_eq!(env.balance(&host.pubkey()), start - 4 * TX_FEE);
    }

    #[test]
    fn a_table_plays_its_rounds_and_then_stops() {
        let mut env = Env::with_baccarat();
        let (host, players, bankers, table) = env.hosted([1, 1], 2, 1, 1);
        assert_ok(env.deal_table_where(table, Outcome::Banker));
        let first = env.table(&table);
        assert_eq!((first.round, first.status), (1, TableStatus::Dealt));
        // The hand's players stay on the table until the next hand opens.
        assert_eq!(first.seats[0], players[0].pubkey());
        assert_error(
            env.leave_table(&players[0], table),
            SoluckyError::TableNotOpen,
        );

        // The first to join opens the second hand, on a clean table.
        assert_ok(env.join_table(&bankers[0], table, Side::Player));
        let open = env.table(&table);
        assert_eq!(open.status, TableStatus::Open);
        assert_eq!(open.seats[0], bankers[0].pubkey());
        assert_eq!(open.seats[4], Pubkey::default());
        assert_ok(env.join_table(&players[0], table, Side::Banker));
        let rent = env.rent(&table);
        let (prize, _, fee) = split(2 * ENTRY, FEE_BPS);
        assert_eq!(env.balance(&table), rent);

        // The second hand has its own randomness and adds to the house's take.
        assert_ok(env.deal_table_where(table, Outcome::Player));
        let second = env.table(&table);
        assert_eq!((second.round, second.fee), (2, 2 * fee));
        assert_eq!(
            env.chips(&bankers[0].pubkey()),
            (CHIPS - 2 * ENTRY + 2 * prize, 0)
        );
        assert_error(
            env.join_table(&players[0], table, Side::Player),
            SoluckyError::TableNotOpen,
        );

        // The creator ends it without waiting the hour; the rent goes back to
        // the cashier.
        let (cashier, host_before) = (env.cashier_balance(), env.balance(&host.pubkey()));
        assert_ok(env.cancel_table(&host, table));
        assert_eq!(env.cashier_balance(), cashier + rent);
        assert_eq!(env.balance(&host.pubkey()), host_before - TX_FEE);
    }

    #[test]
    fn a_table_with_no_limit_closes_an_hour_after_its_last_hand() {
        let mut env = Env::with_baccarat();
        let (_host, _, _, table) = env.hosted([1, 1], 0, 1, 1);
        assert_ok(env.deal_table_where(table, Outcome::Banker));
        let dealt = env.table(&table);
        assert!(dealt.has_rounds_left());
        env.set_time(dealt.dealt_at + PRUNE_DELAY_SECONDS);
        assert_ok(env.close_table(table));
    }

    #[test]
    fn tables_are_validated() {
        let mut env = Env::with_baccarat();
        let alice = env.player();
        let bob = env.player();
        let carol = env.player();
        assert_error(
            env.open_table(&alice, 1, PRICE - 1, [1, 1], 1, None),
            SoluckyError::StakeTooLow,
        );
        assert_error(
            env.open_table(&alice, 1, u64::MAX / 8 + 1, [1, 1], 1, None),
            SoluckyError::Overflow,
        );
        for sides in [[0, 1], [1, 0], [5, 1], [1, 5]] {
            assert_error(
                env.open_table(&alice, 1, ENTRY, sides, 1, None),
                SoluckyError::InvalidTerms,
            );
        }
        env.pause(true);
        assert_error(
            env.open_table(&alice, 1, ENTRY, [1, 1], 1, None),
            SoluckyError::Paused,
        );
        env.pause(false);

        assert_ok(env.open_table(&alice, 1, ENTRY, [1, 1], 1, Some(Side::Player)));
        let table = table_pda(&alice.pubkey(), 1);
        assert_error(env.deal_table(table), SoluckyError::TableNotJoined);
        assert_error(env.close_table(table), SoluckyError::TableNotDealt);
        assert_error(
            env.join_with(&bob, bob.pubkey(), table, Side::Banker, ENTRY / 2, FEE_BPS),
            SoluckyError::TableChanged,
        );
        assert_error(
            env.join_with(&bob, bob.pubkey(), table, Side::Banker, ENTRY, FEE_BPS + 1),
            SoluckyError::TableChanged,
        );
        assert_error(
            env.join_table(&bob, table, Side::Player),
            SoluckyError::TableFull,
        );
        env.pause(true);
        assert_error(
            env.join_table(&bob, table, Side::Banker),
            SoluckyError::Paused,
        );
        env.pause(false);

        assert_ok(env.join_table(&bob, table, Side::Banker));
        let target = env.table(&table).target_slot;
        env.set_slot(target + 1, &[target, target - 1]);
        // The deal pays the seated players' purses, in seat order, and nobody else's.
        let creator = alice.pubkey();
        assert_error(
            env.deal_with(table, creator, &[alice.pubkey()]),
            SoluckyError::WrongSeats,
        );
        assert_error(
            env.deal_with(table, creator, &[alice.pubkey(), carol.pubkey()]),
            SoluckyError::WrongPurse,
        );
        assert_error(
            env.deal_with(table, creator, &[bob.pubkey(), alice.pubkey()]),
            SoluckyError::WrongPurse,
        );
        assert_ok(env.deal_table(table));
        env.set_time(env.table(&table).dealt_at + PRUNE_DELAY_SECONDS);
        assert_ok(env.close_table(table));

        // Baccarat's game never opens a lottery round.
        assert_error(env.buy(&alice, BACCARAT, DAY, 7), SoluckyError::InvalidGame);
    }

    #[test]
    fn a_table_opened_again_cannot_bait_a_joiner() {
        // Bob saw a table at one entry; Alice swapped it meanwhile.
        let mut env = Env::with_baccarat();
        let alice = env.player();
        let bob = env.player();
        let table = table_pda(&alice.pubkey(), 1);
        assert_ok(env.open_table(&alice, 1, ENTRY, [1, 1], 1, None));
        assert_ok(env.cancel_table(&alice, table));
        assert_ok(env.open_table(&alice, 1, 2 * ENTRY, [1, 1], 1, None));
        assert_error(
            env.join_table(&bob, table, Side::Banker),
            SoluckyError::TableChanged,
        );
    }

    #[test]
    fn an_expired_slot_is_pinned_again_and_a_readable_one_must_deal() {
        let mut env = Env::with_baccarat();
        let (_host, _, _, table) = env.hosted([1, 1], 1, 1, 1);
        let target = env.table(&table).target_slot;

        // Passed, but not in SlotHashes yet: wait.
        env.set_slot(target + 1, &[target - 1]);
        assert_error(env.deal_table(table), SoluckyError::RandomnessUnavailable);

        // Nobody dealt in time: a new slot, and the table stays joined.
        let now = target + DRAW_WINDOW_SLOTS + 1;
        env.set_slot(now, &[now - 1, now - 2]);
        assert_ok(env.deal_table(table));
        let repinned = env.table(&table);
        assert_eq!(repinned.status, TableStatus::Joined);
        assert_eq!(repinned.target_slot, now + DRAW_DELAY_SLOTS);

        // A skipped slot deals from the next produced one.
        let target = repinned.target_slot;
        env.set_slot(target + 3, &[target + 2, target - 1]);
        assert_ok(env.deal_table(table));
        let dealt = env.table(&table);
        assert_eq!(dealt.status, TableStatus::Dealt);
        assert_eq!(dealt.draw_slot, target + 2);
    }
}

mod queens_matches {
    use super::*;
    use solucky::{
        queens::{deal, piece, Board, BISHOP, EMPTY, KING, KNIGHT, PAWN, QUEEN, ROOK},
        EndReason, Match, MatchResult, MatchStatus, MATCH_SEED, QUEENS, QUEENS_GRACE_SLOTS,
        QUEENS_MAX_PLIES, QUEENS_START_SLOTS, QUEENS_WAIT_SLOTS,
    };

    /// The middle stake (5 entries) and the one-minute clock (150 slots).
    const STAKE: u64 = 5 * PRICE;
    const CLOCK: u64 = 150;
    const NOBODY: Pubkey = Pubkey::new_from_array([0; 32]);

    fn match_pda(opener: &Pubkey, nonce: u64) -> Pubkey {
        Pubkey::find_program_address(
            &[MATCH_SEED, opener.as_ref(), &nonce.to_le_bytes()],
            &solucky::ID,
        )
        .0
    }

    /// A board from its ranks, far rank first: uppercase for seat 0.
    fn board(ranks: &str) -> Board {
        let mut board = [EMPTY; 64];
        for (i, row) in ranks.split('/').enumerate() {
            let mut file = 0;
            for symbol in row.chars() {
                if let Some(empty) = symbol.to_digit(10) {
                    file += empty as usize;
                    continue;
                }
                let kind = match symbol.to_ascii_uppercase() {
                    'K' => KING,
                    'Q' => QUEEN,
                    'R' => ROOK,
                    'B' => BISHOP,
                    'N' => KNIGHT,
                    _ => PAWN,
                };
                board[(7 - i) * 8 + file] = piece(kind, u8::from(symbol.is_ascii_lowercase()));
                file += 1;
            }
        }
        board
    }

    fn square(name: &str) -> u8 {
        let name = name.as_bytes();
        (name[1] - b'1') * 8 + name[0] - b'a'
    }

    /// Two players and the keys their browsers keep.
    struct Seats {
        alice: Keypair,
        bob: Keypair,
        alice_key: Keypair,
        bob_key: Keypair,
        game: Pubkey,
    }

    impl Seats {
        /// The browser keys, by seat.
        fn keys(&self) -> [&Keypair; 2] {
            [&self.alice_key, &self.bob_key]
        }
    }

    impl Env {
        /// `Env::new` with Queens open too: `PRICE` is its entry.
        fn with_queens() -> Self {
            let mut env = Self::new();
            let admin = env.admin.insecure_clone();
            assert_ok(env.set_game(&admin, QUEENS, PRICE, FEE_BPS));
            env
        }

        fn queens(&self, address: &Pubkey) -> Match {
            self.fetch(address)
        }

        fn slot(&self) -> u64 {
            self.svm.get_sysvar::<Clock>().slot
        }

        /// Moves the clock on by `slots`.
        fn pass(&mut self, slots: u64) {
            let slot = self.slot() + slots;
            self.set_slot(slot, &[slot - 1]);
        }

        /// Rewrites a match in place, to set up a position.
        fn rig(&mut self, address: Pubkey, change: impl FnOnce(&mut Match)) {
            let mut game = self.queens(&address);
            change(&mut game);
            let mut data = Vec::new();
            game.try_serialize(&mut data).unwrap();
            let mut account = self.svm.get_account(&address).unwrap();
            account.data[..data.len()].copy_from_slice(&data);
            self.svm.set_account(address, account).unwrap();
        }

        fn open_match(
            &mut self,
            opener: &Keypair,
            nonce: u64,
            tiers: (u8, u8),
            delegate: Pubkey,
            invited: Pubkey,
        ) -> TxResult {
            self.open_match_as(opener, opener.pubkey(), nonce, tiers, delegate, invited)
        }

        /// Opens a match staked from the purse of `owner`, signed by `signer`.
        fn open_match_as(
            &mut self,
            signer: &Keypair,
            owner: Pubkey,
            nonce: u64,
            tiers: (u8, u8),
            delegate: Pubkey,
            invited: Pubkey,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::OpenMatch {
                        nonce,
                        stake_tier: tiers.0,
                        time_tier: tiers.1,
                        delegate,
                        invited,
                    },
                    accounts::OpenMatch {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        cashier: cashier_pda(),
                        config: config_pda(),
                        game: game_pda(QUEENS),
                        queens_match: match_pda(&owner, nonce),
                        system_program: system_program::ID,
                    },
                ),
                signer,
                &[],
            )
        }

        fn join_match(
            &mut self,
            joiner: &Keypair,
            game: Pubkey,
            delegate: Pubkey,
            stake: u64,
        ) -> TxResult {
            self.join_match_as(joiner, joiner.pubkey(), game, delegate, stake)
        }

        /// Joins with a stake from the purse of `owner`, signed by `signer`.
        fn join_match_as(
            &mut self,
            signer: &Keypair,
            owner: Pubkey,
            game: Pubkey,
            delegate: Pubkey,
            stake: u64,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::JoinMatch {
                        delegate,
                        stake,
                        fee_bps: FEE_BPS,
                    },
                    accounts::JoinMatch {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        config: config_pda(),
                        queens_match: game,
                    },
                ),
                signer,
                &[],
            )
        }

        fn seat_action(
            &mut self,
            signer: &Keypair,
            game: Pubkey,
            data: impl InstructionData,
        ) -> TxResult {
            self.send(
                ix(
                    data,
                    accounts::SeatAction {
                        signer: signer.pubkey(),
                        queens_match: game,
                    },
                ),
                signer,
                &[],
            )
        }

        /// Plays a move such as `"e2e3"` as the match's move number `ply`.
        fn play(&mut self, signer: &Keypair, game: Pubkey, ply: u16, squares: &str) -> TxResult {
            let (from, to) = (square(&squares[..2]), square(&squares[2..]));
            self.seat_action(signer, game, instruction::PlayMove { ply, from, to })
        }

        fn cancel_match(&mut self, signer: &Keypair, game: Pubkey) -> TxResult {
            let opener = self.queens(&game).players[0];
            self.cancel_match_to(signer, game, purse_pda(&opener))
        }

        /// Cancels, giving the stake back to `purse`.
        fn cancel_match_to(&mut self, signer: &Keypair, game: Pubkey, purse: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::CancelMatch {},
                    accounts::CancelMatch {
                        signer: signer.pubkey(),
                        queens_match: game,
                        opener_purse: purse,
                        cashier: cashier_pda(),
                    },
                ),
                signer,
                &[],
            )
        }

        fn deal_match(&mut self, game: Pubkey) -> TxResult {
            self.crank(ix(
                instruction::DealMatch {},
                accounts::DealMatch {
                    queens_match: game,
                    slot_hashes: SLOT_HASHES_ID,
                },
            ))
        }

        fn claim_timeout(&mut self, game: Pubkey) -> TxResult {
            self.crank(ix(
                instruction::ClaimTimeout {},
                accounts::ClaimTimeout { queens_match: game },
            ))
        }

        fn settle_match(&mut self, game: Pubkey) -> TxResult {
            let [opener, joiner] = self.queens(&game).players;
            self.settle_match_to(game, [purse_pda(&opener), purse_pda(&joiner)])
        }

        /// Settles into the purses given for the opener and the joiner.
        fn settle_match_to(&mut self, game: Pubkey, purses: [Pubkey; 2]) -> TxResult {
            self.crank(ix(
                instruction::SettleMatch {},
                accounts::SettleMatch {
                    queens_match: game,
                    opener_purse: purses[0],
                    joiner_purse: purses[1],
                },
            ))
        }

        fn close_match(&mut self, game: Pubkey) -> TxResult {
            self.crank(ix(
                instruction::CloseMatch {},
                accounts::CloseMatch {
                    queens_match: game,
                    cashier: cashier_pda(),
                },
            ))
        }

        /// Alice opens a one-minute match for `STAKE`, Bob joins it.
        fn joined(&mut self) -> Seats {
            self.joined_as(7)
        }

        fn joined_as(&mut self, nonce: u64) -> Seats {
            let seats = Seats {
                alice: self.player(),
                bob: self.player(),
                alice_key: self.player(),
                bob_key: self.player(),
                game: Pubkey::default(),
            };
            let game = match_pda(&seats.alice.pubkey(), nonce);
            let (alice_key, bob_key) = (seats.alice_key.pubkey(), seats.bob_key.pubkey());
            assert_ok(self.open_match(&seats.alice, nonce, (1, 0), alice_key, NOBODY));
            assert_ok(self.join_match(&seats.bob, game, bob_key, STAKE));
            Seats { game, ..seats }
        }

        /// A match being played from `ranks`, with `turn` to move and its clock running from now.
        fn playing(&mut self, ranks: &str, turn: u8) -> Seats {
            let seats = self.joined();
            self.pass(DRAW_DELAY_SLOTS + 1);
            assert_ok(self.deal_match(seats.game));
            let slot = self.slot();
            self.rig(seats.game, |game| {
                game.board = board(ranks);
                game.turn = turn;
                game.turn_slot = slot;
                // Past the first move, which may not give check.
                game.plies = 10;
            });
            seats
        }
    }

    #[test]
    fn a_match_is_dealt_from_the_pinned_slot_and_played_to_mate() {
        let mut env = Env::with_queens();
        let seats = env.joined();
        let game = seats.game;
        let joined = env.queens(&game);
        assert_eq!(joined.status, MatchStatus::Dealing);
        assert_eq!(joined.players, [seats.alice.pubkey(), seats.bob.pubkey()]);
        assert_eq!((joined.stake, joined.fee_bps), (STAKE, FEE_BPS));
        let rent = env.rent(&game);
        assert_eq!(env.balance(&game), rent);
        for player in [&seats.alice, &seats.bob] {
            assert_eq!(env.chips(&player.pubkey()), (CHIPS - STAKE, 0));
        }

        // Not before the pinned slot, and nothing moves before the deal.
        assert_error(env.deal_match(game), SoluckyError::TargetSlotNotReached);
        assert_error(
            env.play(&seats.alice_key, game, 0, "a1a2"),
            SoluckyError::MatchNotPlaying,
        );
        let target = joined.target_slot;
        env.set_slot(target + 1, &[target]);
        assert_ok(env.deal_match(game));

        // Anyone can deal it again from the match's public fields.
        let dealt = env.queens(&game);
        let seed = hashv(&[
            b"queens",
            &dealt.slot_hash,
            &dealt.draw_slot.to_le_bytes(),
            game.as_ref(),
        ])
        .to_bytes();
        let expected = deal(&seed);
        assert_eq!(dealt.status, MatchStatus::Playing);
        assert_eq!(
            (dealt.draw_slot, dealt.slot_hash),
            (target, slot_hash(target).to_bytes())
        );
        assert_eq!(
            (dealt.board, dealt.armies, dealt.turn),
            (expected.board, expected.armies, expected.first)
        );
        assert_eq!(dealt.clocks, [CLOCK; 2]);
        assert_eq!(dealt.turn_slot, target + 1 + QUEENS_START_SLOTS);

        // The first move may not give check.
        env.rig(game, |game| {
            game.board = board("6k1/5ppp/8/8/8/8/8/R6K");
            game.turn = 0;
        });
        assert_error(
            env.play(&seats.alice_key, game, 0, "a1a8"),
            SoluckyError::IllegalMove,
        );
        assert_ok(env.play(&seats.alice_key, game, 0, "a1a2"));
        // A move is its seat's, at its turn, for the position it was sent for, and legal.
        let stranger = env.player();
        for (signer, ply, squares, error) in [
            (&stranger, 1, "h7h6", SoluckyError::NotInMatch),
            (&seats.alice_key, 1, "a2a3", SoluckyError::NotYourTurn),
            (&seats.bob_key, 0, "h7h6", SoluckyError::StaleMove),
            (&seats.bob_key, 2, "h7h6", SoluckyError::StaleMove),
            (&seats.bob_key, 1, "h7h5", SoluckyError::IllegalMove),
            (&seats.bob_key, 1, "a2a3", SoluckyError::IllegalMove),
        ] {
            assert_error(env.play(signer, game, ply, squares), error);
        }
        // The wallet can move too, if the browser key is lost.
        assert_ok(env.play(&seats.bob, game, 1, "h7h6"));
        assert_ok(env.play(&seats.alice_key, game, 2, "a2a1"));
        assert_ok(env.play(&seats.bob_key, game, 3, "h6h5"));
        assert_eq!(env.queens(&game).last_move, [square("h6"), square("h5")]);

        // Nothing is paid while it is played.
        assert_error(env.settle_match(game), SoluckyError::MatchNotOver);
        // The move that worked as a first move's check now mates... but the king has h7: not yet.
        assert_ok(env.play(&seats.alice_key, game, 4, "a1a8"));
        let checked = env.queens(&game);
        assert_eq!(checked.status, MatchStatus::Playing);
        assert_ok(env.play(&seats.bob_key, game, 5, "g8h7"));
        env.rig(game, |game| game.board = board("6k1/5ppp/8/8/8/8/8/R6K"));
        assert_ok(env.play(&seats.alice_key, game, 6, "a1a8"));

        let over = env.queens(&game);
        let fee = fee_of(2 * STAKE, FEE_BPS);
        assert_eq!(over.status, MatchStatus::Over);
        assert_eq!(
            (over.result, over.reason),
            (MatchResult::Seat0, EndReason::Checkmate)
        );
        assert_eq!((over.payout, over.fee), (2 * STAKE - fee, fee));
        assert_eq!(over.ended_at, env.now());
        assert_error(
            env.play(&seats.bob_key, game, 7, "g8h8"),
            SoluckyError::MatchNotPlaying,
        );

        // Anyone pays the winner's purse, and only the players' purses.
        assert_error(env.close_match(game), SoluckyError::MatchNotSettled);
        let (alice, bob) = (
            purse_pda(&seats.alice.pubkey()),
            purse_pda(&seats.bob.pubkey()),
        );
        assert_error(
            env.settle_match_to(game, [bob, alice]),
            SoluckyError::WrongPurse,
        );
        assert_error(
            env.settle_match_to(game, [alice, alice]),
            SoluckyError::WrongPurse,
        );
        assert_ok(env.settle_match(game));
        assert_error(env.settle_match(game), SoluckyError::MatchNotOver);
        assert_eq!(
            env.chips(&seats.alice.pubkey()),
            (CHIPS - STAKE + 2 * STAKE - fee, 0)
        );
        assert_eq!(env.chips(&seats.bob.pubkey()), (CHIPS - STAKE, 0));
        assert_eq!(env.balance(&game), rent);

        // An hour later anyone closes it: the rent goes back to the cashier.
        assert_error(env.close_match(game), SoluckyError::MatchCloseTooEarly);
        env.set_time(over.ended_at + PRUNE_DELAY_SECONDS);
        let cashier = env.cashier_balance();
        assert_ok(env.close_match(game));
        assert_eq!(env.cashier_balance(), cashier + rent);
        assert_eq!(env.balance(&game), 0);
    }

    #[test]
    fn the_clock_charges_each_move_and_a_fallen_flag_loses() {
        let mut env = Env::with_queens();
        let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 0);
        let game = seats.game;

        // A move within the grace costs nothing; a slower one, its slots less the grace.
        env.pass(QUEENS_GRACE_SLOTS);
        assert_ok(env.play(&seats.alice_key, game, 10, "b1b2"));
        assert_eq!(env.queens(&game).clocks, [CLOCK; 2]);
        env.pass(QUEENS_GRACE_SLOTS + 40);
        assert_ok(env.play(&seats.bob_key, game, 11, "h8g8"));
        assert_eq!(env.queens(&game).clocks, [CLOCK, CLOCK - 40]);

        // On its last slot a seat still moves, and nobody can claim.
        env.pass(QUEENS_GRACE_SLOTS + CLOCK);
        assert_error(env.claim_timeout(game), SoluckyError::ClockRunning);
        assert_ok(env.play(&seats.alice_key, game, 12, "b2b1"));
        assert_eq!(env.queens(&game).clocks, [0, CLOCK - 40]);

        // One slot too late, the move is refused and anyone ends the match.
        env.pass(QUEENS_GRACE_SLOTS + CLOCK - 40 + 1);
        assert_error(
            env.play(&seats.bob_key, game, 13, "g8h8"),
            SoluckyError::OutOfTime,
        );
        assert_ok(env.claim_timeout(game));
        let over = env.queens(&game);
        assert_eq!(
            (over.result, over.reason),
            (MatchResult::Seat0, EndReason::Time)
        );
        assert_error(env.claim_timeout(game), SoluckyError::MatchNotPlaying);
    }

    #[test]
    fn a_flag_falling_against_a_bare_king_is_a_draw() {
        let mut env = Env::with_queens();
        let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 0);
        env.pass(QUEENS_GRACE_SLOTS + CLOCK + 1);
        assert_ok(env.claim_timeout(seats.game));
        let over = env.queens(&seats.game);
        assert_eq!(
            (over.result, over.reason),
            (MatchResult::Draw, EndReason::Time)
        );
        assert_eq!((over.payout, over.fee), (STAKE, 0));
    }

    #[test]
    fn a_draw_gives_both_stakes_back_and_no_fee() {
        // Stalemate, then nothing left that can mate.
        for (ranks, squares, reason) in [
            ("7k/8/5Q2/8/8/8/8/K7", "f6f7", EndReason::Stalemate),
            ("7k/8/8/8/8/8/1q6/K7", "a1b2", EndReason::Material),
        ] {
            let mut env = Env::with_queens();
            let seats = env.playing(ranks, 0);
            let game = seats.game;
            assert_ok(env.play(&seats.alice_key, game, 10, squares));
            let over = env.queens(&game);
            assert_eq!((over.result, over.reason), (MatchResult::Draw, reason));

            let rent = env.rent(&game);
            assert_ok(env.settle_match(game));
            assert_eq!(env.chips(&seats.alice.pubkey()), (CHIPS, 0));
            assert_eq!(env.chips(&seats.bob.pubkey()), (CHIPS, 0));
            assert_eq!(env.balance(&game), rent);
        }

        // And a match that never ends.
        let mut env = Env::with_queens();
        let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 0);
        env.rig(seats.game, |game| game.plies = QUEENS_MAX_PLIES - 1);
        assert_ok(env.play(&seats.alice_key, seats.game, QUEENS_MAX_PLIES - 1, "b1b2"));
        let over = env.queens(&seats.game);
        assert_eq!(
            (over.result, over.reason),
            (MatchResult::Draw, EndReason::MoveCap)
        );
    }

    #[test]
    fn a_draw_takes_both_seats_and_a_move_turns_an_offer_down() {
        let mut env = Env::with_queens();
        let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 0);
        let game = seats.game;
        let offer = |env: &mut Env, signer: &Keypair, ply: u16| {
            env.seat_action(signer, game, instruction::OfferDraw { ply })
        };

        let stranger = env.player();
        assert_error(offer(&mut env, &stranger, 10), SoluckyError::NotInMatch);
        // Bob offers, off his turn; offering twice changes nothing.
        assert_ok(offer(&mut env, &seats.bob_key, 10));
        assert_ok(offer(&mut env, &seats.bob_key, 10));
        assert_eq!(env.queens(&game).draw_offer, 2);
        assert_eq!(env.queens(&game).status, MatchStatus::Playing);
        // Alice moves instead: the offer is gone, and an old yes cannot land later.
        assert_ok(env.play(&seats.alice_key, game, 10, "b1b2"));
        assert_eq!(env.queens(&game).draw_offer, 0);
        assert_error(
            offer(&mut env, &seats.alice_key, 10),
            SoluckyError::StaleMove,
        );

        // Alice offers; her offer stands through Bob's move... no: his move turns it down.
        assert_ok(offer(&mut env, &seats.alice_key, 11));
        assert_ok(env.play(&seats.bob_key, game, 11, "h8g8"));
        assert_eq!(env.queens(&game).draw_offer, 0);

        // A seat's own offer stands through its own move, and the other seat takes it.
        assert_ok(offer(&mut env, &seats.alice_key, 12));
        assert_ok(env.play(&seats.alice_key, game, 12, "b2b1"));
        assert_eq!(env.queens(&game).draw_offer, 1);
        assert_ok(offer(&mut env, &seats.bob, 13));
        let over = env.queens(&game);
        assert_eq!(
            (over.result, over.reason),
            (MatchResult::Draw, EndReason::Agreed)
        );
        assert_eq!((over.payout, over.fee), (STAKE, 0));
    }

    #[test]
    fn a_fallen_flag_cannot_take_a_draw() {
        let mut env = Env::with_queens();
        let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 1);
        let game = seats.game;
        assert_ok(env.seat_action(&seats.alice_key, game, instruction::OfferDraw { ply: 10 }));
        env.pass(QUEENS_GRACE_SLOTS + CLOCK + 1);
        assert_error(
            env.seat_action(&seats.bob_key, game, instruction::OfferDraw { ply: 10 }),
            SoluckyError::OutOfTime,
        );
        assert_ok(env.claim_timeout(game));
        assert_eq!(env.queens(&game).result, MatchResult::Seat0);
    }

    #[test]
    fn resigning_gives_the_match_to_the_other_seat() {
        for seat in 0..2 {
            let mut env = Env::with_queens();
            let seats = env.playing("7k/8/8/8/8/8/8/KQ6", 0);
            let stranger = env.player();
            assert_error(
                env.seat_action(&stranger, seats.game, instruction::ResignMatch {}),
                SoluckyError::NotInMatch,
            );
            assert_ok(env.seat_action(seats.keys()[seat], seats.game, instruction::ResignMatch {}));
            let over = env.queens(&seats.game);
            assert_eq!(over.reason, EndReason::Resigned);
            assert_eq!(over.result, MatchResult::won_by(1 - seat as u8));
            assert_error(
                env.seat_action(seats.keys()[seat], seats.game, instruction::ResignMatch {}),
                SoluckyError::MatchNotPlaying,
            );
        }
    }

    #[test]
    fn a_waiting_match_goes_back_to_its_opener() {
        let mut env = Env::with_queens();
        let (alice, key, bob, stranger) = (env.player(), env.player(), env.player(), env.player());
        let game = match_pda(&alice.pubkey(), 1);
        let (before, cashier) = (env.balance(&alice.pubkey()), env.cashier_balance());

        // The opener's wallet or browser key cancels at any time; nobody else while it waits.
        for signer in [&alice, &key] {
            assert_ok(env.open_match(&alice, 1, (0, 2), key.pubkey(), NOBODY));
            assert_eq!(env.queens(&game).stake, PRICE);
            assert_eq!(env.chips(&alice.pubkey()), (CHIPS - PRICE, 0));
            assert_error(
                env.cancel_match(&stranger, game),
                SoluckyError::MatchStillWaiting,
            );
            // The stake only goes back to the opener's purse.
            assert_error(
                env.cancel_match_to(signer, game, purse_pda(&stranger.pubkey())),
                SoluckyError::WrongPurse,
            );
            assert_ok(env.cancel_match(signer, game));
            assert_eq!(env.balance(&game), 0);
            assert_eq!(env.chips(&alice.pubkey()), (CHIPS, 0));
        }
        // The cashier fronted the rent twice and got it back twice; Alice
        // paid network fees: two opens, a refused cancel and a cancel.
        assert_eq!(env.cashier_balance(), cashier);
        assert_eq!(env.balance(&alice.pubkey()), before - 4 * TX_FEE);

        // Kept waiting, it stays open; left alone, it expires: nobody can join, anyone sends it back.
        assert_ok(env.open_match(&alice, 1, (0, 2), key.pubkey(), NOBODY));
        env.pass(QUEENS_WAIT_SLOTS);
        assert_error(
            env.seat_action(&stranger, game, instruction::KeepMatch {}),
            SoluckyError::NotInMatch,
        );
        assert_ok(env.seat_action(&key, game, instruction::KeepMatch {}));
        env.pass(QUEENS_WAIT_SLOTS);
        assert_error(
            env.cancel_match(&stranger, game),
            SoluckyError::MatchStillWaiting,
        );
        env.pass(1);
        assert_error(
            env.join_match(&bob, game, stranger.pubkey(), PRICE),
            SoluckyError::MatchExpired,
        );
        let (cashier, rent) = (env.cashier_balance(), env.rent(&game));
        assert_ok(env.cancel_match(&stranger, game));
        assert_eq!(env.chips(&alice.pubkey()), (CHIPS, 0));
        assert_eq!(env.cashier_balance(), cashier + rent);

        // Once joined, the match is on.
        let seats = env.joined();
        assert_error(
            env.cancel_match(&seats.alice, seats.game),
            SoluckyError::MatchNotWaiting,
        );
        assert_error(
            env.seat_action(&seats.alice, seats.game, instruction::KeepMatch {}),
            SoluckyError::MatchNotWaiting,
        );
    }

    #[test]
    fn matches_are_validated() {
        let mut env = Env::with_queens();
        let (alice, key, bob, bob_key, carol) = (
            env.player(),
            env.player(),
            env.player(),
            env.player(),
            env.player(),
        );
        let game = match_pda(&alice.pubkey(), 1);

        for tiers in [(3, 0), (0, 3)] {
            assert_error(
                env.open_match(&alice, 1, tiers, key.pubkey(), NOBODY),
                SoluckyError::InvalidMode,
            );
        }
        assert_error(
            env.open_match(&alice, 1, (0, 0), key.pubkey(), alice.pubkey()),
            SoluckyError::OwnMatch,
        );
        env.pause(true);
        assert_error(
            env.open_match(&alice, 1, (0, 0), key.pubkey(), NOBODY),
            SoluckyError::Paused,
        );
        env.pause(false);

        // A rematch is kept for one wallet.
        assert_ok(env.open_match(&alice, 1, (2, 1), key.pubkey(), bob.pubkey()));
        assert_eq!(env.queens(&game).stake, 20 * PRICE);
        assert_error(
            env.join_match(&carol, game, bob_key.pubkey(), 20 * PRICE),
            SoluckyError::NotInvited,
        );
        // The terms are the ones the joiner saw, and each key answers for one seat.
        assert_error(
            env.join_match(&bob, game, bob_key.pubkey(), PRICE),
            SoluckyError::MatchChanged,
        );
        for delegate in [alice.pubkey(), key.pubkey(), bob.pubkey(), NOBODY] {
            assert_error(
                env.join_match(&bob, game, delegate, 20 * PRICE),
                SoluckyError::OwnMatch,
            );
        }
        env.pause(true);
        assert_error(
            env.join_match(&bob, game, bob_key.pubkey(), 20 * PRICE),
            SoluckyError::Paused,
        );
        env.pause(false);
        assert_ok(env.join_match(&bob, game, bob_key.pubkey(), 20 * PRICE));
        assert_error(
            env.join_match(&bob, game, bob_key.pubkey(), 20 * PRICE),
            SoluckyError::MatchNotWaiting,
        );

        // An opener cannot sit on both sides, with either key.
        assert_ok(env.open_match(&alice, 2, (0, 0), key.pubkey(), NOBODY));
        let own = match_pda(&alice.pubkey(), 2);
        for joiner in [&alice, &key] {
            assert_error(
                env.join_match(joiner, own, bob_key.pubkey(), PRICE),
                SoluckyError::OwnMatch,
            );
        }
    }

    #[test]
    fn an_expired_deal_slot_is_pinned_again() {
        let mut env = Env::with_queens();
        let seats = env.joined();
        let target = env.queens(&seats.game).target_slot;
        env.set_slot(target + 1, &[target - 1]);
        assert_error(
            env.deal_match(seats.game),
            SoluckyError::RandomnessUnavailable,
        );

        let now = target + DRAW_WINDOW_SLOTS + 1;
        env.set_slot(now, &[now - 1, now - 2]);
        assert_ok(env.deal_match(seats.game));
        let repinned = env.queens(&seats.game);
        assert_eq!(repinned.status, MatchStatus::Dealing);
        assert_eq!(repinned.target_slot, now + DRAW_DELAY_SLOTS);
    }

    #[test]
    fn a_mate_among_many_pieces_stays_cheap() {
        let mut env = Env::with_queens();
        // A smothered mate with three queens and a rook looking on: every reply is tried.
        let seats = env.playing("6rk/6pp/3q4/4N3/8/4q2q/8/K7", 0);
        let meta = assert_ok(env.play(&seats.alice_key, seats.game, 10, "e5f7"));
        assert_eq!(env.queens(&seats.game).reason, EndReason::Checkmate);
        assert!(
            meta.compute_units_consumed < 200_000,
            "{} CU",
            meta.compute_units_consumed
        );
        println!("mate among many pieces: {} CU", meta.compute_units_consumed);

        // A quiet move on a full board, and the deal.
        let seats = {
            let seats = env.joined_as(8);
            env.pass(DRAW_DELAY_SLOTS + 1);
            let meta = assert_ok(env.deal_match(seats.game));
            println!("deal: {} CU", meta.compute_units_consumed);
            assert!(meta.compute_units_consumed < 100_000);
            seats
        };
        let slot = env.slot();
        env.rig(seats.game, |game| {
            game.board = board("rqqk4/8/8/8/8/8/8/4KQQR");
            game.turn = 0;
            game.turn_slot = slot;
            game.plies = 10;
        });
        let meta = assert_ok(env.play(&seats.alice_key, seats.game, 10, "h1h2"));
        println!("quiet move: {} CU", meta.compute_units_consumed);
        assert!(meta.compute_units_consumed < 100_000);
    }

    #[test]
    fn a_match_is_staked_in_chips_by_its_player_or_their_browser_key() {
        let mut env = Env::with_queens();
        // Bonus chips only play the house's games.
        let alice = env.wallet();
        env.give_chips(&alice.pubkey(), STAKE - 1, 10 * STAKE);
        let key = env.delegate(&alice);
        assert_error(
            env.open_match(&alice, 1, (1, 0), key.pubkey(), NOBODY),
            SoluckyError::NotEnoughChips,
        );
        env.give_chips(&alice.pubkey(), 1, 0);

        // Her browser key opens for her, and moves for her too; another
        // wallet cannot open on her chips.
        let mallory = env.player();
        assert_error(
            env.open_match_as(
                &mallory,
                alice.pubkey(),
                1,
                (1, 0),
                mallory.pubkey(),
                NOBODY,
            ),
            SoluckyError::NotSessionKey,
        );
        let (key_before, cashier) = (env.balance(&key.pubkey()), env.cashier_balance());
        assert_ok(env.open_match_as(&key, alice.pubkey(), 1, (1, 0), key.pubkey(), NOBODY));
        let game = match_pda(&alice.pubkey(), 1);
        // The key fronted the rent, and the cashier paid it back.
        let rent = env.rent(&game);
        assert_eq!(env.balance(&key.pubkey()), key_before - TX_FEE);
        assert_eq!(cashier - env.cashier_balance(), rent);
        assert_eq!(env.chips(&alice.pubkey()), (0, 10 * STAKE));
        let opened = env.queens(&game);
        assert_eq!(opened.players[0], alice.pubkey());
        assert_eq!(opened.delegates[0], key.pubkey());

        // Bob's key joins for him, on his chips only.
        let bob = env.player();
        let bob_key = env.delegate(&bob);
        assert_error(
            env.join_match_as(&bob_key, mallory.pubkey(), game, bob_key.pubkey(), STAKE),
            SoluckyError::NotSessionKey,
        );
        assert_ok(env.join_match_as(&bob_key, bob.pubkey(), game, bob_key.pubkey(), STAKE));
        assert_eq!(env.chips(&bob.pubkey()), (CHIPS - STAKE, 0));
        let joined = env.queens(&game);
        assert_eq!(joined.players, [alice.pubkey(), bob.pubkey()]);
        assert_eq!(joined.status, MatchStatus::Dealing);

        // The keys play; Alice resigns, and Bob's purse gets the pot.
        env.pass(DRAW_DELAY_SLOTS + 1);
        assert_ok(env.deal_match(game));
        assert_ok(env.seat_action(&key, game, instruction::ResignMatch {}));
        assert_ok(env.settle_match(game));
        let fee = fee_of(2 * STAKE, FEE_BPS);
        assert_eq!(env.chips(&bob.pubkey()), (CHIPS + STAKE - fee, 0));
        assert_eq!(env.chips(&alice.pubkey()), (0, 10 * STAKE));
    }
}

/// Poker: tournament tables whose creator sets the terms; the dealer key
/// starts and settles them.
mod poker_tables {
    use super::*;
    use solucky::{
        Dealer, PokerStatus, PokerTable, PokerTerms, DEALER_SEED, NO_SEAT, POKER,
        POKER_LIFE_SECONDS, POKER_SEED,
    };

    const BUY: u64 = 50 * PRICE;
    const ROYALTY_BPS: u16 = 1_000;

    fn table_pda(creator: &Pubkey, nonce: u64) -> Pubkey {
        Pubkey::find_program_address(
            &[POKER_SEED, creator.as_ref(), &nonce.to_le_bytes()],
            &solucky::ID,
        )
        .0
    }

    fn dealer_pda() -> Pubkey {
        Pubkey::find_program_address(&[DEALER_SEED], &solucky::ID).0
    }

    /// Six seats, 5,000 to 20,000 chips, 10% to the creator, 60/30/10 to three places.
    fn terms() -> PokerTerms {
        PokerTerms {
            seats: 6,
            min_buy_in: BUY,
            max_buy_in: 4 * BUY,
            small_blind: 50,
            level_seconds: 600,
            late_seconds: 900,
            royalty_bps: ROYALTY_BPS,
            payout_bps: [6_000, 3_000, 1_000],
        }
    }

    struct Poker {
        env: Env,
        dealer: Keypair,
        creator: Keypair,
        table: Pubkey,
    }

    impl Env {
        fn poker_table(&self, address: &Pubkey) -> PokerTable {
            self.fetch(address)
        }

        fn set_dealer(&mut self, authority: &Keypair, key: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::SetDealer { key },
                    accounts::SetDealer {
                        authority: authority.pubkey(),
                        config: config_pda(),
                        dealer: dealer_pda(),
                        system_program: system_program::ID,
                    },
                ),
                authority,
                &[],
            )
        }

        fn open_poker(&mut self, creator: &Keypair, nonce: u64, terms: PokerTerms) -> TxResult {
            self.open_poker_as(creator, creator.pubkey(), nonce, terms)
        }

        /// Opens a table for the creator `owner`, signed by `signer`.
        fn open_poker_as(
            &mut self,
            signer: &Keypair,
            owner: Pubkey,
            nonce: u64,
            terms: PokerTerms,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::OpenPokerTable { nonce, terms },
                    accounts::OpenPokerTable {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        cashier: cashier_pda(),
                        config: config_pda(),
                        game: game_pda(POKER),
                        poker_table: table_pda(&owner, nonce),
                        system_program: system_program::ID,
                    },
                ),
                signer,
                &[],
            )
        }

        /// Buys chips at a seat from the purse of `owner`, signed by `buyer`.
        fn buy_chips_with(
            &mut self,
            buyer: &Keypair,
            owner: Pubkey,
            table: Pubkey,
            seat: u8,
            amount: u64,
            terms: PokerTerms,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::BuyPokerChips {
                        seat,
                        amount,
                        terms,
                    },
                    accounts::BuyPokerChips {
                        buyer: buyer.pubkey(),
                        purse: purse_pda(&owner),
                        config: config_pda(),
                        poker_table: table,
                    },
                ),
                buyer,
                &[],
            )
        }

        fn buy_chips(&mut self, buyer: &Keypair, table: Pubkey, seat: u8, amount: u64) -> TxResult {
            let terms = self.poker_table(&table).terms;
            self.buy_chips_with(buyer, buyer.pubkey(), table, seat, amount, terms)
        }

        fn leave_poker_as(&mut self, signer: &Keypair, owner: Pubkey, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::LeavePokerTable {},
                    accounts::LeavePokerTable {
                        player: signer.pubkey(),
                        purse: purse_pda(&owner),
                        poker_table: table,
                    },
                ),
                signer,
                &[],
            )
        }

        fn leave_poker(&mut self, player: &Keypair, table: Pubkey) -> TxResult {
            self.leave_poker_as(player, player.pubkey(), table)
        }

        fn cancel_poker_as(&mut self, signer: &Keypair, owner: Pubkey, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::CancelPokerTable {},
                    accounts::CancelPokerTable {
                        signer: signer.pubkey(),
                        purse: purse_pda(&owner),
                        poker_table: table,
                        cashier: cashier_pda(),
                    },
                ),
                signer,
                &[],
            )
        }

        fn cancel_poker(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            self.cancel_poker_as(creator, creator.pubkey(), table)
        }

        fn start_poker(&mut self, dealer: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::StartPokerTable {},
                    accounts::StartPokerTable {
                        signer: dealer.pubkey(),
                        dealer: dealer_pda(),
                        poker_table: table,
                    },
                ),
                dealer,
                &[],
            )
        }

        /// Settles with `places`, paying the purses of those seats.
        fn settle_poker(&mut self, dealer: &Keypair, table: Pubkey, places: [u8; 3]) -> TxResult {
            let PokerTable { seats, creator, .. } = self.poker_table(&table);
            let owners = places
                .iter()
                .filter(|seat| **seat != NO_SEAT)
                .map(|seat| seats.get(usize::from(*seat)).copied().unwrap_or_default())
                .collect::<Vec<_>>();
            self.settle_poker_to(dealer, table, places, creator, &owners)
        }

        /// Settles, paying the royalty to `creator`'s purse and the places to
        /// the purses of `owners`.
        fn settle_poker_to(
            &mut self,
            dealer: &Keypair,
            table: Pubkey,
            places: [u8; 3],
            creator: Pubkey,
            owners: &[Pubkey],
        ) -> TxResult {
            let instruction = ix(
                instruction::SettlePokerTable { places },
                accounts::SettlePokerTable {
                    signer: dealer.pubkey(),
                    dealer: dealer_pda(),
                    poker_table: table,
                    creator_purse: purse_pda(&creator),
                },
            );
            self.send(with_purses(instruction, owners), dealer, &[])
        }

        fn refund_poker(&mut self, table: Pubkey) -> TxResult {
            let seats = self.poker_table(&table).seats;
            let owners = seats
                .into_iter()
                .filter(|seat| *seat != Pubkey::default())
                .collect::<Vec<_>>();
            self.refund_poker_to(table, &owners)
        }

        fn refund_poker_to(&mut self, table: Pubkey, owners: &[Pubkey]) -> TxResult {
            self.crank(with_purses(
                ix(
                    instruction::RefundPokerTable {},
                    accounts::RefundPokerTable { poker_table: table },
                ),
                owners,
            ))
        }

        fn close_poker(&mut self, table: Pubkey) -> TxResult {
            self.crank(ix(
                instruction::ClosePokerTable {},
                accounts::ClosePokerTable {
                    poker_table: table,
                    cashier: cashier_pda(),
                },
            ))
        }
    }

    impl Poker {
        /// Poker open with `PRICE` as its lowest buy-in, a dealer, and a table with `terms`.
        fn with(terms: PokerTerms) -> Self {
            let mut env = Env::new();
            let admin = env.admin.insecure_clone();
            assert_ok(env.set_game(&admin, POKER, PRICE, FEE_BPS));
            let dealer = env.player();
            assert_ok(env.set_dealer(&admin, dealer.pubkey()));
            let creator = env.player();
            assert_ok(env.open_poker(&creator, 1, terms));
            let table = table_pda(&creator.pubkey(), 1);
            Self {
                env,
                dealer,
                creator,
                table,
            }
        }

        fn new() -> Self {
            Self::with(terms())
        }

        /// `count` players, each sat with one `BUY` from seat 0, and the table started.
        fn playing(count: u8) -> (Self, Vec<Keypair>) {
            let mut poker = Self::new();
            let players = (0..count)
                .map(|seat| {
                    let player = poker.env.player();
                    assert_ok(poker.env.buy_chips(&player, poker.table, seat, BUY));
                    player
                })
                .collect();
            let dealer = poker.dealer.insecure_clone();
            assert_ok(poker.env.start_poker(&dealer, poker.table));
            (poker, players)
        }

        fn chips(&self, player: &Keypair) -> u64 {
            self.env.chips(&player.pubkey()).0
        }
    }

    #[test]
    fn only_the_authority_names_the_dealer() {
        let mut poker = Poker::new();
        let mallory = poker.env.player();
        assert_error(
            poker.env.set_dealer(&mallory, mallory.pubkey()),
            SoluckyError::Unauthorized,
        );
        let admin = poker.env.admin.insecure_clone();
        assert_ok(poker.env.set_dealer(&admin, mallory.pubkey()));
        assert_eq!(
            poker.env.fetch::<Dealer>(&dealer_pda()).key,
            mallory.pubkey()
        );
    }

    #[test]
    fn a_table_opens_with_its_terms_and_refuses_bad_ones() {
        let mut poker = Poker::new();
        let opened = poker.env.poker_table(&poker.table);
        assert_eq!(opened.status, PokerStatus::Open);
        assert_eq!(opened.creator, poker.creator.pubkey());
        assert_eq!((opened.terms, opened.fee_bps), (terms(), FEE_BPS));
        assert_eq!(
            poker.env.balance(&poker.table),
            poker.env.rent(&poker.table)
        );

        let creator = poker.creator.insecure_clone();
        let bad = [
            PokerTerms {
                seats: 1,
                ..terms()
            },
            PokerTerms {
                seats: 10,
                ..terms()
            },
            PokerTerms {
                min_buy_in: PRICE - 1,
                ..terms()
            },
            PokerTerms {
                max_buy_in: BUY - 1,
                ..terms()
            },
            PokerTerms {
                small_blind: 0,
                ..terms()
            },
            PokerTerms {
                small_blind: BUY / 2 + 1,
                ..terms()
            },
            PokerTerms {
                late_seconds: 21_601,
                ..terms()
            },
            PokerTerms {
                royalty_bps: 3_001,
                ..terms()
            },
            PokerTerms {
                payout_bps: [5_000, 3_000, 1_000],
                ..terms()
            },
            PokerTerms {
                payout_bps: [4_000, 6_000, 0],
                ..terms()
            },
            PokerTerms {
                payout_bps: [0, 0, 10_000],
                ..terms()
            },
        ];
        for (nonce, terms) in bad.into_iter().enumerate() {
            assert_error(
                poker.env.open_poker(&creator, 10 + nonce as u64, terms),
                SoluckyError::InvalidTerms,
            );
        }

        // The creator fronts the rent and the cashier pays it back.
        let (before, cashier) = (
            poker.env.balance(&creator.pubkey()),
            poker.env.cashier_balance(),
        );
        assert_ok(poker.env.open_poker(
            &creator,
            30,
            PokerTerms {
                min_buy_in: PRICE,
                small_blind: PRICE / 2,
                royalty_bps: 3_000,
                payout_bps: [10_000, 0, 0],
                ..terms()
            },
        ));
        let rent = poker.env.rent(&table_pda(&creator.pubkey(), 30));
        assert_eq!(poker.env.balance(&creator.pubkey()), before - TX_FEE);
        assert_eq!(cashier - poker.env.cashier_balance(), rent);

        poker.env.pause(true);
        assert_error(
            poker.env.open_poker(&creator, 31, terms()),
            SoluckyError::Paused,
        );
    }

    #[test]
    fn players_buy_chips_within_the_range_one_seat_each() {
        let mut poker = Poker::new();
        let (table, rent) = (poker.table, poker.env.rent(&poker.table));
        let alice = poker.env.player();
        let bob = poker.env.player();

        for amount in [BUY - 1, 4 * BUY + 1] {
            assert_error(
                poker.env.buy_chips(&alice, table, 0, amount),
                SoluckyError::InvalidBuyIn,
            );
        }
        assert_error(
            poker.env.buy_chips(&alice, table, 6, BUY),
            SoluckyError::SeatTaken,
        );
        let other = PokerTerms {
            royalty_bps: 3_000,
            ..terms()
        };
        assert_error(
            poker
                .env
                .buy_chips_with(&alice, alice.pubkey(), table, 0, BUY, other),
            SoluckyError::PokerChanged,
        );

        let start = poker.env.balance(&alice.pubkey());
        assert_ok(poker.env.buy_chips(&alice, table, 2, BUY));
        assert_eq!(poker.env.balance(&alice.pubkey()), start - TX_FEE);
        assert_eq!(poker.chips(&alice), CHIPS - BUY);
        assert_error(
            poker.env.buy_chips(&bob, table, 2, BUY),
            SoluckyError::SeatTaken,
        );
        assert_error(
            poker.env.buy_chips(&alice, table, 3, BUY),
            SoluckyError::AlreadySeated,
        );
        // More chips at their own seat.
        assert_ok(poker.env.buy_chips(&alice, table, 2, 2 * BUY));
        assert_ok(poker.env.buy_chips(&bob, table, 0, BUY));

        let sold = poker.env.poker_table(&table);
        assert_eq!(sold.seated, 2);
        assert_eq!(
            (sold.seats[2], sold.seats[0]),
            (alice.pubkey(), bob.pubkey())
        );
        assert_eq!(
            (sold.paid[2], sold.paid[0], sold.pot),
            (3 * BUY, BUY, 4 * BUY)
        );
        assert_eq!(poker.chips(&alice), CHIPS - 3 * BUY);
        assert_eq!(poker.env.balance(&table), rent);

        poker.env.pause(true);
        assert_error(
            poker.env.buy_chips(&bob, table, 0, BUY),
            SoluckyError::Paused,
        );
    }

    #[test]
    fn chips_are_bought_with_chips_never_bonus_by_a_player_or_their_key() {
        let mut poker = Poker::new();
        let table = poker.table;
        // Bonus chips only play the house's games.
        let alice = poker.env.wallet();
        poker.env.give_chips(&alice.pubkey(), BUY - 1, 10 * BUY);
        assert_error(
            poker.env.buy_chips(&alice, table, 0, BUY),
            SoluckyError::NotEnoughChips,
        );
        poker.env.give_chips(&alice.pubkey(), 1, 0);

        // Her browser key buys and leaves for her; another wallet cannot.
        let key = poker.env.delegate(&alice);
        let mallory = poker.env.player();
        assert_error(
            poker
                .env
                .buy_chips_with(&mallory, alice.pubkey(), table, 0, BUY, terms()),
            SoluckyError::NotSessionKey,
        );
        assert_ok(
            poker
                .env
                .buy_chips_with(&key, alice.pubkey(), table, 0, BUY, terms()),
        );
        assert_eq!(poker.env.poker_table(&table).seats[0], alice.pubkey());
        assert_eq!(poker.env.chips(&alice.pubkey()), (0, 10 * BUY));
        assert_error(
            poker.env.leave_poker_as(&mallory, alice.pubkey(), table),
            SoluckyError::NotSessionKey,
        );
        assert_ok(poker.env.leave_poker_as(&key, alice.pubkey(), table));
        assert_eq!(poker.env.chips(&alice.pubkey()), (BUY, 10 * BUY));

        // A creator's key opens and cancels a table for them.
        let carol = poker.env.player();
        let carol_key = poker.env.delegate(&carol);
        assert_error(
            poker
                .env
                .open_poker_as(&mallory, carol.pubkey(), 1, terms()),
            SoluckyError::NotSessionKey,
        );
        assert_ok(
            poker
                .env
                .open_poker_as(&carol_key, carol.pubkey(), 1, terms()),
        );
        let own = table_pda(&carol.pubkey(), 1);
        assert_eq!(poker.env.poker_table(&own).creator, carol.pubkey());
        assert_error(
            poker.env.cancel_poker_as(&mallory, carol.pubkey(), own),
            SoluckyError::NotSessionKey,
        );
        assert_ok(poker.env.cancel_poker_as(&carol_key, carol.pubkey(), own));
    }

    #[test]
    fn a_player_leaves_with_the_buy_in_before_the_first_hand_only() {
        let mut poker = Poker::new();
        let table = poker.table;
        let (alice, bob, carol) = (poker.env.player(), poker.env.player(), poker.env.player());
        let (creator, dealer) = (
            poker.creator.insecure_clone(),
            poker.dealer.insecure_clone(),
        );
        assert_ok(poker.env.buy_chips(&alice, table, 0, 2 * BUY));
        assert_error(poker.env.leave_poker(&bob, table), SoluckyError::NotSeated);
        assert_error(
            poker.env.cancel_poker(&creator, table),
            SoluckyError::PokerNotEmpty,
        );
        assert_error(
            poker.env.start_poker(&dealer, table),
            SoluckyError::PokerNeedsPlayers,
        );

        let before = poker.env.balance(&alice.pubkey());
        assert_ok(poker.env.leave_poker(&alice, table));
        assert_eq!(poker.chips(&alice), CHIPS);
        assert_eq!(poker.env.balance(&alice.pubkey()), before - TX_FEE);
        let left = poker.env.poker_table(&table);
        assert_eq!(
            (left.seated, left.pot, left.seats[0]),
            (0, 0, Pubkey::default())
        );

        assert_ok(poker.env.buy_chips(&alice, table, 0, BUY));
        assert_ok(poker.env.buy_chips(&bob, table, 1, BUY));
        assert_error(
            poker.env.start_poker(&alice, table),
            SoluckyError::NotDealer,
        );
        assert_ok(poker.env.start_poker(&dealer, table));
        assert_eq!(poker.env.poker_table(&table).status, PokerStatus::Playing);
        assert_error(
            poker.env.leave_poker(&alice, table),
            SoluckyError::PokerNotOpen,
        );
        assert_error(
            poker.env.start_poker(&dealer, table),
            SoluckyError::PokerNotOpen,
        );

        // Late entry: a new player sits, a seated one buys more, until it closes.
        assert_ok(poker.env.buy_chips(&carol, table, 2, BUY));
        let started = poker.env.poker_table(&table).started_at;
        poker.env.set_time(started + 899);
        assert_ok(poker.env.buy_chips(&alice, table, 0, BUY));
        poker.env.set_time(started + 900);
        assert_error(
            poker.env.buy_chips(&alice, table, 0, BUY),
            SoluckyError::PokerBuyClosed,
        );
    }

    #[test]
    fn the_creator_cancels_an_empty_table_and_the_cashier_takes_back_its_rent() {
        let mut poker = Poker::new();
        let table = poker.table;
        let mallory = poker.env.player();
        let creator = poker.creator.insecure_clone();
        assert_error(
            poker.env.cancel_poker(&mallory, table),
            SoluckyError::Unauthorized,
        );
        let (rent, cashier) = (poker.env.rent(&table), poker.env.cashier_balance());
        let before = poker.env.balance(&creator.pubkey());
        assert_ok(poker.env.cancel_poker(&creator, table));
        assert_eq!(poker.env.cashier_balance(), cashier + rent);
        assert_eq!(poker.env.balance(&creator.pubkey()), before - TX_FEE);
    }

    #[test]
    fn three_places_are_paid_their_shares_and_the_creator_the_royalty() {
        let (mut poker, players) = Poker::playing(4);
        let table = poker.table;
        let dealer = poker.dealer.insecure_clone();
        let rent = poker.env.rent(&table);
        // A gift to the table never changes what anyone gets.
        poker.env.svm.airdrop(&table, 3 * SOL).unwrap();
        assert_error(
            poker.env.settle_poker(&players[0], table, [3, 1, 0]),
            SoluckyError::NotDealer,
        );
        let before: Vec<u64> = players.iter().map(|p| poker.chips(p)).collect();
        let creator_before = poker.chips(&poker.creator);

        for places in [
            [3, 1, NO_SEAT],
            [3, 3, 1],
            [3, 1, 5],
            [3, 1, 9],
            [NO_SEAT, 1, 0],
        ] {
            assert_error(
                poker.env.settle_poker(&dealer, table, places),
                SoluckyError::InvalidPlaces,
            );
        }
        // The purses paid are the places' own, and the royalty the creator's.
        let creator = poker.creator.pubkey();
        let owners = [
            players[3].pubkey(),
            players[1].pubkey(),
            players[0].pubkey(),
        ];
        assert_error(
            poker.env.settle_poker_to(
                &dealer,
                table,
                [3, 1, 0],
                creator,
                &[owners[0], owners[1], dealer.pubkey()],
            ),
            SoluckyError::WrongPurse,
        );
        assert_error(
            poker
                .env
                .settle_poker_to(&dealer, table, [3, 1, 0], owners[2], &owners),
            SoluckyError::WrongPurse,
        );

        assert_ok(poker.env.settle_poker(&dealer, table, [3, 1, 0]));
        let pot = 4 * BUY;
        let fee = fee_of(pot, FEE_BPS);
        let royalty = fee_of(pot, ROYALTY_BPS);
        let prize = pot - fee - royalty;
        let payouts = [prize * 6 / 10, prize * 3 / 10, prize / 10];
        assert_eq!(payouts.iter().sum::<u64>(), prize);
        let settled = poker.env.poker_table(&table);
        assert_eq!(settled.status, PokerStatus::Settled);
        assert_eq!(settled.payouts, payouts);
        assert_eq!((settled.royalty, settled.fee), (royalty, fee));
        assert_eq!(settled.winners, owners);
        assert_eq!(poker.chips(&players[3]), before[3] + payouts[0]);
        assert_eq!(poker.chips(&players[1]), before[1] + payouts[1]);
        assert_eq!(poker.chips(&players[0]), before[0] + payouts[2]);
        assert_eq!(poker.chips(&players[2]), before[2]);
        assert_eq!(poker.chips(&poker.creator), creator_before + royalty);
        assert_eq!(poker.env.balance(&table), rent + 3 * SOL);
        assert_error(
            poker.env.settle_poker(&dealer, table, [3, 1, 0]),
            SoluckyError::PokerNotPlaying,
        );
        assert_error(poker.env.refund_poker(table), SoluckyError::PokerNotPlaying);

        // An hour later anyone closes it: the rent, and the gift, go to the cashier.
        assert_error(
            poker.env.close_poker(table),
            SoluckyError::PokerCloseTooEarly,
        );
        poker.env.set_time(settled.settled_at + PRUNE_DELAY_SECONDS);
        let cashier = poker.env.cashier_balance();
        assert_ok(poker.env.close_poker(table));
        assert_eq!(poker.env.cashier_balance(), cashier + rent + 3 * SOL);
    }

    #[test]
    fn two_players_at_a_table_of_three_prizes_give_the_third_share_to_the_first() {
        let (mut poker, players) = Poker::playing(2);
        let (table, dealer) = (poker.table, poker.dealer.insecure_clone());
        let before = poker.chips(&players[1]);
        assert_error(
            poker
                .env
                .settle_poker(&dealer, table, [1, NO_SEAT, NO_SEAT]),
            SoluckyError::InvalidPlaces,
        );
        assert_ok(poker.env.settle_poker(&dealer, table, [1, 0, NO_SEAT]));
        let pot = 2 * BUY;
        let prize = pot - fee_of(pot, FEE_BPS) - fee_of(pot, ROYALTY_BPS);
        let settled = poker.env.poker_table(&table);
        assert_eq!(settled.payouts, [prize * 7 / 10, prize * 3 / 10, 0]);
        assert_eq!(poker.chips(&players[1]), before + prize * 7 / 10);
    }

    #[test]
    fn one_winner_takes_the_whole_prize_and_no_royalty_means_none() {
        let mut poker = Poker::with(PokerTerms {
            royalty_bps: 0,
            payout_bps: [10_000, 0, 0],
            ..terms()
        });
        let (table, dealer) = (poker.table, poker.dealer.insecure_clone());
        let (alice, bob) = (poker.env.player(), poker.env.player());
        assert_ok(poker.env.buy_chips(&alice, table, 0, BUY));
        assert_ok(poker.env.buy_chips(&bob, table, 1, 3 * BUY));
        assert_ok(poker.env.start_poker(&dealer, table));
        let before = poker.chips(&alice);
        let creator_before = poker.chips(&poker.creator);
        assert_ok(
            poker
                .env
                .settle_poker(&dealer, table, [0, NO_SEAT, NO_SEAT]),
        );
        let pot = 4 * BUY;
        assert_eq!(poker.chips(&alice), before + pot - fee_of(pot, FEE_BPS));
        assert_eq!(poker.chips(&poker.creator), creator_before);
    }

    #[test]
    fn a_table_nobody_settles_refunds_every_buy_in_after_a_day() {
        let (mut poker, players) = Poker::playing(3);
        let table = poker.table;
        assert_ok(poker.env.buy_chips(&players[1], table, 1, 2 * BUY));
        let rent = poker.env.rent(&table);
        let before: Vec<u64> = players.iter().map(|p| poker.chips(p)).collect();
        let started = poker.env.poker_table(&table).started_at;

        poker.env.set_time(started + POKER_LIFE_SECONDS - 1);
        assert_error(
            poker.env.refund_poker(table),
            SoluckyError::PokerRefundTooEarly,
        );
        poker.env.set_time(started + POKER_LIFE_SECONDS);
        // Every seat's own purse, in seat order.
        let owners: Vec<Pubkey> = players.iter().map(|p| p.pubkey()).collect();
        assert_error(
            poker.env.refund_poker_to(table, &owners[..2]),
            SoluckyError::InvalidPlaces,
        );
        assert_error(
            poker
                .env
                .refund_poker_to(table, &[owners[1], owners[0], owners[2]]),
            SoluckyError::WrongPurse,
        );
        assert_ok(poker.env.refund_poker(table));
        assert_eq!(poker.chips(&players[0]), before[0] + BUY);
        assert_eq!(poker.chips(&players[1]), before[1] + 3 * BUY);
        assert_eq!(poker.chips(&players[2]), before[2] + BUY);
        assert_eq!(poker.env.balance(&table), rent);
        let refunded = poker.env.poker_table(&table);
        assert_eq!((refunded.status, refunded.fee), (PokerStatus::Refunded, 0));
        let dealer = poker.dealer.insecure_clone();
        assert_error(
            poker.env.settle_poker(&dealer, table, [0, 1, 2]),
            SoluckyError::PokerNotPlaying,
        );

        poker
            .env
            .set_time(refunded.settled_at + PRUNE_DELAY_SECONDS);
        let cashier = poker.env.cashier_balance();
        assert_ok(poker.env.close_poker(table));
        assert_eq!(poker.env.cashier_balance(), cashier + rent);
    }
}
