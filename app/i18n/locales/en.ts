/**
 * English: the source every other language is translated from, and the shape
 * they must match (`Dict`): the same keys, the same {placeholders}.
 *
 * Messages are vue-i18n messages:
 * - {name} is a value the page fills in. Some are links or bold text, rendered
 *   by the page (<i18n-t>); keep every one of them, anywhere in the sentence.
 * - " | " separates the forms of a plural message, one per category in the
 *   language's `plural` list in ../languages.ts (English: one | other).
 * - Never write @, $, |, {, } or <tags> as plain text: they are syntax. Emails,
 *   URLs and commands are passed in as values instead.
 * - S☉Lucky, Solana, SOL, ◎, UTC, Phantom, Wallet Standard, the cluster names
 *   and the code (sha256, u64, SlotHashes) stay as they are.
 */
const en = {
  meta: {
    title: 'S☉Lucky: lottery games on Solana',
    description:
      'Spin the roulette every minute, pick a number in the daily or hourly lottery, or hunt down the hidden number. Lottery winners take 80% of the pot; the roulette pays fixed odds from the house’s bank and grows a jackpot. Every ticket, bet, pot and draw lives on Solana and can be checked by anyone.',
    ogImageAlt: 'S☉Lucky, lottery games on Solana',
  },

  nav: {
    play: 'Play',
    // The keyboard's first stop on every page: past the header to the page itself.
    skip: 'Skip to content',
    // The sidebar's toggle (the games' menu, from md up): it folds the menu to its marks, or opens it again.
    collapse: 'Collapse the menu',
    expand: 'Expand the menu',
  },

  lang: {
    label: 'Language',
  },

  music: {
    label: 'Music player',
    play: 'Play',
    pause: 'Pause',
    next: 'Next track',
    previous: 'Previous track',
    volume: 'Volume',
    seek: 'Position in the track',
    credit: 'Music by {artist}, {license}',
  },
  settings: {
    label: 'Settings',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    mode: 'Mode',
    themes: {
      classic: 'Classic',
      neon: 'Neon',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'Chinese',
      vegas: 'Vegas',
      pirate: 'Pirate',
      bitcoin: 'Bitcoin',
    },
    sound: 'Sound',
    back: 'Back',
  },

  update: {
    title: 'A new version is ready',
    hint: 'Reload to get it now. It also loads by itself on your next page change.',
    reload: 'Reload',
  },

  install: {
    label: 'Install app',
    ios: 'To install S☉Lucky, open your browser’s Share menu and choose Add to Home Screen.',
  },

  push: {
    on: 'Notify me when a round of this game is won',
    off: 'Stop notifications for this game',
    enabled: 'Notifications on',
    enabledHint: '{game}: you will get a notification each time a round is won.',
    disabled: 'Notifications off',
    blocked: 'Notifications are blocked for this site. Allow them in your browser’s settings, then try again.',
    failed: 'Could not change notifications. Try again.',
    lottery: 'Round {round}: {drawn} was drawn. The closest ticket, {winning}, wins {prize} chips.',
    guess: 'Round {round}: {winning} was the number. The guess that found it wins {prize} chips.',
    tablesSignIn: 'Sign in with your wallet first, so we know which tables are yours.',
    turn: 'It is your move.',
    start: 'Your table is starting: the first hand is being dealt.',
    won: 'The table is over: you won {prize} chips.',
    tablesOn: 'Notify me of my tables and matches',
    tablesOff: 'Stop notifications for my tables and matches',
    tablesEnabledHint:
      'You will hear when it is your move, when your table starts, when you win and when someone invites or challenges you.',
    invite: '{name} invites you to their table.',
    challenge: '{name} challenges you to a match.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Get SOL',
    faucetTip: 'Opens the Solana faucet with your address and ◎{amount} filled in',
  },

  network: {
    label: 'Network',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: chips cost test SOL with no real value',
    mainHere: 'Solana Mainnet: chips cost real SOL',
    goTest: 'Play with free test SOL',
    goMain: 'Play with real SOL on Solana Mainnet',
    soon: 'Coming soon',
  },

  faucet: {
    request: 'Request test SOL in the faucet',
    requestHint: 'Your address and ◎{amount} are filled in: complete the check, then press Confirm Airdrop.',
    airdropped: 'Airdropped ◎1',
    airdroppedHint: 'Test SOL landed on {cluster}. You can buy tickets now.',
    failed: 'Airdrop failed',
    slow: 'The airdrop was accepted but the balance has not updated yet. Refresh in a moment.',
  },

  footer: {
    license: 'MIT License',
    program: 'Program {address} on {cluster}.',
    age: '18+ only. Play for fun, and only where lotteries are legal.',
    legal: 'Legal',
    languages: 'Languages',
    source: 'Source code',
    builtOn: 'Built on {solana}',
    madeBy: 'Made by {nexow}',
  },

  home: {
    lead: 'A roulette that spins every minute, a draw every day, a draw every hour, and a hidden number to hunt down. Lottery winners take 80% of the pot, and the rest carries over to the next round; the roulette pays fixed odds from the house’s bank and grows a jackpot. Every chip, every ticket and every draw lives on Solana, where anyone can check it.',
    playNow: 'Play now',
    howItWorks: 'How it works',

    how: {
      tag: 'How it works',
    },

    fairness: {
      tag: 'Fairness',
      title: 'Don’t trust us. Check.',
      description:
        'S☉Lucky is a Solana program, not a server holding your money. These rules are enforced by its code.',
      rules: {
        locked: {
          title: 'The pot is locked in the program',
          description:
            'Staked chips go into the round’s pot, counted in the round’s own account. The program only ever pays the winners their share of it (80% in the lotteries), takes the house fee, and puts the rest in the game’s next round. On the roulette, the house’s bank takes the bets and pays each winning bet its odds, and 1% of every bet goes to the jackpot. Nobody can take chips out of a pot.',
        },
        draw: {
          title: 'A draw nobody can predict',
          description:
            'Every purchase is mixed into the round’s entropy. When a round ends, it pins a slot a few seconds in the future; that slot’s hash, unknown to everyone until then, picks the number the tickets are measured against.',
        },
        anyone: {
          title: 'Anyone can run it',
          description:
            'Closing, drawing and paying out are open to everyone. If the operator vanished tomorrow, any player could still finish every round.',
        },
        browser: {
          title: 'Checkable in your browser',
          description:
            'Each round page recomputes the draw from public data: the entropy, the slot hash, the drawn number and the closest ticket. Same inputs, same winner.',
        },
        limits: {
          title: 'Hard limits on the house',
          description:
            'The program always pays the winner 80% of a lottery pot, pays every winning roulette bet its odds, and caps the fee at 20%. Price and fee changes only apply to rounds opened afterwards, and a buyer never pays more than the price they were shown.',
        },
        guessDraw: {
          title: 'A check nobody can predict',
          description:
            'Every guess is mixed into the round’s entropy. Sealing the new guesses pins a slot a few seconds in the future; that slot’s hash, unknown to everyone until then, decides whether one of them found the number.',
        },
        guessBrowser: {
          title: 'Checkable in your browser',
          description:
            'Each round page recomputes the check that ended it from public data: the entropy, the slot hash and the guess that found the number. Same inputs, same winner.',
        },
        open: {
          title: 'Open source',
          description: 'The program, the app and the operator scripts are public, with tests for every rule.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Questions',
      description: 'Still unsure? The program, the app and the operator scripts are open source.',
      readCode: 'Read the code',
      items: {
        what: {
          q: 'What is S☉Lucky?',
          a: 'S☉Lucky is a set of four lottery games on Solana, made by Nexow, Inc.: a roulette, a daily lottery, an hourly lottery and Guess the number. Every ticket, bet, pot and draw is an account of an open-source Solana program, so anyone can check it. In the lotteries and Guess the number, the winner takes 80% of the pot; the house fee comes out of the rest, and what is left carries over to the game’s next round. On the roulette, you bet against the house: its bank pays every winning bet fixed odds, less a small edge, and a slice of every bet grows a jackpot.',
        },
        roulette: {
          q: 'How does the roulette work?',
          a: 'A new round opens every minute (UTC), on a wheel of the numbers 0 to 99 in order, where 99 sits next to 0. You bet against the house: stake what you choose on a number, a section or a colour. Seconds after the minute ends, the ball stops on a random number, and every bet covering it wins its stake times 100 divided by the numbers the bet covers, less the house’s 2% edge: 98 times the stake on a single number. The house’s bank pays the wins, and it never takes bets it could not pay. 1% of every bet feeds the jackpot: a spin that pays a win has one chance in 1,440 to hit it, and then its winning bets share 90% of it, in proportion to their wins. An hour after the round ends, its account is closed.',
        },
        guess: {
          q: 'How does Guess the number work?',
          a: 'It plays as if each round hid a number from 0 to {max} that nobody knows, the operator included. Each guess is a ticket on a number not yet tried in the round. Every few seconds, the new guesses are sealed and checked against the hash of a slot nobody could know in advance. If one of them hits, its owner wins 80% of the pot and a new round starts at once; if not, those numbers are out and the round goes on, with no deadline.',
        },
        real: {
          q: 'Is this real money?',
          a: 'Yes. This site runs on Solana Mainnet: chips are bought with real SOL and sell back for real SOL. To try the games first with free test SOL, choose the test network in the settings menu. Play only with money you can afford to lose, and only where online lotteries are legal for you.',
          test: 'No. This site runs on Solana {cluster}, where SOL is free test money from the faucet and has no value, so you can learn the games without spending anything. The same games run with real SOL on Solana Mainnet: choose it in the settings menu.',
        },
        price: {
          q: 'How much does a ticket cost?',
          a: 'Each game’s price is set on-chain in chips and shown on its Play page; on the roulette it is the minimum bet, and you choose your stakes above it. You buy chips with SOL in the cashier: 100 chips are worth one US dollar at Pyth’s SOL/USD price, and the bigger chests add bonus chips, which play on the roulette and in the lotteries but cannot be sold. Selling chips back costs 10%. The cashier pays the rent of the accounts the games open; your first purchase pays the rent of the account that holds your chips.',
        },
        odds: {
          q: 'How are my odds calculated?',
          a: 'In the lotteries, the ticket closest to the drawn number wins, so your chance is the share of the number range that lies closer to your numbers than to anyone else’s: a number far from the other tickets covers more of it. On the roulette, the ball stops on one of 100 numbers, each as likely: a bet covering n numbers wins n times in 100, and pays 100 divided by n times its stake, less the house’s edge. In Guess the number, each check finds the number with odds of the new guesses over the numbers not tried yet.',
        },
        draw: {
          q: 'What if nobody draws the round?',
          a: 'A small bot (the crank) closes, draws and pays every lottery round within seconds of its end, and checks new guesses every few seconds. Anyone can do the same from the Play page. If the pinned slot ever becomes too old to read (about three minutes), the round can be closed again to pin a fresh one; the program only allows that once the old slot is provably out of reach.',
        },
        country: {
          q: 'Why do you show my country?',
          a: 'S☉Lucky has always shown a flag next to each ticket: the 🏴‍☠️ Pirate flag until you pick a country, in your profile or before buying. It is stored on-chain with your ticket.',
        },
        validator: {
          q: 'Can a validator cheat the draw?',
          a: 'Players cannot: the winning hash does not exist when sales close. The validator that produces the pinned slot could bias it, by choosing what goes in that block or by skipping it. The draw does not use a verifiable randomness oracle yet; the README on GitHub explains these limits.',
        },
      },
    },

    live: {
      drawIn: 'Draw in',
      noDeadline: 'No deadline',
    },

    split: {
      title: 'of every pot goes to the winner',
      rouletteTitle: 'of every bet comes back in wins, on average',
      lead: 'The program credits it in chips to the winning ticket’s owner when the round is settled. The house fee comes out of the other {rest}, and what is left carries over to the game’s next round.',
      rouletteLead:
        'Every bet pays its fair odds, 100 divided by the numbers it covers, less the house’s {rest} edge, from the house’s bank, as soon as the round is drawn. On top of that, 1% of every bet feeds the jackpot.',
      back: 'Paid back',
      edge: 'House edge',
      winner: 'Winner',
      fee: 'House fee',
      carry: 'Next round',
    },

    winners: {
      tag: 'Winners',
      title: 'Every winner, on-chain',
      description:
        'The latest settled rounds of this game, read from the program’s accounts. Each one links to its round page, where the result can be recomputed.',
      paid: 'Paid to winners',
      rounds: 'Rounds settled',
      empty: 'No round has been settled yet.',
      drawn: 'Drawn: {number}',
      found: 'Number found',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} on Solana',
    daily: {
      kicker: 'Daily lottery · one draw a day',
      title: 'Pick a number.',
      titleEnd: 'Win at midnight.',
      lead: 'One round a day, from 00:00 to 24:00 UTC. Pick any number from 0 to {max}: right after midnight a number is drawn at random, and the ticket closest to it wins 80% of the pot. The house fee comes out of the rest, and what is left carries over to the next day.',
      how: {
        title: 'Four steps, one draw a day',
        description:
          'Rounds follow the UTC calendar: a new one opens at 00:00 UTC and is drawn right after the next midnight.',
      },
      steps: {
        wallet: {
          title: 'Connect a wallet',
          description:
            'Solflare, Phantom, Backpack or any wallet that speaks the Wallet Standard. No account, no email.',
          when: 'Any time',
        },
        number: {
          title: 'Pick your number',
          description: 'Any number from 0 to {max}. Each number can be held by one ticket per day, so be quick.',
          when: 'Until midnight UTC',
        },
        pot: {
          title: 'Watch the pot grow',
          description:
            'Every ticket adds its price to the pot, held by the round’s own account on Solana. Nobody else can move it.',
          when: 'All day',
        },
        win: {
          title: 'Win at midnight UTC',
          description:
            'A random number is drawn, and the ticket closest to it wins 80% of the pot. The house fee comes out of the rest, and what is left carries over to the next day.',
          when: 'Right after midnight UTC',
        },
      },
      cta: {
        kicker: 'Drawn every day after midnight UTC',
        title: 'Today’s pot is waiting',
        description: 'Pick a number nobody has taken yet. Good luck!',
      },
    },
    hourly: {
      kicker: 'Hourly lottery · 24 draws a day',
      title: 'Pick a number.',
      titleEnd: 'Win on the hour.',
      lead: 'A new round every hour, on the hour (UTC). Pick any number from 0 to {max}: right after the hour ends, a number is drawn at random, and the ticket closest to it wins 80% of the pot. The house fee comes out of the rest, and what is left carries over to the next hour.',
      how: {
        title: 'Four steps, one draw an hour',
        description:
          'Rounds follow the UTC clock: a new one opens at the start of every hour and is drawn right after it ends.',
      },
      steps: {
        wallet: {
          title: 'Connect a wallet',
          description:
            'Solflare, Phantom, Backpack or any wallet that speaks the Wallet Standard. No account, no email.',
          when: 'Any time',
        },
        number: {
          title: 'Pick your number',
          description: 'Any number from 0 to {max}. Each number can be held by one ticket per hour, so be quick.',
          when: 'Until the end of the hour',
        },
        pot: {
          title: 'Watch the pot grow',
          description:
            'Every ticket adds its price to the pot, held by the round’s own account on Solana. Nobody else can move it.',
          when: 'All hour',
        },
        win: {
          title: 'Win on the hour',
          description:
            'A random number is drawn, and the ticket closest to it wins 80% of the pot. The house fee comes out of the rest, and what is left carries over to the next hour.',
          when: 'Right after the hour',
        },
      },
      cta: {
        kicker: 'Drawn every hour, on the hour',
        title: 'This hour’s pot is waiting',
        description: 'Pick a number nobody has taken this hour. Good luck!',
      },
    },
    guess: {
      kicker: 'Guess the number · no deadline',
      title: 'Find the number.',
      titleEnd: 'Before anyone else.',
      lead: 'Each round plays as if it hid one number from 0 to {max}, unknown to everyone, the operator included. Every guess is a ticket on a number nobody has tried yet in the round. Every few seconds the new guesses are checked: the one that finds the number wins 80% of the pot, and a new round starts at once.',
      how: {
        title: 'Four steps, no deadline',
        description:
          'A round lasts until a guess finds its number. Then the next round opens, with a new number to find.',
      },
      steps: {
        wallet: {
          title: 'Connect a wallet',
          description:
            'Solflare, Phantom, Backpack or any wallet that speaks the Wallet Standard. No account, no email.',
          when: 'Any time',
        },
        guess: {
          title: 'Make a guess',
          description:
            'Any number from 0 to {max} that nobody has tried yet in the round. Each guess is one ticket, and its price goes into the pot.',
          when: 'Any time',
        },
        check: {
          title: 'Checked in seconds',
          description:
            'Every few seconds, the new guesses are sealed and checked against the hash of a slot nobody could know in advance. A guess that misses takes its number out of the round.',
          when: 'Every few seconds',
        },
        win: {
          title: 'Find it first',
          description:
            'The guess that finds the number wins 80% of the pot. The house fee comes out of the rest, what is left carries over, and a new round starts at once.',
          when: 'The moment it is found',
        },
      },
      cta: {
        kicker: 'Checked every few seconds',
        title: 'The number is still out there',
        description: 'Try a number nobody has tried yet. Good luck!',
      },
    },
    roulette: {
      kicker: 'Roulette · a spin every minute',
      title: 'Pick a number.',
      titleEnd: 'Win every minute.',
      lead: 'A new round every minute (UTC), on a wheel of the numbers 0 to 99. Bet against the house on numbers, sections or colours: seconds after the minute ends, the ball stops on a random number, and the house’s bank pays every bet covering it its odds, up to 98 times the stake on a single number. 1% of every bet grows a jackpot that a winning spin can hit.',
      how: {
        title: 'Four steps, one spin a minute',
        description:
          'Rounds follow the UTC clock: a new one opens at the start of every minute and is drawn seconds after it ends.',
      },
      steps: {
        wallet: {
          title: 'Connect a wallet',
          description:
            'Solflare, Phantom, Backpack or any wallet that speaks the Wallet Standard. No account, no email.',
          when: 'Any time',
        },
        number: {
          title: 'Pick your numbers',
          description:
            'Pick a chip and tap numbers, sections or colours of the wheel, from 0 to 99. The felt shows what each bet pays.',
          when: 'Until the minute ends',
        },
        pot: {
          title: 'The jackpot grows',
          description:
            'The house’s bank takes every bet and holds what it could pay. 1% of every bet feeds the jackpot.',
          when: 'All minute',
        },
        win: {
          title: 'Win when the wheel stops',
          description:
            'The ball stops on a random number, and every bet covering it is paid its odds. A spin that pays a win has 1 chance in 1,440 to hit the jackpot: its winning bets share 90% of it.',
          when: 'Seconds after the minute',
        },
      },
      cta: {
        kicker: 'Spun every minute',
        title: 'The wheel spins again soon',
        description: 'Place your bets before the minute ends. Good luck!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Draw',
    pot: "Today's pot",
    potHour: 'This hour’s pot',
    toDraw: 'to the draw · {day}',
    potMinute: 'This minute’s pot',
    tickets: '{n} ticket today | {n} tickets today',
    ticketsHour: '{n} ticket this hour | {n} tickets this hour',
    ticketsMinute: '{n} ticket this minute | {n} tickets this minute',
    guesses: '{n} guess in this round | {n} guesses in this round',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Tickets',
    bets: 'Bets',
    players: 'Players',
    countries: 'Countries',
    ticket: 'Ticket',
    yourTickets: 'Your tickets',
    yourBets: 'Your bets',
    winChance: 'Win chance',
    chance: 'Chance',
    todaysPot: 'Pot',
    waiting: 'Waiting',
    numbersLeft: 'Numbers left',
    winners: 'Winners',
    averagePot: 'Average pot',
    biggestPot: 'Biggest pot',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: '{time} left',
  },

  play: {
    description:
      'Pick a number in the daily or hourly lottery, or hunt down the hidden one, and watch the pot grow live on Solana.',
    testMoney: 'You are playing on Solana {cluster}: chips cost test SOL with no real value.',
    localFunds: 'Point your wallet at {url}, then fund it with: {command}',
    phantomFunds:
      'In Phantom: Settings → Developer Settings → enable Testnet Mode → select {cluster}. Then get free test SOL from the faucet.',
    openFaucet: 'Open faucet',
    retry: 'Retry',
    rpcError: 'Could not reach the Solana RPC endpoint ({reason})',
    fundHow: 'Get test SOL',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Pick a',
    title: 'Number',
    win: 'Win',
    taken: 'Already taken in this round',
    range: '0 to {max}, one ticket per number',
    pad: 'Number pad',
    reset: 'Reset',
    delete: 'Delete last digit',
    dip: 'Lucky dip',
    searchCountry: 'Search a country',
    notSetUp: 'This game is not set up on this network yet.',
    paused: 'Ticket sales are paused.',
    buy: 'Buy {number} for {price}',
    takenToday: '{number} is taken',
    outOfRange: 'Number out of range',
    loading: 'Loading the round…',
    unavailable: 'Round unavailable',
    closing: 'This round is closing',
    over: 'This round is over',
    full: 'This round is full',
    keys: 'Keys 0–9 type, ⌫ deletes, Enter buys.',
    best: 'Best spot',
    bestHint: 'Picks the free number with the biggest share of the draw right now',
    share: 'Win chance with {number}',
    wins: 'Wins if the draw lands on {lo} to {hi}. Tickets bought nearby later shrink it.',
    yourPick: 'Your pick',
    line: 'Tap or drag along the line to pick a number',
  },

  batch: {
    one: 'One number',
    many: 'Many numbers',
    from: 'From',
    to: 'To',
    count: 'How many',
    upTo: 'Up to {n}',
    random: 'Random',
    spread: 'Spread out',
    randomHint: 'Free numbers drawn at random from the range.',
    spreadHint:
      'Free numbers spaced evenly across the range. The closest ticket wins, so spacing them out covers more of the line.',
    onlyFree: 'Only {n} free number in this range | Only {n} free numbers in this range',
    again: 'Pick again',
    whole: 'Whole range',
    picked: '{n} number picked | {n} numbers picked',
    share: 'Win chance with these',
    shareHint: 'Their share of the line right now. Tickets bought nearby later shrink it.',
    chance: 'Chance one of these is the number',
    none: 'No free number to buy',
    buy: 'Buy {n} ticket for {price} | Buy {n} tickets for {price}',
    viaWallet: '{n} transaction, approved once in your wallet. | {n} transactions, approved once in your wallet.',
    buying: 'Buying {n} ticket | Buying {n} tickets',
    bought: 'Bought {n} ticket | Bought {n} tickets',
    boughtSome: 'Bought {n} of {count} tickets: someone took the other numbers first',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Includes {carry} carried over from the last round',
    split: '80% to the winner · {fee} house fee · the rest to the next round',
    inPlay: 'Numbers in play',
    empty: 'No tickets yet',
    beFirst: 'Be the first to pick a number in this round.',
    search: 'Find a number, wallet or country',
    clearSearch: 'Clear the search',
    noMatch: 'Nothing in play matches “{query}”',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Games',
    title: 'Four ways to play',
    description:
      'Numbers from 0 to {max} in the lotteries and Guess the number, and from 0 to 99 on the roulette’s wheel. In the lotteries and Guess the number, the winner takes 80% of the pot; the house fee comes out of the rest, and what is left carries over to the next round. The roulette pays fixed odds from the house’s bank and grows a jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Three more ways to play',
    discover: 'Discover',
    /** The header's tab over the daily and hourly lotteries and Guess the number. */
    lottery: { short: 'Lottery' },
    /** The table games: a tab and a room each. */
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Texas Hold’em tournament tables on Solana: open one with your own buy-in, blinds and prizes, or take a seat. The winners are paid in chips.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack between two sides of 1 to 3 players, live: open a table or take a seat for its entry in chips, and the side that wins its hands takes the pot. Anyone can watch.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat at live tables of 1 to 4 seats a side: pay a table’s entry in chips to sit with the Player or the Banker, a slot nobody can know deals the cards, and the winning side shares the pot. Anyone can watch.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Chess with a dealt army, one player against another: a king, one to three queens and a wildcard each, on a clock. The winner takes both entries.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'A spin every minute on a wheel of 100 numbers. Bet against the house: a single number pays 98 times the stake, and 1% of every bet grows a jackpot.',
    },
    daily: {
      name: 'Daily lottery',
      short: 'Daily',
      description: 'A draw every day after midnight UTC. The ticket closest to the drawn number wins.',
    },
    hourly: {
      name: 'Hourly lottery',
      short: 'Hourly',
      description: 'A draw every hour, on the hour (UTC). The ticket closest to the drawn number wins.',
    },
    guess: {
      name: 'Guess the number',
      short: 'Guess',
      description:
        'No deadline. New guesses are checked every few seconds until one finds the round’s number; then a new round starts.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Until someone finds it',
    odds: 'Each check finds the number with odds of the new guesses over the {n} numbers not tried yet.',
    bought: 'Guess {number} is in. It is checked in a few seconds.',
    sealing: 'Sealing the latest guesses of round {day}',
    checkNow: 'Check now',
    checkHint: 'A bot checks new guesses every few seconds. Anyone can run the check; it costs network fees.',
    missed: 'Not the number: {numbers}',
    left: 'The number is one of the {n} numbers not tried yet.',
    foundByYou: 'You found it! {number} was the number',
    foundByOther: 'Another player found the number',
    nextRound: 'A new round with a new number is on sale.',
    perGuess: 'Each guess: 1 in {n} at the next check',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Place your bets',
    noMoreBets: 'No more bets',
    /** The croupier's call in the minute's last seconds before no more bets. */
    lastBets: 'Last bets',
    spinning: 'Spinning…',
    landed: 'The ball stopped on {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Added to your chips.',
    paying: 'Added to your chips when the round is settled.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'The house paid {amount} to the winning bets.',
    nobody: 'No bet won this spin.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Not this time.',
    table: 'Roulette table, numbers 0 to {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, pays {odds}',
    area: '{label}, pays {odds}',
    selected: '{stake} to place',
    yourWin: 'wins you {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'A number pays',
    tapHint: 'Pick a chip, then tap the felt.',
    hint: 'Pick a chip, then tap numbers, a section or a colour: each tap stakes the chip once on all the numbers it covers. If the ball stops on one of them, the house pays the stake times 100 divided by the numbers it covers, less its {edge} edge.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} to place',
    upTo: 'Wins up to',
    fine: 'A bet pays its fair odds less the house’s {edge} edge, and {jackpot} of it feeds the jackpot. Bonus chips win bonus chips.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: '{stake} here wins {amount}',
    place: 'Place {price}',
    minimum: 'Minimum bet: {price}',
    tooMany: 'Too many different stakes: use fewer chip sizes',
    placing: 'Placing {amount} at the roulette',
    placed: 'Bet placed: {amount}.',
    clear: 'Clear',
    undo: 'Undo',
    repeat: 'Repeat last bet',
    double: 'Double',
    neighbours: 'Neighbours',
    neighboursHint:
      'Neighbours: each number you tap also takes a chip on its two neighbours each side of the wheel, five chips in all.',
    chips: 'Chip',
    chip: '{amount} chip',
    custom: 'Other amount (chips)',
    customShort: 'Amount',
    noBets: 'No bets yet this minute. Be the first.',
    connect: 'Connect a wallet to play. Your bets show up here.',
    yourNone: 'Your stakes of this round show here, number by number.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Wins',
    numbers: '{n} number | {n} numbers',
    outside: 'Outside bets',
    red: 'Red',
    black: 'Black',
    green: 'Green',
    even: 'Even',
    odd: 'Odd',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Last spins',
    hot: 'Hot',
    cold: '{n} numbers not seen in the last spin | {n} numbers not seen in the last {spins} spins',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Every minute',
    /** The past spins under the table, the numbers on a board and in figures (Spins.vue). */
    stats: {
      title: 'Spins in numbers',
      from: 'From the last spin | From the last {n} spins',
      empty: 'The numbers show up here once the ball has stopped a few times.',
      hot: 'Where it stopped most',
      hotNone: 'No number has come up twice yet.',
      biggest: 'Biggest win',
      at: '{round}, number {number}',
      fair: 'Each spin is drawn on its own: the spins before it don’t change the next one.',
    },
    /** The rooms the table can stand in (utils/rooms.ts), picked over it. */
    room: {
      title: 'Room',
      classic: 'Classic',
      vegas: 'Las Vegas',
      macau: 'Macau',
      velvet: 'Velvet Club',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} of every bet feeds it. A spin that pays a win has 1 chance in {odds} to hit it: that spin’s winning bets share {share} of it, in proportion to their wins, and the rest stays.',
      odds: '1 chance in {odds} on each winning spin to pay {prize}',
      won: 'Including {amount} from the jackpot',
      hit: 'Jackpot! The winning bets shared {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'House bank',
      rules:
        'The house pays every winning bet from its bank, counted on-chain. It never owes more than a tenth of its chips at once: a bet that would go past that is refused.',
      room: 'Can still cover {amount}',
      closed: 'The bank is not open yet',
      bets: 'This minute: {amount} staked',
      short: 'The bank cannot cover this bet: bet less',
      upTo: 'The bank covers up to {amount} on this bet',
      none: 'The bank cannot cover more on this bet this minute',
      straight: 'Too big for one number: the bank cannot cover it there',
    },
  },

  /** The card games’ playing cards (poker, blackjack, baccarat), named for screen readers. */
  cards: {
    /** One card face up: its rank (Ace, King…) and its suit (spades, hearts…). */
    card: '{rank} of {suit}',
    down: 'Face-down card',
    ranks: {
      A: 'Ace',
      K: 'King',
      Q: 'Queen',
      J: 'Jack',
      T: 'Ten',
      '9': 'Nine',
      '8': 'Eight',
      '7': 'Seven',
      '6': 'Six',
      '5': 'Five',
      '4': 'Four',
      '3': 'Three',
      '2': 'Two',
    },
    suits: { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' },
  },

  /**
   * Poker, a tournament table of Texas Hold’em (usePoker): the table, the
   * moves, the list of tables, opening one, buying chips, the chat and the
   * toasts. `{amount}` and `{pot}` are SOL, `{chips}`, `{sb}` and `{bb}` chips.
   */
  poker: {
    table: 'Poker table, Texas Hold’em',
    house: 'House',
    playHouse: 'Play the house',
    houseHint:
      'S☉Lucky’s house plays at this table like any player: it decides from its own two cards and the board, never from anyone else’s.',
    tag: 'Texas Hold’em · tournament tables',
    intro:
      'Open a table with your own terms, or take a seat at one. The buy-ins are the prize, paid in chips to the winners when the table ends.',
    you: 'You',
    dealer: 'Dealer',
    board: 'Board',
    pot: 'Pot',
    fold: 'Fold',
    check: 'Check',
    call: 'Call {chips}',
    raise: 'Raise',
    raiseTo: 'Raise to {chips}',
    betOf: 'Bet {chips}',
    allIn: 'All in',
    allInFor: 'All in, {chips}',
    min: 'Min',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Amount, in chips',
    sit: 'Sit',
    sitAt: 'Sit at seat {n}',
    empty: 'Free seat',
    folded: 'Folded',
    away: 'Away',
    out: 'Out',
    yourTurn: 'Your move',
    theirTurn: '{name} to move',
    hand: 'Hand {n}',
    blinds: 'Blinds {sb}/{bb}',
    blindsUp: 'Blinds double in {time}',
    lateEntry: 'Late entry: {time} left',
    lateClosed: 'Late entry closed',
    waiting: 'Waiting for players: the first hand is dealt once two sit.',
    starting: 'First hand in {n}s',
    nextHand: 'Next hand coming…',
    wins: '{name} wins {chips}',
    winsWith: '{name} wins {chips} with {hand}',
    hands: {
      high: 'a high card',
      pair: 'a pair',
      twoPair: 'two pair',
      trips: 'three of a kind',
      straight: 'a straight',
      flush: 'a flush',
      fullHouse: 'a full house',
      quads: 'four of a kind',
      straightFlush: 'a straight flush',
    },
    over: 'The table is over',
    place: '{n}. {name}',
    paying: 'The prizes are on their way to the winners…',
    back: 'All tables',
    gone: 'This table is closed, or was never opened.',
    loading: 'Reading the table…',
    offline: 'Connecting to the table…',
    signIn: 'Sign in to play',
    signInHint: 'Sign in with your wallet so the table knows this seat is yours.',
    leave: 'Leave with my buy-in',
    cancel: 'Close the table',
    moreChips: 'Buy more chips',
    rules:
      'The site’s server shuffles and deals: no card is ever on-chain. The table’s account holds every buy-in and pays the places the server reports; a table not settled a day after it starts refunds every buy-in in full.',
    connect: 'Connect a wallet to play. Anyone can watch.',
    notSetUp: 'Poker is not open on this network yet.',
    paused: 'New tables and buy-ins are paused.',
    lobby: {
      title: 'Tables',
      empty: 'No tables yet. Open the first one.',
      open: 'Open a table',
      players: '{n}/{seats} players',
      buyIn: '{min} to {max}',
      buyInOne: '{min}',
      prize: 'Prize {pot}',
      by: 'by {name}',
      statusOpen: 'Open',
      statusLate: 'Late entry',
      statusPlaying: 'Playing',
      statusOver: 'Over',
    },
    terms: {
      title: 'Open a table',
      hint: 'Your terms are fixed once the table opens.',
      seats: 'Seats',
      minBuy: 'Lowest buy-in (chips)',
      maxBuy: 'Highest buy-in (chips)',
      buyHint: 'At least {min}.',
      smallBlind: 'Small blind (chips)',
      smallBlindHint: 'The big blind is twice it: {bb} chips.',
      level: 'Blinds double every (minutes)',
      levelHint: '0 keeps the blinds as they are.',
      late: 'Late entry (minutes)',
      lateHint:
        'After the first hand, players can still sit or buy more chips for this long. Then a player out of chips is out.',
      royalty: 'Your royalty',
      royaltyHint: '{percent}% of the chips sold goes to you when the table is paid. At most 30%.',
      winners: 'Paid places',
      share: 'Place {n} (%)',
      sum: 'The shares must add up to 100%, first place the highest.',
      blindTooBig: 'The big blind cannot be more than the lowest buy-in.',
      split: 'Of the chips sold: {fee}% house, {royalty}% you, {prize}% prizes.',
      submit: 'Open the table',
    },
    buy: {
      title: 'Buy chips',
      amount: 'Buy-in (chips)',
      range: 'Between {min} and {max}.',
      split: 'The chips sold are the prize: {places}. The house keeps {fee}%, the table’s creator {royalty}%.',
      placeShare: 'place {n} {percent}%',
      submit: 'Buy in for {amount}',
      closed: 'This table no longer sells chips.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Viewers',
      players: 'Players',
      placeholder: 'Say something…',
      send: 'Send',
      empty: 'Nothing said yet.',
      signIn: 'Sign in to write.',
      playersOnly: 'Only the players at the table write here.',
      page: 'Their page',
      mute: 'Mute',
      unmute: 'Unmute',
      report: 'Report this line',
      reported: 'Report sent to the operator.',
      reportFailed: 'The report could not be sent.',
      muted: 'Muted',
    },
    history: {
      title: 'Hands played',
      empty: 'No hand has ended yet.',
    },
    news: {
      sat: '{name} sat down',
      left: '{name} left the table',
      bust: '{name} is out',
      blinds: 'Blinds are now {sb}/{bb}',
      over: 'The table is over',
      paid: '{name} wins {amount}',
      youPaid: 'You won {amount}',
      yourTurn: 'Your move at the poker table',
    },
    tx: {
      opening: 'Opening a table',
      opened: 'Your table is open',
      buying: 'Buying chips',
      bought: 'Chips bought',
      leaving: 'Leaving the table',
      left: 'You left, your buy-in is back',
      cancelling: 'Closing the table',
      cancelled: 'Table closed',
    },
  },

  /** Blackjack between two sides, live, for SOL: the room, its tables and a table (pages/blackjack, useBlackjack). */
  blackjack: {
    table: 'Blackjack table',
    /** The page’s tag. */
    tag: 'Live tables',
    intro:
      'Tables anyone can watch. Take a free seat for the table’s entry, challenge a player in the room, or open your own table.',
    rules:
      'The site’s server shuffles and deals: no card is ever on-chain. Two sides of 1 to 3 players and no dealer, a fresh deck each hand. Take turns to hit or stand: the side holding the hand closest to 21 wins it, going over 21 is out, a blackjack beats any other 21, and equal hands are played again. {s} seconds a move, then you stand. The first side to win the table’s hands takes its pot.',
    /** How a pot is paid, under the rules: each a percentage. */
    split:
      '{winners}% of the pot goes to the winning side, shared equally, {creator}% to who opened the table and {house}% to the house. A table not paid within an hour gives every entry back.',
    you: 'You',
    /** The two sides of a table. */
    sideA: 'Side A',
    sideB: 'Side B',
    /** A table’s players on each side, as in “2 v 1”. */
    versus: '{a} v {b}',
    hand: 'Hand {n}',
    firstTo: 'First to {n}',
    pot: 'Pot {sol}',
    entry: 'Entry {sol}',
    /** Under a seat. */
    stood: 'Stands',
    bust: 'Bust',
    empty: 'Free seat',
    sit: 'Sit',
    sitAt: 'Sit at seat {n} for {sol}',
    /** What is happening at the table. */
    waiting: 'Waiting for players: {n} of {seats}',
    starting: 'Every seat is taken: dealing…',
    yourTurn: 'Your move',
    theirTurn: '{name} to move',
    handWon: '{side} wins the hand',
    push: 'Push: the hand is played again',
    over: '{side} wins the table',
    paying: 'Paying the winners…',
    paid: '{sol} to each winner',
    hit: 'Hit',
    stand: 'Stand',
    rematch: 'Rematch',
    back: 'All tables',
    gone: 'This table is gone',
    loading: 'Loading the table…',
    offline: 'Connecting to the room…',
    signIn: 'Sign in to play',
    signInHint: 'Sign with your wallet so the table knows this seat is yours. Nothing is spent.',
    connect: 'Connect a wallet to sit at a table',
    pickSeat: 'Pick a free seat to play',
    watching: 'You are watching this table',
    leave: 'Leave with my entry',
    cancel: 'Close the table',
    notSetUp: 'Blackjack is not open on this network yet.',
    paused: 'The games are paused: no table can open or fill now',
    lobby: {
      title: 'Tables',
      empty: 'No table is open. Open the first one.',
      open: 'Open a table',
      /** Seats taken, of the table’s. */
      players: '{n}/{seats}',
      by: 'by {name}',
      statusOpen: 'Open',
      statusPlaying: 'Playing',
      statusOver: 'Over',
    },
    floor: {
      title: 'The floor',
      watch: 'The table of {name}',
    },
    people: {
      title: 'In the room',
      empty: 'Nobody has signed in here yet',
      signIn: 'Sign in to be seen here',
      challenge: 'Challenge',
      invite: 'Invite',
    },
    open: {
      title: 'Open a table',
      /** The title when it is opened to challenge a player. */
      challenge: 'Challenge {name}',
      hint: 'You take the first seat and pay the entry with it. Until the first hand you can leave with it.',
      entry: 'Entry (chips)',
      entryHint: 'At least {min}. Every seat pays it.',
      format: 'Players',
      target: 'Hands to win',
      split:
        'With every seat taken the pot is {pot}: {each} to each winner on your side, {other} on the other, {creator} to you for the table and {house} to the house.',
      submit: 'Open and sit for {sol}',
    },
    invite: {
      toast: '{name} invites you to a table: {format}, entry {sol}',
      join: 'See the table',
      sent: 'Invitation sent to {name}',
    },
    news: {
      sat: '{name} sat down',
      left: '{name} left the table',
      youWon: 'You won {sol}',
      yourTurn: 'Your move at the blackjack table',
    },
    tx: {
      opening: 'Opening the table',
      opened: 'Table open, you are seated',
      joining: 'Taking the seat',
      joined: 'You are seated',
      leaving: 'Leaving the table',
      left: 'You left, your entry is back',
      cancelling: 'Closing the table',
      cancelled: 'Table closed',
    },
  },

  /** Baccarat, one player against another, for SOL (pages/baccarat.vue, useBaccarat). */
  queens: {
    challenge: 'Challenge to Queens',
    challenging: 'Challenge {player}: pick an entry and a clock. The match waits for them alone.',
    anyone: 'Play anyone instead',
    /** The page’s tag. */
    tag: 'One against another',
    board: 'Queens board',
    /** The two sides, by the colour of their pieces. */
    light: 'light',
    dark: 'dark',
    /** A square of the board, for screen readers. */
    squareEmpty: '{square}, empty',
    squarePiece: '{square}, {side} {piece}',
    /** A square the picked piece may go to: `square` is one of the two lines above. */
    squareTarget: '{square}, your piece can move here',
    pieces: {
      king: 'king',
      queen: 'queen',
      rook: 'rook',
      bishop: 'bishop',
      knight: 'knight',
      pawn: 'pawn',
    },
    you: 'You',
    winner: 'Winner',
    notSetUp: 'Queens is not open on this network yet.',
    paused: 'New matches are paused. Matches being played go on to their end.',
    connect: 'Connect a wallet to play. Anyone can watch.',
    yours: 'Your matches',
    modes: 'Pick an entry and a clock',
    /** A match’s mode: its entry and each player’s time. */
    mode: '{amount} · {minutes} min',
    minutes: '{n} min each',
    someoneWaits: 'A player is waiting',
    openOne: 'Open a match',
    fee: 'The winner takes both entries minus a {percent}% house fee. A draw returns each entry, with no fee.',
    live: 'Being played',
    noLive: 'No match is being played right now.',
    recent: 'Lately over',
    noRecent: 'No match ended in the last hour.',
    howTitle: 'How it plays',
    how: {
      deal: 'Each player is dealt a king, one to three queens and a wildcard: a knight, a rook, a bishop, a pawn or nothing. The pieces start on random squares of each player’s own two ranks, with nothing attacked.',
      moves:
        'Pieces move as in chess. There is no castling, no en passant and no double step for the pawn. A pawn that reaches the far rank becomes a queen.',
      first: 'Who moves first is drawn at random, and the first move of a match may not give check.',
      win: 'You win by checkmate, when the other player’s clock runs out, or when they resign.',
      draw: 'A match is drawn by stalemate, when neither player has a queen, a rook or a pawn left, when both players agree, or after 600 moves. A clock that runs out against a player with no queen, rook or pawn is a draw too.',
      clock:
        'Each player has one, three or five minutes for the whole match. Your clock runs while it is your turn. The first one starts ten seconds after the deal, and the first 0.8 seconds of each move are not counted.',
      pay: 'Both players stake the same entry. The winner takes both entries minus the house fee. A draw returns each entry, with no fee.',
      chain:
        'The program on Solana deals from a block hash nobody knows when the second player joins, checks every move and both clocks, and pays. A match stays on-chain for an hour after it ends.',
    },
    /** A match’s state, in the lists and over its board. */
    invited: 'A challenge waits for you',
    waiting: 'Waiting for a player…',
    dealing: 'Dealing…',
    inPlay: 'Move {n}',
    drawn: 'Draw',
    wonBy: '{player} won {amount}',
    reasons: {
      pending: 'Not over',
      checkmate: 'Checkmate',
      stalemate: 'Stalemate',
      material: 'Nobody can mate any more',
      agreed: 'Draw agreed',
      time: 'Out of time',
      resigned: 'Resignation',
      moveCap: 'Move limit reached',
    },
    lobby: 'All matches',
    view3d: '3D board',
    viewFlat: 'Flat board',
    gone: 'There is no match here. A match closes an hour after it ends, and a cancelled one is gone at once.',
    /** Over the board: each player’s entry and what the match holds. */
    stakes: '{amount} each · {pot} in the match',
    startsIn: 'The clock starts in {n} s',
    yourMove: 'Your move',
    theirMove: 'Their move',
    /** After the status line’s words while a king is in check, and while your move is on its way. */
    check: 'Check',
    sending: 'Sending your move…',
    /** Over the 3D board: the pieces’ set and the board’s look to pick from. */
    styles: {
      label: 'Pieces and board',
      pieces: 'Pieces',
      board: 'Board',
      marble: 'Marble',
      casino: 'Casino',
      simple: 'Simple',
      wood: 'Wood',
      felt: 'Felt',
    },
    youWon: 'You won {amount}',
    youLost: 'You lost {amount}',
    cancel: 'Cancel and take the entry back',
    join: 'Join for {amount}',
    offerDraw: 'Offer a draw',
    acceptDraw: 'Accept the draw',
    drawOffered: 'Draw offered',
    drawOfferedYou: 'The other player offers a draw. Moving turns it down.',
    resign: 'Resign',
    resignSure: 'Resign and lose the match',
    rematch: 'Rematch',
    acceptRematch: 'Accept the rematch',
    tx: {
      opening: 'Opening a match',
      opened: 'Match open. Waiting for a player.',
      joining: 'Joining the match',
      joined: 'You are in. The deal comes in a few seconds.',
      moving: 'Move',
      offering: 'Draw offer',
      resigning: 'Resignation',
      cancelling: 'Cancelling the match',
      /** A step sent without the wallet did not show up on-chain in time. */
      lost: '{label}: it did not land. Try again.',
    },
  },

  baccarat: {
    /** The page’s tag. */
    tag: 'Live tables',
    table: 'Baccarat table',
    player: 'Player',
    banker: 'Banker',
    /** Beside a hand’s total, for screen readers. */
    total: 'Total {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'You',
    /** What a seat costs each hand. */
    entry: '{amount} a seat',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Hand {n} of {of}',
    roundOpen: 'Hand {n}',
    /** A table’s creator. */
    by: 'Table by {name}',
    back: 'All tables',
    playerWins: 'Player wins',
    bankerWins: 'Banker wins',
    tie: 'Tie',
    youWon: 'You won {amount}',
    youLost: 'You lost {amount}',
    push: 'A tie: {amount} back to you',
    waiting: 'Waiting for players',
    dealing: 'The seats are paid. The cards come in a few seconds.',
    deal: 'Deal the cards',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Tap your card to turn it',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Sit with {side} for {amount}',
    freeSeat: 'Free seat',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Deal now',
    startHint: 'You can deal once each side has a player.',
    leave: 'Leave the table',
    cancel: 'End the table',
    nextHand: 'Take a seat to open the next hand.',
    over: 'This table played its hands.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'The winning side shares {prize}% of the pot, the table’s creator takes {royalty}% and the house {fee}%. A tie gives every entry back.',
    /** Under the room’s tables: who deals a hand, and how. */
    rules:
      'The program deals each hand itself, from the hash of a Solana slot still to come when the deal was set: no server sees the cards first. Punto banco’s usual drawing rules apply, and the hand closer to 9 wins.',
    loading: 'Looking for the table…',
    offline: 'Not connected. The table comes back with the connection.',
    gone: 'This table is closed.',
    connect: 'Connect a wallet to play.',
    notSetUp: 'Baccarat is not open on this network yet.',
    paused: 'New tables and seats are paused.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Tables',
      empty: 'No table is open. Open the first one.',
      openOne: 'Open a table',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'vs',
      open: 'Seats on sale',
      dealing: 'Dealing',
      over: 'Played',
    },
    /** The form of a new table. */
    terms: {
      title: 'Open a table',
      entry: 'Entry of a seat (chips)',
      minEntry: 'At least {amount}',
      format: 'Seats: Player vs Banker',
      playerSeats: 'Player’s seats',
      bankerSeats: 'Banker’s seats',
      rounds: 'Hands',
      one: 'One hand',
      many: 'Several',
      noLimit: 'No limit',
      seat: 'Your seat',
      hostOnly: 'Only host',
      submit: 'Open the table',
      submitFor: 'Open and sit for {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'In the room',
      empty: 'Nobody signed in yet.',
      invite: 'Invite',
      invited: 'Invited',
      signIn: 'Sign in to be seen here.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} invites you to a table',
      terms: '{player} vs {banker}, {amount} a seat',
      go: 'See the table',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Hands played',
      empty: 'No hand yet.',
    },
    /** Where a table's hand is, under its felt. */
    phase: {
      seats: 'Seats',
      deal: 'Deal',
      reveal: 'Reveal',
      result: 'Result',
    },
    tx: {
      opening: 'Opening a table',
      opened: 'Your table is open',
      joining: 'Taking a seat',
      joined: 'You are seated',
      leaving: 'Leaving the table',
      left: 'Your entry is back',
      starting: 'Starting the hand',
      started: 'The cards come in a few seconds',
      cancelling: 'Ending the table',
      cancelled: 'Table ended, the entries are back',
      dealing: 'Dealing the cards',
      dealt: 'The cards are on the table',
    },
  },

  /** A player’s page, `/<username>` (pages/[player].vue), and the wallet menu’s link to yours. */
  player: {
    page: 'Player',
    yourPage: 'Your page',
    noProfile: 'This wallet has no profile yet.',
    wins: 'Rounds won',
    noWins: 'No wins yet.',
    bets: 'Latest bets',
    noBets: 'No bets to show.',
    /** Their leaderboard record (server/utils/stats.ts) and latest games. */
    record: 'Record',
    latest: 'Latest games',
    outcome: { w: 'Won', l: 'Lost', d: 'Drawn' },
  },

  /** The share button (ShareButton.vue): the share sheet, or the link copied where there is none. */
  share: {
    label: 'Share',
    copied: 'Link copied',
  },

  /** The leaderboard (pages/leaderboard.vue). `record` is a player’s wins, losses and draws. */
  leaderboard: {
    title: 'Leaderboard',
    description: 'The players who won the most on S☉Lucky, this week and of all time.',
    week: 'This week',
    all: 'All time',
    game: 'Game',
    allGames: 'All games',
    record: 'Wins {w} · Losses {l} · Draws {d}',
    empty: 'No games counted yet.',
    failed: 'The leaderboard could not be loaded. Try again in a moment.',
    counts:
      'Counted from the games the site sees end on Solana: a lottery or roulette round counts its winner, a table or a Queens match every player. Weeks start on Monday at 00:00 UTC.',
  },

  /** The site’s chat, behind a button in the header (AppChat.vue); its lines use poker’s chat words. */
  siteChat: {
    title: 'Chat',
    description: 'Everyone on the site reads it; players with a profile write.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Round {round}',
    winnerTakes: 'Winner takes {prize}',
    lastDraw: 'Last draw',
    closesIn: 'Closes in',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'No tickets in this round yet. Pick a number to get one.',
    connect: 'Connect a wallet to play. Your tickets show up here.',
    missed: 'Missed',
    won: 'Won',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Round {round} is drawn',
    number: 'Winning number',
    youWon: 'You won {amount}!',
    winner: 'The winner takes {amount}',
    see: 'See the draw',
    close: 'Close',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'History',
    total: 'Total',
    games: 'game | games',
    spins: 'spin | spins',
    waiting: 'Waiting for the draw',
    settle: 'Settle',
    settleDay: 'Settle {day}',
    anyone:
      'Anyone can close, draw and pay a finished round. It only costs network fees; the prize always goes to the winner.',
    winners: 'Winners',
    noWinners: 'No winners yet',
    firstDraw: 'The first winner shows up here.',
    chart: 'Pot per round',
    chartEmpty: 'No finished rounds yet.',
    chartLabel:
      'Pot of the last round; the list below has every value. | Pot of the last {n} rounds; the list below has every value.',
  },

  status: {
    open: 'Open',
    toClose: 'Waiting to close',
    toDraw: 'Waiting for draw',
    checking: 'Checking guesses',
    unpaid: 'Drawn, unpaid',
    paid: 'Paid',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} challenges you to Queens',
    seeChallenge: 'See the match',
    live: 'Live',
    connecting: 'Connecting',
    offline: 'Offline',
    atTable: '{n} at the table',
    picking: '{n} picking | {n} picking',
    you: 'you',
    joined: 'joined',
    now: 'now',
    empty: 'The table is open. The next ticket shows up here the moment it lands.',
    /** The same at the roulette, which takes bets. */
    emptyBets: 'Bets are open. The next one shows up here the moment it lands.',
    joinedOne: 'A new player joined the table',
    joinedMany: '{n} new player joined the table | {n} new players joined the table',
    hereNow: '{n} here now',
    locked: '{who} locked in {number}',
    lockedMany: '{who} locked in {n} numbers',
    potNow: 'The pot is now {pot} with {n} ticket | The pot is now {pot} with {n} tickets',
    /** The same for a roulette bet: its round counts bets, not tickets. */
    potBets: 'The pot is now {pot} with {n} bet | The pot is now {pot} with {n} bets',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} logged in',
    signup: '{who} just joined S☉Lucky',
    won: '{who} won {amount}',
    wonWith: '{game}, with number {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Confirm in your wallet…',
    cancel: 'Cancel',
    otherWay: 'Try another way',
    abandoned: 'The page stopped waiting for your wallet. If the wallet still shows the request, reject it there.',
    done: '{label}: done',
    cancelled: '{label}: cancelled',
    failed: '{label} failed',
    view: 'View transaction',
    buying: 'Buying number {number}',
    bought: 'Number {number} is yours. Good luck!',
    repin: 'Re-pinning the draw slot for {day}',
    closing: 'Closing {day}',
    drawing: 'Drawing {day}',
    paying: 'Paying the {day} winner',
    paid: 'Paid {amount} to the {day} winner',
    settleFailed: 'Could not settle {day}',
    slowSlot: 'The cluster is slow to reach the draw slot. Try again in a minute.',
    noWinner: 'The winning ticket could not be found.',
  },

  wallet: {
    connect: 'Connect wallet',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Recommended',
    title: 'Connect a wallet',
    description: 'Any Solana wallet that supports the Wallet Standard works.',
    none: 'No Solana wallet was found in this browser. Install one, then reload the page:',
    /** A phone's browser without wallets: the wallet apps can open the page in their own browser. */
    phone: 'Phone browsers have no wallet extensions. Open S☉Lucky in your wallet app to connect:',
    openIn: 'Open in {wallet}',
    getApp: 'No wallet app yet? Install one, then open S☉Lucky in it:',
    failed: 'Could not connect {wallet}',
    noAccount:
      '{wallet} did not share a Solana account. Add or select a Solana account in {wallet}, then connect again.',
    copied: 'Address copied',
    balance: 'Balance',
    ticketsLeft: '{n} ticket left | {n} tickets left',
    needMore: 'need more SOL to play',
    numbers: 'Your numbers in this round',
    copy: 'Copy address',
    explorer: 'Explorer',
    play: 'Play',
    disconnect: 'Disconnect',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Take a seat',
      signin: 'Welcome back',
      edit: 'Your profile',
    },
    body: 'Pick a name, a face and a flag. Everyone on S☉Lucky sees them when you sign in, bet and win.',
    signinBody: 'Sign a message with your wallet to sign in as {name} on this device.',
    name: 'Username',
    namePlaceholder: 'lucky_pirate',
    nameHint: '3 to 15 letters, digits or _',
    nameTaken: 'Someone already has that name.',
    reroll: 'New face',
    upload: 'Upload',
    badImage: 'That picture could not be used. Try another one.',
    flag: 'Your flag',
    adult: 'I am 18 or older',
    signNote:
      'Your wallet asks you to sign a message: no transaction, no fee. It keeps you signed in on this device for 30 days.',
    join: 'Sign & join',
    signIn: 'Sign in',
    save: 'Save',
    later: 'Not now',
    /** The transaction that mints a new username to the wallet. */
    minting: 'Minting {name}',
    /** Under the form when it mints a new username. */
    mintNote:
      'Your wallet first approves a transaction that mints this username to it on Solana: you pay the account’s rent and the network fee.',
    failed: 'Your profile was not saved',
    /** In the wallet menu. */
    edit: 'Edit profile',
    create: 'Make a profile',
  },

  round: {
    title: 'Round {day}',
    back: 'Back to the game',
    notDate:
      'This is not a round of this game. Daily rounds are named YYYY-MM-DD, hourly rounds YYYY-MM-DDTHH, roulette rounds YYYY-MM-DDTHH:MM, and Guess rounds by their number.',
    pruned: 'This round is no longer on-chain',
    prunedHint:
      'A roulette round’s account is closed an hour after the round ends, and its rent goes back to the cashier; a round nobody played never had one. Its draw stays in the program’s transaction history.',
    kicker: 'Round',
    nobody: 'Nobody played this round',
    beFirst: 'Be the first to buy a ticket in this round.',
    onlyExists: 'A round only exists once its first ticket is sold.',
    pot: 'Pot',
    usd: "{usd} at today's price",
    winner: 'Winner',
    won: 'Won {payout} · fee {fee}',
    unpaid: 'Not paid yet',
    anyone: 'Anyone can finish this round. It only costs network fees.',
    settle: 'Settle this round',
    sold: 'Tickets sold',
    price: 'Ticket price',
    minBet: 'Minimum bet',
    fee: 'House fee',
    slot: 'Pinned slot',
    check: 'Check the draw',
    formula: 'randomness = sha256(entropy ‖ slot hash ‖ draw slot ‖ round address)',
    recompute: 'Recompute in my browser',
    entropy: 'Entropy (every purchase, hashed in order)',
    slotHash: 'Slot hash of slot {slot} (read by the program from the SlotHashes sysvar)',
    randomness: 'Randomness',
    winning: 'Winning ticket',
    winningFormula: 'first 8 bytes as u64 mod {count} = {drawn}; the closest ticket holds {number}',
    winningFormulaRoulette: 'first 8 bytes as u64 mod {count} = {drawn}; the ball stopped on {number}',
    ball: 'The ball stopped on',
    guessFormula:
      'first 8 bytes as u64 mod {left} (numbers not tried yet) = {r}, below {batch} (guesses in the check): purchase #{index} found the number',
    ok: 'The draw checks out.',
    mismatch: 'Mismatch: the stored result does not match the inputs.',
    got: 'Your browser got {hash}… and number {number}.',
    tickets: 'Tickets',
    ticketsHint: 'Tickets closed by their owners after the payout no longer show here; the round keeps the totals.',
    noTickets: 'No open tickets left for this round.',
    account: 'Round account {address} · {day}',
  },

  country: {
    private: 'Pirate',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Error {code}',
    title: 'No luck here',
    body: 'Our lucky cat waved and waved, but this page never showed up.',
    brokenTitle: 'Something broke',
    brokenBody: 'The lucky cat knocked something off the table. Try again in a moment.',
    home: 'Take me home',
    retry: 'Try again',
    pet: 'Pet the lucky cat',
    quips: {
      look: 'Meow? I checked under every coin. Nothing.',
      wheel: '{code} isn’t even on the wheel. It stops at 99.',
      wave: 'I wave for luck, not for lost pages.',
      fetch: 'I’d fetch it for you, but I only fetch coins.',
      bag: 'Not in my lucky bag either.',
      again: 'Pet me again. It won’t bring the page back, but it’s nice.',
      jackpot: 'Jackpot! Of pets, sadly. The page is still gone.',
    },
  },

  errors: {
    rejected: 'You cancelled the request in your wallet.',
    taken: 'Someone already holds this number in this round. Pick another one.',
    funds: 'Not enough SOL in the wallet.',
    noSol: 'This wallet has no SOL on this network yet. Add some, then try again.',
    wrongCluster: 'Your wallet sent the transaction to another network. Switch it to {network}, then try again.',
    notSetUp: 'This game is not set up on this network yet.',
    outdated: 'The app is out of date. Reload the page, then try again.',
    expired: 'The transaction expired before it was confirmed. Check your wallet activity before you try again.',
    walletFailed:
      'Your wallet reported “Unexpected error” and did not sign. Close its window, lock and unlock it or restart the extension, then try again.',
    walletNetwork:
      'Make sure your wallet is on {network} (in Phantom: Settings → Developer Settings → Testnet Mode), or try another wallet.',
    rateLimited: 'The RPC endpoint is rate-limiting requests (HTTP 429). Wait a minute and try again.',
    rpcHttp: 'The RPC endpoint answered with HTTP error {status}.',
    unknown: 'Something went wrong.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Only the authority can do this.',
      invalidTicketPrice: 'The ticket price must be at least 10 chips.',
      feeTooHigh: 'The fee is above the 20% cap.',
      invalidMaxNumber: 'The highest number must be greater than zero.',
      paused: 'Ticket sales are paused.',
      wrongRound: 'Tickets can only be bought for the round on sale.',
      numberOutOfRange: 'The number is out of range.',
      invalidCountry: 'The country must be an uppercase ISO 3166-1 alpha-2 code.',
      roundNotOpen: 'The round is not open.',
      roundNotOver: 'The round has not ended yet.',
      roundAlreadyDrawn: 'The round was already drawn.',
      drawStillPossible: 'The pinned slot can still be drawn.',
      roundNotClosed: 'The round is not closed.',
      targetSlotNotReached: 'The pinned slot has not been reached yet.',
      randomnessUnavailable:
        "The pinned slot's hash is not readable yet; try again shortly, or close the round again once it expired.",
      roundNotDrawn: 'The round has not been drawn.',
      notWinningTicket: 'This is not the winning ticket.',
      roundNotSettled: 'The round has not been settled.',
      overflow: 'Arithmetic overflow.',
      priceChanged: 'The ticket price is higher than the price you accepted.',
      roundFull: 'This round has sold all the tickets it can hold.',
      nothingToCheck: 'There are no new guesses to check.',
      batchSealed: 'The latest guesses are being checked; try again in a few seconds.',
      invalidGame: 'Unknown game.',
      ticketsMismatch: 'Give one ticket account for each number, and at least one number.',
      wrongTicketAccount: 'A ticket account does not match its number.',
      allTaken: 'Every number was already taken. Pick others.',
      notSessionKey: 'This browser’s key cannot play these chips: approve it again with your wallet.',
      sessionExpired:
        'This browser’s permission to play your chips has ended: your wallet renews it with your next play.',
      invalidSessionExpiry: 'A browser can play your chips for 30 days at most.',
      notPrunable: 'Only roulette rounds can be pruned.',
      pruneTooEarly: 'A round stays on-chain for an hour after it ends.',
      invalidBet: 'A bet needs numbers from 0 to 99 and a stake on each.',
      betTooLow: 'The bet is below the table’s minimum.',
      notWinningBet: 'This is not a winning bet.',
      betWon: 'This bet won: it is paid, not closed.',
      stakeTooLow: 'The stake is below the table minimum.',
      tableNotOpen: 'This table is no longer open.',
      seatTaken: 'That seat was just taken. Pick another one.',
      tableStarted: 'The table has started: its seats are closed.',
      alreadySeated: 'You already sit at this table.',
      tableNotJoined: 'This table is not waiting for its deal.',
      tableNotDealt: 'This table has not been dealt.',
      ownTable: 'You cannot join your own table.',
      tableChanged: 'The table changed: its stake or side is not the one you accepted.',
      tableCloseTooEarly: 'A table stays on-chain for an hour after its deal.',
      invalidMode: 'That entry or clock does not exist.',
      matchNotWaiting: 'This match is no longer waiting for a player.',
      matchExpired: 'Nobody kept this match waiting. Its entry goes back to the player who opened it.',
      matchStillWaiting: 'This match is still waiting for a player.',
      matchChanged: 'The match changed: its entry, fee or clock is not the one you accepted.',
      ownMatch: 'You cannot play against yourself.',
      notInvited: 'This match is kept for another player.',
      matchNotDealing: 'This match is not waiting for its deal.',
      matchNotPlaying: 'This match is not being played.',
      notInMatch: 'You do not play in this match.',
      notYourTurn: 'It is not your turn.',
      staleMove: 'The board moved on before this arrived.',
      illegalMove: 'That move is not allowed.',
      outOfTime: 'Your clock ran out.',
      clockRunning: 'The clock has not run out.',
      matchNotOver: 'This match is not over.',
      matchNotSettled: 'This match has not been paid yet.',
      matchCloseTooEarly: 'A match stays on-chain for an hour after it ends.',

      notEnoughChips: 'Not enough chips: buy more in the cashier.',
      wrongPurse: 'These chips belong to another player.',
      cashierLow: 'The cashier cannot pay this right now. Try a smaller amount, or try again later.',
      chestNotOnSale: 'That chest is not on sale right now.',
      badPrice: 'That is not Pyth’s SOL/USD price.',
      priceStale: 'The SOL price is too old: try again in a few seconds.',
      priceUncertain: 'The SOL price is too uncertain right now: try again shortly.',
    },
  },

  legal: {
    kicker: 'Legal',
    updated: 'Last updated {date}',
    onThisPage: 'On this page',
    others: 'Other legal documents',
    translated: 'This page is a translation of the English original. If they differ, the English version applies.',
    readEnglish: 'Read it in English',
    repository: 'source repository',

    pages: {
      notice: {
        label: 'Legal notice',
        description: 'Who runs S☉Lucky, how to reach us, and the documents that apply.',
      },
      terms: {
        label: 'Terms of Service',
        description: 'The rules for using the site and playing, and what the program does and does not promise.',
      },
      privacy: {
        label: 'Privacy Policy',
        description: 'What is public on Solana, what our servers see, and what we never collect.',
      },
      cookies: {
        label: 'Cookies & storage',
        description: 'No cookies, no trackers: the settings the app keeps in your browser.',
      },
      play: {
        label: 'Responsible play',
        description: 'How the odds work, and where to get help if playing stops being fun.',
      },
    },

    notice: {
      description: 'Who runs S☉Lucky, how to reach us, and the documents that apply when you use it.',
      operator: {
        title: 'Who runs S☉Lucky',
        body: 'S☉Lucky is made and run by {operator}. You can reach us by email at {email} and learn more about us at {site}.',
      },
      software: {
        title: 'The program and the site',
        intro: 'S☉Lucky has two parts:',
        program:
          '{name}, a Solana program that sells the tickets, holds each day’s pot and pays the winner. This site uses the program at {address} on Solana {cluster}. Anyone can use it directly, without this site.',
        programName: 'The program',
        site: '{name}, which shows the program’s public data and helps you send transactions from your own wallet, or from the key your wallet lets it keep in your browser to play your chips. Our servers never hold your keys or your SOL.',
        siteName: 'This site',
      },
      documents: {
        title: 'Documents',
        intro: 'Using the site means accepting these documents:',
      },
      security: {
        title: 'Reporting a security issue',
        body: 'Please do not open a public issue. Email {email} with the subject {subject}, and never test against other players’ funds: use devnet or a local validator. The security policy, {file} in the {repository}, explains what to include and what is in scope.',
      },
      license: {
        title: 'Open source license',
        body: 'The program, the app and the operator scripts are open source under the MIT License ({file} in the {repository}), © {years} {operator}. The license covers the code; the {terms} cover using this site.',
      },
    },

    terms: {
      description: 'The rules for using S☉Lucky, and what its program does and does not promise.',
      agreement: {
        title: 'These terms',
        p1: 'These terms apply when you use the S☉Lucky website and app, run by {operator} (“we”, “us”). By using it, you accept them, along with the {privacy} and the {cookies} page. If you do not accept them, do not use the site.',
        p2: 'The game itself is a Solana program: open source software that runs on the Solana network, not on our servers. The site is one way to use it; anyone can also use the program directly.',
      },
      eligibility: {
        title: 'Who can play',
        age: 'You must be 18 or older.',
        legal:
          'You may only play where lotteries and online games of chance are legal for you. Checking that is your responsibility; we do not check where you are.',
        own: 'Do not play for someone else, or with SOL that is not yours.',
      },
      money: {
        title: 'Test SOL and real SOL',
        test: 'This site runs on {cluster}. Chips cost test SOL, which is free from a faucet and has no value: it cannot be exchanged for real money, and neither can chips or anything you win with them.',
        real: 'This site runs on {cluster}. Chips cost real SOL and sell back for real SOL.',
      },
      rounds: {
        title: 'How a round works',
        intro: 'The program enforces these rules; the site only shows them:',
        day: 'S☉Lucky has four games. On the roulette, a round runs per UTC minute; in the daily lottery, per UTC day, from 00:00 UTC to the next midnight; in the hourly lottery, per UTC hour. In Guess the number, a round has no end time: it runs until a guess finds its number.',
        number:
          'A ticket is one number, from 0 to the highest number set in the program’s configuration, or from 0 to 99 on the roulette. Each number can be held by one ticket per round.',
        price:
          'Each game has its own ticket price and house fee. They are copied, with the highest number, when a round opens, and stay fixed for that round. The fee can never be more than 20% of the pot. When you buy, you never pay more than the price you were shown.',
        pot: 'Every ticket’s price goes into the round’s pot, counted in chips in the round’s own account on Solana. In the lotteries, a random number from 0 to the highest number is drawn and the ticket closest to it wins; a tie goes to the lower number. On the roulette, players bet against the operator’s bank the amounts they choose on the numbers 0 to 99; a random number from 0 to 99 is drawn, and every bet covering it wins its stake times 100 divided by the numbers it covers, less the house edge set in the game’s account, rounded down. The bank takes no bet that would make what it may owe exceed a tenth of its chips. 1% of every bet goes to the roulette’s jackpot. In Guess the number, new guesses are checked in batches: a batch holds the number with odds of its guesses over the numbers not tried yet, the same odds as for a number hidden when the round opened.',
        draw: 'Once a lottery round has ended, or as soon as new guesses wait for a check, anyone can close the round, draw it and pay it. The winning ticket’s owner receives 80% of the pot, the house keeps its fee, and the rest stays in the program for the game’s next round to be drawn. On the roulette, the bank pays every winning bet its win, in the same proportion of bonus chips as its stake, and keeps the losing stakes. A roulette draw that pays a win hits the jackpot with one chance in 1,440; the winning bets of a draw that hits it share 90% of the jackpot in proportion to their wins, and 10% stays in it.',
        rent: 'The cashier gets the rent of the games’ accounts back when they close: tickets and bets once their round is paid, a roulette round an hour after it ends. A lottery round’s account stays on Solana for good, as the round’s public record.',
        queens:
          'Queens is played between two players, not in rounds. Both stake the same entry in chips, held by the match’s own account on Solana. The program deals each player a king, one to three queens and a wildcard from a block hash nobody knows when the second player joins, checks every move and both clocks, and pays: the winner receives both entries minus the house fee, and a draw returns each entry with no fee. A player whose clock runs out loses, unless the other player has no queen, rook or pawn left, which is a draw. A match nobody joined returns its entry to the player who opened it.',
      },
      wallet: {
        title: 'Your wallet and transactions',
        own: 'You play with your own wallet. We never hold your keys. Your chips are held by the program for your wallet: only your wallet can buy or sell them, and we cannot move them.',
        sign: 'You sign every transaction yourself, or with the key your wallet lets your browser keep, and you pay Solana’s network fees. Confirmed transactions are final: we cannot cancel, reverse or refund them.',
        public:
          'A ticket’s number, its owner’s address and the country flag you choose for it are public on Solana for good. The {privacy} explains what that means.',
        keys: 'Keep your wallet’s keys safe. Nobody, including us, can recover them for you.',
      },
      operator: {
        title: 'What the operator can and cannot do',
        intro: 'The program’s configuration has an authority, which can:',
        price:
          'change each game’s ticket price (at least 10 chips) and house fee (at most 20%), effective from that game’s next round to open;',
        pause:
          'pause and resume new rounds and chest sales. A pause stops new rounds from opening and chests from selling: a round already on sale keeps selling until it ends, every round can still be drawn and paid, and chips can still be sold back;',
        other: 'change the treasury, the highest number, and the authority itself.',
        cannot:
          'The program’s code does not let the authority, or anyone else, take chips out of a round’s pot or credit them anywhere but to its winners, the house fee, the house’s bank and the game’s next round or jackpot, take more than the fee, move a player’s chips, or charge a buyer more than the price they were shown.',
        upgrade:
          'The program is upgradeable: whoever holds its upgrade authority could deploy different code, so you are trusting them until the program is made immutable or handed to a multisig. The source of every version is public, and a deployed program can be checked against it as the README’s “Verifiable builds” section explains.',

        cashier:
          'choose the chests on sale, and move SOL from the cashier to the treasury. Nothing on-chain limits this to the SOL the chips in play do not need, so selling chips back relies on the operator keeping the cashier funded;',
      },
      risks: {
        title: 'Risks',
        intro: 'By playing, you accept that:',
        bugs: 'software can have bugs, including the program, the app and your wallet, and a bug could cost you your chips or your SOL;',
        network:
          'Solana or the RPC endpoint the site uses can be slow, congested or down, and a transaction can fail or arrive after a round closes;',
        draw: 'the draw uses the hash of a Solana slot that nobody knows when a round closes or a batch of guesses is sealed. Players cannot predict it, but the validator that produces that slot could bias it, and whoever closes a round could hold back an unfavourable draw until that slot can no longer be read. It is not a verifiable randomness oracle;',
        site: 'the site can be unavailable at any time. The program, and your tickets, keep working without it;',
        law: 'laws on lotteries and crypto-assets differ between countries and can change.',
      },
      use: {
        title: 'Using the site fairly',
        body: 'Do not attack or overload the site or its servers, try to get around their limits, interfere with other players, or use the site to break the law. We may block access from anyone who does.',
      },
      liability: {
        title: 'No warranty',
        body: 'The site and the program are provided “as is”, without any warranty. To the extent the law allows, we are not liable for any loss that comes from using them, including lost tickets, failed or late transactions, bugs, network problems, or a draw you consider unfair. Nothing in these terms limits a liability that the law does not allow us to limit.',
      },
      openSource: {
        title: 'Open source',
        body: 'The program, the app and the operator scripts are open source under the MIT License: see the {repository}. That license covers the code; these terms cover using this site.',
      },
      changes: {
        title: 'Changes',
        body: 'We may update these terms. The date at the top shows the last change, and the version shown here applies from that date.',
      },
      contact: {
        title: 'Contact',
        body: 'Questions about these terms: {email}.',
      },

      chips: {
        title: 'Chips',
        value:
          'Every game is played in chips, counted in an account the program keeps for your wallet. 100 chips are worth one US dollar: a chest is priced in dollars and paid in SOL at Pyth’s SOL/USD price, taken at the low end of its confidence range. The program refuses a price older than two minutes or less certain than 2%.',
        bonus:
          'The bigger chests come with bonus chips: 10% of the 1,000 chest, 20% of the 10,000, 30% of the 100,000, 40% of the 1,000,000 and 50% of the 10,000,000, which is on sale only when the operator opens it. Bonus chips are spent before your other chips on the roulette and in the lotteries, cannot be staked at the tables or in Queens, and cannot be sold. A pot holding bonus chips pays its winners bonus in the same proportion, rounded up.',
        sell: 'You can sell chips back at any time, even while the games are paused, for SOL at Pyth’s price taken at the high end of its confidence range, less the cashier’s 10% fee, as long as the cashier holds enough SOL to pay.',
        key: 'Your wallet can let a key kept in your browser play your chips for up to 30 days, so plays need no wallet prompt, and gives that key a little SOL for network fees. The key can only stake your chips in the games: buying and selling chips always takes your wallet.',
        rent: 'Your first purchase pays the rent of the account that holds your chips. The cashier pays the rent of every other account the games open.',
      },
    },

    privacy: {
      description: 'What is public on Solana, what our servers see, and what we never collect.',
      summary: {
        title: 'In short',
        account: 'There is no account, email or sign-up. You play with a wallet.',
        cookies: 'The site sets no cookies and loads no analytics, ads or trackers.',
        database: 'We keep only what this page lists, and we do not sell or share data about you.',
        public: 'Your tickets are public on Solana, by design: that is what lets anyone check the game.',
        controller: '{operator} runs the site and is responsible for the data it handles.',
      },
      onChain: {
        title: 'What is public on Solana',
        intro: 'When you buy a ticket, the transaction and the ticket’s account record, publicly:',
        address: 'your wallet address, and the transactions it signs;',
        number: 'the number you picked, the round and the time of purchase;',
        flag: 'the country flag you chose for the ticket, or none if you keep the 🏴‍☠️ Pirate flag.',
        ledger:
          'When a round is drawn, its account also records the winner’s address, the winning number and its flag, and the payout. Your chips are counted in an account whose address comes from your wallet’s, so anyone can see how many you hold. Solana is a public ledger: anyone can read this data, many people keep copies of it, and it stays there for good. Closing a ticket deletes its account, but the transactions that created and closed it remain in the ledger. Neither we nor anyone else can change or delete it.',
        link: 'A wallet address is not your name, but it can be linked to you, for example through an exchange you used. Use a separate wallet if you want to keep your play apart from the rest of your activity.',
      },
      servers: {
        title: 'What our servers see',
        visit: 'Every visit',
        visitBody:
          'The site is hosted on Cloudflare. Like any website, it receives your IP address, your browser’s user agent and the pages you request, to deliver them and protect the site from abuse. Cloudflare keeps operational logs for a limited time under its {policy}. We use them only to run and fix the site.',
        policy: 'own privacy policy',
        live: 'The live table',
        liveBody:
          'While the site is open, your browser keeps a connection to our server so everyone can see who is there and what happens. Everyone on the site sees a random id for that connection only, the flag you picked (🏴‍☠️ if you keep the Pirate flag), whether you are entering a number, never the number itself, and that you just bought tickets in a game. When you buy, your page also sends the round and your numbers: our server reads those tickets on Solana and shows everyone your profile name and picture, or your shortened wallet address without a profile, with your numbers and the pot. Prizes our server pays out are shown the same way. If you signed in, everyone also sees your name and picture when you arrive. Nothing about the connection is stored or kept after it closes.',
        profile: 'Your profile',
        profileBody:
          'If you make a profile, our server stores it under your wallet address: your username, your flag, your picture (a generated one, or the one you upload, shrunk to 64 pixels), and when you confirmed you are 18 or older. It is public: anyone can look it up by your address, and everyone on the site sees it next to your bets and wins. To sign in, your wallet signs a message that names this site, your address, your 18+ confirmation and an expiry 30 days later. Your browser keeps that signature and sends it when you visit; our server checks it and does not store it. You can change your profile at any time; to have it deleted, email {email}.',
        leaderboard: 'The leaderboard',
        leaderboardBody:
          'Our server counts the games it sees end on Solana, by wallet address: wins, losses, draws and what each win paid, in total, this week and for each game, and each wallet’s latest 50 games. A lottery or roulette round counts only its winner; a table or a Queens match counts every player. It all comes from public Solana data and is public too, on the leaderboard and on each player’s page. To have your record deleted, email {email}.',
        chat: 'Chats',
        chatBody:
          'If you write in a table’s chat or in the site chat, our server keeps your line with your wallet address and the time, among the last 50 lines of that chat, and everyone on the site sees it with your profile name and picture. The operator can remove lines and ban a wallet that breaks the rules: a banned wallet can no longer write, invite anyone or change its profile, and its lines leave the site chat.',
        reportBody:
          'If you report a line of chat, our server keeps your wallet address with the line, its author’s address and the time, among the last 200 reports, for the operator to read.',
        price: 'The SOL price',
        priceBody:
          'To show your wallet’s SOL in dollars, our server fetches the SOL price from Coinbase, or from CoinGecko if Coinbase does not answer, and caches it for a minute. These requests come from our server and carry nothing about you. The cashier’s prices come from Pyth’s price account on Solana, which the app reads like the games.',
        push: 'Draw notifications',
        pushBody:
          'If you turn on notifications for a game, your browser gives our server a push subscription: an address at your browser’s push service (run by Google, Mozilla, Apple or Microsoft, depending on the browser) and the keys to encrypt messages for it. We store it with your language and the games you chose, and nothing else: no wallet address, no IP address. When a round of one of those games is won, our server sends the result, encrypted, through that push service, which delivers it to your browser under its own policy. Turning notifications off deletes the subscription, and we delete it too when the push service tells us it no longer exists.',
        pushTablesBody:
          'If you also turn on notifications for your tables and matches, which takes signing in, we keep the subscription under your wallet address too, so that your tables and matches can reach it: your move, a table starting, a prize paid, an invitation or a challenge. Turning them off removes the address.',
      },
      thirdParties: {
        title: 'Services your browser uses',
        rpc: '{name}, which the app reads the game from and sends your transactions through: {endpoint}. It receives your IP address and the accounts the app looks up, including your wallet’s once you connect it, under its operator’s policy.',
        rpcName: 'A Solana RPC endpoint',
        rpcHost: '{host} on this site',
        rpcPublic: 'Solana’s public endpoint for {cluster}',
        wallet:
          '{name}, such as Solflare, Phantom or Backpack, which is software from its own maker, with its own policy. The site only asks it to connect and to sign the transactions you approve.',
        walletName: 'Your wallet',
        links:
          '{name}: Solana Explorer, the Solana faucet, GitHub and our social accounts are other sites, with their own policies.',
        linksName: 'Links you open',
        own: 'Fonts, sounds and images come from our own domain, so loading the site does not contact anyone else.',
      },
      browser: {
        title: 'What stays in your browser',
        body: 'The app keeps a few settings in your browser’s local storage: your theme, your last wallet, your sign-in, your country choice, the sound setting, your language, the look of the Queens board, the cashier’s style, the roulette’s room and the players you muted. The {cookies} page lists them. If you buy chips, the app also keeps a key in your browser’s IndexedDB that your wallet lets play your chips: the page can sign with it, never read it.',
        cache:
          'So that it opens without a connection, the app also keeps copies of the pages you visit and of its own files in your browser’s cache storage. Each new version of the site replaces them.',
      },
      purposes: {
        title: 'Why, and what we never do',
        body: 'We handle the data above only to show the site, run the game you ask to play, keep the site secure and fix problems. We do not track you, build advertising profiles, show ads, sell data or share it with advertisers.',
      },
      rights: {
        title: 'Your choices and rights',
        flag: 'You can play without a country flag, under the 🏴‍☠️ Pirate flag, and without a profile.',
        clear: 'You can clear the settings in your browser at any time, and use a new wallet whenever you like.',
        law: 'Depending on where you live, you may have the right to access, correct or delete personal data about you, or to object to how it is used. Email {email} and we will answer. Apart from the profile you may choose to make, we hold almost nothing about you, and we cannot change or delete what is on Solana.',
      },
      children: {
        title: 'Children',
        body: 'S☉Lucky is for people aged 18 and over. We do not knowingly handle data about anyone younger.',
      },
      changes: {
        title: 'Changes and contact',
        body: 'We will update this page when the site changes how it handles data; the date at the top shows the last change. Questions: {email}.',
      },
    },

    cookies: {
      description: 'No cookies, no trackers: the settings the app keeps in your browser, and how to remove them.',
      none: {
        title: 'No cookies',
        p1: 'S☉Lucky sets no cookies, and it loads no analytics, advertising or tracking scripts. The site’s security policy only allows scripts from its own domain.',
        p2: 'Our host, Cloudflare, can set strictly necessary security cookies, such as {cookie}, when its bot protection is on. Cloudflare uses them to tell people from bots, as its {list} explains.',
        list: 'cookie list',
      },
      storage: {
        title: 'What the app keeps in your browser',
        intro:
          'The app saves a few settings in your browser’s local storage, so they are still there next time. They stay on your device, with two exceptions: the flag you pick goes on the tickets you buy and is shown to everyone on the site while you are there, and your sign-in goes to our server when you visit, which checks that it is yours.',
        key: 'Key',
        holds: 'What it holds',
        saved: 'Saved',
        wallet: 'Your wallet extension keeps its own data, under its maker’s policy.',
        cache:
          'So that it opens without a connection, the app also keeps copies of the pages you visit and of its own files in your browser’s cache storage; each new version of the site replaces them. If you turn on draw notifications, your browser also keeps the push subscription until you turn them off. If you buy chips, it also keeps in IndexedDB the key your wallet lets play them. Clearing this site’s data removes all of it.',
      },
      keys: {
        theme: {
          holds: 'Your light or dark theme.',
          when: 'When you switch the theme.',
        },
        look: {
          holds: 'The theme you picked: the colors of the site.',
          when: 'When you pick a theme.',
        },
        wallet: {
          holds: 'The name of the wallet you last connected and its address, so the app can reconnect it.',
          when: 'When you connect a wallet; removed when you disconnect it.',
        },
        session: {
          holds:
            'Your sign-in: the message your wallet signed, with your address and its expiry, so you stay signed in for 30 days.',
          when: 'When you sign in or make your profile; removed when you disconnect your wallet.',
        },
        country: {
          holds: 'The country flag you picked for your tickets, or the 🏴‍☠️ Pirate flag.',
          when: 'When you pick a flag.',
        },
        sound: {
          holds: 'Whether sounds are on or off.',
          when: 'When you mute or unmute.',
        },
        lang: {
          holds: 'The language you chose, so the app does not offer you another one again.',
          when: 'When you pick a language, or answer the offer to read the site in yours.',
        },
        queensLook: {
          holds: 'The pieces and board you picked for the 3D Queens board.',
          when: 'When you pick them over a Queens match.',
        },
        muted: {
          holds: 'The players you muted, whose lines of chat and invitations stay hidden on this device.',
          when: 'When you mute or unmute a player in a chat.',
        },
        cashierLook: {
          holds: 'The style you last picked in the cashier.',
          when: 'When you pick a style in the cashier.',
        },
        room: {
          holds: 'The room you picked for the roulette’s table.',
          when: 'When you pick a room at the roulette, or the Chinese or Vegas theme.',
        },
      },
      clear: {
        title: 'Removing it',
        disconnect: 'Disconnect your wallet in the app to remove {key} and {session}.',
        site: 'Clear this site’s data in your browser’s settings to remove all of them.',
        private: 'In a private window, they are deleted when you close it.',
        reset: 'Removing them only resets these settings; your tickets are on Solana and stay yours.',
      },
      banner: {
        title: 'Why there is no cookie banner',
        body: 'Nothing here tracks you, and every setting above exists because you set it. So there is nothing to accept or refuse.',
      },
    },

    play: {
      description: 'How the odds work, and where to get help if playing stops being fun.',
      basics: {
        title: 'Before you play',
        age: 'S☉Lucky is for people aged 18 and over, where lotteries are legal.',
        test: 'This site runs on Solana {cluster}: chips cost test SOL, which is free and has no value. It is a good way to see how the game works without spending anything.',
        real: 'This site runs on Solana Mainnet: chips cost real SOL.',
        fun: 'Play for fun, never to make money or to win back money you lost.',
      },
      odds: {
        title: 'Know the odds',
        same: 'In the lotteries, the ticket closest to a random number wins: your chance is the share of the number range that lies closer to your numbers than to anyone else’s. On the roulette, a bet covering n of the 100 numbers wins with a chance of n in 100. In Guess the number, each check finds the number with odds of the new guesses over the numbers not tried yet.',
        label: 'No number is luckier than another: the drawn number is equally likely to be any number in the range.',
        fee: 'The winner receives 80% of the pot. The house fee, which the program caps at 20%, comes out of the rest, and what is left goes to the game’s next round. On the roulette, a bet pays its fair odds less the house edge, and 1% of it feeds the jackpot. So, taken over all players, tickets and bets pay back the money spent on them minus that fee or edge: on average, a ticket or a bet returns less than it costs.',
        nothing: 'Nothing on the site changes these odds.',
      },
      final: {
        title: 'Tickets are final',
        body: 'A ticket or a bet cannot be cancelled or refunded once it is placed. Chips can be sold back, but the cashier keeps 10%, and bonus chips cannot be sold.',
      },
      habits: {
        title: 'Keep it fun',
        budget: 'Decide in advance how much you are ready to lose, and stop when it is gone.',
        chase: 'Never chase losses, and never play with borrowed money or money you need.',
        mood: 'Do not play when you are upset, tired or have been drinking.',
        breaks: 'Take breaks, and keep playing one part of your life among many.',
      },
      limits: {
        title: 'Setting your own limits',
        intro: 'S☉Lucky has no accounts, so it cannot set limits or exclude you. You can set your own:',
        wallet: 'Keep a separate wallet holding only what you are ready to spend.',
        block: 'Use a website blocker or your device’s parental controls to block the site.',
        trust: 'Tell someone you trust, and ask them to help you stick to your limits.',
      },
      help: {
        title: 'Getting help',
        intro:
          'If playing has stopped being fun, or someone close to you is worried about it, these independent organisations offer free and confidential help. We are not affiliated with them.',
        worldwide: 'Worldwide: meetings and contacts by country.',
        us: 'United States.',
        uk: 'United Kingdom.',
        emergency: 'If you or someone else is in immediate danger, call your local emergency number.',
      },
    },
  },

  chips: {
    n: '{n} chip | {n} chips',
    noPrompt: 'Paid from your chips: no wallet prompt.',
    buyMore: 'Buy chips',
    get: 'Get chips',
    open: 'Your chips: {chips}. Open the cashier',
  },
  cashier: {
    kicker: 'S☉Lucky chips',
    title: 'Cashier',
    description: 'Buy chips with SOL, or sell them back.',
    close: 'Close the cashier',
    theme: 'Cashier style',
    themes: {
      chinese: 'Chinese',
      vegas: 'Vegas',
      pirate: 'Pirate',
      bitcoin: 'Bitcoin',
    },
    yours: 'Your chips',
    chips: 'Chips',
    bonus: 'Bonus',
    bonusHint: 'Plays in the house games',
    live: 'This browser plays your chips without a wallet prompt until {date}.',
    notLive: 'Your next purchase or play lets this browser play your chips without a wallet prompt, for 30 days.',
    connect: 'Connect a wallet to buy chips.',
    sell: 'Sell chips',
    sellAmount: 'Chips to sell',
    sellable: 'You can sell {n}',
    all: 'All',
    sellNote: 'Paid in SOL at the high end of Pyth’s price range, less the cashier’s 10%. Bonus chips cannot be sold.',
    sellFor: 'Sell {chips}',
    chests: 'Chests',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'Pyth’s SOL price is too old or too uncertain to trade right now: try again in a moment.',
    closed: 'The cashier is not open yet.',
    off: '-{percent}%',
    rare: 'Rare',
    mix: '{chips} chips + {bonus} bonus',
    buy: 'Buy',
    buyChest: 'Buy a chest of {chips}',
    buying: 'Buying {chips}',
    bought: 'Bought {chips}.',
    selling: 'Selling {chips}',
    sold: 'Sold {chips}: the SOL is in your wallet.',
    notes: {
      value:
        '100 chips are worth {usd}. Chests are priced in dollars and paid in SOL at Pyth’s SOL/USD price, taken at the low end of its range.',
      bonus:
        'A chest’s discount comes as bonus chips. Bonus plays on the roulette and in the lotteries, never at the tables, and cannot be sold. A pot holding bonus pays its winners bonus in the same proportion.',
      first: 'Your first purchase also pays ◎{rent} of rent for the account that holds your chips.',
    },
  },
};

export type Dict = typeof en;

export default en;
