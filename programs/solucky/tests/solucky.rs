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
        AccountDeserialize, AccountSerialize, InstructionData, Space, ToAccountMetas,
    },
    litesvm::{
        types::{FailedTransactionMetadata, TransactionMetadata},
        LiteSVM,
    },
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
        utils::{guess_outcome, Board, BOARD_LEN},
        Bet, Config, ConfigUpdate, Game, Round, RoundStatus, Session, Stake, Ticket, Username,
        BET_SEED, CONFIG_SEED, DAILY, DAY_SECONDS, DRAW_DELAY_SLOTS, DRAW_WINDOW_SLOTS, GAME_SEED,
        GUESS, HOURLY, HOUR_SECONDS, MAX_LOTTERY_TICKETS, MAX_SESSION_SECONDS, MINUTE_SECONDS,
        MIN_TICKET_PRICE, NO_COUNTRY, PRUNE_DELAY_SECONDS, ROULETTE, ROULETTE_MAX_NUMBER,
        ROUND_SEED, SESSION_SEED, SLOT_HASHES_ID, TICKET_SEED, USERNAME_SEED,
    },
};

const PRICE: u64 = 100_000_000;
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

type TxResult = Result<TransactionMetadata, FailedTransactionMetadata>;

fn config_pda() -> Pubkey {
    Pubkey::find_program_address(&[CONFIG_SEED], &solucky::ID).0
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

fn session_pda(owner: &Pubkey) -> Pubkey {
    Pubkey::find_program_address(&[SESSION_SEED, owner.as_ref()], &solucky::ID).0
}

fn username_pda(name: &str) -> Pubkey {
    Pubkey::find_program_address(&[USERNAME_SEED, name.as_bytes()], &solucky::ID).0
}

fn ix(data: impl InstructionData, accounts: impl ToAccountMetas) -> Instruction {
    Instruction::new_with_bytes(solucky::ID, &data.data(), accounts.to_account_metas(None))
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
        };
        env.set_time(i64::from(DAY) * DAY_SECONDS + HOUR_SECONDS);
        env.set_slot(START_SLOT, &[START_SLOT - 1]);
        env
    }

    /// A deployed and initialized program, with the four games open.
    fn new() -> Self {
        let mut env = Self::deployed();
        let admin = env.admin.insecure_clone();
        assert_ok(env.initialize(&admin, MAX_NUMBER));
        for kind in [DAILY, HOURLY, GUESS, ROULETTE] {
            assert_ok(env.set_game(&admin, kind, PRICE, FEE_BPS));
        }
        env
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
        let message =
            Message::new_with_blockhash(&[instruction], Some(&payer.pubkey()), &blockhash);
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

    fn player(&mut self) -> Keypair {
        let player = Keypair::new();
        self.svm.airdrop(&player.pubkey(), 10 * SOL).unwrap();
        player
    }

    fn set_time(&mut self, unix_timestamp: i64) {
        let mut clock = self.svm.get_sysvar::<Clock>();
        clock.unix_timestamp = unix_timestamp;
        self.svm.set_sysvar(&clock);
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

    /// The game holds its rent and its carry, nothing else.
    #[track_caller]
    fn assert_balanced(&self, kind: u8) {
        assert_eq!(
            self.balance(&game_pda(kind)),
            self.rent(&game_pda(kind)) + self.game(kind).carry
        );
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

    fn buy(&mut self, buyer: &Keypair, kind: u8, period: u32, number: u32) -> TxResult {
        self.buy_full(buyer, kind, period, number, *b"ES", u64::MAX)
    }

    fn buy_full(
        &mut self,
        buyer: &Keypair,
        kind: u8,
        period: u32,
        number: u32,
        country: [u8; 2],
        max_price: u64,
    ) -> TxResult {
        let result = self.send(
            ix(
                instruction::BuyTicket {
                    kind,
                    period,
                    number,
                    country,
                    max_price,
                },
                accounts::BuyTicket {
                    buyer: buyer.pubkey(),
                    config: config_pda(),
                    game: game_pda(kind),
                    round: round_pda(kind, period),
                    ticket: ticket_pda(kind, period, number),
                    system_program: system_program::ID,
                },
            ),
            buyer,
            &[],
        );
        if result.is_ok() {
            self.sold.push((kind, period, number));
        }
        result
    }

    /// Buys `numbers` in one `buy_tickets`, paid by `buyer` or, with
    /// `session`, by the session `buyer` is the key of.
    fn buy_many(
        &mut self,
        buyer: &Keypair,
        session: Option<Pubkey>,
        kind: u8,
        period: u32,
        numbers: &[u32],
    ) -> TxResult {
        let tickets: Vec<Pubkey> = numbers
            .iter()
            .map(|n| ticket_pda(kind, period, *n))
            .collect();
        self.buy_many_with(buyer, session, kind, period, numbers, &tickets, u64::MAX)
    }

    #[allow(clippy::too_many_arguments)]
    fn buy_many_with(
        &mut self,
        buyer: &Keypair,
        session: Option<Pubkey>,
        kind: u8,
        period: u32,
        numbers: &[u32],
        tickets: &[Pubkey],
        max_price: u64,
    ) -> TxResult {
        let mut instruction = ix(
            instruction::BuyTickets {
                kind,
                period,
                numbers: numbers.to_vec(),
                country: *b"FR",
                max_price,
            },
            accounts::BuyTickets {
                buyer: buyer.pubkey(),
                session,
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

    /// Places roulette bets, `(mask, stake)` each, paid by `buyer` or, with
    /// `session`, by the session `buyer` is the key of.
    fn bet(
        &mut self,
        buyer: &Keypair,
        session: Option<Pubkey>,
        period: u32,
        bets: &[(u128, u64)],
    ) -> TxResult {
        let owner = session.map_or(buyer.pubkey(), |s| self.fetch::<Session>(&s).owner);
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
                    session,
                    config: config_pda(),
                    game: game_pda(ROULETTE),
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

    fn board(&self, period: u32) -> Board<Vec<u8>> {
        let account = self.svm.get_account(&round_pda(ROULETTE, period)).unwrap();
        Board(account.data[8 + Round::INIT_SPACE..].to_vec())
    }

    fn bet_of(&self, period: u32, owner: &Pubkey) -> Bet {
        self.fetch(&bet_pda(period, owner))
    }

    fn claim_bet(&mut self, period: u32, owner: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::ClaimBet {},
            accounts::ClaimBet {
                round: round_pda(ROULETTE, period),
                bet: bet_pda(period, &owner),
                owner,
            },
        ))
    }

    fn close_bet(&mut self, period: u32, owner: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::CloseBet {},
            accounts::CloseBet {
                round: round_pda(ROULETTE, period),
                bet: bet_pda(period, &owner),
                owner,
            },
        ))
    }

    /// Ends a roulette round, draws it from randomness whose first number
    /// passes `wanted`, pays its winners, gives the other bets their rent
    /// back and collects the fee. Returns the winners.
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
        let top = self.board(period).top(number);
        let bettors: Vec<Pubkey> = self
            .bettors
            .iter()
            .filter(|(p, _)| *p == period)
            .map(|(_, owner)| *owner)
            .collect();
        let mut winners = Vec::new();
        for owner in bettors {
            if self.bet_of(period, &owner).stakes[number] == top {
                assert_ok(self.claim_bet(period, owner));
                winners.push(owner);
            } else {
                assert_ok(self.close_bet(period, owner));
            }
        }
        assert_ok(self.collect(ROULETTE, period));
        winners
    }

    fn open_session(
        &mut self,
        owner: &Keypair,
        delegate: Pubkey,
        expires_at: i64,
        deposit: u64,
    ) -> TxResult {
        self.send(
            ix(
                instruction::OpenSession {
                    delegate,
                    expires_at,
                    deposit,
                },
                accounts::OpenSession {
                    owner: owner.pubkey(),
                    session: session_pda(&owner.pubkey()),
                    system_program: system_program::ID,
                },
            ),
            owner,
            &[],
        )
    }

    fn close_session(&mut self, authority: &Keypair, owner: Pubkey) -> TxResult {
        self.send(
            ix(
                instruction::CloseSession {},
                accounts::CloseSession {
                    authority: authority.pubkey(),
                    session: session_pda(&owner),
                    owner,
                },
            ),
            authority,
            &[],
        )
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

    fn claim_with(&mut self, kind: u8, period: u32, number: u32, owner: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::ClaimPrize {},
            accounts::ClaimPrize {
                round: round_pda(kind, period),
                ticket: ticket_pda(kind, period, number),
                owner,
            },
        ))
    }

    fn claim(&mut self, kind: u8, period: u32, number: u32) -> TxResult {
        let owner = self.ticket(kind, period, number).owner;
        self.claim_with(kind, period, number, owner)
    }

    fn collect_to(&mut self, kind: u8, period: u32, treasury: Pubkey) -> TxResult {
        self.crank(ix(
            instruction::CollectFee {},
            accounts::CollectFee {
                config: config_pda(),
                round: round_pda(kind, period),
                treasury,
            },
        ))
    }

    fn collect(&mut self, kind: u8, period: u32) -> TxResult {
        let treasury = self.config().treasury;
        self.collect_to(kind, period, treasury)
    }

    fn close_ticket(&mut self, owner: &Keypair, kind: u8, period: u32, number: u32) -> TxResult {
        self.send(
            ix(
                instruction::CloseTicket {},
                accounts::CloseTicket {
                    owner: owner.pubkey(),
                    round: round_pda(kind, period),
                    ticket: ticket_pda(kind, period, number),
                },
            ),
            owner,
            &[],
        )
    }

    fn prune(&mut self, kind: u8, period: u32) -> TxResult {
        self.crank(ix(
            instruction::PruneRound {},
            accounts::PruneRound {
                round: round_pda(kind, period),
                game: game_pda(kind),
            },
        ))
    }

    fn fund_pot(&mut self, funder: &Keypair, kind: u8, amount: u64) -> TxResult {
        self.send(
            ix(
                instruction::FundPot { amount },
                accounts::FundPot {
                    funder: funder.pubkey(),
                    game: game_pda(kind),
                    system_program: system_program::ID,
                },
            ),
            funder,
            &[],
        )
    }

    /// Draws, pays and collects a lottery round, ready to be pruned.
    fn settle(&mut self, kind: u8, period: u32) -> Ticket {
        let winner = self.close_and_draw(kind, period);
        assert_ok(self.claim(kind, period, winner.number));
        assert_ok(self.collect(kind, period));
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
    assert_eq!(game.carry, 0);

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

    assert_ok(env.buy(&alice, DAILY, DAY, 7));
    let round = env.round(DAILY, DAY);
    assert_eq!((round.kind, round.period), (DAILY, DAY));
    assert_eq!(round.status, RoundStatus::Open);
    assert_eq!(round.ticket_price, PRICE);
    assert_eq!(round.fee_bps, FEE_BPS);
    assert_eq!(round.max_number, MAX_NUMBER);
    assert_eq!(round.ticket_count, 1);
    assert_eq!(round.pot, PRICE);

    let ticket = env.ticket(DAILY, DAY, 7);
    assert_eq!(ticket.round, round_pda(DAILY, DAY));
    assert_eq!(ticket.owner, alice.pubkey());
    assert_eq!((ticket.number, ticket.index), (7, 0));
    assert_eq!(&ticket.country, b"ES");

    // Alice paid the ticket, the rent of both accounts and the network fee;
    // the round holds exactly its rent and the pot.
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.balance(&ticket_pda(DAILY, DAY, 7));
    assert_eq!(env.balance(&round_pda(DAILY, DAY)), round_rent + PRICE);
    assert_eq!(
        before - env.balance(&alice.pubkey()),
        PRICE + round_rent + ticket_rent + TX_FEE
    );

    // A number is sold once per round.
    assert_code(env.buy(&bob, DAILY, DAY, 7), 0);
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
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY)) + 5 * PRICE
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

    let admin = env.admin.insecure_clone();
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            paused: Some(true),
            ..Default::default()
        },
    ));
    assert_error(env.buy(&carol, GUESS, 0, 1), SoluckyError::Paused);
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            paused: Some(false),
            ..Default::default()
        },
    ));
    assert_ok(env.buy_full(&carol, DAILY, DAY, 1, NO_COUNTRY, u64::MAX));
}

