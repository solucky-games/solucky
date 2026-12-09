/** Dutch: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const nl: Dict = {
  meta: {
    title: 'S☉Lucky: loterijspellen op Solana',
    description:
      'Speel elke minuut roulette, kies een getal in de dagelijkse loterij of de uurloterij, of spoor het verborgen getal op. Loterijwinnaars krijgen 80% van de pot; de roulette betaalt vaste odds uit de bank van het huis en laat een jackpot groeien. Elk lot, elke inzet, elke pot en elke trekking staat op Solana en kan door iedereen worden gecontroleerd.',
    ogImageAlt: 'S☉Lucky, loterijspellen op Solana',
  },

  nav: {
    play: 'Spelen',
    skip: 'Naar de inhoud',
    collapse: 'Menu inklappen',
    expand: 'Menu uitklappen',
  },

  lang: {
    label: 'Taal',
  },

  music: {
    label: 'Muziekspeler',
    play: 'Afspelen',
    pause: 'Pauzeren',
    next: 'Volgend nummer',
    previous: 'Vorig nummer',
    volume: 'Volume',
    seek: 'Positie in het nummer',
    credit: 'Muziek van {artist}, {license}',
  },
  settings: {
    label: 'Instellingen',
    theme: 'Thema',
    light: 'Licht',
    dark: 'Donker',
    mode: 'Modus',
    themes: {
      classic: 'Klassiek',
      neon: 'Neon',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Poollicht',
      chinese: 'Chinees',
      vegas: 'Vegas',
      pirate: 'Piraten',
      bitcoin: 'Bitcoin',
    },
    sound: 'Geluid',
    back: 'Terug',
  },

  update: {
    title: 'Er is een nieuwe versie klaar',
    hint: 'Herlaad om hem nu te krijgen. Hij laadt ook vanzelf bij je volgende paginawissel.',
    reload: 'Herladen',
  },

  install: {
    label: 'App installeren',
    ios: 'Open het deelmenu van je browser en kies Zet op beginscherm om S☉Lucky te installeren.',
  },

  push: {
    on: 'Laat het me weten als een ronde van dit spel gewonnen is',
    off: 'Meldingen voor dit spel uitzetten',
    enabled: 'Meldingen aan',
    enabledHint: '{game}: je krijgt een melding telkens als een ronde gewonnen is.',
    disabled: 'Meldingen uit',
    blocked:
      'Meldingen zijn geblokkeerd voor deze site. Sta ze toe in de instellingen van je browser en probeer het opnieuw.',
    failed: 'Meldingen konden niet worden gewijzigd. Probeer het opnieuw.',
    lottery: 'Ronde {round}: {drawn} is getrokken. Het dichtstbijzijnde lot, {winning}, wint {prize} chips.',
    guess: 'Ronde {round}: het getal was {winning}. De poging die het vond, wint {prize} chips.',
    tablesSignIn: 'Log eerst in met je wallet, zodat we weten welke tafels van jou zijn.',
    turn: 'Je bent aan zet.',
    start: 'Je tafel begint: de eerste hand wordt gedeeld.',
    won: 'De tafel is afgelopen: je hebt {prize} chips gewonnen.',
    tablesOn: 'Breng me op de hoogte van mijn tafels en partijen',
    tablesOff: 'Meldingen van mijn tafels en partijen uitzetten',
    tablesEnabledHint:
      'Je hoort het wanneer je aan zet bent, wanneer je tafel begint, wanneer je wint en wanneer iemand je uitnodigt of uitdaagt.',
    invite: '{name} nodigt je uit aan tafel.',
    challenge: '{name} daagt je uit voor een partij.',
  },

  header: {
    beta: 'Bèta',
    getSol: 'SOL halen',
    faucetTip: 'Opent de Solana-faucet met je adres en ◎{amount} al ingevuld',
  },

  network: {
    label: 'Netwerk',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: chips kosten test-SOL zonder echte waarde',
    mainHere: 'Solana Mainnet: chips kosten echte SOL',
    goTest: 'Speel met gratis test-SOL',
    goMain: 'Speel met echte SOL op Solana Mainnet',
    soon: 'Binnenkort',
  },

  faucet: {
    request: 'Vraag test-SOL aan in de faucet',
    requestHint: 'Je adres en ◎{amount} zijn al ingevuld: doorloop de controle en druk dan op Confirm Airdrop.',
    airdropped: '◎1 ontvangen via airdrop',
    airdroppedHint: 'Test-SOL is aangekomen op {cluster}. Je kunt nu loten kopen.',
    failed: 'Airdrop mislukt',
    slow: 'De airdrop is geaccepteerd, maar het saldo is nog niet bijgewerkt. Vernieuw zo meteen.',
  },

  footer: {
    license: 'MIT-licentie',
    program: 'Programma {address} op {cluster}.',
    age: 'Alleen 18+. Speel voor de lol, en alleen waar loterijen legaal zijn.',
    legal: 'Juridisch',
    languages: 'Talen',
    source: 'Broncode',
    builtOn: 'Gebouwd op {solana}',
    madeBy: 'Gemaakt door {nexow}',
  },

  home: {
    lead: 'Een roulette die elke minuut draait, elke dag een trekking, elk uur een trekking, en een verborgen getal om op te sporen. Loterijwinnaars krijgen 80% van de pot, en de rest schuift door naar de volgende ronde; de roulette betaalt vaste odds uit de bank van het huis en laat een jackpot groeien. Elke chip, elk lot en elke trekking staat op Solana, waar iedereen het kan controleren.',
    playNow: 'Nu spelen',
    howItWorks: 'Zo werkt het',

    how: {
      tag: 'Zo werkt het',
    },

    fairness: {
      tag: 'Eerlijkheid',
      title: 'Vertrouw ons niet. Controleer het.',
      description:
        'S☉Lucky is een Solana-programma, geen server die je geld beheert. Deze regels worden afgedwongen door de code ervan.',
      rules: {
        locked: {
          title: 'De pot zit vast in het programma',
          description:
            'Ingezette chips gaan naar de pot van de ronde, geteld in het eigen account van de ronde. Het programma betaalt er alleen de winnaars hun deel van uit (80% in de loterijen), houdt de huiscommissie in en zet de rest in de volgende ronde van het spel. Bij de roulette neemt de bank van het huis de inzetten aan en betaalt elke winnende inzet volgens zijn odds uit, en 1% van elke inzet gaat naar de jackpot. Niemand kan chips uit een pot halen.',
        },
        draw: {
          title: 'Een trekking die niemand kan voorspellen',
          description:
            'Elke aankoop wordt in de entropie van de ronde gemengd. Als een ronde eindigt, legt ze een slot een paar seconden in de toekomst vast; de hash van dat slot, tot dan voor iedereen onbekend, bepaalt het getal waarmee de loten worden vergeleken.',
        },
        anyone: {
          title: 'Iedereen kan het uitvoeren',
          description:
            'Sluiten, trekken en uitbetalen staan voor iedereen open. Als de beheerder morgen zou verdwijnen, kan elke speler nog steeds elke ronde afronden.',
        },
        browser: {
          title: 'Te controleren in je browser',
          description:
            'Elke rondepagina berekent de trekking opnieuw uit openbare gegevens: de entropie, de slothash, het getrokken getal en het dichtstbijzijnde lot. Dezelfde invoer, dezelfde winnaar.',
        },
        limits: {
          title: 'Harde grenzen voor het huis',
          description:
            'Het programma betaalt de winnaar altijd 80% van een loterijpot uit, betaalt elke winnende rouletteinzet volgens zijn odds uit en begrenst de commissie op 20%. Wijzigingen in prijs en commissie gelden pas voor rondes die daarna openen, en een koper betaalt nooit meer dan de prijs die hij te zien kreeg.',
        },
        guessDraw: {
          title: 'Een controle die niemand kan voorspellen',
          description:
            'Elke poging wordt in de entropie van de ronde gemengd. Het verzegelen van de nieuwe pogingen legt een slot een paar seconden in de toekomst vast; de hash van dat slot, tot dan voor iedereen onbekend, bepaalt of een van die pogingen het getal heeft gevonden.',
        },
        guessBrowser: {
          title: 'Te controleren in je browser',
          description:
            'Elke rondepagina berekent de controle die de ronde beëindigde opnieuw uit openbare gegevens: de entropie, de slothash en de poging die het getal vond. Dezelfde invoer, dezelfde winnaar.',
        },
        open: {
          title: 'Open source',
          description: 'Het programma, de app en de beheerscripts zijn openbaar, met tests voor elke regel.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Vragen',
      description: 'Nog twijfels? Het programma, de app en de beheerscripts zijn open source.',
      readCode: 'Lees de code',
      items: {
        what: {
          q: 'Wat is S☉Lucky?',
          a: 'S☉Lucky is een set van vier loterijspellen op Solana, gemaakt door Nexow, Inc.: een roulette, een dagelijkse loterij, een uurloterij en Raad het getal. Elk lot, elke inzet, elke pot en elke trekking is een account van een opensource Solana-programma, dus iedereen kan het controleren. In de loterijen en bij Raad het getal krijgt de winnaar 80% van de pot; de huiscommissie gaat van de rest af, en wat overblijft, schuift door naar de volgende ronde van het spel. Bij de roulette speel je tegen het huis: de bank van het huis betaalt elke winnende inzet vaste odds uit, min een klein huisvoordeel, en een deel van elke inzet laat een jackpot groeien.',
        },
        roulette: {
          q: 'Hoe werkt de roulette?',
          a: 'Elke minuut (UTC) opent er een nieuwe ronde, op een rad met de getallen 0 tot 99 op volgorde, waarop 99 naast 0 ligt. Je speelt tegen het huis: zet in wat je wilt op een getal, een sectie of een kleur. Enkele seconden na het einde van de minuut stopt het balletje op een willekeurig getal, en elke inzet die dat getal dekt, wint zijn inzet maal 100 gedeeld door het aantal getallen dat de inzet dekt, min het huisvoordeel van 2%: 98 keer de inzet op een enkel getal. De bank van het huis betaalt de winsten uit en neemt nooit inzetten aan die ze niet zou kunnen betalen. 1% van elke inzet gaat naar de jackpot: een draai die een winst uitbetaalt, heeft één kans op 1.440 om hem te raken, en dan delen de winnende inzetten van die draai 90% ervan, naar verhouding van hun winst. Een uur na het einde van de ronde wordt het account ervan gesloten.',
        },
        guess: {
          q: 'Hoe werkt Raad het getal?',
          a: 'Het speelt alsof elke ronde een getal van 0 tot {max} verstopt dat niemand kent, ook de beheerder niet. Elke poging is een lot op een getal dat in de ronde nog niet is geprobeerd. Om de paar seconden worden de nieuwe pogingen verzegeld en gecontroleerd met de hash van een slot dat niemand vooraf kon kennen. Raakt er een, dan wint de eigenaar 80% van de pot en begint er meteen een nieuwe ronde; zo niet, dan vallen die getallen af en gaat de ronde verder, zonder deadline.',
        },
        real: {
          q: 'Is dit echt geld?',
          a: 'Ja. Deze site draait op Solana Mainnet: chips koop je met echte SOL en verkoop je terug voor echte SOL. Wil je de spellen eerst proberen met gratis test-SOL, kies dan het testnetwerk in het instellingenmenu. Speel alleen met geld dat je kunt missen, en alleen waar online loterijen voor jou legaal zijn.',
          test: 'Nee. Deze site draait op Solana {cluster}, waar SOL gratis testgeld uit de faucet is zonder waarde, dus je kunt de spellen leren kennen zonder iets uit te geven. Dezelfde spellen draaien met echte SOL op Solana Mainnet: kies het in het instellingenmenu.',
        },
        price: {
          q: 'Wat kost een lot?',
          a: 'De prijs van elk spel wordt on-chain in chips vastgesteld en staat op de pagina “Spelen” van dat spel; bij de roulette is dat de minimale inzet, en je kiest zelf je inzetten daarboven. Chips koop je met SOL bij de kassa: 100 chips zijn één Amerikaanse dollar waard tegen de SOL/USD-koers van Pyth, en de grotere kisten geven er bonuschips bij, die op de roulette en in de loterijen spelen maar niet verkocht kunnen worden. Chips terugverkopen kost 10%. De kassa betaalt de rent van de accounts die de spellen openen; je eerste aankoop betaalt de rent van het account dat je chips bevat.',
        },
        odds: {
          q: 'Hoe wordt mijn kans berekend?',
          a: 'In de loterijen wint het lot dat het dichtst bij het getrokken getal ligt. Je kans is dus het deel van het getallenbereik dat dichter bij jouw getallen ligt dan bij die van wie dan ook: een getal ver van de andere loten dekt er meer van. Bij de roulette stopt het balletje op een van 100 getallen, die allemaal even waarschijnlijk zijn: een inzet die n getallen dekt, wint n keer op 100 en betaalt zijn inzet maal 100 gedeeld door n uit, min het huisvoordeel. Bij Raad het getal vindt elke controle het getal met een kans van de nieuwe pogingen gedeeld door de getallen die nog niet geprobeerd zijn.',
        },
        draw: {
          q: 'Wat als niemand de ronde trekt?',
          a: 'Een kleine bot (de crank) sluit, trekt en betaalt elke loterijronde binnen enkele seconden na het einde ervan uit, en controleert om de paar seconden nieuwe pogingen. Iedereen kan hetzelfde doen vanaf de pagina “Spelen”. Als het vastgelegde slot ooit te oud wordt om te lezen (ongeveer drie minuten), kan de ronde opnieuw worden gesloten om een nieuw slot vast te leggen; het programma staat dat alleen toe als het oude slot aantoonbaar buiten bereik is.',
        },
        country: {
          q: 'Waarom tonen jullie mijn land?',
          a: 'S☉Lucky toont altijd al een vlag naast elk lot: de 🏴‍☠️ piratenvlag tot je een land kiest, in je profiel of vóór de aankoop. Die wordt on-chain opgeslagen bij je lot.',
        },
        validator: {
          q: 'Kan een validator vals spelen bij de trekking?',
          a: 'Spelers niet: de winnende hash bestaat nog niet als de verkoop sluit. De validator die het vastgelegde slot produceert, zou het kunnen beïnvloeden door te kiezen wat er in dat blok komt of door het over te slaan. De trekking gebruikt nog geen oracle voor verifieerbare willekeur; de README op GitHub legt deze grenzen uit.',
        },
      },
    },

    live: {
      drawIn: 'Trekking over',
      noDeadline: 'Geen deadline',
    },

    split: {
      title: 'van elke pot gaat naar de winnaar',
      rouletteTitle: 'van elke inzet komt gemiddeld terug als winst',
      lead: 'Het programma schrijft het in chips bij voor de eigenaar van het winnende lot zodra de ronde is afgewikkeld. De huiscommissie gaat van de overige {rest} af, en wat overblijft schuift door naar de volgende ronde van het spel.',
      rouletteLead:
        'Elke inzet betaalt zijn eerlijke odds, 100 gedeeld door het aantal getallen dat hij dekt, min het huisvoordeel van {rest}, uit de bank van het huis, zodra de ronde getrokken is. Daarbovenop gaat 1% van elke inzet naar de jackpot.',
      back: 'Terugbetaald',
      edge: 'Huisvoordeel',
      winner: 'Winnaar',
      fee: 'Huiscommissie',
      carry: 'Volgende ronde',
    },

    winners: {
      tag: 'Winnaars',
      title: 'Elke winnaar, on-chain',
      description:
        'De laatst afgewikkelde rondes van dit spel, gelezen uit de accounts van het programma. Elke ronde linkt naar haar pagina, waar het resultaat opnieuw te berekenen is.',
      paid: 'Uitbetaald aan winnaars',
      rounds: 'Afgewikkelde rondes',
      empty: 'Er is nog geen ronde afgewikkeld.',
      drawn: 'Getrokken: {number}',
      found: 'Getal gevonden',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: '{game} op Solana',
    daily: {
      kicker: 'Dagelijkse loterij · één trekking per dag',
      title: 'Kies een getal.',
      titleEnd: 'Win om middernacht.',
      lead: 'Eén ronde per dag, van 00:00 tot 24:00 UTC. Kies een getal van 0 tot {max}: direct na middernacht wordt er willekeurig een getal getrokken, en het lot dat er het dichtst bij ligt, wint 80% van de pot. De huiscommissie gaat van de rest af, en wat overblijft, schuift door naar de volgende dag.',
      how: {
        title: 'Vier stappen, één trekking per dag',
        description:
          'Rondes volgen de UTC-kalender: om 00:00 UTC opent een nieuwe, die direct na de volgende middernacht wordt getrokken.',
      },
      steps: {
        wallet: {
          title: 'Koppel een wallet',
          description:
            'Solflare, Phantom, Backpack of elke andere wallet die de Wallet Standard ondersteunt. Geen account, geen e-mail.',
          when: 'Altijd',
        },
        number: {
          title: 'Kies je getal',
          description:
            'Elk getal van 0 tot {max}. Elk getal kan per dag door één lot worden bezet, dus wees er snel bij.',
          when: 'Tot middernacht UTC',
        },
        pot: {
          title: 'Zie de pot groeien',
          description:
            'Elk lot voegt zijn prijs toe aan de pot, die wordt bewaard door het eigen account van de ronde op Solana. Niemand anders kan hem verplaatsen.',
          when: 'De hele dag',
        },
        win: {
          title: 'Win om middernacht UTC',
          description:
            'Er wordt een willekeurig getal getrokken, en het lot dat er het dichtst bij ligt, wint 80% van de pot. De huiscommissie gaat van de rest af, en wat overblijft, schuift door naar de volgende dag.',
          when: 'Direct na middernacht UTC',
        },
      },
      cta: {
        kicker: 'Elke dag getrokken na middernacht UTC',
        title: 'De pot van vandaag wacht',
        description: 'Kies een getal dat nog niemand heeft genomen. Veel geluk!',
      },
    },
    hourly: {
      kicker: 'Uurloterij · 24 trekkingen per dag',
      title: 'Kies een getal.',
      titleEnd: 'Win op het hele uur.',
      lead: 'Elk uur een nieuwe ronde, op het hele uur (UTC). Kies een getal van 0 tot {max}: direct na het einde van het uur wordt er willekeurig een getal getrokken, en het lot dat er het dichtst bij ligt, wint 80% van de pot. De huiscommissie gaat van de rest af, en wat overblijft, schuift door naar het volgende uur.',
      how: {
        title: 'Vier stappen, één trekking per uur',
        description:
          'Rondes volgen de UTC-klok: aan het begin van elk uur opent een nieuwe, die direct na het einde ervan wordt getrokken.',
      },
      steps: {
        wallet: {
          title: 'Koppel een wallet',
          description:
            'Solflare, Phantom, Backpack of elke andere wallet die de Wallet Standard ondersteunt. Geen account, geen e-mail.',
          when: 'Altijd',
        },
        number: {
          title: 'Kies je getal',
          description:
            'Elk getal van 0 tot {max}. Elk getal kan per uur door één lot worden bezet, dus wees er snel bij.',
          when: 'Tot het einde van het uur',
        },
        pot: {
          title: 'Zie de pot groeien',
          description:
            'Elk lot voegt zijn prijs toe aan de pot, die wordt bewaard door het eigen account van de ronde op Solana. Niemand anders kan hem verplaatsen.',
          when: 'Het hele uur',
        },
        win: {
          title: 'Win op het hele uur',
          description:
            'Er wordt een willekeurig getal getrokken, en het lot dat er het dichtst bij ligt, wint 80% van de pot. De huiscommissie gaat van de rest af, en wat overblijft, schuift door naar het volgende uur.',
          when: 'Direct na afloop van het uur',
        },
      },
      cta: {
        kicker: 'Elk uur getrokken, op het hele uur',
        title: 'De pot van dit uur wacht',
        description: 'Kies een getal dat dit uur nog niemand heeft genomen. Veel geluk!',
      },
    },
    guess: {
      kicker: 'Raad het getal · geen deadline',
      title: 'Vind het getal.',
      titleEnd: 'Vóór iemand anders.',
      lead: 'Elke ronde speelt alsof ze één getal van 0 tot {max} verstopt, voor iedereen onbekend, ook voor de beheerder. Elke poging is een lot op een getal dat in de ronde nog niemand heeft geprobeerd. Om de paar seconden worden de nieuwe pogingen gecontroleerd: de poging die het getal vindt, wint 80% van de pot, en er begint meteen een nieuwe ronde.',
      how: {
        title: 'Vier stappen, geen deadline',
        description:
          'Een ronde duurt tot een poging het getal ervan vindt. Dan opent de volgende ronde, met een nieuw getal om te vinden.',
      },
      steps: {
        wallet: {
          title: 'Koppel een wallet',
          description:
            'Solflare, Phantom, Backpack of elke andere wallet die de Wallet Standard ondersteunt. Geen account, geen e-mail.',
          when: 'Altijd',
        },
        guess: {
          title: 'Doe een poging',
          description:
            'Elk getal van 0 tot {max} dat in de ronde nog niemand heeft geprobeerd. Elke poging is één lot, en de prijs ervan gaat in de pot.',
          when: 'Altijd',
        },
        check: {
          title: 'Binnen seconden gecontroleerd',
          description:
            'Om de paar seconden worden de nieuwe pogingen verzegeld en gecontroleerd met de hash van een slot dat niemand vooraf kon kennen. Een poging die mist, haalt haar getal uit de ronde.',
          when: 'Om de paar seconden',
        },
        win: {
          title: 'Vind het als eerste',
          description:
            'De poging die het getal vindt, wint 80% van de pot. De huiscommissie gaat van de rest af, wat overblijft schuift door, en er begint meteen een nieuwe ronde.',
          when: 'Zodra het gevonden is',
        },
      },
      cta: {
        kicker: 'Om de paar seconden gecontroleerd',
        title: 'Het getal is nog niet gevonden',
        description: 'Probeer een getal dat nog niemand heeft geprobeerd. Veel geluk!',
      },
    },
    roulette: {
      kicker: 'Roulette · elke minuut een draai',
      title: 'Kies een getal.',
      titleEnd: 'Win elke minuut.',
      lead: 'Elke minuut een nieuwe ronde (UTC), op een rad met de getallen 0 tot 99. Zet in tegen het huis op getallen, secties of kleuren: enkele seconden na het einde van de minuut stopt het balletje op een willekeurig getal, en de bank van het huis betaalt elke inzet die dat getal dekt volgens zijn odds uit, tot 98 keer de inzet op een enkel getal. 1% van elke inzet laat een jackpot groeien die een winnende draai kan raken.',
      how: {
        title: 'Vier stappen, elke minuut een draai',
        description:
          'Rondes volgen de UTC-klok: aan het begin van elke minuut opent een nieuwe, die enkele seconden na het einde ervan wordt getrokken.',
      },
      steps: {
        wallet: {
          title: 'Koppel een wallet',
          description:
            'Solflare, Phantom, Backpack of elke andere wallet die de Wallet Standard ondersteunt. Geen account, geen e-mail.',
          when: 'Altijd',
        },
        number: {
          title: 'Kies je getallen',
          description:
            'Kies een fiche en tik op getallen, secties of kleuren van het rad, van 0 tot 99. De tafel toont wat elke inzet uitbetaalt.',
          when: 'Tot het einde van de minuut',
        },
        pot: {
          title: 'De jackpot groeit',
          description:
            'De bank van het huis neemt elke inzet aan en houdt vast wat ze zou kunnen uitbetalen. 1% van elke inzet gaat naar de jackpot.',
          when: 'De hele minuut',
        },
        win: {
          title: 'Win als het rad stilstaat',
          description:
            'Het balletje stopt op een willekeurig getal, en elke inzet die dat getal dekt, wordt volgens zijn odds uitbetaald. Een draai die een winst uitbetaalt, heeft 1 kans op 1.440 om de jackpot te raken: de winnende inzetten van die draai delen 90% ervan.',
          when: 'Enkele seconden na de minuut',
        },
      },
      cta: {
        kicker: 'Draait elke minuut',
        title: 'Het rad draait zo weer',
        description: 'Plaats je inzetten voordat de minuut voorbij is. Veel geluk!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Trekking',
    pot: 'Pot van vandaag',
    potHour: 'Pot van dit uur',
    toDraw: 'tot de trekking · {day}',
    potMinute: 'Pot van deze minuut',
    tickets: 'vandaag {n} lot | vandaag {n} loten',
    ticketsHour: 'dit uur {n} lot | dit uur {n} loten',
    ticketsMinute: 'deze minuut {n} lot | deze minuut {n} loten',
    guesses: '{n} poging in deze ronde | {n} pogingen in deze ronde',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Loten',
    bets: 'Inzetten',
    players: 'Spelers',
    countries: 'Landen',
    ticket: 'Lot',
    yourTickets: 'Jouw loten',
    yourBets: 'Jouw inzetten',
    winChance: 'Winkans',
    chance: 'Kans',
    todaysPot: 'Pot',
    waiting: 'Wachtend',
    numbersLeft: 'Getallen over',
    winners: 'Winnaars',
    averagePot: 'Gemiddelde pot',
    biggestPot: 'Grootste pot',
  },

  countdown: {
    h: 'u',
    m: 'm',
    s: 's',
    left: 'nog {time}',
  },

  play: {
    description:
      'Kies een getal in de dagelijkse loterij of de uurloterij, of spoor het verborgen getal op, en zie de pot live groeien op Solana.',
    testMoney: 'Je speelt op Solana {cluster}: chips kosten test-SOL zonder echte waarde.',
    localFunds: 'Richt je wallet op {url} en vul hem daarna met: {command}',
    phantomFunds:
      'In Phantom: Settings → Developer Settings → Testnet Mode inschakelen → {cluster} kiezen. Haal daarna gratis test-SOL uit de faucet.',
    openFaucet: 'Faucet openen',
    retry: 'Opnieuw proberen',
    rpcError: 'Kan het Solana-RPC-endpoint niet bereiken ({reason})',
    fundHow: 'Test-SOL halen',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Kies een',
    title: 'Getal',
    win: 'Win',
    taken: 'Al bezet in deze ronde',
    range: '0 tot {max}, één lot per getal',
    pad: 'Cijferblok',
    reset: 'Resetten',
    delete: 'Laatste cijfer wissen',
    dip: 'Willekeurig',
    searchCountry: 'Zoek een land',
    notSetUp: 'Dit spel is op dit netwerk nog niet ingesteld.',
    paused: 'De verkoop van loten is gepauzeerd.',
    buy: 'Koop {number} voor {price}',
    takenToday: '{number} is bezet',
    outOfRange: 'Getal buiten bereik',
    loading: 'Ronde laden…',
    unavailable: 'Ronde niet beschikbaar',
    closing: 'Deze ronde sluit zo',
    over: 'Deze ronde is voorbij',
    full: 'Deze ronde is vol',
    keys: 'Typ met 0–9, ⌫ wist, Enter koopt.',
    best: 'Beste plek',
    bestHint: 'Kiest het vrije getal met het grootste deel van de trekking op dit moment',
    share: 'Winkans met {number}',
    wins: 'Wint als de trekking tussen {lo} en {hi} valt. Loten die later dichtbij worden gekocht, verkleinen dat.',
    yourPick: 'Jouw getal',
    line: 'Tik of sleep langs de lijn om een getal te kiezen',
  },

  batch: {
    one: 'Eén getal',
    many: 'Meerdere getallen',
    from: 'Van',
    to: 'Tot',
    count: 'Hoeveel',
    upTo: 'Maximaal {n}',
    random: 'Willekeurig',
    spread: 'Gespreid',
    randomHint: 'Vrije getallen, willekeurig gekozen uit het bereik.',
    spreadHint:
      'Vrije getallen, gelijkmatig verdeeld over het bereik. Het dichtstbijzijnde lot wint, dus gespreide getallen dekken meer van de lijn.',
    onlyFree: 'Slechts {n} vrij getal in dit bereik | Slechts {n} vrije getallen in dit bereik',
    again: 'Opnieuw kiezen',
    whole: 'Hele bereik',
    picked: '{n} getal gekozen | {n} getallen gekozen',
    share: 'Winkans met deze getallen',
    shareHint: 'Hun deel van de lijn op dit moment. Loten die later dichtbij worden gekocht, verkleinen dat.',
    chance: 'Kans dat een van deze het getal is',
    none: 'Geen vrij getal om te kopen',
    buy: 'Koop {n} lot voor {price} | Koop {n} loten voor {price}',
    viaWallet: '{n} transactie, met één goedkeuring in je wallet. | {n} transacties, met één goedkeuring in je wallet.',
    buying: 'Aankoop van {n} lot | Aankoop van {n} loten',
    bought: '{n} lot gekocht | {n} loten gekocht',
    boughtSome: '{n} van {count} loten gekocht: iemand was je voor bij de andere getallen',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Inclusief {carry} doorgeschoven uit de vorige ronde',
    split: '80% naar de winnaar · {fee} huiscommissie · de rest naar de volgende ronde',
    inPlay: 'Getallen in het spel',
    empty: 'Nog geen loten',
    beFirst: 'Kies in deze ronde als eerste een getal.',
    search: 'Zoek een getal, wallet of land',
    clearSearch: 'Zoekopdracht wissen',
    noMatch: 'Niets in het spel komt overeen met ‘{query}’',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Spellen',
    title: 'Vier manieren om te spelen',
    description:
      'Getallen van 0 tot {max} in de loterijen en bij Raad het getal, en van 0 tot 99 op het rad van de roulette. In de loterijen en bij Raad het getal krijgt de winnaar 80% van de pot; de huiscommissie gaat van de rest af, en wat overblijft, schuift door naar de volgende ronde. De roulette betaalt vaste odds uit de bank van het huis en laat een jackpot groeien.',
    /** On a game's page, over the cards of the three others. */
    others: 'Nog drie manieren om te spelen',
    discover: 'Ontdekken',
    lottery: { short: 'Loterij' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Toernooitafels Texas Hold’em op Solana: open er een met je eigen buy-in, blinds en prijzen, of neem plaats aan een tafel. De winnaars worden in chips uitbetaald.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack tussen twee kanten van 1 tot 3 spelers, live: open een tafel of neem een stoel voor de inleg in chips, en de kant die haar handen wint, krijgt de pot. Iedereen kan meekijken.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat aan live tafels met 1 tot 4 stoelen per kant: betaal de inleg van een tafel in chips om bij de Speler of de Bank aan te schuiven, een slot dat niemand kan kennen deelt de kaarten, en de winnende kant deelt de pot. Iedereen kan meekijken.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Schaken met een gedeeld leger, de ene speler tegen de andere: elk een koning, één tot drie dames en een joker, op de klok. De winnaar krijgt beide inzetten.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'Elke minuut een draai op een rad van 100 getallen. Zet in tegen het huis: een enkel getal betaalt 98 keer de inzet uit, en 1% van elke inzet laat een jackpot groeien.',
    },
    daily: {
      name: 'Dagelijkse loterij',
      short: 'Dagelijks',
      description:
        'Elke dag een trekking na middernacht UTC. Het lot dat het dichtst bij het getrokken getal ligt, wint.',
    },
    hourly: {
      name: 'Uurloterij',
      short: 'Elk uur',
      description:
        'Elk uur een trekking, op het hele uur (UTC). Het lot dat het dichtst bij het getrokken getal ligt, wint.',
    },
    guess: {
      name: 'Raad het getal',
      short: 'Raden',
      description:
        'Geen deadline. Nieuwe pogingen worden om de paar seconden gecontroleerd tot er een het getal van de ronde vindt; dan begint er een nieuwe ronde.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Tot iemand het vindt',
    odds: 'Elke controle vindt het getal met een kans van de nieuwe pogingen gedeeld door de {n} getallen die nog niet geprobeerd zijn.',
    bought: 'Poging {number} is binnen. Ze wordt over een paar seconden gecontroleerd.',
    sealing: 'De laatste pogingen van ronde {day} verzegelen',
    checkNow: 'Nu controleren',
    checkHint:
      'Een bot controleert om de paar seconden nieuwe pogingen. Iedereen kan de controle uitvoeren; het kost netwerkkosten.',
    missed: 'Niet het getal: {numbers}',
    left: 'Het getal is een van de {n} getallen die nog niet geprobeerd zijn.',
    foundByYou: 'Je hebt het gevonden! {number} was het getal',
    foundByOther: 'Een andere speler heeft het getal gevonden',
    nextRound: 'Er is een nieuwe ronde met een nieuw getal te koop.',
    perGuess: 'Elke gok: 1 op {n} bij de volgende controle',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Plaats je inzetten',
    noMoreBets: 'Niets gaat meer',
    lastBets: 'Laatste inzetten',
    spinning: 'Draait…',
    landed: 'Het balletje stopte op {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Bij je chips gezet.',
    paying: 'Wordt bij je chips gezet zodra de ronde is afgewikkeld.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'Het huis betaalde {amount} uit aan de winnende inzetten.',
    nobody: 'Geen enkele inzet won deze draai.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Deze keer niet.',
    table: 'Roulettetafel, getallen 0 tot {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, betaalt {odds}',
    area: '{label}, betaalt {odds}',
    selected: '{stake} om in te zetten',
    yourWin: 'levert je {amount} op',
    /** Over the felt: what a single number pays. */
    straight: 'Een getal betaalt',
    tapHint: 'Kies een fiche en tik dan op de tafel.',
    hint: 'Kies een fiche en tik dan op getallen, een sectie of een kleur: elke tik zet het fiche één keer in op alle getallen die erbij horen. Stopt het balletje op een daarvan, dan betaalt het huis de inzet maal 100 gedeeld door het aantal gedekte getallen uit, min zijn huisvoordeel van {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} om in te zetten',
    upTo: 'Wint tot',
    fine: 'Een inzet betaalt zijn eerlijke odds min het huisvoordeel van {edge}, en {jackpot} ervan gaat naar de jackpot. Bonuschips winnen bonuschips.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Met {stake} hier win je {amount}',
    place: 'Zet {price} in',
    minimum: 'Minimale inzet: {price}',
    tooMany: 'Te veel verschillende inzetten: gebruik minder fichewaarden',
    placing: '{amount} inzetten bij de roulette',
    placed: 'Inzet geplaatst: {amount}.',
    clear: 'Wissen',
    undo: 'Ongedaan maken',
    repeat: 'Laatste inzet herhalen',
    double: 'Verdubbelen',
    neighbours: 'Buren',
    neighboursHint:
      'Buren: elk getal dat je aantikt krijgt ook een fiche op zijn twee buren aan elke kant van het wiel, vijf fiches in totaal.',
    chips: 'Fiche',
    chip: 'Fiche van {amount}',
    custom: 'Ander bedrag (chips)',
    customShort: 'Bedrag',
    noBets: 'Nog geen inzetten deze minuut. Wees de eerste.',
    connect: 'Koppel een wallet om te spelen. Je inzetten verschijnen hier.',
    yourNone: 'Je inzetten van deze ronde verschijnen hier, getal voor getal.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Wint',
    numbers: '{n} getal | {n} getallen',
    outside: 'Buiteninzetten',
    red: 'Rood',
    black: 'Zwart',
    green: 'Groen',
    even: 'Even',
    odd: 'Oneven',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Laatste draaien',
    hot: 'Heet',
    cold: '{n} getallen niet gevallen in de laatste draai | {n} getallen niet gevallen in de laatste {spins} draaien',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Elke minuut',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'De draaien in cijfers',
      from: 'Uit de laatste draai | Uit de laatste {n} draaien',
      empty: 'De cijfers verschijnen hier zodra het balletje een paar keer is gestopt.',
      hot: 'Waar het het vaakst stopte',
      hotNone: 'Nog geen enkel getal is twee keer gevallen.',
      biggest: 'Grootste winst',
      at: '{round}, nummer {number}',
      fair: 'Elke draai wordt apart getrokken: de vorige veranderen niets aan de volgende.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Zaal',
      classic: 'Klassiek',
      vegas: 'Las Vegas',
      macau: 'Macau',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} van elke inzet gaat erin. Een draai die een winst uitbetaalt, heeft 1 kans op {odds} om hem te raken: de winnende inzetten van die draai delen {share} ervan, naar verhouding van hun winst, en de rest blijft staan.',
      odds: '1 kans op {odds} bij elke winnende draai om {prize} uit te betalen',
      won: 'Inclusief {amount} uit de jackpot',
      hit: 'Jackpot! De winnende inzetten deelden {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Bank van het huis',
      rules:
        'Het huis betaalt elke winnende inzet uit zijn bank, on-chain geteld. Het is nooit meer dan een tiende van zijn chips tegelijk schuldig: een inzet die daarboven zou uitkomen, wordt geweigerd.',
      room: 'Kan nog {amount} dekken',
      closed: 'De bank is nog niet open',
      bets: 'Deze minuut: {amount} ingezet',
      short: 'De bank kan deze inzet niet dekken: zet minder in',
      upTo: 'De bank dekt tot {amount} op deze inzet',
      none: 'De bank kan deze inzet deze minuut niet meer dekken',
      straight: 'Te groot voor één getal: de bank kan het daar niet dekken',
    },
  },

  cards: {
    card: '{suit}{rank}',
    down: 'Gesloten kaart',
    ranks: {
      A: 'aas',
      K: 'heer',
      Q: 'vrouw',
      J: 'boer',
      T: 'tien',
      '9': 'negen',
      '8': 'acht',
      '7': 'zeven',
      '6': 'zes',
      '5': 'vijf',
      '4': 'vier',
      '3': 'drie',
      '2': 'twee',
    },
    suits: { s: 'Schoppen', h: 'Harten', d: 'Ruiten', c: 'Klaveren' },
  },

  poker: {
    table: 'Pokertafel, Texas Hold’em',
    house: 'Huis',
    playHouse: 'Speel tegen het huis',
    houseHint:
      'Het huis van S☉Lucky speelt aan deze tafel als elke speler: het beslist op zijn eigen twee kaarten en het bord, nooit op die van een ander.',
    tag: 'Texas Hold’em · toernooitafels',
    intro:
      'Open een tafel met je eigen voorwaarden, of neem plaats aan een tafel. De buy-ins zijn de prijs, die in chips naar de winnaars gaat als de tafel afgelopen is.',
    you: 'Jij',
    dealer: 'Dealer',
    board: 'Gemeenschappelijke kaarten',
    pot: 'Pot',
    fold: 'Folden',
    check: 'Checken',
    call: '{chips} callen',
    raise: 'Verhogen',
    raiseTo: 'Verhogen naar {chips}',
    betOf: '{chips} inzetten',
    allIn: 'All-in',
    allInFor: 'All-in, {chips}',
    min: 'Min',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Bedrag, in chips',
    sit: 'Plaatsnemen',
    sitAt: 'Plaatsnemen op stoel {n}',
    empty: 'Vrije stoel',
    folded: 'Gefold',
    away: 'Afwezig',
    out: 'Eruit',
    yourTurn: 'Jij bent aan zet',
    theirTurn: '{name} is aan zet',
    hand: 'Hand {n}',
    blinds: 'Blinds {sb}/{bb}',
    blindsUp: 'Blinds verdubbelen over {time}',
    lateEntry: 'Late instap: nog {time}',
    lateClosed: 'Late instap gesloten',
    waiting: 'Wachten op spelers: de eerste hand wordt gedeeld zodra er twee zitten.',
    starting: 'Eerste hand over {n}s',
    nextHand: 'De volgende hand komt eraan…',
    wins: '{name} wint {chips}',
    winsWith: '{name} wint {chips} met {hand}',
    hands: {
      high: 'een hoge kaart',
      pair: 'een paar',
      twoPair: 'two pair',
      trips: 'three of a kind',
      straight: 'een straight',
      flush: 'een flush',
      fullHouse: 'een full house',
      quads: 'four of a kind',
      straightFlush: 'een straight flush',
    },
    over: 'De tafel is afgelopen',
    place: '{n}. {name}',
    paying: 'De prijzen zijn onderweg naar de winnaars…',
    back: 'Alle tafels',
    gone: 'Deze tafel is gesloten, of is nooit geopend.',
    loading: 'Tafel wordt gelezen…',
    offline: 'Verbinden met de tafel…',
    signIn: 'Log in om te spelen',
    signInHint: 'Log in met je wallet, zodat de tafel weet dat deze stoel van jou is.',
    leave: 'Weggaan met mijn buy-in',
    cancel: 'De tafel sluiten',
    moreChips: 'Meer chips kopen',
    rules:
      'De server van de site schudt en deelt: er staat nooit een kaart on-chain. Het account van de tafel houdt elke buy-in vast en betaalt de plaatsen uit die de server doorgeeft; een tafel die een dag na de start niet is afgerekend, betaalt elke buy-in volledig terug.',
    connect: 'Koppel een wallet om te spelen. Iedereen kan meekijken.',
    notSetUp: 'Poker is op dit netwerk nog niet open.',
    paused: 'Nieuwe tafels en buy-ins zijn gepauzeerd.',
    lobby: {
      title: 'Tafels',
      empty: 'Nog geen tafels. Open de eerste.',
      open: 'Een tafel openen',
      players: '{n}/{seats} spelers',
      buyIn: '{min} tot {max}',
      buyInOne: '{min}',
      prize: 'Prijs: {pot}',
      by: 'door {name}',
      statusOpen: 'Open',
      statusLate: 'Late instap',
      statusPlaying: 'Bezig',
      statusOver: 'Afgelopen',
    },
    terms: {
      title: 'Een tafel openen',
      hint: 'Je voorwaarden liggen vast zodra de tafel opent.',
      seats: 'Stoelen',
      minBuy: 'Laagste buy-in (chips)',
      maxBuy: 'Hoogste buy-in (chips)',
      buyHint: 'Minstens {min}.',
      smallBlind: 'Small blind (chips)',
      smallBlindHint: 'De big blind is het dubbele: {bb} chips.',
      level: 'Blinds verdubbelen om de (minuten)',
      levelHint: 'Met 0 blijven de blinds zoals ze zijn.',
      late: 'Late instap (minuten)',
      lateHint:
        'Na de eerste hand kunnen spelers nog zo lang plaatsnemen of meer chips kopen. Daarna ligt een speler zonder chips eruit.',
      royalty: 'Jouw royalty',
      royaltyHint: '{percent}% van de verkochte chips gaat naar jou als de tafel wordt uitbetaald. Hoogstens 30%.',
      winners: 'Betaalde plaatsen',
      share: 'Plaats {n} (%)',
      sum: 'De aandelen moeten samen 100% zijn, met het hoogste voor de eerste plaats.',
      blindTooBig: 'De big blind mag niet hoger zijn dan de laagste buy-in.',
      split: 'Van de verkochte chips: {fee}% huis, {royalty}% jij, {prize}% prijzen.',
      submit: 'De tafel openen',
    },
    buy: {
      title: 'Chips kopen',
      amount: 'Buy-in (chips)',
      range: 'Tussen {min} en {max}.',
      split: 'De verkochte chips zijn de prijs: {places}. Het huis houdt {fee}%, de maker van de tafel {royalty}%.',
      placeShare: 'plaats {n} {percent}%',
      submit: 'Inkopen voor {amount}',
      closed: 'Deze tafel verkoopt geen chips meer.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Kijkers',
      players: 'Spelers',
      placeholder: 'Zeg iets…',
      send: 'Versturen',
      empty: 'Nog niets gezegd.',
      signIn: 'Log in om te schrijven.',
      playersOnly: 'Alleen de spelers aan de tafel schrijven hier.',
      page: 'Spelerspagina',
      mute: 'Dempen',
      unmute: 'Dempen opheffen',
      report: 'Deze regel melden',
      reported: 'Melding naar de beheerder gestuurd.',
      reportFailed: 'De melding kon niet worden verstuurd.',
      muted: 'Gedempt',
    },
    history: {
      title: 'Gespeelde handen',
      empty: 'Nog geen hand afgelopen.',
    },
    news: {
      sat: '{name} heeft plaatsgenomen',
      left: '{name} heeft de tafel verlaten',
      bust: '{name} ligt eruit',
      blinds: 'De blinds zijn nu {sb}/{bb}',
      over: 'De tafel is afgelopen',
      paid: '{name} wint {amount}',
      youPaid: 'Je hebt {amount} gewonnen',
      yourTurn: 'Je bent aan zet aan de pokertafel',
    },
    tx: {
      opening: 'Tafel openen',
      opened: 'Je tafel is open',
      buying: 'Chips kopen',
      bought: 'Chips gekocht',
      leaving: 'Tafel verlaten',
      left: 'Je bent weg, je buy-in is terug',
      cancelling: 'Tafel sluiten',
      cancelled: 'Tafel gesloten',
    },
  },

  blackjack: {
    table: 'Blackjacktafel',
    tag: 'Live tafels',
    intro:
      'Tafels waar iedereen kan meekijken. Neem een vrije stoel voor de inleg van de tafel, daag een speler in de zaal uit of open je eigen tafel.',
    rules:
      'De server van de site schudt en deelt: er staat nooit een kaart on-chain. Twee kanten van 1 tot 3 spelers en geen dealer, elke hand een nieuw kaartspel. Om de beurt een kaart nemen of passen: de kant met de hand die het dichtst bij 21 komt, wint de hand; wie over 21 gaat, ligt eruit; een blackjack verslaat elke andere 21, en gelijke handen worden opnieuw gespeeld. {s} seconden per zet, daarna pas je. De kant die als eerste de handen van de tafel wint, krijgt de pot.',
    split:
      '{winners}% van de pot gaat naar de winnende kant, gelijk verdeeld, {creator}% naar wie de tafel opende en {house}% naar het huis. Een tafel die niet binnen een uur is uitbetaald, geeft elke inleg terug.',
    you: 'Jij',
    sideA: 'Kant A',
    sideB: 'Kant B',
    versus: '{a} tegen {b}',
    hand: 'Hand {n}',
    firstTo: 'Eerste tot {n}',
    pot: 'Pot {sol}',
    entry: 'Inleg {sol}',
    stood: 'Past',
    bust: 'Boven 21',
    empty: 'Vrije stoel',
    sit: 'Plaatsnemen',
    sitAt: 'Plaatsnemen op stoel {n} voor {sol}',
    waiting: 'Wachten op spelers: {n} van {seats}',
    starting: 'Elke stoel is bezet: er wordt gedeeld…',
    yourTurn: 'Jouw beurt',
    theirTurn: '{name} is aan de beurt',
    handWon: '{side} wint de hand',
    push: 'Gelijkspel: de hand wordt opnieuw gespeeld',
    over: '{side} wint de tafel',
    paying: 'De winnaars worden uitbetaald…',
    paid: '{sol} voor elke winnaar',
    hit: 'Kaart',
    stand: 'Passen',
    rematch: 'Revanche',
    back: 'Alle tafels',
    gone: 'Deze tafel bestaat niet meer',
    loading: 'De tafel wordt geladen…',
    offline: 'Verbinden met de zaal…',
    signIn: 'Log in om te spelen',
    signInHint: 'Onderteken met je wallet, zodat de tafel weet dat deze stoel van jou is. Het kost niets.',
    connect: 'Verbind een wallet om aan een tafel plaats te nemen',
    pickSeat: 'Kies een vrije stoel om te spelen',
    watching: 'Je kijkt mee aan deze tafel',
    leave: 'Weggaan met mijn inleg',
    cancel: 'De tafel sluiten',
    notSetUp: 'Blackjack is op dit netwerk nog niet open.',
    paused: 'De spellen zijn gepauzeerd: er kan nu geen tafel openen of vollopen',
    lobby: {
      title: 'Tafels',
      empty: 'Er is geen tafel open. Open de eerste.',
      open: 'Een tafel openen',
      players: '{n}/{seats}',
      by: 'van {name}',
      statusOpen: 'Open',
      statusPlaying: 'Bezig',
      statusOver: 'Afgelopen',
    },
    floor: {
      title: 'De speelvloer',
      watch: 'De tafel van {name}',
    },
    people: {
      title: 'In de zaal',
      empty: 'Hier is nog niemand ingelogd',
      signIn: 'Log in om hier zichtbaar te zijn',
      challenge: 'Uitdagen',
      invite: 'Uitnodigen',
    },
    open: {
      title: 'Een tafel openen',
      challenge: '{name} uitdagen',
      hint: 'Je neemt de eerste stoel en betaalt daarmee de inleg. Tot de eerste hand kun je ermee weggaan.',
      entry: 'Inleg (chips)',
      entryHint: 'Minimaal {min}. Elke stoel betaalt de inleg.',
      format: 'Spelers',
      target: 'Handen om te winnen',
      split:
        'Als elke stoel bezet is, is de pot {pot}: {each} voor elke winnaar aan jouw kant, {other} aan de andere kant, {creator} voor jou voor de tafel en {house} voor het huis.',
      submit: 'Openen en plaatsnemen voor {sol}',
    },
    invite: {
      toast: '{name} nodigt je uit aan een tafel: {format}, inleg {sol}',
      join: 'De tafel bekijken',
      sent: 'Uitnodiging verstuurd naar {name}',
    },
    news: {
      sat: '{name} heeft plaatsgenomen',
      left: '{name} heeft de tafel verlaten',
      youWon: 'Je hebt {sol} gewonnen',
      yourTurn: 'Jouw beurt aan de blackjacktafel',
    },
    tx: {
      opening: 'De tafel openen',
      opened: 'Tafel open, je zit',
      joining: 'Plaatsnemen',
      joined: 'Je zit aan tafel',
      leaving: 'De tafel verlaten',
      left: 'Je bent weg, je inleg is terug',
      cancelling: 'De tafel sluiten',
      cancelled: 'Tafel gesloten',
    },
  },

  queens: {
    challenge: 'Uitdagen voor Queens',
    challenging: 'Daag {player} uit: kies een inzet en een klok. De partij wacht alleen op deze persoon.',
    anyone: 'Liever tegen iedereen spelen',
    tag: 'Eén tegen één',
    board: 'Queens-bord',
    light: 'licht',
    dark: 'donker',
    squareEmpty: '{square}, leeg',
    squarePiece: '{square}, {piece}, {side}',
    squareTarget: '{square}, je stuk kan hierheen',
    pieces: {
      king: 'koning',
      queen: 'dame',
      rook: 'toren',
      bishop: 'loper',
      knight: 'paard',
      pawn: 'pion',
    },
    you: 'Jij',
    winner: 'Winnaar',
    notSetUp: 'Queens is op dit netwerk nog niet open.',
    paused: 'Nieuwe partijen zijn gepauzeerd. Lopende partijen worden uitgespeeld.',
    connect: 'Koppel een wallet om te spelen. Iedereen kan meekijken.',
    yours: 'Jouw partijen',
    modes: 'Kies een inzet en een klok',
    mode: '{amount} · {minutes} min',
    minutes: '{n} min elk',
    someoneWaits: 'Er wacht een speler',
    openOne: 'Partij openen',
    fee: 'De winnaar krijgt beide inzetten min een huiscommissie van {percent}%. Bij remise krijgt elke speler zijn inzet terug, zonder commissie.',
    live: 'Wordt nu gespeeld',
    noLive: 'Er wordt op dit moment geen partij gespeeld.',
    recent: 'Pas afgelopen',
    noRecent: 'In het afgelopen uur is er geen partij geëindigd.',
    howTitle: 'Zo wordt het gespeeld',
    how: {
      deal: 'Elke speler krijgt een koning, één tot drie dames en een joker gedeeld: een paard, een toren, een loper, een pion of niets. De stukken beginnen op willekeurige velden van de twee eigen rijen van elke speler, en er staat niets aangevallen.',
      moves:
        'De stukken bewegen zoals bij schaken. Er is geen rokade, geen en passant en geen dubbele stap voor de pion. Een pion die de overkant bereikt, wordt een dame.',
      first: 'Wie als eerste zet, wordt geloot, en de eerste zet van een partij mag geen schaak geven.',
      win: 'Je wint door schaakmat, als de klok van de andere speler afloopt of als die opgeeft.',
      draw: 'Een partij eindigt in remise door pat, als geen van beide spelers nog een dame, een toren of een pion heeft, als beide spelers het eens worden of na 600 zetten. Een klok die afloopt tegen een speler zonder dame, toren of pion is ook remise.',
      clock:
        'Elke speler heeft één, drie of vijf minuten voor de hele partij. Je klok loopt zolang jij aan zet bent. De eerste start tien seconden na het delen, en de eerste 0,8 seconden van elke zet tellen niet mee.',
      pay: 'Beide spelers zetten hetzelfde in. De winnaar krijgt beide inzetten min de huiscommissie. Bij remise krijgt elke speler zijn inzet terug, zonder commissie.',
      chain:
        'Het programma op Solana deelt uit een blockhash die niemand kent wanneer de tweede speler meedoet, controleert elke zet en beide klokken, en betaalt uit. Een partij blijft na afloop nog een uur on-chain.',
    },
    invited: 'Er wacht een uitdaging op je',
    waiting: 'Wachten op een speler…',
    dealing: 'Aan het delen…',
    inPlay: 'Zet {n}',
    drawn: 'Remise',
    wonBy: '{player} heeft {amount} gewonnen',
    reasons: {
      pending: 'Niet afgelopen',
      checkmate: 'Schaakmat',
      stalemate: 'Pat',
      material: 'Niemand kan nog matzetten',
      agreed: 'Remise overeengekomen',
      time: 'Tijd verstreken',
      resigned: 'Opgave',
      moveCap: 'Zettenlimiet bereikt',
    },
    lobby: 'Alle partijen',
    view3d: '3D-bord',
    viewFlat: 'Plat bord',
    gone: 'Hier is geen partij. Een partij sluit een uur na afloop, en een geannuleerde is meteen weg.',
    stakes: '{amount} elk · {pot} in de partij',
    startsIn: 'De klok start over {n} s',
    yourMove: 'Jij bent aan zet',
    theirMove: 'De ander is aan zet',
    check: 'Schaak',
    sending: 'Je zet wordt verstuurd…',
    styles: {
      label: 'Stukken en bord',
      pieces: 'Stukken',
      board: 'Bord',
      marble: 'Marmer',
      casino: 'Casino',
      simple: 'Eenvoudig',
      wood: 'Hout',
      felt: 'Vilt',
    },
    youWon: 'Je hebt {amount} gewonnen',
    youLost: 'Je hebt {amount} verloren',
    cancel: 'Annuleren en de inzet terugnemen',
    join: 'Meedoen voor {amount}',
    offerDraw: 'Remise aanbieden',
    acceptDraw: 'Remise aannemen',
    drawOffered: 'Remise aangeboden',
    drawOfferedYou: 'De andere speler biedt remise aan. Met een zet wijs je het af.',
    resign: 'Opgeven',
    resignSure: 'Opgeven en de partij verliezen',
    rematch: 'Revanche',
    acceptRematch: 'Revanche aannemen',
    tx: {
      opening: 'Openen van een partij',
      opened: 'Partij open. Wachten op een speler.',
      joining: 'Aanschuiven bij de partij',
      joined: 'Je doet mee. Over een paar seconden wordt er gedeeld.',
      moving: 'Zet',
      offering: 'Remiseaanbod',
      resigning: 'Opgave',
      cancelling: 'Annuleren van de partij',
      lost: '{label}: niet aangekomen. Probeer het opnieuw.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Live tafels',
    table: 'Baccarattafel',
    player: 'Speler',
    banker: 'Bank',
    /** Beside a hand’s total, for screen readers. */
    total: 'Totaal {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'Jij',
    /** What a seat costs each hand. */
    entry: '{amount} per stoel',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Hand {n} van {of}',
    roundOpen: 'Hand {n}',
    /** A table’s creator. */
    by: 'Tafel van {name}',
    back: 'Alle tafels',
    playerWins: 'Speler wint',
    bankerWins: 'Bank wint',
    tie: 'Gelijkspel',
    youWon: 'Je hebt {amount} gewonnen',
    youLost: 'Je hebt {amount} verloren',
    push: 'Gelijkspel: je krijgt {amount} terug',
    waiting: 'Wachten op spelers',
    dealing: 'De stoelen zijn betaald. De kaarten komen over een paar seconden.',
    deal: 'Kaarten delen',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Tik op je kaart om hem om te draaien',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Schuif aan bij {side} voor {amount}',
    freeSeat: 'Vrije stoel',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Nu delen',
    startHint: 'Je kunt delen zodra elke kant een speler heeft.',
    leave: 'Tafel verlaten',
    cancel: 'Tafel beëindigen',
    nextHand: 'Neem een stoel om de volgende hand te openen.',
    over: 'Deze tafel heeft haar handen gespeeld.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'De winnende kant deelt {prize}% van de pot, de maker van de tafel krijgt {royalty}% en het huis {fee}%. Bij gelijkspel gaat elke inleg terug.',
    rules:
      'Het programma deelt elke hand zelf, uit de hash van een Solana-slot dat nog moest komen toen het delen werd vastgelegd: geen server ziet de kaarten eerst. De gewone trekregels van punto banco gelden, en de hand die het dichtst bij 9 komt wint.',
    loading: 'Tafel zoeken…',
    offline: 'Niet verbonden. De tafel komt terug met de verbinding.',
    gone: 'Deze tafel is gesloten.',
    connect: 'Koppel een wallet om te spelen.',
    notSetUp: 'Baccarat is op dit netwerk nog niet open.',
    paused: 'Nieuwe tafels en stoelen zijn gepauzeerd.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Tafels',
      empty: 'Er is geen tafel open. Open de eerste.',
      openOne: 'Tafel openen',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'tegen',
      open: 'Stoelen te koop',
      dealing: 'Delen',
      over: 'Gespeeld',
    },
    /** The form of a new table. */
    terms: {
      title: 'Tafel openen',
      entry: 'Inleg per stoel (chips)',
      minEntry: 'Minstens {amount}',
      format: 'Stoelen: Speler tegen Bank',
      playerSeats: 'Stoelen van de Speler',
      bankerSeats: 'Stoelen van de Bank',
      rounds: 'Handen',
      one: 'Eén hand',
      many: 'Meerdere',
      noLimit: 'Geen limiet',
      seat: 'Jouw stoel',
      hostOnly: 'Alleen hosten',
      submit: 'Tafel openen',
      submitFor: 'Openen en aanschuiven voor {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'In de zaal',
      empty: 'Nog niemand ingelogd.',
      invite: 'Uitnodigen',
      invited: 'Uitgenodigd',
      signIn: 'Log in om hier gezien te worden.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} nodigt je uit aan een tafel',
      terms: '{player} tegen {banker}, {amount} per stoel',
      go: 'Tafel bekijken',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Gespeelde handen',
      empty: 'Nog geen hand.',
    },
    phase: {
      seats: 'Plaatsen',
      deal: 'Delen',
      reveal: 'Omdraaien',
      result: 'Uitslag',
    },
    tx: {
      opening: 'Openen van een tafel',
      opened: 'Je tafel is open',
      joining: 'Aanschuiven aan de tafel',
      joined: 'Je zit aan tafel',
      leaving: 'Verlaten van de tafel',
      left: 'Je inleg is terug',
      starting: 'Starten van de hand',
      started: 'De kaarten komen over een paar seconden',
      cancelling: 'Beëindigen van de tafel',
      cancelled: 'Tafel beëindigd, de inleg is terug',
      dealing: 'Delen van de kaarten',
      dealt: 'De kaarten liggen op tafel',
    },
  },

  player: {
    page: 'Speler',
    yourPage: 'Jouw pagina',
    noProfile: 'Deze wallet heeft nog geen profiel.',
    wins: 'Gewonnen rondes',
    noWins: 'Nog geen winsten.',
    bets: 'Laatste inzetten',
    noBets: 'Geen inzetten om te tonen.',
    record: 'Resultaten',
    latest: 'Laatste spellen',
    outcome: { w: 'Gewonnen', l: 'Verloren', d: 'Gelijk' },
  },

  share: {
    label: 'Delen',
    copied: 'Link gekopieerd',
  },

  leaderboard: {
    title: 'Ranglijst',
    description: 'De spelers die het meest wonnen op S☉Lucky, deze week en aller tijden.',
    week: 'Deze week',
    all: 'Aller tijden',
    game: 'Spel',
    allGames: 'Alle spellen',
    record: 'Gewonnen {w} · Verloren {l} · Gelijk {d}',
    empty: 'Nog geen spellen geteld.',
    failed: 'De ranglijst kon niet worden geladen. Probeer het zo opnieuw.',
    counts:
      'Telt de spellen die de site op Solana ziet eindigen: een loterij- of rouletteronde telt de winnaar, een tafel of een Queens-partij elke speler. Weken beginnen op maandag om 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Iedereen op de site leest mee; spelers met een profiel schrijven.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Ronde {round}',
    winnerTakes: 'De winnaar krijgt {prize}',
    lastDraw: 'Laatste trekking',
    closesIn: 'Sluit over',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Nog geen loten in deze ronde. Kies een getal om er een te krijgen.',
    connect: 'Koppel een wallet om te spelen. Je loten verschijnen hier.',
    missed: 'Mis',
    won: 'Gewonnen',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Ronde {round} is getrokken',
    number: 'Winnend getal',
    youWon: 'Je hebt {amount} gewonnen!',
    winner: 'De winnaar krijgt {amount}',
    see: 'Bekijk de trekking',
    close: 'Sluiten',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Geschiedenis',
    total: 'Totaal',
    games: 'spel | spellen',
    spins: 'draai | draaien',
    waiting: 'Wachten op de trekking',
    settle: 'Afwikkelen',
    settleDay: '{day} afwikkelen',
    anyone:
      'Iedereen kan een afgelopen ronde sluiten, trekken en uitbetalen. Het kost alleen netwerkkosten; het prijzengeld gaat altijd naar de winnaar.',
    winners: 'Winnaars',
    noWinners: 'Nog geen winnaars',
    firstDraw: 'De eerste winnaar verschijnt hier.',
    chart: 'Pot per ronde',
    chartEmpty: 'Nog geen afgeronde rondes.',
    chartLabel:
      'Pot van de laatste ronde; de lijst hieronder bevat elke waarde. | Pot van de laatste {n} rondes; de lijst hieronder bevat elke waarde.',
  },

  status: {
    open: 'Open',
    toClose: 'Wacht op sluiting',
    toDraw: 'Wacht op trekking',
    checking: 'Pogingen controleren',
    unpaid: 'Getrokken, onbetaald',
    paid: 'Uitbetaald',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} daagt je uit voor Queens',
    seeChallenge: 'Bekijk de partij',
    live: 'Live',
    connecting: 'Verbinden',
    offline: 'Offline',
    atTable: '{n} aan tafel',
    picking: '{n} kiest | {n} kiezen',
    you: 'jij',
    joined: 'schoof aan',
    now: 'nu',
    empty: 'De tafel is open. Het volgende lot verschijnt hier zodra het binnenkomt.',
    emptyBets: 'De inzetten zijn open. De volgende verschijnt hier zodra hij binnenkomt.',
    joinedOne: 'Er is een nieuwe speler aan tafel aangeschoven',
    joinedMany: '{n} nieuwe speler is aan tafel aangeschoven | {n} nieuwe spelers zijn aan tafel aangeschoven',
    hereNow: '{n} nu hier',
    locked: '{who} legt {number} vast',
    lockedMany: '{who} legt {n} getallen vast',
    potNow: 'De pot staat nu op {pot} met {n} lot | De pot staat nu op {pot} met {n} loten',
    potBets: 'De pot staat nu op {pot} met {n} inzet | De pot staat nu op {pot} met {n} inzetten',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} is ingelogd',
    signup: '{who} heeft zich net bij S☉Lucky aangesloten',
    won: '{who} heeft {amount} gewonnen',
    wonWith: '{game}, met getal {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Bevestig in je wallet…',
    cancel: 'Annuleren',
    otherWay: 'Op een andere manier proberen',
    abandoned: 'De pagina wacht niet meer op je wallet. Toont de wallet het verzoek nog, wijs het daar dan af.',
    done: '{label}: klaar',
    cancelled: '{label}: geannuleerd',
    failed: '{label} mislukt',
    view: 'Transactie bekijken',
    buying: 'Aankoop van getal {number}',
    bought: 'Getal {number} is van jou. Veel geluk!',
    repin: 'Opnieuw vastleggen van het trekkingsslot voor {day}',
    closing: 'Sluiten van {day}',
    drawing: 'Trekking van {day}',
    paying: 'Uitbetaling aan de winnaar van {day}',
    paid: '{amount} uitbetaald aan de winnaar van {day}',
    settleFailed: 'Kon {day} niet afwikkelen',
    slowSlot: 'Het cluster bereikt het trekkingsslot traag. Probeer het over een minuut opnieuw.',
    noWinner: 'Het winnende lot kon niet worden gevonden.',
  },

  wallet: {
    connect: 'Wallet koppelen',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Aanbevolen',
    title: 'Koppel een wallet',
    description: 'Elke Solana-wallet die de Wallet Standard ondersteunt, werkt.',
    none: 'In deze browser is geen Solana-wallet gevonden. Installeer er een en laad de pagina daarna opnieuw:',
    phone: 'Browsers op je telefoon hebben geen wallet-extensies. Open S☉Lucky in je wallet-app om te koppelen:',
    openIn: 'Openen in {wallet}',
    getApp: 'Nog geen wallet-app? Installeer er een en open S☉Lucky daarin:',
    failed: 'Kon {wallet} niet koppelen',
    noAccount:
      '{wallet} heeft geen Solana-account gedeeld. Voeg in {wallet} een Solana-account toe of kies er een, en koppel dan opnieuw.',
    copied: 'Adres gekopieerd',
    balance: 'Saldo',
    ticketsLeft: 'nog {n} lot | nog {n} loten',
    needMore: 'meer SOL nodig om te spelen',
    numbers: 'Jouw getallen in deze ronde',
    copy: 'Adres kopiëren',
    explorer: 'Explorer',
    play: 'Spelen',
    disconnect: 'Ontkoppelen',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Schuif aan',
      signin: 'Welkom terug',
      edit: 'Je profiel',
    },
    body: 'Kies een naam, een gezicht en een vlag. Iedereen op S☉Lucky ziet ze als je inlogt, inzet en wint.',
    signinBody: 'Onderteken een bericht met je wallet om op dit apparaat in te loggen als {name}.',
    name: 'Gebruikersnaam',
    namePlaceholder: 'geluks_piraat',
    nameHint: '3 tot 15 letters, cijfers of _',
    nameTaken: 'Iemand heeft die naam al.',
    reroll: 'Nieuw gezicht',
    upload: 'Uploaden',
    badImage: 'Die afbeelding kon niet worden gebruikt. Probeer een andere.',
    flag: 'Je vlag',
    adult: 'Ik ben 18 jaar of ouder',
    signNote:
      'Je wallet vraagt je een bericht te ondertekenen: geen transactie, geen kosten. Zo blijf je 30 dagen ingelogd op dit apparaat.',
    join: 'Ondertekenen & meedoen',
    signIn: 'Inloggen',
    save: 'Opslaan',
    later: 'Niet nu',
    minting: '{name} wordt gemint',
    mintNote:
      'Je wallet keurt eerst een transactie goed die deze gebruikersnaam op Solana aan hem mint: jij betaalt de rent van het account en de netwerkkosten.',
    failed: 'Je profiel is niet opgeslagen',
    /** In the wallet menu. */
    edit: 'Profiel bewerken',
    create: 'Profiel maken',
  },

  round: {
    title: 'Ronde {day}',
    back: 'Terug naar het spel',
    notDate:
      'Dit is geen ronde van dit spel. Dagelijkse rondes heten YYYY-MM-DD, uurrondes YYYY-MM-DDTHH, rouletterondes YYYY-MM-DDTHH:MM, en rondes van Raad het getal heten naar hun nummer.',
    pruned: 'Deze ronde staat niet meer on-chain',
    prunedHint:
      'Het account van een rouletteronde wordt een uur na het einde van de ronde gesloten, en de rent ervan gaat terug naar de kassa; een ronde waarin niemand speelde, heeft er nooit een gehad. De trekking ervan blijft in de transactiegeschiedenis van het programma staan.',
    kicker: 'Ronde',
    nobody: 'Niemand speelde in deze ronde',
    beFirst: 'Koop in deze ronde als eerste een lot.',
    onlyExists: 'Een ronde bestaat pas zodra het eerste lot ervan is verkocht.',
    pot: 'Pot',
    usd: '{usd} tegen de koers van vandaag',
    winner: 'Winnaar',
    won: '{payout} gewonnen · commissie {fee}',
    unpaid: 'Nog niet uitbetaald',
    anyone: 'Iedereen kan deze ronde afronden. Het kost alleen netwerkkosten.',
    settle: 'Deze ronde afwikkelen',
    sold: 'Verkochte loten',
    price: 'Lotprijs',
    minBet: 'Minimale inzet',
    fee: 'Huiscommissie',
    slot: 'Vastgelegd slot',
    check: 'Controleer de trekking',
    formula: 'willekeur = sha256(entropie ‖ slothash ‖ trekkingsslot ‖ rondeadres)',
    recompute: 'Narekenen in mijn browser',
    entropy: 'Entropie (elke aankoop, op volgorde gehasht)',
    slotHash: 'Slothash van slot {slot} (door het programma gelezen uit de sysvar SlotHashes)',
    randomness: 'Willekeur',
    winning: 'Winnend lot',
    winningFormula: 'eerste 8 bytes als u64 mod {count} = {drawn}; het dichtstbijzijnde lot heeft {number}',
    winningFormulaRoulette: 'eerste 8 bytes als u64 mod {count} = {drawn}; het balletje stopte op {number}',
    ball: 'Het balletje stopte op',
    guessFormula:
      'eerste 8 bytes als u64 mod {left} (getallen die nog niet geprobeerd zijn) = {r}, onder {batch} (pogingen in de controle): aankoop #{index} vond het getal',
    ok: 'De trekking klopt.',
    mismatch: 'Geen overeenkomst: het opgeslagen resultaat past niet bij de invoer.',
    got: 'Je browser kwam uit op {hash}… en getal {number}.',
    tickets: 'Loten',
    ticketsHint:
      'Loten die hun eigenaars na de uitbetaling hebben gesloten, staan hier niet meer; de ronde houdt de totalen bij.',
    noTickets: 'Geen open loten meer voor deze ronde.',
    account: 'Rondeaccount {address} · {day}',
  },

  country: {
    private: 'Piraat',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Fout {code}',
    title: 'Hier geen geluk',
    body: 'Onze gelukskat zwaaide en zwaaide, maar deze pagina kwam nooit opdagen.',
    brokenTitle: 'Er ging iets kapot',
    brokenBody: 'De gelukskat heeft iets van tafel gegooid. Probeer het zo nog eens.',
    home: 'Breng me naar de start',
    retry: 'Opnieuw proberen',
    pet: 'Aai de gelukskat',
    quips: {
      look: 'Miauw? Ik heb onder elke munt gekeken. Niets.',
      wheel: '{code} staat niet eens op het wiel. Het stopt bij 99.',
      wave: 'Ik zwaai voor geluk, niet voor verloren pagina’s.',
      fetch: 'Ik zou hem voor je halen, maar ik haal alleen munten.',
      bag: 'Ook niet in mijn geluksbuidel.',
      again: 'Aai me nog eens. De pagina komt er niet door terug, maar het is fijn.',
      jackpot: 'Jackpot! Aan aaitjes, helaas. De pagina is nog steeds weg.',
    },
  },

  errors: {
    rejected: 'Je hebt het verzoek in je wallet geannuleerd.',
    taken: 'Iemand heeft dit getal in deze ronde al. Kies een ander.',
    funds: 'Niet genoeg SOL in de wallet.',
    noSol: 'Deze wallet heeft nog geen SOL op dit netwerk. Zet er wat op en probeer het dan opnieuw.',
    wrongCluster:
      'Je wallet heeft de transactie naar een ander netwerk gestuurd. Zet hem op {network} en probeer het dan opnieuw.',
    notSetUp: 'Dit spel is op dit netwerk nog niet ingesteld.',
    outdated: 'De app is verouderd. Herlaad de pagina en probeer het dan opnieuw.',
    expired:
      'De transactie is verlopen voordat ze werd bevestigd. Bekijk de activiteit van je wallet voordat je het opnieuw probeert.',
    walletFailed:
      'Je wallet meldde „Unexpected error” en heeft niet ondertekend. Sluit het venster, vergrendel en ontgrendel de wallet of herstart de extensie, en probeer het dan opnieuw.',
    walletNetwork:
      'Zorg dat je wallet op {network} staat (in Phantom: Settings → Developer Settings → Testnet Mode), of probeer een andere wallet.',
    rateLimited: 'Het RPC-endpoint beperkt het aantal verzoeken (HTTP 429). Wacht een minuut en probeer het opnieuw.',
    rpcHttp: 'Het RPC-endpoint antwoordde met HTTP-fout {status}.',
    unknown: 'Er is iets misgegaan.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Alleen de authority kan dit doen.',
      invalidTicketPrice: 'De lotprijs moet minstens 10 chips zijn.',
      feeTooHigh: 'De commissie ligt boven het maximum van 20%.',
      invalidMaxNumber: 'Het hoogste getal moet groter zijn dan nul.',
      paused: 'De verkoop van loten is gepauzeerd.',
      wrongRound: 'Loten kunnen alleen worden gekocht voor de ronde die in de verkoop is.',
      numberOutOfRange: 'Het getal valt buiten het bereik.',
      invalidCountry: 'Het land moet een ISO 3166-1 alpha-2-code in hoofdletters zijn.',
      roundNotOpen: 'De ronde is niet open.',
      roundNotOver: 'De ronde is nog niet afgelopen.',
      roundAlreadyDrawn: 'De ronde is al getrokken.',
      drawStillPossible: 'Het vastgelegde slot kan nog worden getrokken.',
      roundNotClosed: 'De ronde is niet gesloten.',
      targetSlotNotReached: 'Het vastgelegde slot is nog niet bereikt.',
      randomnessUnavailable:
        'De hash van het vastgelegde slot is nog niet leesbaar; probeer het zo opnieuw, of sluit de ronde opnieuw zodra die is verlopen.',
      roundNotDrawn: 'De ronde is nog niet getrokken.',
      notWinningTicket: 'Dit is niet het winnende lot.',
      roundNotSettled: 'De ronde is nog niet afgewikkeld.',
      overflow: 'Rekenkundige overloop.',
      priceChanged: 'De lotprijs is hoger dan de prijs die je hebt geaccepteerd.',
      roundFull: 'Deze ronde heeft alle loten verkocht die ze kan bevatten.',
      nothingToCheck: 'Er zijn geen nieuwe pogingen om te controleren.',
      batchSealed: 'De laatste pogingen worden gecontroleerd; probeer het over een paar seconden opnieuw.',
      invalidGame: 'Onbekend spel.',
      ticketsMismatch: 'Geef één lotaccount per getal op, en minstens één getal.',
      wrongTicketAccount: 'Een lotaccount komt niet overeen met zijn getal.',
      allTaken: 'Alle getallen waren al bezet. Kies andere.',
      notSessionKey: 'De sleutel van deze browser kan niet met deze chips spelen: keur hem opnieuw goed met je wallet.',
      sessionExpired:
        'De toestemming van deze browser om met je chips te spelen is afgelopen: je wallet verlengt die bij je volgende inzet.',
      invalidSessionExpiry: 'Een browser kan hoogstens 30 dagen met je chips spelen.',
      notPrunable: 'Alleen rouletterondes kunnen worden opgeruimd.',
      pruneTooEarly: 'Een ronde blijft na het einde ervan nog een uur on-chain.',
      invalidBet: 'Een inzet heeft getallen van 0 tot 99 nodig en een bedrag op elk getal.',
      betTooLow: 'De inzet ligt onder het minimum van de tafel.',
      notWinningBet: 'Dit is geen winnende inzet.',
      betWon: 'Deze inzet heeft gewonnen: hij wordt uitbetaald, niet gesloten.',
      stakeTooLow: 'De inzet ligt onder het minimum van de tafel.',
      tableNotOpen: 'Deze tafel is niet meer open.',
      seatTaken: 'Die stoel is net bezet. Kies een andere.',
      tableStarted: 'De tafel is begonnen: de stoelen zijn gesloten.',
      alreadySeated: 'Je zit al aan deze tafel.',
      tableNotJoined: 'Deze tafel wacht niet op het delen.',
      tableNotDealt: 'Aan deze tafel is nog niet gedeeld.',
      ownTable: 'Je kunt niet meedoen aan je eigen tafel.',
      tableChanged: 'De tafel is veranderd: de inzet of kant is niet wat je accepteerde.',
      tableCloseTooEarly: 'Een tafel blijft na het delen nog een uur on-chain.',
      invalidMode: 'Die inzet of klok bestaat niet.',
      matchNotWaiting: 'Deze partij wacht niet meer op een speler.',
      matchExpired: 'Niemand hield deze partij wachtend. De inzet gaat terug naar de speler die haar opende.',
      matchStillWaiting: 'Deze partij wacht nog op een speler.',
      matchChanged: 'De partij is veranderd: de inzet, commissie of klok is niet wat je hebt geaccepteerd.',
      ownMatch: 'Je kunt niet tegen jezelf spelen.',
      notInvited: 'Deze partij is voor een andere speler gereserveerd.',
      matchNotDealing: 'Deze partij wacht niet op het delen.',
      matchNotPlaying: 'Deze partij wordt niet gespeeld.',
      notInMatch: 'Je speelt niet mee in deze partij.',
      notYourTurn: 'Je bent niet aan zet.',
      staleMove: 'Het bord was al verder toen deze zet aankwam.',
      illegalMove: 'Die zet is niet toegestaan.',
      outOfTime: 'Je klok is afgelopen.',
      clockRunning: 'De klok is niet afgelopen.',
      matchNotOver: 'Deze partij is niet afgelopen.',
      matchNotSettled: 'Deze partij is nog niet uitbetaald.',
      matchCloseTooEarly: 'Een partij blijft na afloop nog een uur on-chain.',

      notEnoughChips: 'Niet genoeg chips: koop er meer bij de kassa.',
      wrongPurse: 'Deze chips zijn van een andere speler.',
      cashierLow: 'De kassa kan dit nu niet uitbetalen. Probeer een kleiner bedrag, of probeer het later opnieuw.',
      chestNotOnSale: 'Die kist is nu niet te koop.',
      badPrice: 'Dat is niet de SOL/USD-koers van Pyth.',
      priceStale: 'De SOL-koers is te oud: probeer het over een paar seconden opnieuw.',
      priceUncertain: 'De SOL-koers is nu te onzeker: probeer het zo opnieuw.',
    },
  },

  legal: {
    kicker: 'Juridisch',
    updated: 'Laatst bijgewerkt op {date}',
    onThisPage: 'Op deze pagina',
    others: 'Andere juridische documenten',
    translated:
      'Deze pagina is een vertaling van het Engelse origineel. Als ze van elkaar verschillen, geldt de Engelse versie.',
    readEnglish: 'Lees het in het Engels',
    repository: 'broncoderepository',

    pages: {
      notice: {
        label: 'Juridische informatie',
        description: 'Wie S☉Lucky beheert, hoe je ons bereikt en welke documenten van toepassing zijn.',
      },
      terms: {
        label: 'Gebruiksvoorwaarden',
        description: 'De regels voor het gebruik van de site en het spelen, en wat het programma wel en niet belooft.',
      },
      privacy: {
        label: 'Privacybeleid',
        description: 'Wat openbaar is op Solana, wat onze servers zien en wat we nooit verzamelen.',
      },
      cookies: {
        label: 'Cookies & opslag',
        description: 'Geen cookies, geen trackers: de instellingen die de app in je browser bewaart.',
      },
      play: {
        label: 'Verantwoord spelen',
        description: 'Hoe de kansen werken, en waar je hulp krijgt als spelen niet meer leuk is.',
      },
    },

    notice: {
      description: 'Wie S☉Lucky beheert, hoe je ons bereikt en welke documenten gelden als je het gebruikt.',
      operator: {
        title: 'Wie S☉Lucky beheert',
        body: 'S☉Lucky wordt gemaakt en beheerd door {operator}. Je bereikt ons per e-mail op {email} en leest meer over ons op {site}.',
      },
      software: {
        title: 'Het programma en de site',
        intro: 'S☉Lucky bestaat uit twee delen:',
        program:
          '{name}, een Solana-programma dat de loten verkoopt, de pot van elke dag bewaart en de winnaar uitbetaalt. Deze site gebruikt het programma op {address} op Solana {cluster}. Iedereen kan het rechtstreeks gebruiken, zonder deze site.',
        programName: 'Het programma',
        site: '{name}, die de openbare gegevens van het programma toont en je helpt transacties te versturen vanuit je eigen wallet, of vanuit de sleutel die je wallet hem in je browser laat bewaren om met je chips te spelen. Onze servers bewaren nooit je sleutels of je SOL.',
        siteName: 'Deze site',
      },
      documents: {
        title: 'Documenten',
        intro: 'Wie de site gebruikt, aanvaardt deze documenten:',
      },
      security: {
        title: 'Een beveiligingsprobleem melden',
        body: 'Open alsjeblieft geen openbare issue. Mail naar {email} met als onderwerp {subject}, en test nooit met het geld van andere spelers: gebruik devnet of een lokale validator. Het beveiligingsbeleid, {file} in de {repository}, legt uit wat je moet vermelden en wat binnen de scope valt.',
      },
      license: {
        title: 'Opensourcelicentie',
        body: 'Het programma, de app en de beheerscripts zijn open source onder de MIT-licentie ({file} in de {repository}), © {years} {operator}. De licentie geldt voor de code; de {terms} gelden voor het gebruik van deze site.',
      },
    },

    terms: {
      description: 'De regels voor het gebruik van S☉Lucky, en wat het programma ervan wel en niet belooft.',
      agreement: {
        title: 'Deze voorwaarden',
        p1: 'Deze voorwaarden gelden als je de website en app van S☉Lucky gebruikt, beheerd door {operator} (“wij”, “ons”). Door ze te gebruiken, aanvaard je deze voorwaarden, samen met het {privacy} en de pagina {cookies}. Als je ze niet aanvaardt, gebruik de site dan niet.',
        p2: 'Het spel zelf is een Solana-programma: opensourcesoftware die op het Solana-netwerk draait, niet op onze servers. De site is één manier om het te gebruiken; iedereen kan het programma ook rechtstreeks gebruiken.',
      },
      eligibility: {
        title: 'Wie mag spelen',
        age: 'Je moet 18 jaar of ouder zijn.',
        legal:
          'Je mag alleen spelen waar loterijen en online kansspelen voor jou legaal zijn. Dat controleren is jouw verantwoordelijkheid; wij controleren niet waar je bent.',
        own: 'Speel niet voor iemand anders, en niet met SOL die niet van jou is.',
      },
      money: {
        title: 'Test-SOL en echte SOL',
        test: 'Deze site draait op {cluster}. Chips kosten test-SOL, dat gratis is via een faucet en geen waarde heeft: het kan niet worden ingewisseld voor echt geld, en chips en alles wat je ermee wint ook niet.',
        real: 'Deze site draait op {cluster}. Chips kosten echte SOL en je verkoopt ze terug voor echte SOL.',
      },
      rounds: {
        title: 'Hoe een ronde werkt',
        intro: 'Het programma dwingt deze regels af; de site toont ze alleen:',
        day: 'S☉Lucky heeft vier spellen. Bij de roulette loopt er één ronde per UTC-minuut; in de dagelijkse loterij één per UTC-dag, van 00:00 UTC tot de volgende middernacht; in de uurloterij één per UTC-uur. Bij Raad het getal heeft een ronde geen eindtijd: ze loopt tot een poging het getal ervan vindt.',
        number:
          'Een lot is één getal, van 0 tot het hoogste getal dat in de configuratie van het programma is ingesteld, of van 0 tot 99 bij de roulette. Elk getal kan per ronde door één lot worden bezet.',
        price:
          'Elk spel heeft een eigen lotprijs en huiscommissie. Die worden, samen met het hoogste getal, overgenomen wanneer een ronde opent, en liggen voor die ronde vast. De commissie kan nooit meer zijn dan 20% van de pot. Als je koopt, betaal je nooit meer dan de prijs die je te zien kreeg.',
        pot: 'De prijs van elk lot gaat naar de pot van de ronde, in chips geteld in het eigen account van de ronde op Solana. In de loterijen wordt een willekeurig getal van 0 tot het hoogste getal getrokken en wint het lot dat er het dichtst bij ligt; bij een gelijkspel wint het laagste getal. Bij de roulette zetten spelers tegen de bank van de exploitant de bedragen in die ze zelf kiezen op de getallen 0 tot 99; er wordt een willekeurig getal van 0 tot 99 getrokken, en elke inzet die dat getal dekt, wint zijn inzet maal 100 gedeeld door het aantal getallen dat hij dekt, min het huisvoordeel dat in het account van het spel is vastgelegd, naar beneden afgerond. De bank neemt geen inzet aan waardoor wat ze verschuldigd kan zijn meer dan een tiende van haar chips zou worden. 1% van elke inzet gaat naar de jackpot van de roulette. Bij Raad het getal worden nieuwe pogingen in groepen gecontroleerd: een groep bevat het getal met een kans van zijn pogingen gedeeld door de getallen die nog niet geprobeerd zijn, dezelfde kans als bij een getal dat bij de opening van de ronde werd verborgen.',
        draw: 'Zodra een loterijronde is afgelopen, of zodra er nieuwe pogingen op een controle wachten, kan iedereen de ronde sluiten, trekken en uitbetalen. De eigenaar van het winnende lot ontvangt 80% van de pot, het huis houdt zijn commissie, en de rest blijft in het programma om in de volgende ronde van het spel te worden getrokken. Bij de roulette betaalt de bank elke winnende inzet zijn winst uit, met hetzelfde aandeel bonuschips als de inzet, en houdt ze de verloren inzetten. Een roulettetrekking die een winst uitbetaalt, raakt de jackpot met één kans op 1.440; de winnende inzetten van een trekking die hem raakt, delen 90% van de jackpot naar verhouding van hun winst, en 10% blijft erin.',
        rent: 'De kassa krijgt de rent van de accounts van de spellen terug wanneer ze sluiten: loten en inzetten zodra hun ronde is uitbetaald, een rouletteronde een uur na het einde ervan. Het account van een loterijronde blijft voorgoed op Solana staan, als openbare registratie van de ronde.',
        queens:
          'Queens wordt gespeeld tussen twee spelers, niet in rondes. Beiden zetten dezelfde inleg in chips in, en die inzet wordt vastgehouden door het eigen account van de partij op Solana. Het programma deelt elke speler een koning, één tot drie dames en een joker uit een blockhash die niemand kent wanneer de tweede speler meedoet, controleert elke zet en beide klokken, en betaalt uit: de winnaar ontvangt beide inzetten min de huiscommissie, en bij remise krijgt elke speler zijn inzet terug, zonder commissie. Een speler van wie de klok afloopt, verliest, tenzij de andere speler geen dame, toren of pion meer heeft; dan is het remise. Een partij waaraan niemand meedeed, geeft de inzet terug aan de speler die haar opende.',
      },
      wallet: {
        title: 'Je wallet en transacties',
        own: 'Je speelt met je eigen wallet. Wij bewaren nooit je sleutels. Je chips worden door het programma voor je wallet bewaard: alleen je wallet kan ze kopen of verkopen, en wij kunnen ze niet verplaatsen.',
        sign: 'Je ondertekent elke transactie zelf, of met de sleutel die je wallet je browser laat bewaren, en betaalt de netwerkkosten van Solana. Bevestigde transacties zijn definitief: we kunnen ze niet annuleren, terugdraaien of terugbetalen.',
        public:
          'Het getal van een lot, het adres van de eigenaar en de landvlag die je ervoor kiest, zijn voorgoed openbaar op Solana. Het {privacy} legt uit wat dat betekent.',
        keys: 'Bewaar de sleutels van je wallet veilig. Niemand, ook wij niet, kan ze voor je herstellen.',
      },
      operator: {
        title: 'Wat de beheerder wel en niet kan',
        intro: 'De configuratie van het programma heeft een authority, die:',
        price:
          'per spel de lotprijs (minstens 10 chips) en de huiscommissie (hoogstens 20%) kan wijzigen, met ingang van de volgende ronde van dat spel die opent;',
        pause:
          'nieuwe rondes en de verkoop van kisten kan pauzeren en hervatten. Een pauze voorkomt dat nieuwe rondes openen en dat kisten worden verkocht: een ronde die al loopt, blijft verkopen tot ze afloopt, elke ronde kan nog steeds worden getrokken en uitbetaald, en chips kunnen nog steeds worden terugverkocht;',
        other: 'de treasury, het hoogste getal en de authority zelf kan wijzigen.',
        cannot:
          'De code van het programma staat de authority, of wie dan ook, niet toe chips uit de pot van een ronde te halen of ze ergens anders bij te schrijven dan bij de winnaars ervan, de huiscommissie, de bank van het huis en de volgende ronde of jackpot van het spel, meer te nemen dan de commissie, de chips van een speler te verplaatsen, of een koper meer te rekenen dan de prijs die hij te zien kreeg.',
        upgrade:
          'Het programma is upgradebaar: wie de upgrade-authority ervan heeft, zou andere code kunnen deployen, dus je vertrouwt die persoon totdat het programma onveranderlijk wordt gemaakt of aan een multisig wordt overgedragen. De broncode van elke versie is openbaar, en een gedeployd programma kan daartegen worden gecontroleerd, zoals de sectie “Verifiable builds” in de README uitlegt.',

        cashier:
          'de kisten die te koop zijn kan kiezen, en SOL van de kassa naar de treasury kan verplaatsen. Niets on-chain beperkt dit tot de SOL die de chips in het spel niet nodig hebben, dus het terugverkopen van chips hangt ervan af dat de beheerder de kassa gevuld houdt;',
      },
      risks: {
        title: 'Risico’s',
        intro: 'Door te spelen aanvaard je dat:',
        bugs: 'software bugs kan bevatten, ook het programma, de app en je wallet, en een bug je je chips of je SOL kan kosten;',
        network:
          'Solana of het RPC-endpoint dat de site gebruikt traag, overbelast of offline kan zijn, en een transactie kan mislukken of pas aankomen nadat een ronde is gesloten;',
        draw: 'de trekking de hash gebruikt van een Solana-slot dat niemand kent als een ronde sluit of een groep pogingen wordt verzegeld. Spelers kunnen die niet voorspellen, maar de validator die dat slot produceert, zou hem kunnen beïnvloeden, en wie een ronde sluit, zou een ongunstige trekking kunnen tegenhouden totdat dat slot niet meer kan worden gelezen. Het is geen oracle voor verifieerbare willekeur;',
        site: 'de site op elk moment onbereikbaar kan zijn. Het programma, en je loten, blijven zonder de site werken;',
        law: 'wetten over loterijen en cryptoactiva per land verschillen en kunnen veranderen.',
      },
      use: {
        title: 'Eerlijk gebruik van de site',
        body: 'Val de site of de servers ervan niet aan en overbelast ze niet, probeer hun limieten niet te omzeilen, hinder andere spelers niet en gebruik de site niet om de wet te overtreden. We kunnen iedereen die dat doet de toegang ontzeggen.',
      },
      liability: {
        title: 'Geen garantie',
        body: 'De site en het programma worden geleverd “zoals ze zijn”, zonder enige garantie. Voor zover de wet het toestaat, zijn wij niet aansprakelijk voor enig verlies dat voortkomt uit het gebruik ervan, waaronder verloren loten, mislukte of vertraagde transacties, bugs, netwerkproblemen of een trekking die je oneerlijk vindt. Niets in deze voorwaarden beperkt een aansprakelijkheid die we volgens de wet niet mogen beperken.',
      },
      openSource: {
        title: 'Open source',
        body: 'Het programma, de app en de beheerscripts zijn open source onder de MIT-licentie: zie de {repository}. Die licentie geldt voor de code; deze voorwaarden gelden voor het gebruik van deze site.',
      },
      changes: {
        title: 'Wijzigingen',
        body: 'We kunnen deze voorwaarden bijwerken. De datum bovenaan toont de laatste wijziging, en de versie die hier staat, geldt vanaf die datum.',
      },
      contact: {
        title: 'Contact',
        body: 'Vragen over deze voorwaarden: {email}.',
      },

      chips: {
        title: 'Chips',
        value:
          'Elk spel wordt gespeeld met chips, geteld in een account dat het programma voor je wallet bijhoudt. 100 chips zijn één Amerikaanse dollar waard: een kist is geprijsd in dollars en wordt betaald in SOL tegen de SOL/USD-koers van Pyth, genomen aan de onderkant van het betrouwbaarheidsinterval. Het programma weigert een koers die ouder is dan twee minuten of onzekerder dan 2%.',
        bonus:
          'De grotere kisten komen met bonuschips: 10% bij de kist van 1.000, 20% bij die van 10.000, 30% bij die van 100.000, 40% bij die van 1.000.000 en 50% bij die van 10.000.000, die alleen te koop is wanneer de beheerder hem openstelt. Bonuschips worden op de roulette en in de loterijen vóór je andere chips uitgegeven, kunnen niet worden ingezet aan de tafels of in Queens, en kunnen niet worden verkocht. Een pot met bonuschips betaalt zijn winnaars bonus uit in dezelfde verhouding, naar boven afgerond.',
        sell: 'Je kunt chips op elk moment terugverkopen, ook als de spellen gepauzeerd zijn, voor SOL tegen de koers van Pyth genomen aan de bovenkant van het betrouwbaarheidsinterval, min de commissie van 10% van de kassa, zolang de kassa genoeg SOL heeft om te betalen.',
        key: 'Je wallet kan een sleutel die in je browser wordt bewaard tot 30 dagen met je chips laten spelen, zodat je bij het spelen niet in je wallet hoeft te bevestigen, en geeft die sleutel een beetje SOL voor netwerkkosten. De sleutel kan je chips alleen inzetten in de spellen: chips kopen en verkopen gaat altijd via je wallet.',
        rent: 'Je eerste aankoop betaalt de rent van het account dat je chips bevat. De kassa betaalt de rent van elk ander account dat de spellen openen.',
      },
    },

    privacy: {
      description: 'Wat openbaar is op Solana, wat onze servers zien en wat we nooit verzamelen.',
      summary: {
        title: 'In het kort',
        account: 'Er is geen account, e-mail of registratie. Je speelt met een wallet.',
        cookies: 'De site plaatst geen cookies en laadt geen analytics, advertenties of trackers.',
        database: 'We bewaren alleen wat deze pagina noemt, en we verkopen of delen geen gegevens over jou.',
        public: 'Je loten zijn openbaar op Solana, en dat is zo bedoeld: daardoor kan iedereen het spel controleren.',
        controller: '{operator} beheert de site en is verantwoordelijk voor de gegevens die hij verwerkt.',
      },
      onChain: {
        title: 'Wat openbaar is op Solana',
        intro: 'Als je een lot koopt, leggen de transactie en het account van het lot openbaar vast:',
        address: 'je walletadres, en de transacties die het ondertekent;',
        number: 'het getal dat je koos, de ronde en het tijdstip van aankoop;',
        flag: 'de landvlag die je voor het lot koos, of geen als je de 🏴‍☠️ piratenvlag houdt.',
        ledger:
          'Wanneer een ronde wordt getrokken, legt het account ervan ook het adres van de winnaar vast, het winnende getal en de vlag daarvan, en de uitbetaling. Je chips worden geteld in een account waarvan het adres is afgeleid van dat van je wallet, dus iedereen kan zien hoeveel je er hebt. Solana is een openbaar grootboek: iedereen kan deze gegevens lezen, veel mensen bewaren er kopieën van, en ze blijven er voorgoed staan. Een lot sluiten verwijdert het account ervan, maar de transacties die het aanmaakten en sloten, blijven in het grootboek. Wij noch iemand anders kan dat wijzigen of verwijderen.',
        link: 'Een walletadres is niet je naam, maar het kan aan jou worden gekoppeld, bijvoorbeeld via een exchange die je hebt gebruikt. Gebruik een aparte wallet als je je spelen gescheiden wilt houden van de rest van je activiteit.',
      },
      servers: {
        title: 'Wat onze servers zien',
        visit: 'Elk bezoek',
        visitBody:
          'De site wordt gehost bij Cloudflare. Zoals elke website ontvangt hij je IP-adres, de user agent van je browser en de pagina’s die je opvraagt, om ze te leveren en de site te beschermen tegen misbruik. Cloudflare bewaart operationele logs voor beperkte tijd onder zijn {policy}. Wij gebruiken ze alleen om de site te laten draaien en te repareren.',
        policy: 'eigen privacybeleid',
        live: 'De live tafel',
        liveBody:
          'Zolang de site open is, houdt je browser een verbinding met onze server, zodat iedereen kan zien wie er is en wat er gebeurt. Iedereen op de site ziet een willekeurige id alleen voor die verbinding, de vlag die je koos (🏴‍☠️ als je de piratenvlag houdt), of je een getal aan het invoeren bent, nooit het getal zelf, en dat je net loten hebt gekocht in een spel. Als je koopt, stuurt je pagina ook de ronde en je getallen mee: onze server leest die loten op Solana en toont iedereen je profielnaam en -afbeelding, of zonder profiel je ingekorte walletadres, met je getallen en de pot. Prijzen die onze server uitbetaalt, worden op dezelfde manier getoond. Als je bent ingelogd, ziet iedereen ook je naam en afbeelding wanneer je binnenkomt. Niets over de verbinding wordt opgeslagen of bewaard nadat die is gesloten.',
        profile: 'Je profiel',
        profileBody:
          'Als je een profiel maakt, slaat onze server het op onder je walletadres: je gebruikersnaam, je vlag, je afbeelding (een gegenereerde, of de afbeelding die je uploadt, verkleind tot 64 pixels), en wanneer je bevestigde dat je 18 jaar of ouder bent. Het is openbaar: iedereen kan het opzoeken met je adres, en iedereen op de site ziet het naast je inzetten en winsten. Om in te loggen ondertekent je wallet een bericht met de naam van deze site, je adres, je 18+-bevestiging en een vervaldatum 30 dagen later. Je browser bewaart die handtekening en stuurt die mee als je de site bezoekt; onze server controleert hem en slaat hem niet op. Je kunt je profiel op elk moment wijzigen; mail naar {email} om het te laten verwijderen.',
        leaderboard: 'De ranglijst',
        leaderboardBody:
          'Onze server telt per walletadres de spellen die hij op Solana ziet eindigen: winst, verlies, gelijkspel en wat elke winst uitbetaalde, in totaal, deze week en per spel, plus de laatste 50 spellen van elke wallet. Een loterij- of rouletteronde telt alleen de winnaar; een tafel of een Queens-partij telt elke speler. Alles komt uit openbare Solana-gegevens en is ook openbaar, op de ranglijst en op de pagina van elke speler. Mail naar {email} om je resultaten te laten verwijderen.',
        chat: 'Chats',
        chatBody:
          'Als je schrijft in de chat van een tafel of in de chat van de site, bewaart onze server je regel met je walletadres en de tijd, tussen de laatste 50 regels van die chat, en iedereen op de site ziet hem met je profielnaam en afbeelding. De beheerder kan regels verwijderen en een wallet die de regels overtreedt blokkeren: een geblokkeerde wallet kan niet meer schrijven, niemand uitnodigen en zijn profiel niet wijzigen, en zijn regels verdwijnen uit de chat van de site.',
        reportBody:
          'Als je een chatregel meldt, bewaart onze server je walletadres met de regel, het adres van de schrijver en de tijd, tussen de laatste 200 meldingen, zodat de beheerder ze leest.',
        price: 'De SOL-koers',
        priceBody:
          'Om de SOL in je wallet in dollars te tonen, haalt onze server de SOL-koers op bij Coinbase, of bij CoinGecko als Coinbase niet antwoordt, en slaat die een minuut in de cache op. Deze verzoeken komen van onze server en bevatten niets over jou. De prijzen van de kassa komen uit het koersaccount van Pyth op Solana, dat de app net als de spellen uitleest.',
        push: 'Meldingen van trekkingen',
        pushBody:
          'Als je meldingen voor een spel aanzet, geeft je browser onze server een push-abonnement: een adres bij de pushdienst van je browser (van Google, Mozilla, Apple of Microsoft, afhankelijk van de browser) en de sleutels om berichten ervoor te versleutelen. We bewaren het met je taal en de spellen die je koos, en verder niets: geen walletadres, geen IP-adres. Als een ronde van een van die spellen gewonnen is, stuurt onze server de uitslag versleuteld via die pushdienst, die hem onder zijn eigen beleid bij je browser bezorgt. Meldingen uitzetten verwijdert het abonnement, en we verwijderen het ook als de pushdienst laat weten dat het niet meer bestaat.',
        pushTablesBody:
          'Als je ook meldingen van je tafels en partijen aanzet, waarvoor je moet inloggen, bewaren we het abonnement ook onder je walletadres, zodat je tafels en partijen je kunnen bereiken: je zet, een tafel die begint, een uitbetaalde prijs, een uitnodiging of een uitdaging. Zet je ze uit, dan verwijderen we het adres.',
      },
      thirdParties: {
        title: 'Diensten die je browser gebruikt',
        rpc: '{name}, waar de app het spel van leest en waarlangs ze je transacties verstuurt: {endpoint}. Het ontvangt je IP-adres en de accounts die de app opvraagt, waaronder dat van je wallet zodra je die koppelt, onder het beleid van de beheerder ervan.',
        rpcName: 'Een Solana-RPC-endpoint',
        rpcHost: '{host} op deze site',
        rpcPublic: 'het openbare endpoint van Solana voor {cluster}',
        wallet:
          '{name}, zoals Solflare, Phantom of Backpack, is software van een eigen maker, met een eigen beleid. De site vraagt hem alleen om te koppelen en de transacties te ondertekenen die jij goedkeurt.',
        walletName: 'Je wallet',
        links:
          '{name}: Solana Explorer, de Solana-faucet, GitHub en onze sociale accounts zijn andere sites, met hun eigen beleid.',
        linksName: 'Links die je opent',
        own: 'Lettertypen, geluiden en afbeeldingen komen van ons eigen domein, dus bij het laden van de site wordt met niemand anders contact gemaakt.',
      },
      browser: {
        title: 'Wat in je browser blijft',
        body: 'De app bewaart enkele instellingen in de lokale opslag van je browser: je thema, je laatste wallet, je login, je landkeuze, de geluidsinstelling, je taal, het uiterlijk van het Queens-bord, de stijl van de kassa, de zaal van de roulette en de spelers die je hebt gedempt. De pagina {cookies} somt ze op. Als je chips koopt, bewaart de app ook een sleutel in de IndexedDB van je browser, die van je wallet met je chips mag spelen: de pagina kan ermee ondertekenen, maar hem nooit lezen.',
        cache:
          'Zodat ze ook zonder verbinding opent, bewaart de app kopieën van de pagina’s die je bezoekt en van haar eigen bestanden in de cacheopslag van je browser. Elke nieuwe versie van de site vervangt ze.',
      },
      purposes: {
        title: 'Waarom, en wat we nooit doen',
        body: 'We verwerken de gegevens hierboven alleen om de site te tonen, het spel te laten draaien dat je wilt spelen, de site veilig te houden en problemen op te lossen. We volgen je niet, maken geen advertentieprofielen, tonen geen advertenties, verkopen geen gegevens en delen ze niet met adverteerders.',
      },
      rights: {
        title: 'Je keuzes en rechten',
        flag: 'Je kunt spelen zonder landvlag, onder de 🏴‍☠️ piratenvlag, en zonder profiel.',
        clear:
          'Je kunt de instellingen in je browser op elk moment wissen, en een nieuwe wallet gebruiken wanneer je maar wilt.',
        law: 'Afhankelijk van waar je woont, heb je mogelijk het recht om persoonsgegevens over jou in te zien, te laten corrigeren of te laten verwijderen, of bezwaar te maken tegen hoe ze worden gebruikt. Mail naar {email} en we antwoorden. Behalve het profiel dat je eventueel maakt, bewaren we bijna niets over jou, en we kunnen niet wijzigen of verwijderen wat op Solana staat.',
      },
      children: {
        title: 'Kinderen',
        body: 'S☉Lucky is voor mensen van 18 jaar en ouder. We verwerken niet bewust gegevens over iemand die jonger is.',
      },
      changes: {
        title: 'Wijzigingen en contact',
        body: 'We werken deze pagina bij wanneer de site verandert hoe hij met gegevens omgaat; de datum bovenaan toont de laatste wijziging. Vragen: {email}.',
      },
    },

    cookies: {
      description:
        'Geen cookies, geen trackers: de instellingen die de app in je browser bewaart, en hoe je ze verwijdert.',
      none: {
        title: 'Geen cookies',
        p1: 'S☉Lucky plaatst geen cookies en laadt geen analytics-, advertentie- of trackingscripts. Het beveiligingsbeleid van de site staat alleen scripts van het eigen domein toe.',
        p2: 'Onze host, Cloudflare, kan strikt noodzakelijke beveiligingscookies plaatsen, zoals {cookie}, wanneer de botbescherming ervan aanstaat. Cloudflare gebruikt ze om mensen van bots te onderscheiden, zoals zijn {list} uitlegt.',
        list: 'cookielijst',
      },
      storage: {
        title: 'Wat de app in je browser bewaart',
        intro:
          'De app slaat een paar instellingen op in de lokale opslag van je browser, zodat ze er de volgende keer nog zijn. Ze blijven op je apparaat, met twee uitzonderingen: de vlag die je kiest, komt op de loten die je koopt en wordt aan iedereen op de site getoond zolang je er bent, en je login gaat naar onze server als je de site bezoekt, die controleert of hij van jou is.',
        key: 'Sleutel',
        holds: 'Wat erin staat',
        saved: 'Opgeslagen',
        wallet: 'Je walletextensie bewaart haar eigen gegevens, onder het beleid van de maker ervan.',
        cache:
          'Zodat ze ook zonder verbinding opent, bewaart de app kopieën van de pagina’s die je bezoekt en van haar eigen bestanden in de cacheopslag van je browser; elke nieuwe versie van de site vervangt ze. Als je meldingen van trekkingen aanzet, bewaart je browser ook het push-abonnement tot je ze uitzet. Als je chips koopt, bewaart je browser in IndexedDB ook de sleutel die van je wallet met je chips mag spelen. De gegevens van deze site wissen verwijdert dat allemaal.',
      },
      keys: {
        theme: {
          holds: 'Je lichte of donkere thema.',
          when: 'Als je van thema wisselt.',
        },
        look: {
          holds: 'Het thema dat je koos: de kleuren van de site.',
          when: 'Als je een thema kiest.',
        },
        wallet: {
          holds:
            'De naam van de wallet die je het laatst koppelde en het adres ervan, zodat de app hem opnieuw kan koppelen.',
          when: 'Als je een wallet koppelt; verwijderd als je hem ontkoppelt.',
        },
        session: {
          holds:
            'Je login: het bericht dat je wallet ondertekende, met je adres en de vervaldatum ervan, zodat je 30 dagen ingelogd blijft.',
          when: 'Als je inlogt of je profiel maakt; verwijderd als je je wallet ontkoppelt.',
        },
        country: {
          holds: 'De landvlag die je voor je loten koos, of de 🏴‍☠️ piratenvlag.',
          when: 'Als je een vlag kiest.',
        },
        sound: {
          holds: 'Of geluiden aan of uit staan.',
          when: 'Als je het geluid uit- of aanzet.',
        },
        lang: {
          holds: 'De taal die je koos, zodat de app je niet opnieuw een andere aanbiedt.',
          when: 'Als je een taal kiest, of reageert op het aanbod om de site in jouw taal te lezen.',
        },
        queensLook: {
          holds: 'De stukken en het bord die je koos voor het 3D-bord van Queens.',
          when: 'Als je ze kiest boven een Queens-partij.',
        },
        muted: {
          holds: 'De spelers die je hebt gedempt: hun chatregels en uitnodigingen blijven verborgen op dit apparaat.',
          when: 'Wanneer je een speler in een chat dempt of het dempen opheft.',
        },
        cashierLook: {
          holds: 'De stijl die je het laatst in de kassa koos.',
          when: 'Als je in de kassa een stijl kiest.',
        },
        room: {
          holds: 'De zaal die je koos voor de roulettetafel.',
          when: 'Als je bij de roulette een zaal kiest, of het thema Chinees of Vegas.',
        },
      },
      clear: {
        title: 'Verwijderen',
        disconnect: 'Ontkoppel je wallet in de app om {key} en {session} te verwijderen.',
        site: 'Wis de gegevens van deze site in de instellingen van je browser om ze allemaal te verwijderen.',
        private: 'In een privévenster worden ze verwijderd als je het sluit.',
        reset: 'Ze verwijderen zet alleen deze instellingen terug; je loten staan op Solana en blijven van jou.',
      },
      banner: {
        title: 'Waarom er geen cookiebanner is',
        body: 'Niets hier volgt je, en elke instelling hierboven bestaat omdat jij die hebt ingesteld. Er valt dus niets te accepteren of te weigeren.',
      },
    },

    play: {
      description: 'Hoe de kansen werken, en waar je hulp krijgt als spelen niet meer leuk is.',
      basics: {
        title: 'Voordat je speelt',
        age: 'S☉Lucky is voor mensen van 18 jaar en ouder, waar loterijen legaal zijn.',
        test: 'Deze site draait op Solana {cluster}: chips kosten test-SOL, dat gratis is en geen waarde heeft. Zo kun je goed zien hoe het spel werkt zonder iets uit te geven.',
        real: 'Deze site draait op Solana Mainnet: chips kosten echte SOL.',
        fun: 'Speel voor de lol, nooit om geld te verdienen of om verloren geld terug te winnen.',
      },
      odds: {
        title: 'Ken de kansen',
        same: 'In de loterijen wint het lot dat het dichtst bij een willekeurig getal ligt: je kans is het deel van het getallenbereik dat dichter bij jouw getallen ligt dan bij die van wie dan ook. Bij de roulette wint een inzet die n van de 100 getallen dekt met een kans van n op 100. Bij Raad het getal vindt elke controle het getal met een kans van de nieuwe pogingen gedeeld door de getallen die nog niet geprobeerd zijn.',
        label:
          'Geen enkel getal brengt meer geluk dan een ander: het getrokken getal kan met gelijke kans elk getal uit het bereik zijn.',
        fee: 'De winnaar ontvangt 80% van de pot. De huiscommissie, die het programma begrenst op 20%, gaat van de rest af, en wat overblijft, gaat naar de volgende ronde van het spel. Bij de roulette betaalt een inzet zijn eerlijke odds min het huisvoordeel, en 1% ervan gaat naar de jackpot. Over alle spelers samen betalen loten en inzetten dus het geld terug dat eraan is uitgegeven, min die commissie of dat huisvoordeel: gemiddeld levert een lot of een inzet minder op dan het kost.',
        nothing: 'Niets op de site verandert deze kansen.',
      },
      final: {
        title: 'Loten zijn definitief',
        body: 'Een lot of een inzet kan na plaatsing niet worden geannuleerd of terugbetaald. Chips kun je terugverkopen, maar de kassa houdt 10% in, en bonuschips kunnen niet worden verkocht.',
      },
      habits: {
        title: 'Houd het leuk',
        budget: 'Bepaal vooraf hoeveel je bereid bent te verliezen, en stop als dat op is.',
        chase: 'Jaag nooit verliezen na, en speel nooit met geleend geld of geld dat je nodig hebt.',
        mood: 'Speel niet als je van streek of moe bent, of hebt gedronken.',
        breaks: 'Neem pauzes, en houd spelen één onderdeel van je leven tussen vele andere.',
      },
      limits: {
        title: 'Je eigen limieten stellen',
        intro:
          'S☉Lucky heeft geen accounts, dus het kan geen limieten instellen of je uitsluiten. Je kunt je eigen limieten stellen:',
        wallet: 'Houd een aparte wallet aan met alleen wat je bereid bent uit te geven.',
        block: 'Gebruik een websiteblokkering of het ouderlijk toezicht van je apparaat om de site te blokkeren.',
        trust:
          'Vertel het aan iemand die je vertrouwt, en vraag die persoon je te helpen je aan je limieten te houden.',
      },
      help: {
        title: 'Hulp zoeken',
        intro:
          'Als spelen niet meer leuk is, of als iemand in je omgeving zich er zorgen over maakt, bieden deze onafhankelijke organisaties gratis en vertrouwelijke hulp. We zijn niet aan hen verbonden.',
        worldwide: 'Wereldwijd: bijeenkomsten en contacten per land.',
        us: 'Verenigde Staten.',
        uk: 'Verenigd Koninkrijk.',
        emergency: 'Als jij of iemand anders in direct gevaar is, bel dan het lokale alarmnummer.',
      },
    },
  },

  chips: {
    n: '{n} chip | {n} chips',
    noPrompt: 'Betaald met je chips: geen bevestiging in je wallet.',
    buyMore: 'Chips kopen',
    get: 'Chips halen',
    open: 'Je chips: {chips}. Open de kassa',
  },
  cashier: {
    kicker: 'S☉Lucky-chips',
    title: 'Kassa',
    description: 'Koop chips met SOL, of verkoop ze terug.',
    close: 'Sluit de kassa',
    theme: 'Stijl van de kassa',
    themes: {
      chinese: 'Chinees',
      vegas: 'Vegas',
      pirate: 'Piraten',
      bitcoin: 'Bitcoin',
    },
    yours: 'Je chips',
    chips: 'Chips',
    bonus: 'Bonus',
    bonusHint: 'Speelt in de spellen van het huis',
    live: 'Deze browser speelt tot {date} met je chips zonder bevestiging in je wallet.',
    notLive:
      'Met je volgende aankoop of inzet kan deze browser 30 dagen lang met je chips spelen zonder bevestiging in je wallet.',
    connect: 'Verbind een wallet om chips te kopen.',
    sell: 'Chips verkopen',
    sellAmount: 'Te verkopen chips',
    sellable: 'Je kunt er {n} verkopen',
    all: 'Alles',
    sellNote:
      'Uitbetaald in SOL aan de bovenkant van de koersmarge van Pyth, min de 10% van de kassa. Bonuschips kunnen niet worden verkocht.',
    sellFor: 'Verkoop {chips}',
    chests: 'Kisten',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'De SOL-koers van Pyth is nu te oud of te onzeker om te handelen: probeer het zo opnieuw.',
    closed: 'De kassa is nog niet open.',
    off: '-{percent}%',
    rare: 'Zeldzaam',
    mix: '{chips} chips + {bonus} bonus',
    buy: 'Kopen',
    buyChest: 'Koop een kist van {chips}',
    buying: '{chips} kopen',
    bought: '{chips} gekocht.',
    selling: '{chips} verkopen',
    sold: '{chips} verkocht: de SOL staat in je wallet.',
    notes: {
      value:
        '100 chips zijn {usd} waard. Kisten zijn geprijsd in dollars en worden betaald in SOL tegen de SOL/USD-koers van Pyth, genomen aan de onderkant van de marge.',
      bonus:
        'De korting van een kist komt als bonuschips. Bonus speelt op de roulette en in de loterijen, nooit aan de tafels, en kan niet worden verkocht. Een pot met bonus betaalt zijn winnaars bonus uit in dezelfde verhouding.',
      first: 'Je eerste aankoop betaalt ook ◎{rent} aan rent voor het account dat je chips bevat.',
    },
  },
};

export default nl;