#[test]
fn a_pause_stops_new_rounds_but_lets_rounds_on_sale_finish() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.buy(&alice, GUESS, 0, 1));
    assert_ok(env.buy(&alice, DAILY, DAY, 1));
    let admin = env.admin.insecure_clone();
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            paused: Some(true),
            ..Default::default()
        },
    ));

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

    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            paused: Some(false),
            ..Default::default()
        },
    ));
    assert_ok(env.buy(&alice, DAILY, DAY + 1, 1));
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
    assert_eq!(
        env.balance(&game_pda(DAILY)),
        env.rent(&game_pda(DAILY)) + carry
    );

    assert_error(env.close(DAILY, DAY), SoluckyError::RoundAlreadyDrawn);
    assert_error(env.draw(DAILY, DAY), SoluckyError::RoundNotClosed);

    let winner = env.winning_ticket(DAILY, DAY);
    let loser = *numbers.iter().find(|n| **n != closest).unwrap();
    assert_error(env.claim(DAILY, DAY, loser), SoluckyError::NotWinningTicket);

    // The prize can only go to the ticket's owner.
    let stranger = Keypair::new().pubkey();
    assert_code(
        env.claim_with(DAILY, DAY, winner.number, stranger),
        u32::from(ErrorCode::ConstraintHasOne),
    );
    assert_error(env.collect(DAILY, DAY), SoluckyError::RoundNotSettled);

    let winner_before = env.balance(&winner.owner);
    let treasury_before = env.balance(&env.treasury);
    assert_ok(env.claim(DAILY, DAY, winner.number));
    assert_eq!(env.balance(&winner.owner) - winner_before, payout_of(pot));
    assert_eq!(env.balance(&env.treasury), treasury_before);

    let round = env.round(DAILY, DAY);
    assert_eq!(round.status, RoundStatus::Settled);
    assert_eq!(round.winner, winner.owner);
    assert_eq!(round.winning_index, winner.index);
    assert_eq!(&round.winner_country, b"ES");
    assert!(!round.fee_collected);
    assert_error(
        env.claim(DAILY, DAY, winner.number),
        SoluckyError::RoundNotDrawn,
    );

    // The fee can only go to the configured treasury, once, and the round
    // keeps exactly its rent.
    assert_code(
        env.collect_to(DAILY, DAY, stranger),
        u32::from(ErrorCode::ConstraintAddress),
    );
    assert_ok(env.collect(DAILY, DAY));
    assert_eq!(env.balance(&env.treasury) - treasury_before, fee);
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY))
    );
    assert!(env.round(DAILY, DAY).fee_collected);
    assert_error(env.collect(DAILY, DAY), SoluckyError::FeeAlreadyCollected);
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

    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY + 1, winner.number));
    assert_eq!(env.balance(&alice.pubkey()) - before, payout_of(pot));
    assert_ok(env.collect(DAILY, DAY + 1));
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY + 1)),
        env.rent(&round_pda(DAILY, DAY + 1))
    );
    assert_eq!(
        env.balance(&game_pda(DAILY)),
        env.rent(&game_pda(DAILY)) + env.game(DAILY).carry
    );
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
    assert_ok(env.collect(HOURLY, HOUR));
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
    let before = env.balance(&carol.pubkey());
    assert_ok(env.claim(GUESS, 0, 7));
    assert_eq!(env.balance(&carol.pubkey()) - before, payout_of(pot));
    let round = env.round(GUESS, 0);
    assert_eq!(round.winner, carol.pubkey());
    assert_eq!(round.winning_number, 7);
    assert_ok(env.collect(GUESS, 0));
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
        env.close_ticket(&alice, DAILY, DAY, 1),
        SoluckyError::RoundNotSettled,
    );

    let winner = env.close_and_draw(DAILY, DAY);
    assert_error(
        env.close_ticket(&alice, DAILY, DAY, 1),
        SoluckyError::RoundNotSettled,
    );
    assert_ok(env.claim(DAILY, DAY, winner.number));

    // Only the owner can close a ticket.
    assert_code(
        env.close_ticket(&bob, DAILY, DAY, 1),
        u32::from(ErrorCode::ConstraintHasOne),
    );

    let rent = env.balance(&ticket_pda(DAILY, DAY, 1));
    let before = env.balance(&alice.pubkey());
    assert_ok(env.close_ticket(&alice, DAILY, DAY, 1));
    assert_eq!(env.balance(&alice.pubkey()), before + rent - TX_FEE);
    assert!(env
        .svm
        .get_account(&ticket_pda(DAILY, DAY, 1))
        .is_none_or(|a| a.lamports == 0));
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

    // A zero fee leaves nothing to collect: the whole 20% carries over.
    let winner = env.close_and_draw(DAILY, DAY + 1);
    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY + 1, winner.number));
    assert_eq!(env.balance(&alice.pubkey()) - before, payout_of(2 * PRICE));
    let round = env.round(DAILY, DAY + 1);
    assert_eq!(round.fee, 0);
    assert!(round.fee_collected);
    assert_eq!(env.game(DAILY).carry, 2 * PRICE / 5);
    assert_error(
        env.collect(DAILY, DAY + 1),
        SoluckyError::FeeAlreadyCollected,
    );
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
    assert_ok(env.update(&next, ConfigUpdate::default()));
    assert_ok(env.set_game(&next, DAILY, PRICE, FEE_BPS));
}

#[test]
fn the_treasury_can_win_too() {
    let mut env = Env::new();
    let admin = env.admin.insecure_clone();
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            treasury: Some(admin.pubkey()),
            ..Default::default()
        },
    ));
    assert_ok(env.buy_full(&admin, DAILY, DAY, 9, NO_COUNTRY, u64::MAX));

    let winner = env.close_and_draw(DAILY, DAY);
    let before = env.balance(&admin.pubkey());
    assert_ok(env.claim(DAILY, DAY, winner.number));
    assert_ok(env.collect(DAILY, DAY));
    assert_eq!(
        env.balance(&admin.pubkey()) - before,
        payout_of(PRICE) + fee_of(PRICE, FEE_BPS)
    );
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
}

#[test]
fn a_bad_treasury_never_blocks_the_winner() {
    let mut env = Env::new();
    let alice = env.player();
    let admin = env.admin.insecure_clone();
    assert_ok(env.buy(&alice, DAILY, DAY, 7));

    // A treasury that can never be written to, such as a sysvar.
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            treasury: Some(SLOT_HASHES_ID),
            ..Default::default()
        },
    ));
    let winner = env.close_and_draw(DAILY, DAY);
    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY, winner.number));
    assert_eq!(env.balance(&alice.pubkey()) - before, payout_of(PRICE));

    // Only the fee waits, until the authority fixes the treasury.
    assert!(env.collect(DAILY, DAY).is_err());
    let treasury = env.treasury;
    assert_ok(env.update(
        &admin,
        ConfigUpdate {
            treasury: Some(treasury),
            ..Default::default()
        },
    ));
    let treasury_before = env.balance(&treasury);
    assert_ok(env.collect(DAILY, DAY));
    assert_eq!(
        env.balance(&treasury) - treasury_before,
        fee_of(PRICE, FEE_BPS)
    );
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
        .minimum_balance_for_rent_exemption(account.data.len())
        + round.pot;
    env.svm.set_account(address, account).unwrap();

    // Number 1 goes second: almost the whole list moves.
    let meta = assert_ok(env.buy(&alice, DAILY, DAY, 1));
    println!(
        "buy into a full lottery round: {} CU",
        meta.compute_units_consumed
    );
    assert!(meta.compute_units_consumed < 150_000);
    assert_eq!(&env.numbers(DAILY, DAY)[..3], [0, 1, 2]);
    assert_eq!(
        env.balance(&address),
        env.rent(&address) + u64::from(MAX_LOTTERY_TICKETS) * PRICE
    );

    assert_error(env.buy(&alice, DAILY, DAY, 3), SoluckyError::RoundFull);
}

#[test]
fn many_numbers_sell_in_one_transaction() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let before = env.balance(&alice.pubkey());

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

    // Alice paid the tickets, every account's rent and one network fee; the
    // round holds exactly its rent and the pot.
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.balance(&ticket_pda(DAILY, DAY, 9));
    assert_eq!(env.balance(&round_pda(DAILY, DAY)), round_rent + 4 * PRICE);
    assert_eq!(
        before - env.balance(&alice.pubkey()),
        4 * PRICE + round_rent + 4 * ticket_rent + TX_FEE
    );

    // Taken numbers and repeats are skipped; Bob pays for 4 and 7 only.
    let before = env.balance(&bob.pubkey());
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
    assert_eq!(
        before - env.balance(&bob.pubkey()),
        2 * PRICE + 2 * ticket_rent + growth + TX_FEE
    );
    assert_eq!(
        env.balance(&round_pda(DAILY, DAY)),
        env.rent(&round_pda(DAILY, DAY)) + 6 * PRICE
    );

    // Nothing left to buy: the transaction fails instead of charging nothing.
    assert_error(
        env.buy_many(&bob, None, DAILY, DAY, &[3, 4]),
        SoluckyError::AllTaken,
    );
    // Single and batch purchases share one list.
    assert_code(env.buy(&bob, DAILY, DAY, 5), 0);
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
    // A session account needs its key to sign.
    assert_code(
        env.buy_many(&carol, Some(session_pda(&carol.pubkey())), DAILY, DAY, &[1]),
        u32::from(ErrorCode::AccountNotInitialized),
    );
    assert_ok(env.buy_many(&carol, None, DAILY, DAY, &[1, 2]));
}

#[test]
fn twenty_numbers_fit_in_one_transaction() {
    let mut env = Env::new();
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
    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim(GUESS, 0, 4));
    assert_eq!(env.balance(&alice.pubkey()) - before, payout_of(4 * PRICE));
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
    assert_ok(env.buy_many(&alice, None, DAILY, DAY, &[1, 3]));
    let ticket_rent = env.rent(&ticket_pda(DAILY, DAY, 3));
    assert_eq!(env.balance(&ticket_pda(DAILY, DAY, 1)), ticket_rent);
    assert_eq!(env.ticket(DAILY, DAY, 1).owner, alice.pubkey());

    let delegate = Keypair::new();
    env.svm.airdrop(&delegate.pubkey(), SOL / 100).unwrap();
    let expires = env.now() + DAY_SECONDS;
    assert_ok(env.open_session(&alice, delegate.pubkey(), expires, SOL));
    let session = Some(session_pda(&alice.pubkey()));
    assert_ok(env.buy_many(&delegate, session, DAILY, DAY, &[2, 4]));
    assert_eq!(env.balance(&ticket_pda(DAILY, DAY, 2)), SOL);
    assert_eq!(env.ticket(DAILY, DAY, 2).owner, alice.pubkey());
    assert_eq!(env.numbers(DAILY, DAY), [1, 2, 3, 4]);
}

#[test]
fn a_session_key_buys_for_its_owner_from_the_budget() {
    let mut env = Env::new();
    let alice = env.player();
    let delegate = Keypair::new();
    env.svm.airdrop(&delegate.pubkey(), SOL / 100).unwrap();
    let session = session_pda(&alice.pubkey());
    let expires = env.now() + DAY_SECONDS;

    let before = env.balance(&alice.pubkey());
    assert_ok(env.open_session(&alice, delegate.pubkey(), expires, 2 * SOL));
    let state: Session = env.fetch(&session);
    assert_eq!(state.owner, alice.pubkey());
    assert_eq!(state.delegate, delegate.pubkey());
    assert_eq!(state.expires_at, expires);
    let session_rent = env.rent(&session);
    assert_eq!(env.balance(&session), session_rent + 2 * SOL);
    assert_eq!(
        before - env.balance(&alice.pubkey()),
        2 * SOL + session_rent + TX_FEE
    );

    // The key opens the round and buys three numbers: the session pays it
    // all, the key only its network fee, and Alice owns the tickets.
    let key_before = env.balance(&delegate.pubkey());
    assert_ok(env.buy_many(&delegate, Some(session), DAILY, DAY, &[30, 10, 20]));
    assert_eq!(env.balance(&delegate.pubkey()), key_before - TX_FEE);
    let round_rent = env.rent(&round_pda(DAILY, DAY));
    let ticket_rent = env.rent(&ticket_pda(DAILY, DAY, 10));
    assert_eq!(
        env.balance(&session),
        session_rent + 2 * SOL - 3 * PRICE - round_rent - 3 * ticket_rent
    );
    assert_eq!(env.balance(&round_pda(DAILY, DAY)), round_rent + 3 * PRICE);
    for number in [10, 20, 30] {
        let ticket = env.ticket(DAILY, DAY, number);
        assert_eq!(ticket.owner, alice.pubkey());
        assert_eq!(env.balance(&ticket_pda(DAILY, DAY, number)), ticket_rent);
    }
    assert_eq!(env.numbers(DAILY, DAY), [10, 20, 30]);

    // In an open round, the key still pays nothing but the fee.
    let key_before = env.balance(&delegate.pubkey());
    assert_ok(env.buy_many(&delegate, Some(session), DAILY, DAY, &[40]));
    assert_eq!(env.balance(&delegate.pubkey()), key_before - TX_FEE);

    // Another key cannot spend it, even for Alice.
    let mallory = env.player();
    assert_error(
        env.buy_many(&mallory, Some(session), DAILY, DAY, &[50]),
        SoluckyError::NotSessionKey,
    );
    // The budget is a hard limit: what is left cannot pay for 20 more.
    let numbers: Vec<u32> = (100..120).collect();
    assert_error(
        env.buy_many(&delegate, Some(session), DAILY, DAY, &numbers),
        SoluckyError::SessionBudgetLow,
    );

    // A ticket bought with the session wins for Alice.
    let winner = env.close_and_draw(DAILY, DAY);
    assert_eq!(winner.owner, alice.pubkey());
    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim(DAILY, DAY, winner.number));
    assert_eq!(env.balance(&alice.pubkey()) - before, payout_of(4 * PRICE));
    // And the rent of its tickets goes back to her, not to the key.
    let before = env.balance(&alice.pubkey());
    assert_ok(env.close_ticket(&alice, DAILY, DAY, 10));
    assert_eq!(env.balance(&alice.pubkey()) - before, ticket_rent - TX_FEE);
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
fn a_session_ends_on_time_and_returns_everything_to_its_owner() {
    let mut env = Env::new();
    let alice = env.player();
    let delegate = Keypair::new();
    env.svm.airdrop(&delegate.pubkey(), SOL / 100).unwrap();
    let session = session_pda(&alice.pubkey());
    let now = env.now();

    assert_error(
        env.open_session(&alice, delegate.pubkey(), now, SOL),
        SoluckyError::InvalidSessionExpiry,
    );
    assert_error(
        env.open_session(
            &alice,
            delegate.pubkey(),
            now + MAX_SESSION_SECONDS + 1,
            SOL,
        ),
        SoluckyError::InvalidSessionExpiry,
    );
    assert_ok(env.open_session(&alice, delegate.pubkey(), now + HOUR_SECONDS, SOL));

    // Past its end, the key can no longer buy.
    env.set_time(now + HOUR_SECONDS);
    assert_error(
        env.buy_many(&delegate, Some(session), DAILY, DAY, &[1]),
        SoluckyError::SessionExpired,
    );

    // Opening again moves it to a new key and end, and adds to the budget.
    let other = Keypair::new();
    env.svm.airdrop(&other.pubkey(), SOL / 100).unwrap();
    let rent = env.rent(&session);
    assert_ok(env.open_session(&alice, other.pubkey(), now + 2 * HOUR_SECONDS, SOL / 2));
    assert_eq!(env.balance(&session), rent + SOL + SOL / 2);
    assert_error(
        env.buy_many(&delegate, Some(session), DAILY, DAY, &[1]),
        SoluckyError::NotSessionKey,
    );
    assert_ok(env.buy_many(&other, Some(session), DAILY, DAY, &[1]));

    // Only the owner and the key can end it, and the lamports go to the owner.
    let mallory = env.player();
    assert_error(
        env.close_session(&mallory, alice.pubkey()),
        SoluckyError::Unauthorized,
    );
    assert!(env.close_session(&other, mallory.pubkey()).is_err());
    let left = env.balance(&session);
    let before = env.balance(&alice.pubkey());
    assert_ok(env.close_session(&other, alice.pubkey()));
    assert_eq!(env.balance(&alice.pubkey()) - before, left);
    assert!(env
        .svm
        .get_account(&session)
        .is_none_or(|a| a.lamports == 0));

    // The owner can end a session on its own too.
    assert_ok(env.open_session(&alice, other.pubkey(), now + 2 * HOUR_SECONDS, SOL));
    assert_ok(env.close_session(&alice, alice.pubkey()));
    assert_code(
        env.buy_many(&other, Some(session), DAILY, DAY, &[2]),
        u32::from(ErrorCode::AccountNotInitialized),
    );
}

#[test]
fn a_batch_into_a_crowded_round_stays_cheap() {
    let mut env = Env::new();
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
        .minimum_balance_for_rent_exemption(account.data.len())
        + round.pot;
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
fn the_roulette_takes_stakes_every_minute_on_a_wheel_of_100() {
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

    // The first bet pays the round's rent, board included, while the weekly
    // pot is empty, and its own bet's rent, which comes back.
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    let before = env.balance(&alice.pubkey());
    assert_ok(env.stake(&alice, MINUTE, 10, PRICE));
    assert_eq!(
        before - env.balance(&alice.pubkey()),
        PRICE + round_rent + bet_rent + TX_FEE
    );
    assert_ok(env.stake(&bob, MINUTE, 80, PRICE));
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!(round.max_number, ROULETTE_MAX_NUMBER);
    assert_eq!((round.pot, round.ticket_count), (2 * PRICE, 2));
    let board = env.board(MINUTE);
    assert_eq!((board.top(10), board.ties(10)), (PRICE, 1));
    assert_eq!((board.top(11), board.ties(11)), (0, 0));
    assert_eq!(env.bet_of(MINUTE, &bob.pubkey()).stakes[80], PRICE);
    assert_error(env.close(ROULETTE, MINUTE), SoluckyError::RoundNotOver);
    assert_error(
        env.close_bet(MINUTE, bob.pubkey()),
        SoluckyError::RoundNotDrawn,
    );

    // A minute later, the next round is on sale.
    env.end_of(ROULETTE, MINUTE);
    assert_error(
        env.stake(&alice, MINUTE, 20, PRICE),
        SoluckyError::WrongRound,
    );
    assert_ok(env.stake(&alice, MINUTE + 1, 20, PRICE));

    // 98 is 12 steps from 10 past the top of the wheel, and 18 from 80: 10
    // wins. Its player takes half of the bets; the fee comes out of the
    // other half and the rest starts the weekly pot.
    assert_ok(env.close(ROULETTE, MINUTE));
    assert_ok(env.draw_where(ROULETTE, MINUTE, |x| x % 100 == 98));
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!((round.drawn_number, round.winning_number), (98, 10));
    assert_eq!(round.payout, PRICE);
    assert_eq!(round.fee, fee_of(2 * PRICE, FEE_BPS));
    assert_eq!(env.board(MINUTE).winners(), 1);
    assert_eq!(env.game(ROULETTE).carry, PRICE - round.fee);
    env.assert_balanced(ROULETTE);

    // Anyone sends the claim and the closes; the lamports go to the owners.
    assert_error(
        env.claim_bet(MINUTE, bob.pubkey()),
        SoluckyError::NotWinningBet,
    );
    assert_error(env.close_bet(MINUTE, alice.pubkey()), SoluckyError::BetWon);
    let before = env.balance(&bob.pubkey());
    assert_ok(env.close_bet(MINUTE, bob.pubkey()));
    assert_eq!(env.balance(&bob.pubkey()) - before, bet_rent);
    let before = env.balance(&alice.pubkey());
    assert_ok(env.claim_bet(MINUTE, alice.pubkey()));
    assert_eq!(env.balance(&alice.pubkey()) - before, PRICE + bet_rent);
    assert!(env.claim_bet(MINUTE, alice.pubkey()).is_err());
    let round = env.round(ROULETTE, MINUTE);
    assert_eq!(round.status, RoundStatus::Settled);
    assert_eq!(
        (round.winner, round.winner_country),
        (alice.pubkey(), *b"PT")
    );
    assert_ok(env.collect(ROULETTE, MINUTE));
    assert_eq!(env.balance(&round_pda(ROULETTE, MINUTE)), round_rent);
}

#[test]
fn the_highest_stake_takes_the_number_and_equal_stakes_split() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let carol = env.player();
    let dave = env.player();
    // Alice and Bob end level on 7, Bob in two bets; Carol is below them
    // there, and her bigger stake on 50 is further from the draw.
    assert_ok(env.stake(&alice, MINUTE, 7, 2 * PRICE + 1));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE));
    assert_ok(env.stake(&carol, MINUTE, 7, 2 * PRICE));
    assert_ok(env.stake(&carol, MINUTE, 50, 5 * PRICE));
    let board = env.board(MINUTE);
    assert_eq!((board.top(7), board.ties(7)), (2 * PRICE + 1, 1));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE + 1));
    let board = env.board(MINUTE);
    assert_eq!((board.top(7), board.ties(7)), (2 * PRICE + 1, 2));
    // Dave outbids them, then they catch up.
    assert_ok(env.stake(&dave, MINUTE, 7, 3 * PRICE));
    assert_eq!(env.board(MINUTE).ties(7), 1);
    assert_ok(env.stake(&alice, MINUTE, 7, PRICE));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE));
    assert_ok(env.stake(&dave, MINUTE, 7, 1 + PRICE));
    assert_ok(env.stake(&alice, MINUTE, 7, PRICE));
    assert_ok(env.stake(&bob, MINUTE, 7, PRICE));
    let board = env.board(MINUTE);
    assert_eq!((board.top(7), board.ties(7)), (4 * PRICE + 1, 3));

    env.end_of(ROULETTE, MINUTE);
    assert_ok(env.close(ROULETTE, MINUTE));
    assert_ok(env.draw_where(ROULETTE, MINUTE, |x| x % 100 == 8));
    let round = env.round(ROULETTE, MINUTE);
    let pot = 19 * PRICE + 3;
    assert_eq!((round.winning_number, round.pot), (7, pot));
    assert_eq!(env.board(MINUTE).winners(), 3);
    let each = pot / 2 / 3;
    assert_eq!(round.payout, each);
    // What the split rounds off joins the weekly pot.
    let fee = fee_of(pot, FEE_BPS);
    assert_eq!(env.game(ROULETTE).carry, pot - 3 * each - fee);
    env.assert_balanced(ROULETTE);

    assert_error(
        env.claim_bet(MINUTE, carol.pubkey()),
        SoluckyError::NotWinningBet,
    );
    assert_error(env.collect(ROULETTE, MINUTE), SoluckyError::RoundNotSettled);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    for (paid, winner) in [&alice, &bob, &dave].into_iter().enumerate() {
        assert_eq!(env.round(ROULETTE, MINUTE).status, RoundStatus::Drawn);
        assert_eq!(env.board(MINUTE).claimed(), paid as u32);
        let before = env.balance(&winner.pubkey());
        assert_ok(env.claim_bet(MINUTE, winner.pubkey()));
        assert_eq!(env.balance(&winner.pubkey()) - before, each + bet_rent);
    }
    assert_eq!(env.round(ROULETTE, MINUTE).status, RoundStatus::Settled);
    assert_ok(env.close_bet(MINUTE, carol.pubkey()));
    assert_ok(env.collect(ROULETTE, MINUTE));
    assert_eq!(
        env.balance(&round_pda(ROULETTE, MINUTE)),
        env.rent(&round_pda(ROULETTE, MINUTE))
    );
}

#[test]
fn a_colour_bet_puts_its_stake_on_each_of_its_numbers() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    // Red is the 50 odd numbers: one entry, one transaction.
    let red = mask((1..=ROULETTE_MAX_NUMBER).step_by(2));
    let each = PRICE / 50;
    let before = env.balance(&bob.pubkey());
    let meta = assert_ok(env.bet(&bob, None, MINUTE, &[(red, each), (mask([0]), each)]));
    println!("bet on red: {} CU", meta.compute_units_consumed);
    assert!(meta.compute_units_consumed < 200_000);
    let rents = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN) + env.min_rent(8 + Bet::INIT_SPACE);
    assert_eq!(
        before - env.balance(&bob.pubkey()),
        51 * each + rents + TX_FEE
    );
    let board = env.board(MINUTE);
    assert_eq!(
        (board.top(99), board.top(98), board.top(0)),
        (each, 0, each)
    );
    assert_eq!(env.round(ROULETTE, MINUTE).pot, 51 * each);

    // A stake on one number beats the colour there, and nowhere else.
    assert_ok(env.stake(&alice, MINUTE, 3, PRICE));
    let board = env.board(MINUTE);
    assert_eq!((board.top(3), board.ties(3)), (PRICE, 1));
    assert_eq!(
        env.settle_roulette(MINUTE, |x| x % 100 == 4),
        [alice.pubkey()]
    );

    let next = env.minute();
    assert_ok(env.bet(&bob, None, next, &[(red, each)]));
    assert_ok(env.stake(&alice, next, 3, PRICE));
    assert_eq!(env.settle_roulette(next, |x| x % 100 == 6), [bob.pubkey()]);
    env.assert_balanced(ROULETTE);
}

#[test]
fn the_weekly_pot_grows_all_week_and_a_weekend_draw_pays_90_percent() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);
    let left = PRICE - PRICE / 2 - fee_of(PRICE, FEE_BPS);

    // `DAY` is a Friday: the round leaves the pot what its winner and the
    // fee don't take, even when the draw would hit at a weekend.
    assert_ok(env.stake(&alice, MINUTE, 1, PRICE));
    env.settle_roulette_bytes(MINUTE, |r| second_u64(r).is_multiple_of(2_880));
    assert_eq!(env.round(ROULETTE, MINUTE).payout, PRICE / 2);
    assert_eq!(env.board(MINUTE).weekly(), 0);
    let mut carry = left;
    assert_eq!(env.game(ROULETTE).carry, carry);

    // The pot now pays the rent of the rounds it opens: going first costs
    // nothing more.
    let friday = env.minute();
    let before = env.balance(&bob.pubkey());
    assert_ok(env.stake(&bob, friday, 30, PRICE));
    assert_eq!(
        before - env.balance(&bob.pubkey()),
        PRICE + bet_rent + TX_FEE
    );
    carry -= round_rent;
    assert_eq!(env.game(ROULETTE).carry, carry);
    env.assert_balanced(ROULETTE);
    // Only the opener.
    assert_ok(env.stake(&alice, friday, 60, PRICE));
    assert_eq!(env.game(ROULETTE).carry, carry);
    env.settle_roulette(friday, |_| true);
    carry += 2 * left;

    // Saturday, 00:10 UTC: 2,870 minutes of weekend left. A draw that
    // misses pays the round alone.
    let saturday = (DAY + 1) * 1_440 + 10;
    env.set_time(i64::from(saturday) * MINUTE_SECONDS);
    assert_ok(env.stake(&alice, saturday, 1, PRICE));
    env.settle_roulette_bytes(saturday, |r| second_u64(r) % 2_870 == 1);
    assert_eq!(env.round(ROULETTE, saturday).payout, PRICE / 2);
    carry += left - round_rent;
    assert_eq!(env.game(ROULETTE).carry, carry);

    // One that hits pays its winners 90% of the pot on top; 10% stays, with
    // what the round leaves.
    let saturday = saturday + 1;
    assert_ok(env.stake(&alice, saturday, 1, PRICE));
    assert_ok(env.stake(&bob, saturday, 1, PRICE));
    carry -= round_rent;
    let before = [&alice, &bob].map(|player| env.balance(&player.pubkey()));
    let winners = env.settle_roulette_bytes(saturday, |r| second_u64(r).is_multiple_of(2_869));
    assert_eq!(winners.len(), 2);
    let weekly = carry * 9 / 10 / 2;
    let round = env.round(ROULETTE, saturday);
    assert_eq!(env.board(saturday).weekly(), weekly);
    assert_eq!(round.payout, PRICE / 2 + weekly);
    assert_eq!(round.pot, 2 * PRICE + 2 * weekly);
    assert_eq!(round.fee, fee_of(2 * PRICE, FEE_BPS));
    for (player, before) in [&alice, &bob].into_iter().zip(before) {
        assert_eq!(
            env.balance(&player.pubkey()) - before,
            PRICE / 2 + weekly + bet_rent
        );
    }
    carry = carry - 2 * weekly + 2 * left;
    assert_eq!(env.game(ROULETTE).carry, carry);
    env.assert_balanced(ROULETTE);

    // Sunday's last round always hits.
    let sunday = (DAY + 3) * 1_440 - 1;
    env.set_time(i64::from(sunday) * MINUTE_SECONDS);
    assert_ok(env.stake(&bob, sunday, 99, PRICE));
    carry -= round_rent;
    env.settle_roulette(sunday, |_| true);
    let weekly = carry * 9 / 10;
    assert_eq!(env.round(ROULETTE, sunday).payout, PRICE / 2 + weekly);
    carry = carry - weekly + left;
    assert_eq!(env.game(ROULETTE).carry, carry);

    // Monday's first one never does.
    let monday = sunday + 1;
    assert_ok(env.stake(&bob, monday, 99, PRICE));
    env.settle_roulette_bytes(monday, |r| second_u64(r).is_multiple_of(2_880));
    assert_eq!(env.round(ROULETTE, monday).payout, PRICE / 2);
    env.assert_balanced(ROULETTE);

    // The record stays an hour after the round ends; then its rent goes
    // back to the pot.
    let carry = env.game(ROULETTE).carry;
    let ends = i64::from(monday + 1) * MINUTE_SECONDS;
    env.set_time(ends + PRUNE_DELAY_SECONDS - 1);
    assert_error(env.prune(ROULETTE, monday), SoluckyError::PruneTooEarly);
    env.set_time(ends + PRUNE_DELAY_SECONDS);
    assert_ok(env.prune(ROULETTE, monday));
    assert_eq!(env.balance(&round_pda(ROULETTE, monday)), 0);
    assert_eq!(env.game(ROULETTE).carry, carry + round_rent);
    env.assert_balanced(ROULETTE);
}

#[test]
fn only_settled_roulette_rounds_are_pruned() {
    let mut env = Env::new();
    let alice = env.player();
    let bob = env.player();
    // The other games keep their records.
    assert_ok(env.buy(&alice, HOURLY, HOUR, 1));
    env.settle(HOURLY, HOUR);
    env.set_time(env.now() + 2 * PRUNE_DELAY_SECONDS);
    assert_error(env.prune(HOURLY, HOUR), SoluckyError::NotPrunable);

    let minute = env.minute();
    assert_ok(env.stake(&alice, minute, 1, PRICE));
    assert_ok(env.stake(&bob, minute, 1, 2 * PRICE));
    assert_error(env.prune(ROULETTE, minute), SoluckyError::RoundNotSettled);
    env.end_of(ROULETTE, minute);
    assert_ok(env.close(ROULETTE, minute));
    let target = env.round(ROULETTE, minute).target_slot;
    env.set_slot(target + 1, &[target, target - 1]);
    assert_ok(env.draw(ROULETTE, minute));
    env.set_time(env.now() + 2 * PRUNE_DELAY_SECONDS);
    assert_error(env.prune(ROULETTE, minute), SoluckyError::RoundNotSettled);
    assert_ok(env.claim_bet(minute, bob.pubkey()));
    assert_error(env.prune(ROULETTE, minute), SoluckyError::FeeNotCollected);
    assert_ok(env.collect(ROULETTE, minute));
    assert_ok(env.prune(ROULETTE, minute));
    assert!(env.prune(ROULETTE, minute).is_err());
    env.assert_balanced(ROULETTE);

    // A bet that lost still gives its rent back, even after someone sends
    // lamports to the round's old address, and only to its owner.
    env.svm.airdrop(&round_pda(ROULETTE, minute), SOL).unwrap();
    let mut instruction = ix(
        instruction::CloseBet {},
        accounts::CloseBet {
            round: round_pda(ROULETTE, minute),
            bet: bet_pda(minute, &alice.pubkey()),
            owner: bob.pubkey(),
        },
    );
    assert!(env.crank(instruction.clone()).is_err());
    instruction.accounts[2].pubkey = alice.pubkey();
    let before = env.balance(&alice.pubkey());
    assert_ok(env.crank(instruction));
    assert_eq!(
        env.balance(&alice.pubkey()) - before,
        env.min_rent(8 + Bet::INIT_SPACE)
    );
}

#[test]
fn a_session_key_bets_for_its_owner_and_only_spends_network_fees() {
    let mut env = Env::new();
    let alice = env.player();
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);

    let delegate = Keypair::new();
    env.svm.airdrop(&delegate.pubkey(), SOL / 100).unwrap();
    let session = session_pda(&alice.pubkey());
    let expires = env.now() + DAY_SECONDS;
    assert_ok(env.open_session(&alice, delegate.pubkey(), expires, SOL));

    // An empty weekly pot: the session pays the round's rent, and pays the
    // key back what it advanced.
    let budget = env.balance(&session);
    let key_before = env.balance(&delegate.pubkey());
    assert_ok(env.bet(&delegate, Some(session), MINUTE, &[(mask([5, 50]), PRICE)]));
    assert_eq!(env.balance(&delegate.pubkey()), key_before - TX_FEE);
    assert_eq!(
        budget - env.balance(&session),
        2 * PRICE + round_rent + bet_rent
    );
    let bet = env.bet_of(MINUTE, &alice.pubkey());
    assert_eq!((bet.owner, bet.stakes[50]), (alice.pubkey(), PRICE));
    // A second bet adds to the same account.
    let budget = env.balance(&session);
    assert_ok(env.bet(&delegate, Some(session), MINUTE, &[(mask([5]), PRICE)]));
    assert_eq!(budget - env.balance(&session), PRICE);
    assert_eq!(env.bet_of(MINUTE, &alice.pubkey()).stakes[5], 2 * PRICE);
    assert_eq!(env.settle_roulette(MINUTE, |_| true), [alice.pubkey()]);

    // With a weekly pot, the pot pays the round's rent instead.
    let carry = env.game(ROULETTE).carry;
    assert!(carry >= round_rent);
    let next = env.minute();
    let budget = env.balance(&session);
    let key_before = env.balance(&delegate.pubkey());
    assert_ok(env.bet(&delegate, Some(session), next, &[(mask([5]), PRICE)]));
    assert_eq!(env.balance(&delegate.pubkey()), key_before - TX_FEE);
    assert_eq!(budget - env.balance(&session), PRICE + bet_rent);
    assert_eq!(env.game(ROULETTE).carry, carry - round_rent);
    env.assert_balanced(ROULETTE);

    // The key of another session cannot spend this one.
    let mallory = env.player();
    assert_error(
        env.bet(&mallory, Some(session), next, &[(mask([5]), PRICE)]),
        SoluckyError::NotSessionKey,
    );
}

#[test]
fn prefunded_roulette_addresses_still_open_and_the_pot_breaks_even() {
    let mut env = Env::new();
    let alice = env.player();
    assert_ok(env.stake(&alice, MINUTE, 1, PRICE));
    env.settle_roulette(MINUTE, |_| true);
    let carry = env.game(ROULETTE).carry;
    let round_rent = env.min_rent(8 + Round::INIT_SPACE + BOARD_LEN);
    let bet_rent = env.min_rent(8 + Bet::INIT_SPACE);

    // Someone sends lamports to the next round's address, and to a bet's,
    // before they open. The pot fronts what opening the round costs, not
    // what it held; the bet only needs the rest of its rent.
    let next = env.minute();
    env.svm
        .airdrop(&round_pda(ROULETTE, next), round_rent / 2)
        .unwrap();
    env.svm
        .airdrop(&bet_pda(next, &alice.pubkey()), bet_rent / 2)
        .unwrap();
    let before = env.balance(&alice.pubkey());
    assert_ok(env.stake(&alice, next, 2, PRICE));
    // The opener is still paid back the rent of the round's fields, which
    // the lamports already there covered.
    let base_rent = env.min_rent(8 + Round::INIT_SPACE);
    assert_eq!(
        before - env.balance(&alice.pubkey()) + base_rent,
        PRICE + bet_rent - bet_rent / 2 + TX_FEE
    );
    assert_eq!(env.game(ROULETTE).carry, carry - round_rent);
    env.assert_balanced(ROULETTE);

    // Pruning gives the pot all the round holds.
    env.settle_roulette(next, |_| true);
    env.set_time(env.now() + PRUNE_DELAY_SECONDS);
    let held = env.balance(&round_pda(ROULETTE, next));
    assert!(held >= round_rent);
    let carry = env.game(ROULETTE).carry;
    assert_ok(env.prune(ROULETTE, next));
    assert_eq!(env.game(ROULETTE).carry, carry + held);
    env.assert_balanced(ROULETTE);
}

/// Baccarat, one side against the other: tables of 1 to 4 seats a side.
mod baccarat_tables {
    use super::*;
    use solucky::{
        baccarat::deal, Outcome, Side, Table, TableStatus, BACCARAT, TABLE_ROYALTY_BPS, TABLE_SEED,
    };

    const ENTRY: u64 = SOL;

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

    fn with_wallets(mut instruction: Instruction, wallets: &[Pubkey]) -> Instruction {
        instruction.accounts.extend(
            wallets
                .iter()
                .map(|wallet| AccountMeta::new(*wallet, false)),
        );
        instruction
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

        pub(super) fn pause(&mut self, paused: bool) {
            let admin = self.admin.insecure_clone();
            assert_ok(self.update(
                &admin,
                ConfigUpdate {
                    paused: Some(paused),
                    ..Default::default()
                },
            ));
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
                        creator: creator.pubkey(),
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

        fn join_with(
            &mut self,
            player: &Keypair,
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
                        player: player.pubkey(),
                        config: config_pda(),
                        table,
                        system_program: system_program::ID,
                    },
                ),
                player,
                &[],
            )
        }

        fn join_table(&mut self, player: &Keypair, table: Pubkey, side: Side) -> TxResult {
            self.join_with(player, table, side, ENTRY, FEE_BPS)
        }

        fn leave_table(&mut self, player: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::LeaveTable {},
                    accounts::LeaveTable {
                        player: player.pubkey(),
                        table,
                    },
                ),
                player,
                &[],
            )
        }

        fn start_table(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::StartTable {},
                    accounts::StartTable {
                        creator: creator.pubkey(),
                        table,
                    },
                ),
                creator,
                &[],
            )
        }

        fn seated(&self, table: &Pubkey) -> Vec<Pubkey> {
            self.table(table).seated().copied().collect()
        }

        fn cancel_table(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            // After a deal the seats are that hand's players: nobody to refund.
            let wallets = if self.table(&table).status == TableStatus::Open {
                self.seated(&table)
            } else {
                vec![]
            };
            let treasury = self.config().treasury;
            self.send(
                with_wallets(
                    ix(
                        instruction::CancelTable {},
                        accounts::CancelTable {
                            creator: creator.pubkey(),
                            config: config_pda(),
                            table,
                            treasury,
                        },
                    ),
                    &wallets,
                ),
                creator,
                &[],
            )
        }

        fn deal_with(&mut self, table: Pubkey, wallets: &[Pubkey]) -> TxResult {
            let creator = self.table(&table).creator;
            self.crank(with_wallets(
                ix(
                    instruction::DealTable {},
                    accounts::DealTable {
                        table,
                        creator,
                        slot_hashes: SLOT_HASHES_ID,
                    },
                ),
                wallets,
            ))
        }

        fn deal_table(&mut self, table: Pubkey) -> TxResult {
            let wallets = self.seated(&table);
            self.deal_with(table, &wallets)
        }

        /// Deals from a slot hash picked so the hand ends in `wanted`.
        fn deal_table_where(&mut self, table: Pubkey, wanted: Outcome) -> TxResult {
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
            self.deal_table(table)
        }

        fn close_table_to(&mut self, table: Pubkey, treasury: Pubkey) -> TxResult {
            let creator = self.table(&table).creator;
            self.crank(ix(
                instruction::CloseTable {},
                accounts::CloseTable {
                    config: config_pda(),
                    table,
                    creator,
                    treasury,
                },
            ))
        }

        fn close_table(&mut self, table: Pubkey) -> TxResult {
            let treasury = self.config().treasury;
            self.close_table_to(table, treasury)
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
    fn one_against_one_pays_the_winner_the_creator_and_later_the_house() {
        let mut env = Env::with_baccarat();
        let alice = env.player();
        let bob = env.player();
        let alice_start = env.balance(&alice.pubkey());
        let bob_start = env.balance(&bob.pubkey());

        assert_ok(env.open_table(&alice, 7, ENTRY, [1, 1], 1, Some(Side::Player)));
        let table = table_pda(&alice.pubkey(), 7);
        let rent = env.rent(&table);
        assert_eq!(env.balance(&table), rent + ENTRY);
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
        assert_eq!(env.balance(&table), rent + 2 * ENTRY);
        assert_error(env.deal_table(table), SoluckyError::TargetSlotNotReached);

        // A gift to the table never changes what the players get.
        env.svm.airdrop(&table, 3 * SOL).unwrap();

        assert_ok(env.deal_table_where(table, Outcome::Player));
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
            (dealt.pot, dealt.payout, dealt.fee, dealt.royalty),
            (2 * ENTRY, prize, fee, 0)
        );
        // Alice won and is the creator: the prize and the royalty.
        assert_eq!(
            env.balance(&alice.pubkey()),
            alice_start - rent - TX_FEE - ENTRY + prize + royalty
        );
        assert_eq!(env.balance(&bob.pubkey()), bob_start - TX_FEE - ENTRY);
        assert_eq!(env.balance(&table), rent + fee + 3 * SOL);
        assert_error(env.deal_table(table), SoluckyError::TableNotJoined);
        // Its only hand is played.
        let carol = env.player();
        assert_error(
            env.join_table(&carol, table, Side::Banker),
            SoluckyError::TableNotOpen,
        );

        // The house's take waits an hour, then the rent (and the gift) go back.
        assert_error(env.close_table(table), SoluckyError::TableCloseTooEarly);
        env.set_time(dealt.dealt_at + PRUNE_DELAY_SECONDS);
        let treasury = env.treasury;
        let treasury_before = env.balance(&treasury);
        let alice_before = env.balance(&alice.pubkey());
        assert_ok(env.close_table(table));
        assert_eq!(env.balance(&treasury) - treasury_before, fee);
        assert_eq!(env.balance(&alice.pubkey()) - alice_before, rent + 3 * SOL);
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
            assert_ok(env.join_with(seat, table, Side::Player, ENTRY, 1_000));
        }
        assert_ok(env.join_with(&banker, table, Side::Banker, ENTRY, 1_000));
        let before: Vec<_> = players.iter().map(|p| env.balance(&p.pubkey())).collect();
        let banker_before = env.balance(&banker.pubkey());
        let host_before = env.balance(&host.pubkey());

        assert_ok(env.deal_table_where(table, Outcome::Player));
        // 4 SOL: 3.2 to the three winners, 0.4 to the host, 0.4 to the house.
        let each = 3_200_000_000 / 3;
        let dust = 3_200_000_000 % 3;
        assert_eq!(env.balance(&players[0].pubkey()) - before[0], each + dust);
        assert_eq!(env.balance(&players[1].pubkey()) - before[1], each);
        assert_eq!(env.balance(&players[2].pubkey()) - before[2], each);
        assert_eq!(env.balance(&banker.pubkey()), banker_before);
        assert_eq!(env.balance(&host.pubkey()) - host_before, 400_000_000);
        let dealt = env.table(&table);
        assert_eq!((dealt.payout, dealt.fee), (each, 400_000_000));
        assert_eq!(env.balance(&table), env.rent(&table) + 400_000_000);
    }

    #[test]
    fn one_against_three_takes_the_whole_prize() {
        let mut env = Env::with_baccarat();
        let (_host, players, bankers, table) = env.hosted([3, 1], 1, 3, 1);
        let before = env.balance(&bankers[0].pubkey());
        let loser_before = env.balance(&players[0].pubkey());
        assert_ok(env.deal_table_where(table, Outcome::Banker));
        let (prize, _, _) = split(4 * ENTRY, FEE_BPS);
        assert_eq!(env.balance(&bankers[0].pubkey()) - before, prize);
        assert_eq!(env.balance(&players[0].pubkey()), loser_before);
    }

    #[test]
    fn a_tie_gives_every_entry_back_and_takes_nothing() {
        let mut env = Env::with_baccarat();
        let (host, players, bankers, table) = env.hosted([2, 2], 1, 2, 2);
        let host_before = env.balance(&host.pubkey());
        let before: Vec<_> = players
            .iter()
            .chain(&bankers)
            .map(|p| env.balance(&p.pubkey()))
            .collect();
        assert_ok(env.deal_table_where(table, Outcome::Tie));
        for (seat, before) in players.iter().chain(&bankers).zip(before) {
            assert_eq!(env.balance(&seat.pubkey()) - before, ENTRY);
        }
        assert_eq!(env.balance(&host.pubkey()), host_before);
        let dealt = env.table(&table);
        assert_eq!((dealt.payout, dealt.fee, dealt.royalty), (ENTRY, 0, 0));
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
        assert_code(
            env.start_table(&banker, table),
            ErrorCode::ConstraintHasOne.into(),
        );
        assert_ok(env.start_table(&host, table));
        assert_eq!(env.table(&table).status, TableStatus::Joined);
        // The hand is on: nobody comes or goes.
        let late = env.player();
        assert_error(
            env.join_table(&late, table, Side::Banker),
            SoluckyError::TableNotOpen,
        );
        assert_error(env.leave_table(&banker, table), SoluckyError::TableNotOpen);
        assert_error(env.cancel_table(&host, table), SoluckyError::TableNotOpen);

        let before = env.balance(&players[1].pubkey());
        assert_ok(env.deal_table_where(table, Outcome::Player));
        let (prize, _, _) = split(3 * ENTRY, FEE_BPS);
        assert_eq!(env.balance(&players[1].pubkey()) - before, prize / 2);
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
        assert_eq!(env.balance(&players[0].pubkey()) - before, ENTRY - TX_FEE);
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
    fn a_cancel_gives_the_seated_their_entries_back() {
        let mut env = Env::with_baccarat();
        let host = env.player();
        let start = env.balance(&host.pubkey());
        assert_ok(env.open_table(&host, 7, ENTRY, [2, 2], 0, Some(Side::Banker)));
        let table = table_pda(&host.pubkey(), 7);
        let bob = env.player();
        assert_ok(env.join_table(&bob, table, Side::Player));

        let treasury = env.treasury;
        let cancel = |env: &mut Env, signer: &Keypair, wallets: &[Pubkey]| {
            env.send(
                with_wallets(
                    ix(
                        instruction::CancelTable {},
                        accounts::CancelTable {
                            creator: signer.pubkey(),
                            config: config_pda(),
                            table,
                            treasury,
                        },
                    ),
                    wallets,
                ),
                signer,
                &[],
            )
        };
        assert_code(
            cancel(&mut env, &bob, &[bob.pubkey(), host.pubkey()]),
            ErrorCode::ConstraintHasOne.into(),
        );
        assert_error(
            cancel(&mut env, &host, &[bob.pubkey()]),
            SoluckyError::WrongSeats,
        );
        assert_error(
            cancel(&mut env, &host, &[host.pubkey(), bob.pubkey()]),
            SoluckyError::WrongSeats,
        );
        env.pause(true);
        let bob_before = env.balance(&bob.pubkey());
        assert_ok(env.cancel_table(&host, table));
        assert_eq!(env.balance(&bob.pubkey()) - bob_before, ENTRY);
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
        let (_, _, fee) = split(2 * ENTRY, FEE_BPS);
        assert_eq!(env.balance(&table), rent + fee + 2 * ENTRY);

        // The second hand has its own randomness and adds to the house's take.
        assert_ok(env.deal_table_where(table, Outcome::Player));
        let second = env.table(&table);
        assert_eq!((second.round, second.fee), (2, 2 * fee));
        assert_error(
            env.join_table(&players[0], table, Side::Player),
            SoluckyError::TableNotOpen,
        );

        // The creator ends it without waiting the hour: the fee still goes
        // to the house.
        let treasury = env.treasury;
        let treasury_before = env.balance(&treasury);
        let host_before = env.balance(&host.pubkey());
        assert_ok(env.cancel_table(&host, table));
        assert_eq!(env.balance(&treasury) - treasury_before, 2 * fee);
        assert_eq!(env.balance(&host.pubkey()) - host_before, rent - TX_FEE);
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
    fn a_royalty_too_small_for_an_empty_wallet_waits_for_the_close() {
        const SMALL: u64 = 2_000_000;
        let mut env = Env::new();
        let admin = env.admin.insecure_clone();
        assert_ok(env.set_game(&admin, BACCARAT, SMALL, FEE_BPS));
        let host = env.player();
        assert_ok(env.open_table(&host, 7, SMALL, [1, 1], 1, None));
        let table = table_pda(&host.pubkey(), 7);
        let (alice, bob) = (env.player(), env.player());
        assert_ok(env.join_with(&alice, table, Side::Player, SMALL, FEE_BPS));
        assert_ok(env.join_with(&bob, table, Side::Banker, SMALL, FEE_BPS));
        // The host's wallet is empty by the deal.
        let mut account = env.svm.get_account(&host.pubkey()).unwrap();
        account.lamports = 0;
        env.svm.set_account(host.pubkey(), account).unwrap();

        assert_ok(env.deal_table_where(table, Outcome::Player));
        let (_, royalty, fee) = split(2 * SMALL, FEE_BPS);
        let dealt = env.table(&table);
        assert_eq!(dealt.royalty, royalty);
        assert_eq!(env.balance(&host.pubkey()), 0);
        let rent = env.rent(&table);
        assert_eq!(env.balance(&table), rent + fee + royalty);

        env.set_time(dealt.dealt_at + PRUNE_DELAY_SECONDS);
        assert_ok(env.close_table(table));
        assert_eq!(env.balance(&host.pubkey()), rent + royalty);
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
            env.join_with(&bob, table, Side::Banker, ENTRY / 2, FEE_BPS),
            SoluckyError::TableChanged,
        );
        assert_error(
            env.join_with(&bob, table, Side::Banker, ENTRY, FEE_BPS + 1),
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
        // The deal pays the seated wallets and nobody else.
        assert_error(
            env.deal_with(table, &[alice.pubkey()]),
            SoluckyError::WrongSeats,
        );
        assert_error(
            env.deal_with(table, &[alice.pubkey(), carol.pubkey()]),
            SoluckyError::WrongSeats,
        );
        assert_error(
            env.deal_with(table, &[bob.pubkey(), alice.pubkey()]),
            SoluckyError::WrongSeats,
        );
        assert_ok(env.deal_table(table));
        env.set_time(env.table(&table).dealt_at + PRUNE_DELAY_SECONDS);
        assert_code(
            env.close_table_to(table, carol.pubkey()),
            ErrorCode::ConstraintAddress.into(),
        );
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
                        opener: opener.pubkey(),
                        config: config_pda(),
                        game: game_pda(QUEENS),
                        queens_match: match_pda(&opener.pubkey(), nonce),
                        system_program: system_program::ID,
                    },
                ),
                opener,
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
            self.send(
                ix(
                    instruction::JoinMatch {
                        delegate,
                        stake,
                        fee_bps: FEE_BPS,
                    },
                    accounts::JoinMatch {
                        joiner: joiner.pubkey(),
                        config: config_pda(),
                        queens_match: game,
                        system_program: system_program::ID,
                    },
                ),
                joiner,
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
            self.send(
                ix(
                    instruction::CancelMatch {},
                    accounts::CancelMatch {
                        signer: signer.pubkey(),
                        queens_match: game,
                        opener,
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
            self.crank(ix(
                instruction::SettleMatch {},
                accounts::SettleMatch {
                    queens_match: game,
                    opener,
                    joiner,
                },
            ))
        }

        fn close_match(&mut self, game: Pubkey) -> TxResult {
            let opener = self.queens(&game).players[0];
            let treasury = self.config().treasury;
            self.crank(ix(
                instruction::CloseMatch {},
                accounts::CloseMatch {
                    config: config_pda(),
                    queens_match: game,
                    opener,
                    treasury,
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
        assert_eq!(env.balance(&game), rent + 2 * STAKE);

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

        // Anyone pays the winner; the fee waits an hour, then the rent goes back to the opener.
        let (alice, bob) = (
            env.balance(&seats.alice.pubkey()),
            env.balance(&seats.bob.pubkey()),
        );
        assert_error(env.close_match(game), SoluckyError::MatchNotSettled);
        assert_ok(env.settle_match(game));
        assert_error(env.settle_match(game), SoluckyError::MatchNotOver);
        assert_eq!(env.balance(&seats.alice.pubkey()), alice + 2 * STAKE - fee);
        assert_eq!(env.balance(&seats.bob.pubkey()), bob);
        assert_eq!(env.balance(&game), rent + fee);

        assert_error(env.close_match(game), SoluckyError::MatchCloseTooEarly);
        env.set_time(over.ended_at + PRUNE_DELAY_SECONDS);
        let treasury = env.balance(&env.treasury.clone());
        assert_ok(env.close_match(game));
        assert_eq!(env.balance(&env.treasury.clone()), treasury + fee);
        assert_eq!(
            env.balance(&seats.alice.pubkey()),
            alice + 2 * STAKE - fee + rent
        );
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
            let (alice, bob) = (
                env.balance(&seats.alice.pubkey()),
                env.balance(&seats.bob.pubkey()),
            );
            assert_ok(env.settle_match(game));
            assert_eq!(env.balance(&seats.alice.pubkey()), alice + STAKE);
            assert_eq!(env.balance(&seats.bob.pubkey()), bob + STAKE);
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
        let before = env.balance(&alice.pubkey());

        // The opener's wallet or browser key cancels at any time; nobody else while it waits.
        for signer in [&alice, &key] {
            assert_ok(env.open_match(&alice, 1, (0, 2), key.pubkey(), NOBODY));
            assert_eq!(env.queens(&game).stake, PRICE);
            assert_error(
                env.cancel_match(&stranger, game),
                SoluckyError::MatchStillWaiting,
            );
            assert_ok(env.cancel_match(signer, game));
            assert_eq!(env.balance(&game), 0);
        }
        assert_eq!(env.balance(&alice.pubkey()), before - 3 * TX_FEE);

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
        let before = env.balance(&alice.pubkey());
        let rent = env.rent(&game);
        assert_ok(env.cancel_match(&stranger, game));
        assert_eq!(env.balance(&alice.pubkey()), before + PRICE + rent);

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
}

mod poker_tables {
    use super::*;
    use solucky::{
        Dealer, PokerStatus, PokerTable, PokerTerms, DEALER_SEED, NO_SEAT, POKER, POKER_CHIP,
        POKER_LIFE_SECONDS, POKER_SEED,
    };

    const BUY: u64 = SOL / 2;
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

    /// Six seats, 0.5 to 2 SOL, 10% to the creator, 60/30/10 to three places.
    fn terms() -> PokerTerms {
        PokerTerms {
            seats: 6,
            min_buy_in: BUY,
            max_buy_in: 4 * BUY,
            small_blind: 50 * POKER_CHIP,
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
            self.send(
                ix(
                    instruction::OpenPokerTable { nonce, terms },
                    accounts::OpenPokerTable {
                        creator: creator.pubkey(),
                        config: config_pda(),
                        game: game_pda(POKER),
                        poker_table: table_pda(&creator.pubkey(), nonce),
                        system_program: system_program::ID,
                    },
                ),
                creator,
                &[],
            )
        }

        fn buy_chips_with(
            &mut self,
            buyer: &Keypair,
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
                        config: config_pda(),
                        poker_table: table,
                        system_program: system_program::ID,
                    },
                ),
                buyer,
                &[],
            )
        }

        fn buy_chips(&mut self, buyer: &Keypair, table: Pubkey, seat: u8, amount: u64) -> TxResult {
            let terms = self.poker_table(&table).terms;
            self.buy_chips_with(buyer, table, seat, amount, terms)
        }

        fn leave_poker(&mut self, player: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::LeavePokerTable {},
                    accounts::LeavePokerTable {
                        player: player.pubkey(),
                        poker_table: table,
                    },
                ),
                player,
                &[],
            )
        }

        fn cancel_poker(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::CancelPokerTable {},
                    accounts::CancelPokerTable {
                        creator: creator.pubkey(),
                        poker_table: table,
                    },
                ),
                creator,
                &[],
            )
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

        /// Settles with `places`, paying the wallets of those seats.
        fn settle_poker(&mut self, dealer: &Keypair, table: Pubkey, places: [u8; 3]) -> TxResult {
            let seats = self.poker_table(&table).seats;
            let wallets = places
                .iter()
                .filter(|seat| **seat != NO_SEAT)
                .map(|seat| seats.get(usize::from(*seat)).copied().unwrap_or_default())
                .collect::<Vec<_>>();
            self.settle_poker_to(dealer, table, places, &wallets)
        }

        fn settle_poker_to(
            &mut self,
            dealer: &Keypair,
            table: Pubkey,
            places: [u8; 3],
            wallets: &[Pubkey],
        ) -> TxResult {
            let mut instruction = ix(
                instruction::SettlePokerTable { places },
                accounts::SettlePokerTable {
                    signer: dealer.pubkey(),
                    dealer: dealer_pda(),
                    poker_table: table,
                    creator: self.poker_table(&table).creator,
                },
            );
            instruction.accounts.extend(
                wallets
                    .iter()
                    .map(|wallet| AccountMeta::new(*wallet, false)),
            );
            self.send(instruction, dealer, &[])
        }

        fn refund_poker(&mut self, table: Pubkey) -> TxResult {
            let mut instruction = ix(
                instruction::RefundPokerTable {},
                accounts::RefundPokerTable { poker_table: table },
            );
            let seats = self.poker_table(&table).seats;
            instruction.accounts.extend(
                seats
                    .iter()
                    .filter(|seat| **seat != Pubkey::default())
                    .map(|seat| AccountMeta::new(*seat, false)),
            );
            self.crank(instruction)
        }

        fn close_poker(&mut self, table: Pubkey) -> TxResult {
            let creator = self.poker_table(&table).creator;
            let treasury = self.treasury;
            self.crank(ix(
                instruction::ClosePokerTable {},
                accounts::ClosePokerTable {
                    config: config_pda(),
                    poker_table: table,
                    creator,
                    treasury,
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
                min_buy_in: PRICE - POKER_CHIP,
                ..terms()
            },
            PokerTerms {
                max_buy_in: BUY - POKER_CHIP,
                ..terms()
            },
            PokerTerms {
                min_buy_in: BUY + 1,
                ..terms()
            },
            PokerTerms {
                small_blind: 0,
                ..terms()
            },
            PokerTerms {
                small_blind: BUY,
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
        // Two players at the lowest buy-in: 0.5% of their prize would not open a wallet.
        let small = PokerTerms {
            min_buy_in: PRICE,
            small_blind: POKER_CHIP,
            payout_bps: [9_900, 50, 50],
            ..terms()
        };
        assert_error(
            poker.env.open_poker(&creator, 30, small),
            SoluckyError::PrizeTooSmall,
        );
        assert_ok(poker.env.open_poker(
            &creator,
            30,
            PokerTerms {
                royalty_bps: 3_000,
                payout_bps: [10_000, 0, 0],
                ..small
            },
        ));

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

        for amount in [BUY - POKER_CHIP, 4 * BUY + POKER_CHIP, BUY + 1] {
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
            poker.env.buy_chips_with(&alice, table, 0, BUY, other),
            SoluckyError::PokerChanged,
        );

        let start = poker.env.balance(&alice.pubkey());
        assert_ok(poker.env.buy_chips(&alice, table, 2, BUY));
        assert_eq!(poker.env.balance(&alice.pubkey()), start - BUY - TX_FEE);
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
        assert_eq!(poker.env.balance(&table), rent + 4 * BUY);

        poker.env.pause(true);
        assert_error(
            poker.env.buy_chips(&bob, table, 0, BUY),
            SoluckyError::Paused,
        );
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
        assert_eq!(
            poker.env.balance(&alice.pubkey()),
            before + 2 * BUY - TX_FEE
        );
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
    fn the_creator_takes_back_the_rent_of_an_empty_table() {
        let mut poker = Poker::new();
        let table = poker.table;
        let mallory = poker.env.player();
        let creator = poker.creator.insecure_clone();
        assert!(poker.env.cancel_poker(&mallory, table).is_err());
        let rent = poker.env.rent(&table);
        let before = poker.env.balance(&creator.pubkey());
        assert_ok(poker.env.cancel_poker(&creator, table));
        assert_eq!(poker.env.balance(&creator.pubkey()), before + rent - TX_FEE);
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
        let before: Vec<u64> = players
            .iter()
            .map(|p| poker.env.balance(&p.pubkey()))
            .collect();
        let creator_before = poker.env.balance(&poker.creator.pubkey());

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
        // The wallets paid are the seats' own.
        let wallets = [players[3].pubkey(), players[1].pubkey(), dealer.pubkey()];
        assert_error(
            poker
                .env
                .settle_poker_to(&dealer, table, [3, 1, 0], &wallets),
            SoluckyError::InvalidPlaces,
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
        assert_eq!(
            settled.winners,
            [
                players[3].pubkey(),
                players[1].pubkey(),
                players[0].pubkey()
            ]
        );
        assert_eq!(
            poker.env.balance(&players[3].pubkey()),
            before[3] + payouts[0]
        );
        assert_eq!(
            poker.env.balance(&players[1].pubkey()),
            before[1] + payouts[1]
        );
        assert_eq!(
            poker.env.balance(&players[0].pubkey()),
            before[0] + payouts[2]
        );
        assert_eq!(poker.env.balance(&players[2].pubkey()), before[2]);
        assert_eq!(
            poker.env.balance(&poker.creator.pubkey()),
            creator_before + royalty
        );
        assert_eq!(poker.env.balance(&table), rent + fee + 3 * SOL);
        assert_error(
            poker.env.settle_poker(&dealer, table, [3, 1, 0]),
            SoluckyError::PokerNotPlaying,
        );
        assert_error(poker.env.refund_poker(table), SoluckyError::PokerNotPlaying);

        // The house's take waits an hour, then the rent (and the gift) go to the creator.
        assert_error(
            poker.env.close_poker(table),
            SoluckyError::PokerCloseTooEarly,
        );
        poker.env.set_time(settled.settled_at + PRUNE_DELAY_SECONDS);
        let treasury = poker.env.treasury;
        let treasury_before = poker.env.balance(&treasury);
        assert_ok(poker.env.close_poker(table));
        assert_eq!(poker.env.balance(&treasury) - treasury_before, fee);
        assert_eq!(
            poker.env.balance(&poker.creator.pubkey()),
            creator_before + royalty + rent + 3 * SOL
        );
    }

    #[test]
    fn two_players_at_a_table_of_three_prizes_give_the_third_share_to_the_first() {
        let (mut poker, players) = Poker::playing(2);
        let (table, dealer) = (poker.table, poker.dealer.insecure_clone());
        let before = poker.env.balance(&players[1].pubkey());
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
        assert_eq!(
            poker.env.balance(&players[1].pubkey()),
            before + prize * 7 / 10
        );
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
        let before = poker.env.balance(&alice.pubkey());
        let creator_before = poker.env.balance(&poker.creator.pubkey());
        assert_ok(
            poker
                .env
                .settle_poker(&dealer, table, [0, NO_SEAT, NO_SEAT]),
        );
        let pot = 4 * BUY;
        assert_eq!(
            poker.env.balance(&alice.pubkey()),
            before + pot - fee_of(pot, FEE_BPS)
        );
        assert_eq!(poker.env.balance(&poker.creator.pubkey()), creator_before);
    }

    #[test]
    fn a_table_nobody_settles_refunds_every_buy_in_after_a_day() {
        let (mut poker, players) = Poker::playing(3);
        let table = poker.table;
        assert_ok(poker.env.buy_chips(&players[1], table, 1, 2 * BUY));
        let rent = poker.env.rent(&table);
        let before: Vec<u64> = players
            .iter()
            .map(|p| poker.env.balance(&p.pubkey()))
            .collect();
        let started = poker.env.poker_table(&table).started_at;

        poker.env.set_time(started + POKER_LIFE_SECONDS - 1);
        assert_error(
            poker.env.refund_poker(table),
            SoluckyError::PokerRefundTooEarly,
        );
        poker.env.set_time(started + POKER_LIFE_SECONDS);
        assert_ok(poker.env.refund_poker(table));
        assert_eq!(poker.env.balance(&players[0].pubkey()), before[0] + BUY);
        assert_eq!(poker.env.balance(&players[1].pubkey()), before[1] + 3 * BUY);
        assert_eq!(poker.env.balance(&players[2].pubkey()), before[2] + BUY);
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
        let treasury = poker.env.treasury;
        let treasury_before = poker.env.balance(&treasury);
        assert_ok(poker.env.close_poker(table));
        assert_eq!(poker.env.balance(&treasury), treasury_before);
    }
}

mod blackjack_tables {
    use super::*;
    use solucky::{
        BlackjackStatus, BlackjackTable, BLACKJACK, BLACKJACK_LIFE_SECONDS, BLACKJACK_SEED,
        DEALER_SEED,
    };

    /// The house's tenth of a pot.
    const HOUSE_BPS: u16 = 1_000;

    fn table_pda(creator: &Pubkey, nonce: u64) -> Pubkey {
        Pubkey::find_program_address(
            &[BLACKJACK_SEED, creator.as_ref(), &nonce.to_le_bytes()],
            &solucky::ID,
        )
        .0
    }

    fn dealer_pda() -> Pubkey {
        Pubkey::find_program_address(&[DEALER_SEED], &solucky::ID).0
    }

    struct Blackjack {
        env: Env,
        dealer: Keypair,
        creator: Keypair,
        table: Pubkey,
    }

    impl Env {
        fn blackjack_table(&self, address: &Pubkey) -> BlackjackTable {
            self.fetch(address)
        }

        fn name_dealer(&mut self, authority: &Keypair, key: Pubkey) -> TxResult {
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

        fn open_blackjack(
            &mut self,
            creator: &Keypair,
            nonce: u64,
            entry: u64,
            sides: [u8; 2],
            target: u8,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::OpenBlackjackTable {
                        nonce,
                        entry,
                        sides,
                        target,
                    },
                    accounts::OpenBlackjackTable {
                        creator: creator.pubkey(),
                        config: config_pda(),
                        game: game_pda(BLACKJACK),
                        blackjack_table: table_pda(&creator.pubkey(), nonce),
                        system_program: system_program::ID,
                    },
                ),
                creator,
                &[],
            )
        }

        fn join_blackjack_for(
            &mut self,
            player: &Keypair,
            table: Pubkey,
            seat: u8,
            entry: u64,
        ) -> TxResult {
            self.send(
                ix(
                    instruction::JoinBlackjackTable { seat, entry },
                    accounts::JoinBlackjackTable {
                        player: player.pubkey(),
                        config: config_pda(),
                        blackjack_table: table,
                        system_program: system_program::ID,
                    },
                ),
                player,
                &[],
            )
        }

        fn join_blackjack(&mut self, player: &Keypair, table: Pubkey, seat: u8) -> TxResult {
            let entry = self.blackjack_table(&table).entry;
            self.join_blackjack_for(player, table, seat, entry)
        }

        fn leave_blackjack(&mut self, player: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::LeaveBlackjackTable {},
                    accounts::LeaveBlackjackTable {
                        player: player.pubkey(),
                        blackjack_table: table,
                    },
                ),
                player,
                &[],
            )
        }

        fn cancel_blackjack(&mut self, creator: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::CancelBlackjackTable {},
                    accounts::CancelBlackjackTable {
                        creator: creator.pubkey(),
                        blackjack_table: table,
                    },
                ),
                creator,
                &[],
            )
        }

        fn start_blackjack(&mut self, dealer: &Keypair, table: Pubkey) -> TxResult {
            self.send(
                ix(
                    instruction::StartBlackjackTable {},
                    accounts::StartBlackjackTable {
                        signer: dealer.pubkey(),
                        dealer: dealer_pda(),
                        blackjack_table: table,
                    },
                ),
                dealer,
                &[],
            )
        }

        /// Settles for `side`, paying `wallets`.
        fn settle_blackjack_to(
            &mut self,
            dealer: &Keypair,
            table: Pubkey,
            side: u8,
            wallets: &[Pubkey],
        ) -> TxResult {
            let mut instruction = ix(
                instruction::SettleBlackjackTable { side },
                accounts::SettleBlackjackTable {
                    signer: dealer.pubkey(),
                    dealer: dealer_pda(),
                    blackjack_table: table,
                    creator: self.blackjack_table(&table).creator,
                },
            );
            instruction.accounts.extend(
                wallets
                    .iter()
                    .map(|wallet| AccountMeta::new(*wallet, false)),
            );
            self.send(instruction, dealer, &[])
        }

        /// Settles for `side`, paying that side's seats.
        fn settle_blackjack(&mut self, dealer: &Keypair, table: Pubkey, side: u8) -> TxResult {
            let data = self.blackjack_table(&table);
            let first = usize::from(data.sides[0]);
            let wallets = if side == 0 {
                data.seats[..first].to_vec()
            } else {
                data.seats[first..data.seat_count()].to_vec()
            };
            self.settle_blackjack_to(dealer, table, side, &wallets)
        }

        fn refund_blackjack(&mut self, table: Pubkey) -> TxResult {
            let mut instruction = ix(
                instruction::RefundBlackjackTable {},
                accounts::RefundBlackjackTable {
                    blackjack_table: table,
                },
            );
            let seats = self.blackjack_table(&table).seats;
            instruction.accounts.extend(
                seats
                    .iter()
                    .filter(|seat| **seat != Pubkey::default())
                    .map(|seat| AccountMeta::new(*seat, false)),
            );
            self.crank(instruction)
        }

        fn close_blackjack(&mut self, table: Pubkey) -> TxResult {
            let creator = self.blackjack_table(&table).creator;
            let treasury = self.treasury;
            self.crank(ix(
                instruction::CloseBlackjackTable {},
                accounts::CloseBlackjackTable {
                    config: config_pda(),
                    blackjack_table: table,
                    creator,
                    treasury,
                },
            ))
        }
    }

    impl Blackjack {
        /// Blackjack open with `PRICE` as its lowest entry and a tenth for the
        /// house, a dealer, and a table of these `sides` at one SOL a seat.
        fn new(sides: [u8; 2]) -> Self {
            let mut env = Env::new();
            let admin = env.admin.insecure_clone();
            assert_ok(env.set_game(&admin, BLACKJACK, PRICE, HOUSE_BPS));
            let dealer = env.player();
            assert_ok(env.name_dealer(&admin, dealer.pubkey()));
            let creator = env.player();
            assert_ok(env.open_blackjack(&creator, 1, SOL, sides, 3));
            let table = table_pda(&creator.pubkey(), 1);
            Self {
                env,
                dealer,
                creator,
                table,
            }
        }

        /// Every seat taken, and the table started.
        fn playing(sides: [u8; 2]) -> (Self, Vec<Keypair>) {
            let mut blackjack = Self::new(sides);
            let players = (0..sides[0] + sides[1])
                .map(|seat| {
                    let player = blackjack.env.player();
                    assert_ok(blackjack.env.join_blackjack(&player, blackjack.table, seat));
                    player
                })
                .collect();
            let dealer = blackjack.dealer.insecure_clone();
            assert_ok(blackjack.env.start_blackjack(&dealer, blackjack.table));
            (blackjack, players)
        }
    }

    #[test]
    fn a_table_opens_with_its_terms_and_refuses_bad_ones() {
        let mut blackjack = Blackjack::new([2, 1]);
        let opened = blackjack.env.blackjack_table(&blackjack.table);
        assert_eq!(opened.status, BlackjackStatus::Open);
        assert_eq!(opened.creator, blackjack.creator.pubkey());
        assert_eq!(
            (opened.entry, opened.sides, opened.target, opened.fee_bps),
            (SOL, [2, 1], 3, HOUSE_BPS)
        );
        assert_eq!(
            blackjack.env.balance(&blackjack.table),
            blackjack.env.rent(&blackjack.table)
        );

        let creator = blackjack.creator.insecure_clone();
        for (nonce, (entry, sides, target)) in [
            (PRICE - 1, [1, 1], 3),
            (SOL, [0, 1], 3),
            (SOL, [1, 4], 3),
            (SOL, [1, 1], 2),
            (SOL, [1, 1], 0),
        ]
        .into_iter()
        .enumerate()
        {
            assert_error(
                blackjack
                    .env
                    .open_blackjack(&creator, 10 + nonce as u64, entry, sides, target),
                SoluckyError::InvalidTerms,
            );
        }
    }

    #[test]
    fn players_take_free_seats_for_the_entry_and_leave_before_the_first_hand() {
        let mut blackjack = Blackjack::new([1, 1]);
        let table = blackjack.table;
        let alice = blackjack.env.player();
        let bob = blackjack.env.player();
        let rent = blackjack.env.rent(&table);

        // Not the entry the table asks, not one of its seats.
        assert_error(
            blackjack.env.join_blackjack_for(&alice, table, 0, SOL - 1),
            SoluckyError::PokerChanged,
        );
        assert_error(
            blackjack.env.join_blackjack(&alice, table, 2),
            SoluckyError::SeatTaken,
        );
        let before = blackjack.env.balance(&alice.pubkey());
        assert_ok(blackjack.env.join_blackjack(&alice, table, 0));
        assert_eq!(blackjack.env.balance(&table), rent + SOL);
        // One seat a wallet, one wallet a seat.
        assert_error(
            blackjack.env.join_blackjack(&alice, table, 1),
            SoluckyError::AlreadySeated,
        );
        assert_error(
            blackjack.env.join_blackjack(&bob, table, 0),
            SoluckyError::SeatTaken,
        );
        // Not started while a seat is free, and not cancelled while one is taken.
        let dealer = blackjack.dealer.insecure_clone();
        assert_error(
            blackjack.env.start_blackjack(&dealer, table),
            SoluckyError::BlackjackNotFull,
        );
        let creator = blackjack.creator.insecure_clone();
        assert_error(
            blackjack.env.cancel_blackjack(&creator, table),
            SoluckyError::PokerNotEmpty,
        );

        assert_error(
            blackjack.env.leave_blackjack(&bob, table),
            SoluckyError::NotSeated,
        );
        assert_ok(blackjack.env.leave_blackjack(&alice, table));
        // The entry is back: all Alice is short of is her transactions' fees.
        assert!(before - blackjack.env.balance(&alice.pubkey()) < SOL / 1_000);
        assert_eq!(blackjack.env.balance(&table), rent);
        let left = blackjack.env.blackjack_table(&table);
        assert_eq!((left.seated, left.pot), (0, 0));

        let creator_before = blackjack.env.balance(&creator.pubkey());
        assert_ok(blackjack.env.cancel_blackjack(&creator, table));
        // The rent is back, less the transaction's fee.
        assert!(creator_before + rent - blackjack.env.balance(&creator.pubkey()) < SOL / 1_000);
    }

    #[test]
    fn only_the_dealer_starts_a_full_table_and_nobody_leaves_it() {
        let (mut blackjack, players) = Blackjack::playing([1, 1]);
        let table = blackjack.table;
        let started = blackjack.env.blackjack_table(&table);
        assert_eq!(
            (started.status, started.pot),
            (BlackjackStatus::Playing, 2 * SOL)
        );
        assert_error(
            blackjack.env.leave_blackjack(&players[0], table),
            SoluckyError::PokerNotOpen,
        );
        let mallory = blackjack.env.player();
        assert_error(
            blackjack
                .env
                .settle_blackjack_to(&mallory, table, 0, &[mallory.pubkey()]),
            SoluckyError::NotDealer,
        );
    }

    #[test]
    fn the_winner_takes_80_percent_the_creator_10_and_the_house_10() {
        let (mut blackjack, players) = Blackjack::playing([1, 1]);
        let table = blackjack.table;
        let dealer = blackjack.dealer.insecure_clone();
        let creator = blackjack.creator.pubkey();
        let rent = blackjack.env.rent(&table);
        let before = [
            blackjack.env.balance(&players[0].pubkey()),
            blackjack.env.balance(&players[1].pubkey()),
            blackjack.env.balance(&creator),
        ];

        // The side's own wallets, and a side that exists.
        assert_error(
            blackjack
                .env
                .settle_blackjack_to(&dealer, table, 1, &[players[0].pubkey()]),
            SoluckyError::InvalidPlaces,
        );
        assert_error(
            blackjack.env.settle_blackjack_to(&dealer, table, 2, &[]),
            SoluckyError::InvalidPlaces,
        );
        assert_ok(blackjack.env.settle_blackjack(&dealer, table, 1));
        assert_eq!(blackjack.env.balance(&players[0].pubkey()), before[0]);
        assert_eq!(
            blackjack.env.balance(&players[1].pubkey()),
            before[1] + 2 * SOL * 8 / 10
        );
        assert_eq!(blackjack.env.balance(&creator), before[2] + 2 * SOL / 10);
        // The house's tenth waits in the table for its close.
        assert_eq!(blackjack.env.balance(&table), rent + 2 * SOL / 10);
        let settled = blackjack.env.blackjack_table(&table);
        assert_eq!(
            (settled.status, settled.winner, settled.payout, settled.fee),
            (BlackjackStatus::Settled, 1, 2 * SOL * 8 / 10, 2 * SOL / 10)
        );
        assert_error(
            blackjack.env.settle_blackjack(&dealer, table, 0),
            SoluckyError::PokerNotPlaying,
        );

        assert_error(
            blackjack.env.close_blackjack(table),
            SoluckyError::PokerCloseTooEarly,
        );
        blackjack
            .env
            .set_time(settled.settled_at + PRUNE_DELAY_SECONDS);
        let treasury = blackjack.env.treasury;
        let treasury_before = blackjack.env.balance(&treasury);
        let creator_before = blackjack.env.balance(&creator);
        assert_ok(blackjack.env.close_blackjack(table));
        assert_eq!(
            blackjack.env.balance(&treasury),
            treasury_before + 2 * SOL / 10
        );
        assert_eq!(blackjack.env.balance(&creator), creator_before + rent);
    }

    #[test]
    fn three_winners_share_the_prize_and_the_first_takes_what_rounding_leaves() {
        let (mut blackjack, players) = Blackjack::playing([3, 1]);
        let table = blackjack.table;
        let dealer = blackjack.dealer.insecure_clone();
        let before: Vec<u64> = players
            .iter()
            .map(|p| blackjack.env.balance(&p.pubkey()))
            .collect();
        assert_ok(blackjack.env.settle_blackjack(&dealer, table, 0));
        // 80% of 4 SOL among three: 2 lamports are left over.
        let prize = 4 * SOL * 8 / 10;
        let each = prize / 3;
        assert_eq!(
            blackjack.env.balance(&players[0].pubkey()),
            before[0] + each + prize % 3
        );
        assert_eq!(
            blackjack.env.balance(&players[1].pubkey()),
            before[1] + each
        );
        assert_eq!(
            blackjack.env.balance(&players[2].pubkey()),
            before[2] + each
        );
        assert_eq!(blackjack.env.balance(&players[3].pubkey()), before[3]);
    }

    #[test]
    fn a_table_nobody_settles_refunds_every_entry_after_an_hour() {
        let (mut blackjack, players) = Blackjack::playing([2, 1]);
        let table = blackjack.table;
        let rent = blackjack.env.rent(&table);
        let before: Vec<u64> = players
            .iter()
            .map(|p| blackjack.env.balance(&p.pubkey()))
            .collect();
        let started = blackjack.env.blackjack_table(&table).started_at;

        blackjack.env.set_time(started + BLACKJACK_LIFE_SECONDS - 1);
        assert_error(
            blackjack.env.refund_blackjack(table),
            SoluckyError::BlackjackRefundTooEarly,
        );
        blackjack.env.set_time(started + BLACKJACK_LIFE_SECONDS);
        assert_ok(blackjack.env.refund_blackjack(table));
        for (player, had) in players.iter().zip(before) {
            assert_eq!(blackjack.env.balance(&player.pubkey()), had + SOL);
        }
        assert_eq!(blackjack.env.balance(&table), rent);
        let refunded = blackjack.env.blackjack_table(&table);
        assert_eq!(
            (refunded.status, refunded.fee),
            (BlackjackStatus::Refunded, 0)
        );
    }
}

#[test]
fn anyone_can_fund_a_lottery_games_carry_and_stray_lamports_join_it() {
    let mut env = Env::new();
    let funder = env.player();
    let game = game_pda(ROULETTE);
    let (before, carry) = (env.balance(&game), env.game(ROULETTE).carry);
    let paid = env.balance(&funder.pubkey());

    assert_ok(env.fund_pot(&funder, ROULETTE, 3 * SOL));
    assert_eq!(env.game(ROULETTE).carry, carry + 3 * SOL);
    assert_eq!(env.balance(&game), before + 3 * SOL);
    assert_eq!(env.balance(&funder.pubkey()), paid - 3 * SOL - TX_FEE);

    // A plain transfer raises the balance but not the carry, until the next
    // funding counts it.
    env.svm.airdrop(&game, 2 * SOL).unwrap();
    assert_eq!(env.game(ROULETTE).carry, carry + 3 * SOL);
    assert_ok(env.fund_pot(&funder, ROULETTE, 0));
    assert_eq!(env.game(ROULETTE).carry, carry + 5 * SOL);
    assert_eq!(env.balance(&game), env.rent(&game) + carry + 5 * SOL);

    let admin = env.admin.insecure_clone();
    assert_ok(env.set_game(&admin, solucky::BACCARAT, PRICE, FEE_BPS));
    assert_error(
        env.fund_pot(&funder, solucky::BACCARAT, SOL),
        SoluckyError::InvalidGame,
    );
}
