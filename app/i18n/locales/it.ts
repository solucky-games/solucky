/** Italian: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const it: Dict = {
  meta: {
    title: 'S☉Lucky: giochi di lotteria su Solana',
    description:
      'Gira la roulette ogni minuto, scegli un numero nella lotteria quotidiana o in quella oraria, oppure scova il numero nascosto. Nelle lotterie il vincitore si prende l’80% del montepremi; la roulette paga quote fisse dal banco della casa e fa crescere un jackpot. Ogni biglietto, puntata, montepremi ed estrazione vive su Solana e chiunque può verificarlo.',
    ogImageAlt: 'S☉Lucky, giochi di lotteria su Solana',
  },

  nav: {
    play: 'Gioca',
    skip: 'Vai al contenuto',
    collapse: 'Comprimi il menu',
    expand: 'Espandi il menu',
  },

  lang: {
    label: 'Lingua',
  },

  music: {
    label: 'Lettore musicale',
    play: 'Riproduci',
    pause: 'Pausa',
    next: 'Brano successivo',
    previous: 'Brano precedente',
    volume: 'Volume',
    seek: 'Posizione nel brano',
    credit: 'Musica di {artist}, {license}',
  },
  settings: {
    label: 'Impostazioni',
    theme: 'Tema',
    light: 'Chiaro',
    dark: 'Scuro',
    mode: 'Modalità',
    themes: {
      classic: 'Classico',
      neon: 'Neon',
      jade: 'Giada',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'Cinese',
      vegas: 'Las Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    sound: 'Suono',
    back: 'Indietro',
  },

  update: {
    title: 'Una nuova versione è pronta',
    hint: 'Ricarica per averla subito. Si carica anche da sola al prossimo cambio di pagina.',
    reload: 'Ricarica',
  },

  install: {
    label: 'Installa l’app',
    ios: 'Per installare S☉Lucky, apri il menu Condividi del tuo browser e scegli Aggiungi alla schermata Home.',
  },

  push: {
    on: 'Avvisami quando viene vinto un round di questo gioco',
    off: 'Disattiva le notifiche di questo gioco',
    enabled: 'Notifiche attive',
    enabledHint: '{game}: riceverai una notifica ogni volta che viene vinto un round.',
    disabled: 'Notifiche disattivate',
    blocked: 'Le notifiche sono bloccate per questo sito. Consentile nelle impostazioni del tuo browser, poi riprova.',
    failed: 'Impossibile modificare le notifiche. Riprova.',
    lottery: 'Round {round}: è stato estratto il {drawn}. Il biglietto più vicino, il {winning}, vince {prize} fiches.',
    guess: 'Round {round}: il numero era il {winning}. Il tentativo che l’ha trovato vince {prize} fiches.',
    tablesSignIn: 'Accedi prima con il tuo wallet, così sappiamo quali tavoli sono tuoi.',
    turn: 'Tocca a te.',
    start: 'Il tuo tavolo sta iniziando: si distribuisce la prima mano.',
    won: 'Il tavolo è finito: hai vinto {prize} fiches.',
    tablesOn: 'Avvisami dei miei tavoli e delle mie partite',
    tablesOff: 'Disattiva le notifiche dei miei tavoli e partite',
    tablesEnabledHint:
      'Ti avviseremo quando tocca a te, quando il tuo tavolo inizia, quando vinci e quando qualcuno ti invita o ti sfida.',
    invite: '{name} ti invita al suo tavolo.',
    challenge: '{name} ti sfida a una partita.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Ottieni SOL',
    faucetTip: 'Apre il faucet di Solana con il tuo indirizzo e ◎{amount} già inseriti',
  },

  network: {
    label: 'Rete',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: le fiches costano SOL di test senza alcun valore reale',
    mainHere: 'Solana Mainnet: le fiches costano SOL veri',
    goTest: 'Gioca con SOL di test gratuiti',
    goMain: 'Gioca con SOL veri su Solana Mainnet',
    soon: 'In arrivo',
  },

  faucet: {
    request: 'Richiedi SOL di test dal faucet',
    requestHint: 'Il tuo indirizzo e ◎{amount} sono già inseriti: completa la verifica, poi premi Confirm Airdrop.',
    airdropped: 'Airdrop di ◎1 ricevuto',
    airdroppedHint: 'I SOL di test sono arrivati su {cluster}. Ora puoi comprare biglietti.',
    failed: 'Airdrop non riuscito',
    slow: 'L’airdrop è stato accettato, ma il saldo non si è ancora aggiornato. Aggiorna tra un momento.',
  },

  footer: {
    license: 'Licenza MIT',
    program: 'Programma {address} su {cluster}.',
    age: 'Vietato ai minori di 18 anni. Gioca per divertimento, e solo dove le lotterie sono legali.',
    legal: 'Legale',
    languages: 'Lingue',
    source: 'Codice sorgente',
    builtOn: 'Costruito su {solana}',
    madeBy: 'Realizzato da {nexow}',
  },

  home: {
    lead: 'Una roulette che gira ogni minuto, un’estrazione al giorno, un’estrazione ogni ora e un numero nascosto da scovare. Nelle lotterie il vincitore si prende l’80% del montepremi, e il resto passa al round successivo; la roulette paga quote fisse dal banco della casa e fa crescere un jackpot. Ogni fiche, ogni biglietto e ogni estrazione vivono su Solana, dove chiunque può verificarli.',
    playNow: 'Gioca ora',
    howItWorks: 'Come funziona',

    how: {
      tag: 'Come funziona',
    },

    fairness: {
      tag: 'Equità',
      title: 'Non fidarti di noi. Verifica.',
      description:
        'S☉Lucky è un programma Solana, non un server che custodisce i tuoi soldi. Queste regole sono imposte dal suo codice.',
      rules: {
        locked: {
          title: 'Il montepremi è bloccato nel programma',
          description:
            'Le fiches puntate entrano nel montepremi del round, contate nell’account del round stesso. Il programma paga solo ai vincitori la loro parte (l’80% nelle lotterie), trattiene la commissione della casa e mette il resto nel round successivo del gioco. Nella roulette, il banco della casa accetta le puntate e paga a ogni puntata vincente la sua quota, e l’1% di ogni puntata va al jackpot. Nessuno può togliere fiches da un montepremi.',
        },
        draw: {
          title: 'Un’estrazione che nessuno può prevedere',
          description:
            'Ogni acquisto viene mescolato nell’entropia del round. Quando un round finisce, fissa uno slot qualche secondo nel futuro; l’hash di quello slot, sconosciuto a tutti fino ad allora, sceglie il numero con cui si misurano i biglietti.',
        },
        anyone: {
          title: 'Chiunque può portarla a termine',
          description:
            'Chiudere, estrarre e pagare sono operazioni aperte a tutti. Se domani l’operatore sparisse, qualsiasi giocatore potrebbe comunque concludere ogni round.',
        },
        browser: {
          title: 'Verificabile nel tuo browser',
          description:
            'La pagina di ogni round ricalcola l’estrazione dai dati pubblici: l’entropia, l’hash dello slot, il numero estratto e il biglietto più vicino. Stessi input, stesso vincitore.',
        },
        limits: {
          title: 'Limiti rigidi per la casa',
          description:
            'Il programma paga sempre al vincitore l’80% del montepremi di una lotteria, paga a ogni puntata vincente della roulette la sua quota, e limita la commissione al 20%. Le modifiche di prezzo e commissione valgono solo per i round aperti in seguito, e chi compra non paga mai più del prezzo che gli è stato mostrato.',
        },
        guessDraw: {
          title: 'Una verifica che nessuno può prevedere',
          description:
            'Ogni tentativo viene mescolato nell’entropia del round. Sigillare i nuovi tentativi fissa uno slot qualche secondo nel futuro; l’hash di quello slot, sconosciuto a tutti fino ad allora, decide se uno di essi ha trovato il numero.',
        },
        guessBrowser: {
          title: 'Verificabile nel tuo browser',
          description:
            'La pagina di ogni round ricalcola dai dati pubblici la verifica che lo ha concluso: l’entropia, l’hash dello slot e il tentativo che ha trovato il numero. Stessi input, stesso vincitore.',
        },
        open: {
          title: 'Open source',
          description: 'Il programma, l’app e gli script dell’operatore sono pubblici, con test per ogni regola.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Domande',
      description: 'Ancora dubbi? Il programma, l’app e gli script dell’operatore sono open source.',
      readCode: 'Leggi il codice',
      items: {
        what: {
          q: 'Che cos’è S☉Lucky?',
          a: 'S☉Lucky è un insieme di quattro giochi di lotteria su Solana, creato da Nexow, Inc.: una roulette, una lotteria quotidiana, una lotteria oraria e Indovina il numero. Ogni biglietto, ogni puntata, ogni montepremi e ogni estrazione è un account di un programma Solana open source, quindi chiunque può verificarlo. Nelle lotterie e in Indovina il numero, il vincitore si prende l’80% del montepremi; la commissione della casa esce dal resto, e ciò che avanza passa al round successivo del gioco. Nella roulette, punti contro la casa: il suo banco paga a ogni puntata vincente quote fisse, meno un piccolo vantaggio, e una parte di ogni puntata fa crescere un jackpot.',
        },
        roulette: {
          q: 'Come funziona la roulette?',
          a: 'Ogni minuto (UTC) si apre un nuovo round, su una ruota con i numeri da 0 a 99 in ordine, dove il 99 sta accanto allo 0. Punti contro la casa: punta quanto vuoi su un numero, un settore o un colore. Pochi secondi dopo la fine del minuto, la pallina si ferma su un numero a caso, e ogni puntata che lo copre vince la somma puntata moltiplicata per 100 diviso i numeri coperti dalla puntata, meno il vantaggio della casa del 2%: 98 volte la puntata su un singolo numero. Il banco della casa paga le vincite, e non accetta mai puntate che non potrebbe pagare. L’1% di ogni puntata alimenta il jackpot: un giro che paga una vincita ha una probabilità su 1.440 di centrarlo, e allora le sue puntate vincenti se ne dividono il 90%, in proporzione alle loro vincite. Un’ora dopo la fine del round, il suo account viene chiuso.',
        },
        guess: {
          q: 'Come funziona Indovina il numero?',
          a: 'Si gioca come se ogni round nascondesse un numero da 0 a {max} che nessuno conosce, nemmeno l’operatore. Ogni tentativo è un biglietto su un numero non ancora provato nel round. Ogni pochi secondi, i nuovi tentativi vengono sigillati e verificati con l’hash di uno slot che nessuno poteva conoscere in anticipo. Se uno fa centro, il suo proprietario vince l’80% del montepremi e un nuovo round parte subito; altrimenti quei numeri vengono scartati e il round continua, senza scadenza.',
        },
        real: {
          q: 'Sono soldi veri?',
          a: 'Sì. Questo sito gira su Solana Mainnet: le fiches si comprano con SOL veri e si rivendono per SOL veri. Per provare prima i giochi con SOL di test gratuiti, scegli la rete di test nel menu delle impostazioni. Gioca solo con soldi che puoi permetterti di perdere, e solo dove le lotterie online sono legali per te.',
          test: 'No. Questo sito gira su Solana {cluster}, dove i SOL sono soldi di test gratuiti del faucet e non hanno valore, quindi puoi imparare i giochi senza spendere nulla. Gli stessi giochi girano con SOL veri su Solana Mainnet: sceglila nel menu delle impostazioni.',
        },
        price: {
          q: 'Quanto costa un biglietto?',
          a: 'Il prezzo di ogni gioco è fissato on-chain in fiches e mostrato nella sua pagina Gioca; nella roulette è la puntata minima, e scegli tu quanto puntare al di sopra. Compri le fiches con SOL alla cassa: 100 fiches valgono un dollaro statunitense al prezzo SOL/USD di Pyth, e i forzieri più grandi aggiungono fiches bonus, che si giocano alla roulette e nelle lotterie ma non si possono vendere. Rivendere le fiches costa il 10%. La cassa paga il rent degli account che aprono i giochi; il tuo primo acquisto paga il rent dell’account che contiene le tue fiches.',
        },
        odds: {
          q: 'Come si calcolano le mie probabilità?',
          a: 'Nelle lotterie vince il biglietto più vicino al numero estratto, quindi la tua probabilità è la parte dell’intervallo di numeri più vicina ai tuoi numeri che a quelli di chiunque altro: un numero lontano dagli altri biglietti ne copre una parte maggiore. Nella roulette la pallina si ferma su uno di 100 numeri, tutti ugualmente probabili: una puntata che copre n numeri vince n volte su 100, e paga la somma puntata moltiplicata per 100 diviso n, meno il vantaggio della casa. In Indovina il numero, ogni verifica trova il numero con una probabilità pari ai nuovi tentativi divisi per i numeri non ancora provati.',
        },
        draw: {
          q: 'E se nessuno estrae il round?',
          a: 'Un piccolo bot (il crank) chiude, estrae e paga ogni round delle lotterie pochi secondi dopo la sua fine, e verifica i nuovi tentativi ogni pochi secondi. Chiunque può fare lo stesso dalla pagina Gioca. Se lo slot fissato diventa troppo vecchio per essere letto (circa tre minuti), il round può essere chiuso di nuovo per fissarne uno nuovo; il programma lo consente solo quando è dimostrabile che il vecchio slot è fuori portata.',
        },
        country: {
          q: 'Perché mostrate il mio paese?',
          a: 'S☉Lucky ha sempre mostrato una bandiera accanto a ogni biglietto: la bandiera 🏴‍☠️ Pirata finché non scegli un paese, nel tuo profilo o prima di comprare. Viene salvata on-chain con il tuo biglietto.',
        },
        validator: {
          q: 'Un validatore può truccare l’estrazione?',
          a: 'I giocatori no: l’hash vincente non esiste quando le vendite si chiudono. Il validatore che produce lo slot fissato potrebbe influenzarlo, scegliendo cosa entra in quel blocco o saltandolo. L’estrazione non usa ancora un oracolo di casualità verificabile; il README su GitHub spiega questi limiti.',
        },
      },
    },

    live: {
      drawIn: 'Estrazione tra',
      noDeadline: 'Nessuna scadenza',
    },

    split: {
      title: 'di ogni montepremi va al vincitore',
      rouletteTitle: 'di ogni puntata torna in vincite, in media',
      lead: 'Il programma lo accredita in fiches al proprietario del biglietto vincente quando il round viene liquidato. La commissione della casa esce dal restante {rest}, e ciò che avanza passa al round successivo del gioco.',
      rouletteLead:
        'Ogni puntata paga la sua quota equa, 100 diviso i numeri che copre, meno il vantaggio della casa del {rest}, dal banco della casa, appena il round viene estratto. In più, l’1% di ogni puntata alimenta il jackpot.',
      back: 'Restituito',
      edge: 'Vantaggio della casa',
      winner: 'Vincitore',
      fee: 'Commissione',
      carry: 'Round successivo',
    },

    winners: {
      tag: 'Vincitori',
      title: 'Ogni vincitore, on-chain',
      description:
        'Gli ultimi round liquidati di questo gioco, letti dagli account del programma. Ognuno porta alla pagina del suo round, dove il risultato si può ricalcolare.',
      paid: 'Pagato ai vincitori',
      rounds: 'Round liquidati',
      empty: 'Nessun round è stato ancora liquidato.',
      drawn: 'Estratto: {number}',
      found: 'Numero trovato',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} su Solana',
    daily: {
      kicker: 'Lotteria quotidiana · un’estrazione al giorno',
      title: 'Scegli un numero.',
      titleEnd: 'Vinci a mezzanotte.',
      lead: 'Un round al giorno, dalle 00:00 alle 24:00 UTC. Scegli un numero qualsiasi da 0 a {max}: subito dopo la mezzanotte viene estratto un numero a caso, e il biglietto più vicino vince l’80% del montepremi. La commissione della casa esce dal resto, e ciò che avanza passa al round del giorno dopo.',
      how: {
        title: 'Quattro passi, un’estrazione al giorno',
        description:
          'I round seguono il calendario UTC: uno nuovo si apre alle 00:00 UTC e viene estratto subito dopo la mezzanotte successiva.',
      },
      steps: {
        wallet: {
          title: 'Collega un wallet',
          description:
            'Solflare, Phantom, Backpack o qualsiasi wallet compatibile con il Wallet Standard. Niente account, niente email.',
          when: 'In qualsiasi momento',
        },
        number: {
          title: 'Scegli il tuo numero',
          description:
            'Qualsiasi numero da 0 a {max}. Ogni numero può appartenere a un solo biglietto al giorno, quindi sii veloce.',
          when: 'Fino a mezzanotte UTC',
        },
        pot: {
          title: 'Guarda crescere il montepremi',
          description:
            'Ogni biglietto aggiunge il suo prezzo al montepremi, custodito dall’account del round su Solana. Nessun altro può spostarlo.',
          when: 'Tutto il giorno',
        },
        win: {
          title: 'Vinci a mezzanotte UTC',
          description:
            'Viene estratto un numero a caso, e il biglietto più vicino vince l’80% del montepremi. La commissione della casa esce dal resto, e ciò che avanza passa al round del giorno dopo.',
          when: 'Subito dopo la mezzanotte UTC',
        },
      },
      cta: {
        kicker: 'Estrazione ogni giorno dopo la mezzanotte UTC',
        title: 'Il montepremi di oggi ti aspetta',
        description: 'Scegli un numero che nessuno ha ancora preso. Buona fortuna!',
      },
    },
    hourly: {
      kicker: 'Lotteria oraria · 24 estrazioni al giorno',
      title: 'Scegli un numero.',
      titleEnd: 'Vinci allo scoccare dell’ora.',
      lead: 'Un nuovo round ogni ora, allo scoccare dell’ora (UTC). Scegli un numero qualsiasi da 0 a {max}: subito dopo la fine dell’ora viene estratto un numero a caso, e il biglietto più vicino vince l’80% del montepremi. La commissione della casa esce dal resto, e ciò che avanza passa al round dell’ora successiva.',
      how: {
        title: 'Quattro passi, un’estrazione all’ora',
        description:
          'I round seguono l’orologio UTC: uno nuovo si apre all’inizio di ogni ora e viene estratto subito dopo la sua fine.',
      },
      steps: {
        wallet: {
          title: 'Collega un wallet',
          description:
            'Solflare, Phantom, Backpack o qualsiasi wallet compatibile con il Wallet Standard. Niente account, niente email.',
          when: 'In qualsiasi momento',
        },
        number: {
          title: 'Scegli il tuo numero',
          description:
            'Qualsiasi numero da 0 a {max}. Ogni numero può appartenere a un solo biglietto all’ora, quindi sii veloce.',
          when: 'Fino alla fine dell’ora',
        },
        pot: {
          title: 'Guarda crescere il montepremi',
          description:
            'Ogni biglietto aggiunge il suo prezzo al montepremi, custodito dall’account del round su Solana. Nessun altro può spostarlo.',
          when: 'Per tutta l’ora',
        },
        win: {
          title: 'Vinci allo scoccare dell’ora',
          description:
            'Viene estratto un numero a caso, e il biglietto più vicino vince l’80% del montepremi. La commissione della casa esce dal resto, e ciò che avanza passa al round dell’ora successiva.',
          when: 'Subito dopo la fine dell’ora',
        },
      },
      cta: {
        kicker: 'Estrazione ogni ora, allo scoccare dell’ora',
        title: 'Il montepremi di quest’ora ti aspetta',
        description: 'Scegli un numero che nessuno ha ancora preso in quest’ora. Buona fortuna!',
      },
    },
    guess: {
      kicker: 'Indovina il numero · nessuna scadenza',
      title: 'Trova il numero.',
      titleEnd: 'Prima di tutti.',
      lead: 'Ogni round si gioca come se nascondesse un numero da 0 a {max}, sconosciuto a tutti, operatore compreso. Ogni tentativo è un biglietto su un numero che nessuno ha ancora provato nel round. Ogni pochi secondi i nuovi tentativi vengono verificati: quello che trova il numero vince l’80% del montepremi, e un nuovo round parte subito.',
      how: {
        title: 'Quattro passi, nessuna scadenza',
        description:
          'Un round dura finché un tentativo non trova il suo numero. Poi si apre il round successivo, con un nuovo numero da trovare.',
      },
      steps: {
        wallet: {
          title: 'Collega un wallet',
          description:
            'Solflare, Phantom, Backpack o qualsiasi wallet compatibile con il Wallet Standard. Niente account, niente email.',
          when: 'In qualsiasi momento',
        },
        guess: {
          title: 'Fai un tentativo',
          description:
            'Qualsiasi numero da 0 a {max} che nessuno ha ancora provato nel round. Ogni tentativo è un biglietto, e il suo prezzo va nel montepremi.',
          when: 'In qualsiasi momento',
        },
        check: {
          title: 'Verificato in pochi secondi',
          description:
            'Ogni pochi secondi, i nuovi tentativi vengono sigillati e verificati con l’hash di uno slot che nessuno poteva conoscere in anticipo. Un tentativo sbagliato toglie il suo numero dal round.',
          when: 'Ogni pochi secondi',
        },
        win: {
          title: 'Trovalo per primo',
          description:
            'Il tentativo che trova il numero vince l’80% del montepremi. La commissione della casa esce dal resto, ciò che avanza passa al round successivo, e un nuovo round parte subito.',
          when: 'Nel momento in cui viene trovato',
        },
      },
      cta: {
        kicker: 'Verifica ogni pochi secondi',
        title: 'Il numero è ancora là fuori',
        description: 'Prova un numero che nessuno ha ancora provato. Buona fortuna!',
      },
    },
    roulette: {
      kicker: 'Roulette · un giro ogni minuto',
      title: 'Scegli un numero.',
      titleEnd: 'Vinci ogni minuto.',
      lead: 'Un nuovo round ogni minuto (UTC), su una ruota con i numeri da 0 a 99. Punta contro la casa su numeri, settori o colori: pochi secondi dopo la fine del minuto, la pallina si ferma su un numero a caso, e il banco della casa paga a ogni puntata che lo copre la sua quota, fino a 98 volte la puntata su un singolo numero. L’1% di ogni puntata fa crescere un jackpot che un giro vincente può centrare.',
      how: {
        title: 'Quattro passi, un giro al minuto',
        description:
          'I round seguono l’orologio UTC: uno nuovo si apre all’inizio di ogni minuto e viene estratto pochi secondi dopo la sua fine.',
      },
      steps: {
        wallet: {
          title: 'Collega un wallet',
          description:
            'Solflare, Phantom, Backpack o qualsiasi wallet compatibile con il Wallet Standard. Niente account, niente email.',
          when: 'In qualsiasi momento',
        },
        number: {
          title: 'Scegli i tuoi numeri',
          description:
            'Scegli una fiche e tocca numeri, settori o colori della ruota, da 0 a 99. Il tappeto mostra quanto paga ogni puntata.',
          when: 'Fino alla fine del minuto',
        },
        pot: {
          title: 'Il jackpot cresce',
          description:
            'Il banco della casa accetta ogni puntata e tiene da parte ciò che potrebbe pagare. L’1% di ogni puntata alimenta il jackpot.',
          when: 'Per tutto il minuto',
        },
        win: {
          title: 'Vinci quando la ruota si ferma',
          description:
            'La pallina si ferma su un numero a caso, e ogni puntata che lo copre riceve la sua quota. Un giro che paga una vincita ha 1 probabilità su 1.440 di centrare il jackpot: le sue puntate vincenti se ne dividono il 90%.',
          when: 'Pochi secondi dopo il minuto',
        },
      },
      cta: {
        kicker: 'Gira ogni minuto',
        title: 'La ruota torna presto a girare',
        description: 'Piazza le tue puntate prima che finisca il minuto. Buona fortuna!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Estrazione',
    pot: 'Montepremi di oggi',
    potHour: 'Montepremi di quest’ora',
    toDraw: 'all’estrazione · {day}',
    potMinute: 'Montepremi di questo minuto',
    tickets: '{n} biglietto oggi | {n} biglietti oggi',
    ticketsHour: '{n} biglietto in quest’ora | {n} biglietti in quest’ora',
    ticketsMinute: '{n} biglietto in questo minuto | {n} biglietti in questo minuto',
    guesses: '{n} tentativo in questo round | {n} tentativi in questo round',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Biglietti',
    bets: 'Puntate',
    players: 'Giocatori',
    countries: 'Paesi',
    ticket: 'Biglietto',
    yourTickets: 'I tuoi biglietti',
    yourBets: 'Le tue puntate',
    winChance: 'Prob. di vincita',
    chance: 'Probabilità',
    todaysPot: 'Montepremi',
    waiting: 'In attesa',
    numbersLeft: 'Numeri rimasti',
    winners: 'Vincitori',
    averagePot: 'Montepremi medio',
    biggestPot: 'Montepremi più alto',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: 'Tempo rimasto: {time}',
  },

  play: {
    description:
      'Scegli un numero nella lotteria quotidiana o in quella oraria, oppure scova quello nascosto, e guarda il montepremi crescere in diretta su Solana.',
    testMoney: 'Stai giocando su Solana {cluster}: le fiches costano SOL di test senza alcun valore reale.',
    localFunds: 'Punta il tuo wallet su {url}, poi ricaricalo con: {command}',
    phantomFunds:
      'In Phantom: Settings → Developer Settings → attiva Testnet Mode → seleziona {cluster}. Poi ottieni SOL di test gratuiti dal faucet.',
    openFaucet: 'Apri il faucet',
    retry: 'Riprova',
    rpcError: 'Impossibile raggiungere l’endpoint RPC di Solana ({reason})',
    fundHow: 'Ottieni SOL di prova',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Scegli un',
    title: 'Numero',
    win: 'Vinci',
    taken: 'Già preso in questo round',
    range: 'Da 0 a {max}, un biglietto per numero',
    pad: 'Tastierino numerico',
    reset: 'Azzera',
    delete: 'Cancella l’ultima cifra',
    dip: 'A caso',
    searchCountry: 'Cerca un paese',
    notSetUp: 'Questo gioco non è ancora configurato su questa rete.',
    paused: 'La vendita dei biglietti è in pausa.',
    buy: 'Compra il numero {number} per {price}',
    takenToday: 'Il numero {number} è preso',
    outOfRange: 'Numero fuori intervallo',
    loading: 'Caricamento del round…',
    unavailable: 'Round non disponibile',
    closing: 'Questo round sta chiudendo',
    over: 'Questo round è finito',
    full: 'Questo round è al completo',
    keys: 'Tasti 0–9 per digitare, ⌫ per cancellare, Invio per comprare.',
    best: 'Posto migliore',
    bestHint: 'Sceglie il numero libero con la quota più grande dell’estrazione in questo momento',
    share: 'Prob. di vincita con il {number}',
    wins: 'Vince se l’estrazione cade tra {lo} e {hi}. I biglietti comprati più tardi lì vicino la riducono.',
    yourPick: 'Il tuo numero',
    line: 'Tocca o trascina lungo la linea per scegliere un numero',
  },

  batch: {
    one: 'Un numero',
    many: 'Più numeri',
    from: 'Da',
    to: 'A',
    count: 'Quanti',
    upTo: 'Fino a {n}',
    random: 'A caso',
    spread: 'Distribuiti',
    randomHint: 'Numeri liberi scelti a caso nell’intervallo.',
    spreadHint:
      'Numeri liberi distribuiti in modo uniforme su tutto l’intervallo. Vince il biglietto più vicino, quindi distanziarli copre una parte più ampia della linea.',
    onlyFree: 'Solo {n} numero libero in questo intervallo | Solo {n} numeri liberi in questo intervallo',
    again: 'Scegli di nuovo',
    whole: 'Tutto l’intervallo',
    picked: '{n} numero scelto | {n} numeri scelti',
    share: 'Prob. di vincita con questi',
    shareHint: 'La loro quota della linea in questo momento. I biglietti comprati più tardi lì vicino la riducono.',
    chance: 'Probabilità che uno di questi sia il numero',
    none: 'Nessun numero libero da comprare',
    buy: 'Compra {n} biglietto per {price} | Compra {n} biglietti per {price}',
    viaWallet:
      '{n} transazione, con una sola approvazione nel tuo wallet. | {n} transazioni, con una sola approvazione nel tuo wallet.',
    buying: 'Acquisto di {n} biglietto | Acquisto di {n} biglietti',
    bought: '{n} biglietto acquistato | {n} biglietti acquistati',
    boughtSome: 'Acquistati {n} su {count} biglietti: qualcuno ha preso prima gli altri numeri',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Include {carry} riportati dal round precedente',
    split: '80% al vincitore · {fee} di commissione della casa · il resto al round successivo',
    inPlay: 'Numeri in gioco',
    empty: 'Ancora nessun biglietto',
    beFirst: 'Sii la prima persona a scegliere un numero in questo round.',
    search: 'Cerca un numero, un wallet o un paese',
    clearSearch: 'Cancella la ricerca',
    noMatch: 'Niente in gioco corrisponde a «{query}»',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Giochi',
    title: 'Quattro modi di giocare',
    description:
      'Numeri da 0 a {max} nelle lotterie e in Indovina il numero, e da 0 a 99 sulla ruota della roulette. Nelle lotterie e in Indovina il numero, il vincitore si prende l’80% del montepremi; la commissione della casa esce dal resto, e ciò che avanza passa al round successivo. La roulette paga quote fisse dal banco della casa e fa crescere un jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Altri tre modi di giocare',
    discover: 'Scopri',
    lottery: { short: 'Lotteria' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Tavoli da torneo di Texas Hold’em su Solana: aprine uno con il tuo buy-in, i tuoi bui e i tuoi premi, oppure siediti a uno. I vincitori vengono pagati in fiches.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack dal vivo tra due squadre da 1 a 3 giocatori: apri un tavolo o prendi un posto pagando la sua quota in fiches, e la squadra che vince le sue mani si prende il piatto. Chiunque può guardare.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat a tavoli dal vivo da 1 a 4 posti per lato: paga la quota di un tavolo in fiches per sederti con il Giocatore o con il Banco, uno slot che nessuno può conoscere distribuisce le carte, e il lato vincente si divide il piatto. Chiunque può guardare.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Scacchi con un esercito distribuito, un giocatore contro un altro: un re, da una a tre donne e un jolly a testa, con l’orologio. Il vincitore prende entrambe le puntate.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'Un giro ogni minuto su una ruota di 100 numeri. Punta contro la casa: un singolo numero paga 98 volte la puntata, e l’1% di ogni puntata fa crescere un jackpot.',
    },
    daily: {
      name: 'Lotteria quotidiana',
      short: 'Quotidiana',
      description:
        'Un’estrazione ogni giorno dopo la mezzanotte UTC. Vince il biglietto più vicino al numero estratto.',
    },
    hourly: {
      name: 'Lotteria oraria',
      short: 'Oraria',
      description:
        'Un’estrazione ogni ora, allo scoccare dell’ora (UTC). Vince il biglietto più vicino al numero estratto.',
    },
    guess: {
      name: 'Indovina il numero',
      short: 'Indovina',
      description:
        'Nessuna scadenza. I nuovi tentativi vengono verificati ogni pochi secondi finché uno non trova il numero del round; poi inizia un nuovo round.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Finché qualcuno non lo trova',
    odds: 'Ogni verifica trova il numero con una probabilità pari ai nuovi tentativi divisi per i {n} numeri non ancora provati.',
    bought: 'Il tentativo {number} è in gioco. Viene verificato tra pochi secondi.',
    sealing: 'Sigillatura degli ultimi tentativi del round {day}',
    checkNow: 'Verifica ora',
    checkHint:
      'Un bot verifica i nuovi tentativi ogni pochi secondi. Chiunque può avviare la verifica; costa le commissioni di rete.',
    missed: 'Non è il numero: {numbers}',
    left: 'Il numero è uno dei {n} numeri non ancora provati.',
    foundByYou: 'L’hai trovato! Il numero era il {number}',
    foundByOther: 'Un altro giocatore ha trovato il numero',
    nextRound: 'È in vendita un nuovo round con un nuovo numero.',
    perGuess: 'Ogni tentativo: 1 su {n} alla prossima verifica',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Fate il vostro gioco',
    noMoreBets: 'Niente va più',
    lastBets: 'Ultime puntate',
    spinning: 'La ruota gira…',
    landed: 'La pallina si è fermata sul numero {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Aggiunto alle tue fiches.',
    paying: 'Aggiunto alle tue fiches quando il round viene liquidato.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'La casa ha pagato {amount} alle puntate vincenti.',
    nobody: 'Nessuna puntata ha vinto in questo giro.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Non questa volta.',
    table: 'Tavolo della roulette, numeri da 0 a {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, paga {odds}',
    area: '{label}, paga {odds}',
    selected: '{stake} da puntare',
    yourWin: 'ti fa vincere {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Un numero paga',
    tapHint: 'Scegli una fiche, poi tocca il tappeto.',
    hint: 'Scegli una fiche, poi tocca numeri, un settore o un colore: ogni tocco punta la fiche una volta su tutti i numeri coperti. Se la pallina si ferma su uno di essi, la casa paga la puntata moltiplicata per 100 diviso i numeri coperti, meno il suo vantaggio del {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} da puntare',
    upTo: 'Vince fino a',
    fine: 'Una puntata paga la sua quota equa meno il vantaggio della casa del {edge}, e il {jackpot} della puntata alimenta il jackpot. Le fiches bonus vincono fiches bonus.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Con {stake} qui vinci {amount}',
    place: 'Punta {price}',
    minimum: 'Puntata minima: {price}',
    tooMany: 'Troppe puntate di importo diverso: usa meno tagli di fiche',
    placing: 'Puntata di {amount} alla roulette in corso',
    placed: 'Puntata piazzata: {amount}.',
    clear: 'Cancella',
    undo: 'Annulla',
    repeat: 'Ripeti l’ultima puntata',
    double: 'Raddoppia',
    neighbours: 'Vicini',
    neighboursHint:
      'Vicini: ogni numero che tocchi mette una fiche anche sui suoi due vicini per lato della ruota, cinque fiche in tutto.',
    chips: 'Fiche',
    chip: 'Fiche da {amount}',
    custom: 'Altro importo (fiches)',
    customShort: 'Importo',
    noBets: 'Ancora nessuna puntata in questo minuto. Fai tu la prima.',
    connect: 'Collega un wallet per giocare. Le tue puntate compaiono qui.',
    yourNone: 'Qui compaiono le tue puntate di questo round, numero per numero.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Vince',
    numbers: '{n} numero | {n} numeri',
    outside: 'Puntate esterne',
    red: 'Rosso',
    black: 'Nero',
    green: 'Verde',
    even: 'Pari',
    odd: 'Dispari',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Ultimi giri',
    hot: 'Caldi',
    cold: '{n} numeri non usciti nell’ultimo giro | {n} numeri non usciti negli ultimi {spins} giri',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Ogni minuto',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'I giri in cifre',
      from: 'Dall’ultimo giro | Dagli ultimi {n} giri',
      empty: 'Le cifre compaiono qui dopo che la pallina si è fermata qualche volta.',
      hot: 'Dove si è fermata più spesso',
      hotNone: 'Nessun numero è ancora uscito due volte.',
      biggest: 'Vincita più alta',
      at: '{round}, numero {number}',
      fair: 'Ogni giro viene estratto a sé: quelli precedenti non cambiano il successivo.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Sala',
      classic: 'Classica',
      vegas: 'Las Vegas',
      macau: 'Macao',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        'Lo alimenta il {feed} di ogni puntata. Un giro che paga una vincita ha 1 probabilità su {odds} di centrarlo: le puntate vincenti di quel giro se ne dividono il {share}, in proporzione alle loro vincite, e il resto rimane.',
      odds: '1 probabilità su {odds} a ogni giro vincente di pagare {prize}',
      won: 'Di cui {amount} dal jackpot',
      hit: 'Jackpot! Le puntate vincenti si sono divise {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Banco della casa',
      rules:
        'La casa paga ogni puntata vincente dal suo banco, contato on-chain. Non deve mai più di un decimo delle sue fiches alla volta: una puntata che andrebbe oltre viene rifiutata.',
      room: 'Può ancora coprire {amount}',
      closed: 'Il banco non è ancora aperto',
      bets: 'Questo minuto: {amount} puntate',
      short: 'Il banco non può coprire questa puntata: punta meno',
      upTo: 'Il banco copre fino a {amount} su questa puntata',
      none: 'Il banco non può coprire altro su questa puntata in questo minuto',
      straight: 'Troppo per un numero: il banco non può coprirla lì',
    },
  },

  cards: {
    card: '{rank} di {suit}',
    down: 'Carta coperta',
    ranks: {
      A: 'Asso',
      K: 'Re',
      Q: 'Donna',
      J: 'Fante',
      T: 'Dieci',
      '9': 'Nove',
      '8': 'Otto',
      '7': 'Sette',
      '6': 'Sei',
      '5': 'Cinque',
      '4': 'Quattro',
      '3': 'Tre',
      '2': 'Due',
    },
    suits: { s: 'picche', h: 'cuori', d: 'quadri', c: 'fiori' },
  },

  poker: {
    table: 'Tavolo da poker, Texas Hold’em',
    house: 'Casa',
    playHouse: 'Gioca contro la casa',
    houseHint:
      'La casa di S☉Lucky gioca a questo tavolo come ogni giocatore: decide in base alle sue due carte e al board, mai in base a quelle degli altri.',
    tag: 'Texas Hold’em · tavoli da torneo',
    intro:
      'Apri un tavolo alle tue condizioni, oppure siediti a uno. I buy-in sono il premio, pagato in fiches ai vincitori quando il tavolo finisce.',
    you: 'Tu',
    dealer: 'Mazziere',
    board: 'Carte comuni',
    pot: 'Piatto',
    fold: 'Passa',
    check: 'Check',
    call: 'Chiama {chips}',
    raise: 'Rilancia',
    raiseTo: 'Rilancia a {chips}',
    betOf: 'Punta {chips}',
    allIn: 'All in',
    allInFor: 'All in, {chips}',
    min: 'Min',
    halfPot: '½ piatto',
    fullPot: 'Piatto',
    amount: 'Importo, in fiches',
    sit: 'Siediti',
    sitAt: 'Siediti al posto {n}',
    empty: 'Posto libero',
    folded: 'Ha passato',
    away: 'Assente',
    out: 'Eliminato',
    yourTurn: 'Tocca a te',
    theirTurn: 'Tocca a {name}',
    hand: 'Mano {n}',
    blinds: 'Bui {sb}/{bb}',
    blindsUp: 'I bui raddoppiano tra {time}',
    lateEntry: 'Ingresso tardivo: ancora {time}',
    lateClosed: 'Ingresso tardivo chiuso',
    waiting: 'In attesa di giocatori: la prima mano viene distribuita appena se ne siedono due.',
    starting: 'Prima mano tra {n} s',
    nextHand: 'Arriva la prossima mano…',
    wins: '{name} vince {chips}',
    winsWith: '{name} vince {chips} con {hand}',
    hands: {
      high: 'carta alta',
      pair: 'una coppia',
      twoPair: 'una doppia coppia',
      trips: 'un tris',
      straight: 'una scala',
      flush: 'un colore',
      fullHouse: 'un full',
      quads: 'un poker',
      straightFlush: 'una scala colore',
    },
    over: 'Il tavolo è finito',
    place: '{n}. {name}',
    paying: 'I premi sono in arrivo ai vincitori…',
    back: 'Tutti i tavoli',
    gone: 'Questo tavolo è chiuso, o non è mai stato aperto.',
    loading: 'Lettura del tavolo…',
    offline: 'Connessione al tavolo…',
    signIn: 'Accedi per giocare',
    signInHint: 'Accedi con il tuo wallet, così il tavolo sa che questo posto è tuo.',
    leave: 'Esci con il mio buy-in',
    cancel: 'Chiudi il tavolo',
    moreChips: 'Compra altre fiches',
    rules:
      'Il server del sito mescola e distribuisce: nessuna carta è mai on-chain. L’account del tavolo custodisce ogni buy-in e paga le posizioni che il server comunica; un tavolo non liquidato un giorno dopo l’inizio rimborsa per intero ogni buy-in.',
    connect: 'Collega un wallet per giocare. Chiunque può guardare.',
    notSetUp: 'Il poker non è ancora aperto su questa rete.',
    paused: 'I nuovi tavoli e i buy-in sono in pausa.',
    lobby: {
      title: 'Tavoli',
      empty: 'Ancora nessun tavolo. Apri il primo.',
      open: 'Apri un tavolo',
      players: '{n}/{seats} giocatori',
      buyIn: 'Da {min} a {max}',
      buyInOne: '{min}',
      prize: 'Premio: {pot}',
      by: 'di {name}',
      statusOpen: 'Aperto',
      statusLate: 'Ingresso tardivo',
      statusPlaying: 'In gioco',
      statusOver: 'Finito',
    },
    terms: {
      title: 'Apri un tavolo',
      hint: 'Le tue condizioni restano fisse una volta aperto il tavolo.',
      seats: 'Posti',
      minBuy: 'Buy-in minimo (fiches)',
      maxBuy: 'Buy-in massimo (fiches)',
      buyHint: 'Almeno {min}.',
      smallBlind: 'Piccolo buio (fiches)',
      smallBlindHint: 'Il grande buio è il doppio: {bb} fiches.',
      level: 'I bui raddoppiano ogni (minuti)',
      levelHint: '0 lascia i bui come sono.',
      late: 'Ingresso tardivo (minuti)',
      lateHint:
        'Dopo la prima mano, i giocatori possono ancora sedersi o comprare altre fiches per questo tempo. Poi un giocatore senza fiches è eliminato.',
      royalty: 'La tua royalty',
      royaltyHint: 'Il {percent}% delle fiches vendute va a te quando il tavolo viene pagato. Al massimo il 30%.',
      winners: 'Posizioni pagate',
      share: 'Posizione {n} (%)',
      sum: 'La somma delle quote deve essere 100%, con la quota più alta alla prima posizione.',
      blindTooBig: 'Il grande buio non può superare il buy-in minimo.',
      split: 'Delle fiches vendute: {fee}% alla casa, {royalty}% a te, {prize}% ai premi.',
      submit: 'Apri il tavolo',
    },
    buy: {
      title: 'Compra fiches',
      amount: 'Buy-in (fiches)',
      range: 'Tra {min} e {max}.',
      split:
        'Le fiches vendute sono il premio: {places}. La casa trattiene il {fee}%, il creatore del tavolo il {royalty}%.',
      placeShare: 'posizione {n} {percent}%',
      submit: 'Entra con {amount}',
      closed: 'Questo tavolo non vende più fiches.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Spettatori',
      players: 'Giocatori',
      placeholder: 'Scrivi qualcosa…',
      send: 'Invia',
      empty: 'Ancora nessun messaggio.',
      signIn: 'Accedi per scrivere.',
      playersOnly: 'Qui scrivono solo i giocatori al tavolo.',
      page: 'La sua pagina',
      mute: 'Silenzia',
      unmute: 'Riattiva',
      report: 'Segnala questa riga',
      reported: 'Segnalazione inviata all’operatore.',
      reportFailed: 'Impossibile inviare la segnalazione.',
      muted: 'Silenziato',
    },
    history: {
      title: 'Mani giocate',
      empty: 'Nessuna mano conclusa finora.',
    },
    news: {
      sat: '{name} prende posto',
      left: '{name} ha lasciato il tavolo',
      bust: '{name} è fuori',
      blinds: 'I bui ora sono {sb}/{bb}',
      over: 'Il tavolo è finito',
      paid: '{name} vince {amount}',
      youPaid: 'Hai vinto {amount}',
      yourTurn: 'Tocca a te al tavolo da poker',
    },
    tx: {
      opening: 'Apertura di un tavolo',
      opened: 'Il tuo tavolo è aperto',
      buying: 'Acquisto di fiches',
      bought: 'Fiches comprate',
      leaving: 'Uscita dal tavolo',
      left: 'Hai lasciato il tavolo, il tuo buy-in è tornato',
      cancelling: 'Chiusura del tavolo',
      cancelled: 'Tavolo chiuso',
    },
  },

  blackjack: {
    table: 'Tavolo da blackjack',
    tag: 'Tavoli dal vivo',
    intro:
      'Tavoli che chiunque può guardare. Prendi un posto libero pagando la quota del tavolo, sfida un giocatore in sala o apri il tuo tavolo.',
    rules:
      'Il server del sito mescola e distribuisce: nessuna carta è mai on-chain. Due squadre da 1 a 3 giocatori e nessun banco, un mazzo nuovo a ogni mano. A turno, chiedi carta o stai: vince la mano la squadra con la mano più vicina a 21, chi supera 21 è fuori, un blackjack batte qualsiasi altro 21 e le mani pari si rigiocano. {s} secondi per mossa, poi stai. La prima squadra che vince le mani del tavolo si prende il suo piatto.',
    split:
      'Il {winners}% del piatto va alla squadra vincente, in parti uguali, il {creator}% a chi ha aperto il tavolo e il {house}% al banco. Un tavolo non pagato entro un’ora restituisce tutte le quote.',
    you: 'Tu',
    sideA: 'Squadra A',
    sideB: 'Squadra B',
    versus: '{a} contro {b}',
    hand: 'Mano {n}',
    firstTo: 'Vince chi arriva a {n}',
    pot: 'Piatto {sol}',
    entry: 'Quota {sol}',
    stood: 'Sta',
    bust: 'Sballato',
    empty: 'Posto libero',
    sit: 'Siediti',
    sitAt: 'Siediti al posto {n} per {sol}',
    waiting: 'In attesa di giocatori: {n} su {seats}',
    starting: 'Tutti i posti sono occupati: si danno le carte…',
    yourTurn: 'Tocca a te',
    theirTurn: 'Tocca a {name}',
    handWon: '{side} vince la mano',
    push: 'Pareggio: la mano si rigioca',
    over: '{side} vince il tavolo',
    paying: 'Pagamento dei vincitori…',
    paid: '{sol} a ogni vincitore',
    hit: 'Carta',
    stand: 'Stai',
    rematch: 'Rivincita',
    back: 'Tutti i tavoli',
    gone: 'Questo tavolo non c’è più',
    loading: 'Caricamento del tavolo…',
    offline: 'Connessione alla sala…',
    signIn: 'Accedi per giocare',
    signInHint: 'Firma con il tuo wallet, così il tavolo sa che questo posto è tuo. Non si spende nulla.',
    connect: 'Collega un wallet per sederti a un tavolo',
    pickSeat: 'Scegli un posto libero per giocare',
    watching: 'Stai guardando questo tavolo',
    leave: 'Esci con la mia quota',
    cancel: 'Chiudi il tavolo',
    notSetUp: 'Il blackjack non è ancora aperto su questa rete.',
    paused: 'I giochi sono in pausa: ora nessun tavolo può aprirsi né riempirsi',
    lobby: {
      title: 'Tavoli',
      empty: 'Nessun tavolo aperto. Apri il primo.',
      open: 'Apri un tavolo',
      players: '{n}/{seats}',
      by: 'di {name}',
      statusOpen: 'Aperto',
      statusPlaying: 'In gioco',
      statusOver: 'Finito',
    },
    floor: {
      title: 'La sala',
      watch: 'Il tavolo di {name}',
    },
    people: {
      title: 'In sala',
      empty: 'Qui non ha ancora fatto l’accesso nessuno',
      signIn: 'Accedi per farti vedere qui',
      challenge: 'Sfida',
      invite: 'Invita',
    },
    open: {
      title: 'Apri un tavolo',
      challenge: 'Sfida {name}',
      hint: 'Prendi il primo posto e con esso paghi la quota. Fino alla prima mano puoi uscire riprendendola.',
      entry: 'Quota (fiches)',
      entryHint: 'Almeno {min}. La paga ogni posto.',
      format: 'Giocatori',
      target: 'Mani per vincere',
      split:
        'Con tutti i posti occupati il piatto è di {pot}: {each} a ogni vincitore della tua squadra, {other} nell’altra, {creator} a te per il tavolo e {house} al banco.',
      submit: 'Apri e siediti per {sol}',
    },
    invite: {
      toast: '{name} ti invita a un tavolo: {format}, quota {sol}',
      join: 'Vedi il tavolo',
      sent: 'Invito inviato a {name}',
    },
    news: {
      sat: '{name} prende posto',
      left: '{name} ha lasciato il tavolo',
      youWon: 'Hai vinto {sol}',
      yourTurn: 'Tocca a te al tavolo da blackjack',
    },
    tx: {
      opening: 'Apertura del tavolo',
      opened: 'Tavolo aperto, sei seduto',
      joining: 'Occupazione del posto',
      joined: 'Sei seduto',
      leaving: 'Uscita dal tavolo',
      left: 'Hai lasciato il tavolo, la tua quota è tornata',
      cancelling: 'Chiusura del tavolo',
      cancelled: 'Tavolo chiuso',
    },
  },

  queens: {
    challenge: 'Sfida a Queens',
    challenging: 'Sfida {player}: scegli una posta e un tempo. La partita aspetta solo questa persona.',
    anyone: 'Gioca contro chiunque',
    tag: 'Uno contro uno',
    board: 'Scacchiera di Queens',
    light: 'chiaro',
    dark: 'scuro',
    squareEmpty: '{square}, vuota',
    squarePiece: '{square}, {piece}, colore {side}',
    squareTarget: '{square}, il tuo pezzo può muovere qui',
    pieces: {
      king: 're',
      queen: 'donna',
      rook: 'torre',
      bishop: 'alfiere',
      knight: 'cavallo',
      pawn: 'pedone',
    },
    you: 'Tu',
    winner: 'Vincitore',
    notSetUp: 'Queens non è ancora aperto su questa rete.',
    paused: 'Le nuove partite sono in pausa. Le partite in corso proseguono fino alla fine.',
    connect: 'Collega un wallet per giocare. Chiunque può guardare.',
    yours: 'Le tue partite',
    modes: 'Scegli una puntata e un orologio',
    mode: '{amount} · {minutes} min',
    minutes: '{n} min a testa',
    someoneWaits: 'Un giocatore è in attesa',
    openOne: 'Apri una partita',
    fee: 'Il vincitore prende entrambe le puntate meno una commissione della casa del {percent}%. Una patta restituisce ogni puntata, senza commissione.',
    live: 'In corso',
    noLive: 'Nessuna partita in corso in questo momento.',
    recent: 'Finite da poco',
    noRecent: 'Nessuna partita è finita nell’ultima ora.',
    howTitle: 'Come si gioca',
    how: {
      deal: 'A ogni giocatore vengono distribuiti un re, da una a tre donne e un jolly: un cavallo, una torre, un alfiere, un pedone o niente. I pezzi partono da case casuali delle due traverse di ciascun giocatore, senza che nulla sia attaccato.',
      moves:
        'I pezzi muovono come negli scacchi. Non ci sono arrocco, presa en passant né doppio passo del pedone. Un pedone che raggiunge l’ultima traversa diventa una donna.',
      first: 'Chi muove per primo è sorteggiato, e la prima mossa di una partita non può dare scacco.',
      win: 'Vinci per scacco matto, quando l’orologio dell’altro giocatore si esaurisce o quando abbandona.',
      draw: 'Una partita è patta per stallo, quando nessun giocatore ha più una donna, una torre o un pedone, quando entrambi i giocatori sono d’accordo, oppure dopo 600 mosse. Anche un orologio che si esaurisce contro un giocatore senza donna, torre o pedone è una patta.',
      clock:
        'Ogni giocatore ha uno, tre o cinque minuti per l’intera partita. Il tuo orologio scorre quando è il tuo turno. Il primo parte dieci secondi dopo la distribuzione, e i primi 0,8 secondi di ogni mossa non vengono contati.',
      pay: 'Entrambi i giocatori mettono la stessa puntata. Il vincitore prende entrambe le puntate meno la commissione della casa. Una patta restituisce ogni puntata, senza commissione.',
      chain:
        'Il programma su Solana distribuisce a partire da un hash di blocco che nessuno conosce quando entra il secondo giocatore, controlla ogni mossa ed entrambi gli orologi, e paga. Una partita resta on-chain per un’ora dopo la sua fine.',
    },
    invited: 'Una sfida ti aspetta',
    waiting: 'In attesa di un giocatore…',
    dealing: 'Distribuzione…',
    inPlay: 'Mossa {n}',
    drawn: 'Patta',
    wonBy: '{player} ha vinto {amount}',
    reasons: {
      pending: 'Non finita',
      checkmate: 'Scacco matto',
      stalemate: 'Stallo',
      material: 'Nessuno può più dare matto',
      agreed: 'Patta d’accordo',
      time: 'Tempo scaduto',
      resigned: 'Abbandono',
      moveCap: 'Limite di mosse raggiunto',
    },
    lobby: 'Tutte le partite',
    view3d: 'Scacchiera 3D',
    viewFlat: 'Scacchiera piatta',
    gone: 'Qui non c’è nessuna partita. Una partita si chiude un’ora dopo la sua fine, e una annullata sparisce subito.',
    stakes: '{amount} a testa · {pot} nella partita',
    startsIn: 'L’orologio parte tra {n} s',
    yourMove: 'Tocca a te',
    theirMove: 'Tocca all’altro',
    check: 'Scacco',
    sending: 'Invio della tua mossa…',
    styles: {
      label: 'Pezzi e scacchiera',
      pieces: 'Pezzi',
      board: 'Scacchiera',
      marble: 'Marmo',
      casino: 'Casinò',
      simple: 'Semplice',
      wood: 'Legno',
      felt: 'Feltro',
    },
    youWon: 'Hai vinto {amount}',
    youLost: 'Hai perso {amount}',
    cancel: 'Annulla e riprendi la puntata',
    join: 'Entra per {amount}',
    offerDraw: 'Offri la patta',
    acceptDraw: 'Accetta la patta',
    drawOffered: 'Patta offerta',
    drawOfferedYou: 'L’altro giocatore offre la patta. Muovere la rifiuta.',
    resign: 'Abbandona',
    resignSure: 'Abbandona e perdi la partita',
    rematch: 'Rivincita',
    acceptRematch: 'Accetta la rivincita',
    tx: {
      opening: 'Apertura di una partita',
      opened: 'Partita aperta. In attesa di un giocatore.',
      joining: 'Ingresso nella partita',
      joined: 'Sei dentro. La distribuzione arriva tra pochi secondi.',
      moving: 'Mossa',
      offering: 'Offerta di patta',
      resigning: 'Abbandono',
      cancelling: 'Annullamento della partita',
      lost: '{label}: non è arrivato on-chain. Riprova.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Tavoli dal vivo',
    table: 'Tavolo da baccarat',
    player: 'Giocatore',
    banker: 'Banco',
    /** Beside a hand’s total, for screen readers. */
    total: 'Totale {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Naturale',
    you: 'Tu',
    /** What a seat costs each hand. */
    entry: '{amount} a posto',
    pot: 'Piatto {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Mano {n} di {of}',
    roundOpen: 'Mano {n}',
    /** A table’s creator. */
    by: 'Tavolo di {name}',
    back: 'Tutti i tavoli',
    playerWins: 'Vince il Giocatore',
    bankerWins: 'Vince il Banco',
    tie: 'Pareggio',
    youWon: 'Hai vinto {amount}',
    youLost: 'Hai perso {amount}',
    push: 'Pareggio: ti tornano {amount}',
    waiting: 'In attesa di giocatori',
    dealing: 'I posti sono pagati. Le carte arrivano tra pochi secondi.',
    deal: 'Distribuisci le carte',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Tocca la tua carta per girarla',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Siediti con {side} per {amount}',
    freeSeat: 'Posto libero',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Distribuisci ora',
    startHint: 'Puoi distribuire quando ogni lato ha un giocatore.',
    leave: 'Lascia il tavolo',
    cancel: 'Chiudi il tavolo',
    nextHand: 'Prendi un posto per aprire la prossima mano.',
    over: 'Questo tavolo ha giocato le sue mani.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Il lato vincente si divide il {prize}% del piatto, chi ha creato il tavolo prende il {royalty}% e la casa il {fee}%. Un pareggio restituisce ogni quota.',
    rules:
      'Il programma distribuisce da sé ogni mano, dall’hash di uno slot di Solana ancora da venire quando è stata fissata la distribuzione: nessun server vede prima le carte. Valgono le solite regole di pescata del punto banco, e vince la mano più vicina a 9.',
    loading: 'Ricerca del tavolo…',
    offline: 'Non connesso. Il tavolo torna con la connessione.',
    gone: 'Questo tavolo è chiuso.',
    connect: 'Collega un wallet per giocare.',
    notSetUp: 'Il baccarat non è ancora aperto su questa rete.',
    paused: 'I nuovi tavoli e i nuovi posti sono in pausa.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Tavoli',
      empty: 'Nessun tavolo aperto. Apri il primo.',
      openOne: 'Apri un tavolo',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'contro',
      open: 'Posti in vendita',
      dealing: 'Distribuzione',
      over: 'Giocato',
    },
    /** The form of a new table. */
    terms: {
      title: 'Apri un tavolo',
      entry: 'Quota di un posto (fiches)',
      minEntry: 'Almeno {amount}',
      format: 'Posti: Giocatore contro Banco',
      playerSeats: 'Posti del Giocatore',
      bankerSeats: 'Posti del Banco',
      rounds: 'Mani',
      one: 'Una mano',
      many: 'Diverse',
      noLimit: 'Senza limite',
      seat: 'Il tuo posto',
      hostOnly: 'Solo ospitare',
      submit: 'Apri il tavolo',
      submitFor: 'Apri e siediti per {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Nella sala',
      empty: 'Nessuno ha ancora effettuato l’accesso.',
      invite: 'Invita',
      invited: 'Invitato',
      signIn: 'Accedi per farti vedere qui.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} ti invita a un tavolo',
      terms: '{player} contro {banker}, {amount} a posto',
      go: 'Vedi il tavolo',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Mani giocate',
      empty: 'Ancora nessuna mano.',
    },
    phase: {
      seats: 'Posti',
      deal: 'Distribuzione',
      reveal: 'Scoperta',
      result: 'Risultato',
    },
    tx: {
      opening: 'Apertura di un tavolo',
      opened: 'Il tuo tavolo è aperto',
      joining: 'Presa di un posto',
      joined: 'Sei seduto',
      leaving: 'Uscita dal tavolo',
      left: 'La tua quota ti è tornata',
      starting: 'Avvio della mano',
      started: 'Le carte arrivano tra pochi secondi',
      cancelling: 'Chiusura del tavolo',
      cancelled: 'Tavolo chiuso, le quote sono tornate',
      dealing: 'Distribuzione delle carte',
      dealt: 'Le carte sono sul tavolo',
    },
  },

  player: {
    page: 'Giocatore',
    yourPage: 'La tua pagina',
    noProfile: 'Questo wallet non ha ancora un profilo.',
    wins: 'Round vinti',
    noWins: 'Ancora nessuna vincita.',
    bets: 'Ultime puntate',
    noBets: 'Nessuna puntata da mostrare.',
    record: 'Bilancio',
    latest: 'Ultime partite',
    outcome: { w: 'Vinta', l: 'Persa', d: 'Pareggio' },
  },

  share: {
    label: 'Condividi',
    copied: 'Link copiato',
  },

  leaderboard: {
    title: 'Classifica',
    description: 'I giocatori che hanno vinto di più su S☉Lucky, questa settimana e da sempre.',
    week: 'Questa settimana',
    all: 'Da sempre',
    game: 'Gioco',
    allGames: 'Tutti i giochi',
    record: 'Vittorie {w} · Sconfitte {l} · Pareggi {d}',
    empty: 'Ancora nessuna partita contata.',
    failed: 'Impossibile caricare la classifica. Riprova tra un momento.',
    counts:
      'Conta le partite che il sito vede finire su Solana: un round della lotteria o della roulette conta il suo vincitore, un tavolo o una partita di Queens ogni giocatore. Le settimane iniziano il lunedì alle 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Tutto il sito la legge; scrivono i giocatori con un profilo.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Round {round}',
    winnerTakes: 'Il vincitore prende {prize}',
    lastDraw: 'Ultima estrazione',
    closesIn: 'Chiude tra',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Ancora nessun biglietto in questo round. Scegli un numero per averne uno.',
    connect: 'Collega un wallet per giocare. I tuoi biglietti compaiono qui.',
    missed: 'Mancato',
    won: 'Vincente',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Il round {round} è stato estratto',
    number: 'Numero vincente',
    youWon: 'Hai vinto {amount}!',
    winner: 'Il vincitore prende {amount}',
    see: 'Vedi l’estrazione',
    close: 'Chiudi',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Cronologia',
    total: 'Totale',
    games: 'partita | partite',
    spins: 'giro | giri',
    waiting: 'In attesa dell’estrazione',
    settle: 'Liquida',
    settleDay: 'Liquida il {day}',
    anyone:
      'Chiunque può chiudere, estrarre e pagare un round concluso. Costa solo le commissioni di rete; il premio va sempre al vincitore.',
    winners: 'Vincitori',
    noWinners: 'Ancora nessun vincitore',
    firstDraw: 'Il primo vincitore comparirà qui.',
    chart: 'Montepremi per round',
    chartEmpty: 'Ancora nessun round concluso.',
    chartLabel:
      'Montepremi dell’ultimo round; l’elenco qui sotto riporta ogni valore. | Montepremi degli ultimi {n} round; l’elenco qui sotto riporta ogni valore.',
  },

  status: {
    open: 'Aperto',
    toClose: 'In attesa di chiusura',
    toDraw: 'In attesa di estrazione',
    checking: 'Verifica dei tentativi',
    unpaid: 'Estratto, non pagato',
    paid: 'Pagato',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} ti sfida a Queens',
    seeChallenge: 'Vedi la partita',
    live: 'In diretta',
    connecting: 'Connessione',
    offline: 'Offline',
    atTable: '{n} al tavolo',
    picking: '{n} sta scegliendo | {n} stanno scegliendo',
    you: 'tu',
    joined: 'si è unito',
    now: 'ora',
    empty: 'Il tavolo è aperto. Il prossimo biglietto compare qui appena arriva.',
    emptyBets: 'Le puntate sono aperte. La prossima compare qui appena arriva.',
    joinedOne: 'Un nuovo giocatore si è unito al tavolo',
    joinedMany: '{n} nuovo giocatore si è unito al tavolo | {n} nuovi giocatori si sono uniti al tavolo',
    hereNow: '{n} qui ora',
    locked: '{who} ha giocato il numero {number}',
    lockedMany: '{who} ha giocato {n} numeri',
    potNow: 'Il montepremi ora è di {pot} con {n} biglietto | Il montepremi ora è di {pot} con {n} biglietti',
    potBets: 'Il montepremi ora è di {pot} con {n} puntata | Il montepremi ora è di {pot} con {n} puntate',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} ha effettuato l’accesso',
    signup: '{who} si è appena unito a S☉Lucky',
    won: '{who} ha vinto {amount}',
    wonWith: '{game}, con il numero {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Conferma nel tuo wallet…',
    cancel: 'Annulla',
    otherWay: 'Prova in un altro modo',
    abandoned: 'La pagina ha smesso di attendere il tuo wallet. Se il wallet mostra ancora la richiesta, rifiutala lì.',
    done: '{label}: fatto',
    cancelled: '{label}: annullato',
    failed: '{label}: non riuscito',
    view: 'Vedi la transazione',
    buying: 'Acquisto del numero {number}',
    bought: 'Il numero {number} è tuo. Buona fortuna!',
    repin: 'Nuovo fissaggio dello slot di estrazione del {day}',
    closing: 'Chiusura del {day}',
    drawing: 'Estrazione del {day}',
    paying: 'Pagamento del vincitore del {day}',
    paid: 'Vincita di {amount} pagata al vincitore del {day}',
    settleFailed: 'Impossibile liquidare il {day}',
    slowSlot: 'Il cluster è lento a raggiungere lo slot di estrazione. Riprova tra un minuto.',
    noWinner: 'Impossibile trovare il biglietto vincente.',
  },

  wallet: {
    connect: 'Collega wallet',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Consigliato',
    title: 'Collega un wallet',
    description: 'Funziona qualsiasi wallet Solana che supporti il Wallet Standard.',
    none: 'In questo browser non è stato trovato nessun wallet Solana. Installane uno, poi ricarica la pagina:',
    phone: 'I browser del telefono non hanno estensioni wallet. Apri S☉Lucky nell’app del tuo wallet per collegarti:',
    openIn: 'Apri in {wallet}',
    getApp: 'Non hai ancora un’app wallet? Installane una, poi apri S☉Lucky al suo interno:',
    failed: 'Impossibile collegare {wallet}',
    noAccount:
      '{wallet} non ha condiviso alcun account Solana. Aggiungi o seleziona un account Solana in {wallet}, poi ricollegati.',
    copied: 'Indirizzo copiato',
    balance: 'Saldo',
    ticketsLeft: '{n} biglietto rimanente | {n} biglietti rimanenti',
    needMore: 'servono più SOL per giocare',
    numbers: 'I tuoi numeri in questo round',
    copy: 'Copia indirizzo',
    explorer: 'Explorer',
    play: 'Gioca',
    disconnect: 'Disconnetti',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Accomodati',
      signin: 'Bentornato',
      edit: 'Il tuo profilo',
    },
    body: 'Scegli un nome, una faccia e una bandiera. Tutti su S☉Lucky li vedono quando accedi, punti e vinci.',
    signinBody: 'Firma un messaggio con il tuo wallet per accedere come {name} su questo dispositivo.',
    name: 'Nome utente',
    namePlaceholder: 'pirata_fortuna',
    nameHint: 'Da 3 a 15 lettere, cifre o _',
    nameTaken: 'Qualcuno ha già quel nome.',
    reroll: 'Nuova faccia',
    upload: 'Carica',
    badImage: 'Non è stato possibile usare quell’immagine. Provane un’altra.',
    flag: 'La tua bandiera',
    adult: 'Ho 18 anni o più',
    signNote:
      'Il tuo wallet ti chiede di firmare un messaggio: nessuna transazione, nessuna commissione. Così la sessione resta attiva su questo dispositivo per 30 giorni.',
    join: 'Firma ed entra',
    signIn: 'Accedi',
    save: 'Salva',
    later: 'Non ora',
    minting: 'Mint di {name} in corso',
    mintNote:
      'Il tuo wallet approva prima una transazione che conia questo nome utente a suo nome su Solana: paghi il rent dell’account e la commissione di rete.',
    failed: 'Il tuo profilo non è stato salvato',
    /** In the wallet menu. */
    edit: 'Modifica profilo',
    create: 'Crea un profilo',
  },

  round: {
    title: 'Round del {day}',
    back: 'Torna al gioco',
    notDate:
      'Questo non è un round di questo gioco. I round quotidiani si chiamano YYYY-MM-DD, quelli orari YYYY-MM-DDTHH, quelli della roulette YYYY-MM-DDTHH:MM e quelli di Indovina il numero con il loro numero.',
    pruned: 'Questo round non è più on-chain',
    prunedHint:
      'L’account di un round della roulette viene chiuso un’ora dopo la fine del round, e il suo rent torna alla cassa; un round in cui nessuno ha giocato non l’ha mai avuto. La sua estrazione resta nella cronologia delle transazioni del programma.',
    kicker: 'Round',
    nobody: 'Nessuno ha giocato in questo round',
    beFirst: 'Sii la prima persona a comprare un biglietto in questo round.',
    onlyExists: 'Un round esiste solo dopo che è stato venduto il suo primo biglietto.',
    pot: 'Montepremi',
    usd: '{usd} al prezzo di oggi',
    winner: 'Vincitore',
    won: 'Vincita {payout} · commissione {fee}',
    unpaid: 'Non ancora pagato',
    anyone: 'Chiunque può concludere questo round. Costa solo le commissioni di rete.',
    settle: 'Liquida questo round',
    sold: 'Biglietti venduti',
    price: 'Prezzo del biglietto',
    minBet: 'Puntata minima',
    fee: 'Commissione della casa',
    slot: 'Slot fissato',
    check: 'Verifica l’estrazione',
    formula: 'casualità = sha256(entropia ‖ hash dello slot ‖ slot di estrazione ‖ indirizzo del round)',
    recompute: 'Ricalcola nel mio browser',
    entropy: 'Entropia (ogni acquisto, sottoposto a hash in ordine)',
    slotHash: 'Hash dello slot {slot} (letto dal programma dalla sysvar SlotHashes)',
    randomness: 'Casualità',
    winning: 'Biglietto vincente',
    winningFormula: 'primi 8 byte come u64 mod {count} = {drawn}; il biglietto più vicino ha il {number}',
    winningFormulaRoulette: 'primi 8 byte come u64 mod {count} = {drawn}; la pallina si è fermata sul {number}',
    ball: 'La pallina si è fermata sul',
    guessFormula:
      'primi 8 byte come u64 mod {left} (numeri non ancora provati) = {r}, sotto {batch} (tentativi nella verifica): l’acquisto #{index} ha trovato il numero',
    ok: 'L’estrazione è corretta.',
    mismatch: 'Discrepanza: il risultato salvato non corrisponde agli input.',
    got: 'Il tuo browser ha ottenuto {hash}… e il numero {number}.',
    tickets: 'Biglietti',
    ticketsHint:
      'I biglietti chiusi dai proprietari dopo il pagamento non compaiono più qui; il round conserva i totali.',
    noTickets: 'Nessun biglietto aperto rimasto per questo round.',
    account: 'Account del round {address} · {day}',
  },

  country: {
    private: 'Pirata',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Errore {code}',
    title: 'Niente fortuna qui',
    body: 'Il nostro gatto portafortuna ha salutato e salutato, ma questa pagina non si è mai vista.',
    brokenTitle: 'Qualcosa si è rotto',
    brokenBody: 'Il gatto portafortuna ha buttato qualcosa giù dal tavolo. Riprova tra un momento.',
    home: 'Portami alla home',
    retry: 'Riprova',
    pet: 'Accarezza il gatto portafortuna',
    quips: {
      look: 'Miao? Ho guardato sotto ogni moneta. Niente.',
      wheel: 'Il {code} non è nemmeno sulla ruota. Si ferma a 99.',
      wave: 'Saluto per portare fortuna, non per ritrovare pagine perse.',
      fetch: 'Te la riporterei, ma riporto solo monete.',
      bag: 'Nemmeno nel mio sacchetto portafortuna.',
      again: 'Accarezzami ancora. La pagina non tornerà, ma è piacevole.',
      jackpot: 'Jackpot! Di carezze, purtroppo. La pagina è ancora sparita.',
    },
  },

  errors: {
    rejected: 'Hai annullato la richiesta nel tuo wallet.',
    taken: 'Qualcuno ha già questo numero in questo round. Scegline un altro.',
    funds: 'SOL insufficienti nel wallet.',
    noSol: 'Questo wallet non ha ancora SOL su questa rete. Aggiungine un po’, poi riprova.',
    wrongCluster: 'Il tuo wallet ha inviato la transazione su un’altra rete. Passalo a {network}, poi riprova.',
    notSetUp: 'Questo gioco non è ancora configurato su questa rete.',
    outdated: 'L’app non è aggiornata. Ricarica la pagina, poi riprova.',
    expired:
      'La transazione è scaduta prima di essere confermata. Controlla l’attività del tuo wallet prima di riprovare.',
    walletFailed:
      'Il tuo wallet ha segnalato «Unexpected error» e non ha firmato. Chiudi la sua finestra, bloccalo e sbloccalo o riavvia l’estensione, poi riprova.',
    walletNetwork:
      'Assicurati che il tuo wallet sia su {network} (in Phantom: Settings → Developer Settings → Testnet Mode), oppure prova un altro wallet.',
    rateLimited: 'L’endpoint RPC sta limitando le richieste (HTTP 429). Aspetta un minuto e riprova.',
    rpcHttp: 'L’endpoint RPC ha risposto con l’errore HTTP {status}.',
    unknown: 'Qualcosa è andato storto.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Solo l’autorità può farlo.',
      invalidTicketPrice: 'Il prezzo del biglietto deve essere di almeno 10 fiches.',
      feeTooHigh: 'La commissione supera il limite del 20%.',
      invalidMaxNumber: 'Il numero più alto deve essere maggiore di zero.',
      paused: 'La vendita dei biglietti è in pausa.',
      wrongRound: 'I biglietti si possono comprare solo per il round in vendita.',
      numberOutOfRange: 'Il numero è fuori intervallo.',
      invalidCountry: 'Il paese deve essere un codice ISO 3166-1 alpha-2 in maiuscolo.',
      roundNotOpen: 'Il round non è aperto.',
      roundNotOver: 'Il round non è ancora finito.',
      roundAlreadyDrawn: 'Il round è già stato estratto.',
      drawStillPossible: 'L’estrazione sullo slot fissato è ancora possibile.',
      roundNotClosed: 'Il round non è chiuso.',
      targetSlotNotReached: 'Lo slot fissato non è ancora stato raggiunto.',
      randomnessUnavailable:
        'L’hash dello slot fissato non è ancora leggibile; riprova tra poco, oppure chiudi di nuovo il round quando lo slot è scaduto.',
      roundNotDrawn: 'Il round non è stato estratto.',
      notWinningTicket: 'Questo non è il biglietto vincente.',
      roundNotSettled: 'Il round non è stato liquidato.',
      overflow: 'Overflow aritmetico.',
      priceChanged: 'Il prezzo del biglietto è più alto di quello che hai accettato.',
      roundFull: 'Questo round ha venduto tutti i biglietti che può contenere.',
      nothingToCheck: 'Non ci sono nuovi tentativi da verificare.',
      batchSealed: 'Gli ultimi tentativi sono in verifica; riprova tra qualche secondo.',
      invalidGame: 'Gioco sconosciuto.',
      ticketsMismatch: 'Indica un account biglietto per ogni numero, e almeno un numero.',
      wrongTicketAccount: 'Un account biglietto non corrisponde al suo numero.',
      allTaken: 'Tutti i numeri erano già presi. Scegline altri.',
      notSessionKey: 'La chiave di questo browser non può giocare queste fiches: approvala di nuovo con il tuo wallet.',
      sessionExpired:
        'Il permesso di questo browser di giocare le tue fiches è scaduto: il tuo wallet lo rinnova alla tua prossima giocata.',
      invalidSessionExpiry: 'Un browser può giocare le tue fiches per 30 giorni al massimo.',
      notPrunable: 'Solo i round della roulette possono essere eliminati.',
      pruneTooEarly: 'Un round resta on-chain per un’ora dopo la sua fine.',
      invalidBet: 'Una puntata richiede numeri da 0 a 99 e una somma su ciascuno.',
      betTooLow: 'La puntata è inferiore alla puntata minima del tavolo.',
      notWinningBet: 'Questa non è una puntata vincente.',
      betWon: 'Questa puntata ha vinto: viene pagata, non chiusa.',
      stakeTooLow: 'La puntata è inferiore al minimo del tavolo.',
      tableNotOpen: 'Questo tavolo non è più aperto.',
      seatTaken: 'Quel posto è appena stato preso. Scegline un altro.',
      tableStarted: 'Il tavolo è iniziato: i suoi posti sono chiusi.',
      alreadySeated: 'Sei già seduto a questo tavolo.',
      tableNotJoined: 'Questo tavolo non è in attesa della distribuzione.',
      tableNotDealt: 'Le carte di questo tavolo non sono state distribuite.',
      ownTable: 'Non puoi unirti al tuo stesso tavolo.',
      tableChanged: 'Il tavolo è cambiato: la puntata o il lato non sono quelli che hai accettato.',
      tableCloseTooEarly: 'Un tavolo resta on-chain per un’ora dopo la distribuzione.',
      invalidMode: 'Quella puntata o quell’orologio non esiste.',
      matchNotWaiting: 'Questa partita non è più in attesa di un giocatore.',
      matchExpired: 'Nessuno ha tenuto in attesa questa partita. La sua puntata torna al giocatore che l’ha aperta.',
      matchStillWaiting: 'Questa partita è ancora in attesa di un giocatore.',
      matchChanged: 'La partita è cambiata: la puntata, la commissione o l’orologio non sono quelli che hai accettato.',
      ownMatch: 'Non puoi giocare contro te stesso.',
      notInvited: 'Questa partita è riservata a un altro giocatore.',
      matchNotDealing: 'Questa partita non è in attesa della distribuzione.',
      matchNotPlaying: 'Questa partita non è in corso.',
      notInMatch: 'Non giochi in questa partita.',
      notYourTurn: 'Non è il tuo turno.',
      staleMove: 'La scacchiera era già andata avanti quando è arrivata questa mossa.',
      illegalMove: 'Quella mossa non è consentita.',
      outOfTime: 'Il tuo orologio si è esaurito.',
      clockRunning: 'L’orologio non si è esaurito.',
      matchNotOver: 'Questa partita non è finita.',
      matchNotSettled: 'Questa partita non è ancora stata pagata.',
      matchCloseTooEarly: 'Una partita resta on-chain per un’ora dopo la sua fine.',

      notEnoughChips: 'Fiches insufficienti: comprane altre alla cassa.',
      wrongPurse: 'Queste fiches appartengono a un altro giocatore.',
      cashierLow:
        'La cassa non può pagare questo importo in questo momento. Prova con un importo più piccolo, o riprova più tardi.',
      chestNotOnSale: 'Quel forziere non è in vendita in questo momento.',
      badPrice: 'Questo non è il prezzo SOL/USD di Pyth.',
      priceStale: 'Il prezzo di SOL è troppo vecchio: riprova tra qualche secondo.',
      priceUncertain: 'Il prezzo di SOL è troppo incerto in questo momento: riprova a breve.',
    },
  },

  legal: {
    kicker: 'Legale',
    updated: 'Ultimo aggiornamento: {date}',
    onThisPage: 'In questa pagina',
    others: 'Altri documenti legali',
    translated:
      'Questa pagina è una traduzione dell’originale inglese. In caso di differenze, fa fede la versione inglese.',
    readEnglish: 'Leggila in inglese',
    repository: 'repository del codice sorgente',

    pages: {
      notice: {
        label: 'Note legali',
        description: 'Chi gestisce S☉Lucky, come contattarci e i documenti che si applicano.',
      },
      terms: {
        label: 'Termini di servizio',
        description: 'Le regole per usare il sito e giocare, e cosa il programma promette e non promette.',
      },
      privacy: {
        label: 'Informativa sulla privacy',
        description: 'Cosa è pubblico su Solana, cosa vedono i nostri server e cosa non raccogliamo mai.',
      },
      cookies: {
        label: 'Cookie e archiviazione',
        description: 'Niente cookie, niente tracker: le impostazioni che l’app conserva nel tuo browser.',
      },
      play: {
        label: 'Gioco responsabile',
        description: 'Come funzionano le probabilità, e dove trovare aiuto se giocare smette di essere divertente.',
      },
    },

    notice: {
      description: 'Chi gestisce S☉Lucky, come contattarci e i documenti che si applicano quando lo usi.',
      operator: {
        title: 'Chi gestisce S☉Lucky',
        body: 'S☉Lucky è realizzato e gestito da {operator}. Puoi scriverci via email a {email} e saperne di più su di noi visitando {site}.',
      },
      software: {
        title: 'Il programma e il sito',
        intro: 'S☉Lucky è composto da due parti:',
        program:
          '{name}, un programma Solana che vende i biglietti, custodisce il montepremi di ogni giorno e paga il vincitore. Questo sito usa il programma all’indirizzo {address} su Solana {cluster}. Chiunque può usarlo direttamente, senza questo sito.',
        programName: 'Il programma',
        site: '{name}, che mostra i dati pubblici del programma e ti aiuta a inviare transazioni dal tuo wallet, o dalla chiave che il tuo wallet gli lascia tenere nel tuo browser per giocare le tue fiches. I nostri server non custodiscono mai le tue chiavi né i tuoi SOL.',
        siteName: 'Questo sito',
      },
      documents: {
        title: 'Documenti',
        intro: 'Usare il sito significa accettare questi documenti:',
      },
      security: {
        title: 'Segnalare un problema di sicurezza',
        body: 'Per favore, non aprire una issue pubblica. Scrivi a {email} con oggetto {subject}, e non fare mai test sui fondi di altri giocatori: usa la devnet o un validatore locale. La politica di sicurezza, {file} nel {repository}, spiega cosa includere e cosa rientra nell’ambito.',
      },
      license: {
        title: 'Licenza open source',
        body: 'Il programma, l’app e gli script dell’operatore sono open source con licenza MIT ({file} nel {repository}), © {years} {operator}. La licenza riguarda il codice; i {terms} regolano l’uso di questo sito.',
      },
    },

    terms: {
      description: 'Le regole per usare S☉Lucky, e cosa il suo programma promette e non promette.',
      agreement: {
        title: 'Questi termini',
        p1: 'Questi termini si applicano quando usi il sito web e l’app di S☉Lucky, gestiti da {operator} («noi»). Usando il sito, accetti questi termini, insieme all’{privacy} e alla pagina {cookies}. Se non li accetti, non usare il sito.',
        p2: 'Il gioco in sé è un programma Solana: software open source che gira sulla rete Solana, non sui nostri server. Il sito è un modo per usarlo; chiunque può anche usare il programma direttamente.',
      },
      eligibility: {
        title: 'Chi può giocare',
        age: 'Devi avere almeno 18 anni.',
        legal:
          'Puoi giocare solo dove le lotterie e i giochi d’azzardo online sono legali per te. Verificarlo è una tua responsabilità; noi non verifichiamo dove ti trovi.',
        own: 'Non giocare per conto di qualcun altro, né con SOL che non sono tuoi.',
      },
      money: {
        title: 'SOL di test e SOL veri',
        test: 'Questo sito gira su {cluster}. Le fiches costano SOL di test, che sono gratuiti da un faucet e non hanno valore: non possono essere scambiati con denaro reale, e nemmeno le fiches o ciò che vinci con esse.',
        real: 'Questo sito gira su {cluster}. Le fiches costano SOL veri e si rivendono per SOL veri.',
      },
      rounds: {
        title: 'Come funziona un round',
        intro: 'Il programma impone queste regole; il sito si limita a mostrarle:',
        day: 'S☉Lucky ha quattro giochi. Nella roulette si gioca un round per ogni minuto UTC; nella lotteria quotidiana, uno per ogni giorno UTC, dalle 00:00 UTC alla mezzanotte successiva; nella lotteria oraria, uno per ogni ora UTC. In Indovina il numero, un round non ha un orario di fine: dura finché un tentativo non trova il suo numero.',
        number:
          'Un biglietto è un numero, da 0 al numero più alto impostato nella configurazione del programma, o da 0 a 99 nella roulette. Ogni numero può appartenere a un solo biglietto per round.',
        price:
          'Ogni gioco ha il suo prezzo del biglietto e la sua commissione della casa. Vengono copiati, insieme al numero più alto, quando un round si apre, e restano fissi per quel round. La commissione non può mai superare il 20% del montepremi. Quando compri, non paghi mai più del prezzo che ti è stato mostrato.',
        pot: 'Il prezzo di ogni biglietto va nel montepremi del round, contato in fiches nell’account del round stesso su Solana. Nelle lotterie viene estratto un numero a caso da 0 al numero più alto e vince il biglietto più vicino; in caso di parità vince il numero più basso. Nella roulette i giocatori puntano contro il banco dell’operatore le somme che scelgono sui numeri da 0 a 99; viene estratto un numero a caso da 0 a 99, e ogni puntata che lo copre vince la somma puntata moltiplicata per 100 diviso i numeri che copre, meno il vantaggio della casa fissato nell’account del gioco, arrotondato per difetto. Il banco non accetta puntate che porterebbero ciò che può dovere oltre un decimo delle sue fiches. L’1% di ogni puntata va al jackpot della roulette. In Indovina il numero, i nuovi tentativi vengono verificati a gruppi: un gruppo contiene il numero con una probabilità pari ai suoi tentativi divisi per i numeri non ancora provati, la stessa di un numero nascosto all’apertura del round.',
        draw: 'Una volta concluso un round delle lotterie, o appena ci sono nuovi tentativi in attesa di verifica, chiunque può chiudere il round, estrarlo e pagarlo. Il proprietario del biglietto vincente riceve l’80% del montepremi, la casa trattiene la sua commissione, e il resto rimane nel programma per essere estratto nel round successivo del gioco. Nella roulette, il banco paga a ogni puntata vincente la sua vincita, con la stessa proporzione di fiches bonus della puntata, e trattiene le puntate perdenti. Un’estrazione della roulette che paga una vincita centra il jackpot con una probabilità su 1.440; le puntate vincenti di un’estrazione che lo centra si dividono il 90% del jackpot in proporzione alle loro vincite, e il 10% vi rimane.',
        rent: 'La cassa recupera il rent degli account dei giochi quando vengono chiusi: biglietti e puntate una volta pagato il loro round, un round della roulette un’ora dopo la sua fine. L’account di un round delle lotterie resta su Solana per sempre, come registro pubblico del round.',
        queens:
          'Queens si gioca tra due giocatori, non a round. Entrambi mettono la stessa puntata in fiches, custodita dall’account proprio della partita su Solana. Il programma distribuisce a ogni giocatore un re, da una a tre donne e un jolly a partire da un hash di blocco che nessuno conosce quando entra il secondo giocatore, controlla ogni mossa ed entrambi gli orologi, e paga: il vincitore riceve entrambe le puntate meno la commissione della casa, e una patta restituisce ogni puntata senza commissione. Un giocatore il cui orologio si esaurisce perde, a meno che all’altro giocatore non restino né donna, né torre, né pedone, nel qual caso è patta. Una partita in cui non è entrato nessuno restituisce la puntata al giocatore che l’ha aperta.',
      },
      wallet: {
        title: 'Il tuo wallet e le transazioni',
        own: 'Giochi con il tuo wallet. Non custodiamo mai le tue chiavi. Le tue fiches sono custodite dal programma per il tuo wallet: solo il tuo wallet può comprarle o venderle, e noi non possiamo spostarle.',
        sign: 'Firmi ogni transazione tu stesso, o con la chiave che il tuo wallet lascia tenere al tuo browser, e paghi tu le commissioni di rete di Solana. Le transazioni confermate sono definitive: non possiamo annullarle, stornarle o rimborsarle.',
        public:
          'Il numero di un biglietto, l’indirizzo del suo proprietario e la bandiera del paese che scegli per esso sono pubblici su Solana per sempre. L’{privacy} spiega cosa significa.',
        keys: 'Custodisci al sicuro le chiavi del tuo wallet. Nessuno, noi compresi, può recuperarle per te.',
      },
      operator: {
        title: 'Cosa l’operatore può e non può fare',
        intro: 'La configurazione del programma ha un’autorità, che può:',
        price:
          'cambiare il prezzo del biglietto di ogni gioco (almeno 10 fiches) e la sua commissione della casa (al massimo 20%), con effetto dal prossimo round di quel gioco che si apre;',
        pause:
          'sospendere e riprendere i nuovi round e la vendita dei forzieri. Una pausa impedisce l’apertura di nuovi round e la vendita dei forzieri: un round già in vendita continua a vendere fino alla fine, ogni round può comunque essere estratto e pagato, e le fiches si possono sempre rivendere;',
        other: 'cambiare la tesoreria, il numero più alto e l’autorità stessa.',
        cannot:
          'Il codice del programma non consente all’autorità, né a nessun altro, di togliere fiches dal montepremi di un round o di accreditarle altrove che ai suoi vincitori, alla commissione della casa, al banco della casa e al round successivo o al jackpot del gioco, di prendere più della commissione, di spostare le fiches di un giocatore, o di far pagare a un acquirente più del prezzo che gli è stato mostrato.',
        upgrade:
          'Il programma è aggiornabile: chi ne detiene l’autorità di aggiornamento potrebbe distribuire codice diverso, quindi ti stai fidando di quella persona finché il programma non viene reso immutabile o affidato a un multisig. Il sorgente di ogni versione è pubblico, e un programma distribuito può essere confrontato con esso come spiega la sezione «Verifiable builds» del README.',

        cashier:
          'scegliere i forzieri in vendita, e spostare SOL dalla cassa alla tesoreria. Niente on-chain limita questo ai SOL che non servono alle fiches in gioco, quindi la rivendita delle fiches dipende dal fatto che l’operatore mantenga la cassa rifornita;',
      },
      risks: {
        title: 'Rischi',
        intro: 'Giocando, accetti che:',
        bugs: 'il software può avere bug, compresi il programma, l’app e il tuo wallet, e un bug potrebbe costarti le tue fiches o i tuoi SOL;',
        network:
          'Solana o l’endpoint RPC usato dal sito possono essere lenti, congestionati o fuori servizio, e una transazione può fallire o arrivare dopo la chiusura di un round;',
        draw: 'l’estrazione usa l’hash di uno slot Solana che nessuno conosce quando un round si chiude o un gruppo di tentativi viene sigillato. I giocatori non possono prevederlo, ma il validatore che produce quello slot potrebbe influenzarlo, e chi chiude un round potrebbe trattenere un’estrazione sfavorevole finché quello slot non può più essere letto. Non è un oracolo di casualità verificabile;',
        site: 'il sito può essere non disponibile in qualsiasi momento. Il programma, e i tuoi biglietti, continuano a funzionare senza di esso;',
        law: 'le leggi su lotterie e cripto-attività variano da paese a paese e possono cambiare.',
      },
      use: {
        title: 'Usare il sito in modo corretto',
        body: 'Non attaccare né sovraccaricare il sito o i suoi server, non cercare di aggirarne i limiti, non interferire con gli altri giocatori e non usare il sito per violare la legge. Possiamo bloccare l’accesso a chiunque lo faccia.',
      },
      liability: {
        title: 'Nessuna garanzia',
        body: 'Il sito e il programma sono forniti «così come sono», senza alcuna garanzia. Nei limiti consentiti dalla legge, non siamo responsabili di alcuna perdita derivante dal loro uso, compresi biglietti persi, transazioni fallite o in ritardo, bug, problemi di rete o un’estrazione che consideri ingiusta. Nulla in questi termini limita una responsabilità che la legge non ci consente di limitare.',
      },
      openSource: {
        title: 'Open source',
        body: 'Il programma, l’app e gli script dell’operatore sono open source con licenza MIT: vedi il {repository}. Quella licenza riguarda il codice; questi termini regolano l’uso di questo sito.',
      },
      changes: {
        title: 'Modifiche',
        body: 'Possiamo aggiornare questi termini. La data in cima mostra l’ultima modifica, e la versione mostrata qui si applica da quella data.',
      },
      contact: {
        title: 'Contatti',
        body: 'Domande su questi termini: {email}.',
      },

      chips: {
        title: 'Fiches',
        value:
          'Ogni gioco si gioca in fiches, contate in un account che il programma tiene per il tuo wallet. 100 fiches valgono un dollaro statunitense: un forziere ha un prezzo in dollari e si paga in SOL al prezzo SOL/USD di Pyth, preso all’estremo inferiore del suo intervallo di confidenza. Il programma rifiuta un prezzo più vecchio di due minuti o con un’incertezza superiore al 2%.',
        bonus:
          'I forzieri più grandi includono fiches bonus: il 10% del forziere da 1.000, il 20% di quello da 10.000, il 30% di quello da 100.000, il 40% di quello da 1.000.000 e il 50% di quello da 10.000.000, che è in vendita solo quando l’operatore lo apre. Le fiches bonus si spendono prima delle tue altre fiches alla roulette e nelle lotterie, non si possono puntare ai tavoli né in Queens, e non si possono vendere. Un montepremi che contiene fiches bonus paga ai suoi vincitori bonus nella stessa proporzione, arrotondato per eccesso.',
        sell: 'Puoi rivendere le fiches in qualsiasi momento, anche mentre i giochi sono in pausa, per SOL al prezzo di Pyth preso all’estremo superiore del suo intervallo di confidenza, meno la commissione del 10% della cassa, purché la cassa abbia abbastanza SOL per pagare.',
        key: 'Il tuo wallet può permettere a una chiave conservata nel tuo browser di giocare le tue fiches per un massimo di 30 giorni, così le giocate non richiedono conferme dal wallet, e dà a quella chiave un po’ di SOL per le commissioni di rete. La chiave può solo puntare le tue fiches nei giochi: comprare e vendere fiches richiede sempre il tuo wallet.',
        rent: 'Il tuo primo acquisto paga il rent dell’account che contiene le tue fiches. La cassa paga il rent di ogni altro account che aprono i giochi.',
      },
    },

    privacy: {
      description: 'Cosa è pubblico su Solana, cosa vedono i nostri server e cosa non raccogliamo mai.',
      summary: {
        title: 'In breve',
        account: 'Non ci sono account, email o registrazioni. Giochi con un wallet.',
        cookies: 'Il sito non imposta cookie e non carica strumenti di analisi, pubblicità o tracker.',
        database: 'Conserviamo solo ciò che indica questa pagina, e non vendiamo né condividiamo dati su di te.',
        public:
          'I tuoi biglietti sono pubblici su Solana, per scelta progettuale: è ciò che permette a chiunque di verificare il gioco.',
        controller: '{operator} gestisce il sito ed è responsabile dei dati che tratta.',
      },
      onChain: {
        title: 'Cosa è pubblico su Solana',
        intro: 'Quando compri un biglietto, la transazione e l’account del biglietto registrano pubblicamente:',
        address: 'l’indirizzo del tuo wallet, e le transazioni che firma;',
        number: 'il numero che hai scelto, il round e l’ora dell’acquisto;',
        flag: 'la bandiera del paese che hai scelto per il biglietto, o nessuna se tieni la bandiera 🏴‍☠️ Pirata.',
        ledger:
          'Quando un round viene estratto, il suo account registra anche l’indirizzo del vincitore, il numero vincente e la sua bandiera, e la vincita pagata. Le tue fiches sono contate in un account il cui indirizzo deriva da quello del tuo wallet, quindi chiunque può vedere quante ne hai. Solana è un registro pubblico: chiunque può leggere questi dati, molte persone ne conservano copie, e restano lì per sempre. Chiudere un biglietto cancella il suo account, ma le transazioni che lo hanno creato e chiuso restano nel registro. Né noi né nessun altro possiamo modificarlo o cancellarlo.',
        link: 'Un indirizzo wallet non è il tuo nome, ma può essere collegato a te, per esempio tramite un exchange che hai usato. Usa un wallet separato se vuoi tenere il tuo gioco separato dal resto della tua attività.',
      },
      servers: {
        title: 'Cosa vedono i nostri server',
        visit: 'Ogni visita',
        visitBody:
          'Il sito è ospitato su Cloudflare. Come qualsiasi sito web, riceve il tuo indirizzo IP, lo user agent del tuo browser e le pagine che richiedi, per servirtele e proteggere il sito dagli abusi. Cloudflare conserva log operativi per un periodo limitato secondo la sua {policy}. Li usiamo solo per far funzionare e correggere il sito.',
        policy: 'informativa sulla privacy',
        live: 'Il tavolo in diretta',
        liveBody:
          'Mentre il sito è aperto, il tuo browser mantiene una connessione con il nostro server, così tutti possono vedere chi c’è e cosa succede. Tutti sul sito vedono un id casuale valido solo per quella connessione, la bandiera che hai scelto (🏴‍☠️ se tieni la bandiera Pirata), se stai inserendo un numero, mai il numero stesso, e che hai appena comprato biglietti in un gioco. Quando compri, la tua pagina invia anche il round e i tuoi numeri: il nostro server legge quei biglietti su Solana e mostra a tutti il nome e l’immagine del tuo profilo, o l’indirizzo abbreviato del tuo wallet se non hai un profilo, con i tuoi numeri e il montepremi. Le vincite pagate dal nostro server vengono mostrate allo stesso modo. Se hai effettuato l’accesso, tutti vedono anche il tuo nome e la tua immagine quando arrivi. Nulla della connessione viene salvato o conservato dopo la sua chiusura.',
        profile: 'Il tuo profilo',
        profileBody:
          'Se crei un profilo, il nostro server lo conserva associato all’indirizzo del tuo wallet: il tuo nome utente, la tua bandiera, la tua immagine (una generata, o quella che carichi, ridotta a 64 pixel) e quando hai confermato di avere 18 anni o più. È pubblico: chiunque può consultarlo a partire dal tuo indirizzo, e tutti sul sito lo vedono accanto alle tue puntate e alle tue vincite. Per accedere, il tuo wallet firma un messaggio che indica questo sito, il tuo indirizzo, la tua conferma 18+ e una scadenza 30 giorni dopo. Il tuo browser conserva quella firma e la invia quando visiti il sito; il nostro server la verifica e non la conserva. Puoi modificare il tuo profilo in qualsiasi momento; per farlo cancellare, scrivi a {email}.',
        leaderboard: 'La classifica',
        leaderboardBody:
          'Il nostro server conta, per indirizzo del wallet, le partite che vede finire su Solana: vittorie, sconfitte, pareggi e quanto ha pagato ogni vittoria, in totale, questa settimana e per gioco, più le ultime 50 partite di ogni wallet. Un round della lotteria o della roulette conta solo il suo vincitore; un tavolo o una partita di Queens conta ogni giocatore. Tutto viene da dati pubblici di Solana ed è pubblico anche qui, nella classifica e nella pagina di ogni giocatore. Per far cancellare il tuo bilancio, scrivi a {email}.',
        chat: 'Le chat',
        chatBody:
          'Se scrivi nella chat di un tavolo o nella chat del sito, il nostro server conserva la tua riga con l’indirizzo del tuo wallet e l’ora, tra le ultime 50 righe di quella chat, e tutto il sito la vede con il tuo nome profilo e la tua immagine. L’operatore può rimuovere righe e bannare un wallet che viola le regole: un wallet bannato non può più scrivere, invitare nessuno né cambiare il profilo, e le sue righe escono dalla chat del sito.',
        reportBody:
          'Se segnali una riga della chat, il nostro server conserva l’indirizzo del tuo wallet con la riga, l’indirizzo del suo autore e l’ora, tra le ultime 200 segnalazioni, perché l’operatore le legga.',
        price: 'Il prezzo di SOL',
        priceBody:
          'Per mostrare in dollari i SOL del tuo wallet, il nostro server recupera il prezzo di SOL da Coinbase, o da CoinGecko se Coinbase non risponde, e lo tiene in cache per un minuto. Queste richieste partono dal nostro server e non contengono nulla su di te. I prezzi della cassa vengono dall’account di prezzo di Pyth su Solana, che l’app legge come i giochi.',
        push: 'Notifiche delle estrazioni',
        pushBody:
          'Se attivi le notifiche di un gioco, il tuo browser dà al nostro server un’iscrizione push: un indirizzo presso il servizio push del tuo browser (gestito da Google, Mozilla, Apple o Microsoft, a seconda del browser) e le chiavi per cifrargli i messaggi. La conserviamo con la tua lingua e i giochi che hai scelto, e nient’altro: nessun indirizzo del wallet, nessun indirizzo IP. Quando viene vinto un round di uno di quei giochi, il nostro server invia il risultato, cifrato, tramite quel servizio push, che lo consegna al tuo browser secondo la propria politica. Disattivare le notifiche cancella l’iscrizione, e la cancelliamo anche quando il servizio push ci dice che non esiste più.',
        pushTablesBody:
          'Se attivi anche le notifiche dei tuoi tavoli e delle tue partite, il che richiede l’accesso, conserviamo l’iscrizione anche sotto l’indirizzo del tuo wallet, così i tuoi tavoli e le tue partite possono raggiungerti: il tuo turno, un tavolo che inizia, un premio pagato, un invito o una sfida. Disattivandole, l’indirizzo viene rimosso.',
      },
      thirdParties: {
        title: 'Servizi usati dal tuo browser',
        rpc: '{name}, da cui l’app legge il gioco e attraverso cui invia le tue transazioni: {endpoint}. Riceve il tuo indirizzo IP e gli account che l’app consulta, compreso quello del tuo wallet una volta collegato, secondo la politica del suo gestore.',
        rpcName: 'Un endpoint RPC di Solana',
        rpcHost: '{host} su questo sito',
        rpcPublic: 'l’endpoint pubblico di Solana per {cluster}',
        wallet:
          '{name}, come Solflare, Phantom o Backpack, che è un software del suo produttore, con la sua politica. Il sito gli chiede solo di collegarsi e di firmare le transazioni che approvi.',
        walletName: 'Il tuo wallet',
        links:
          '{name}: Solana Explorer, il faucet di Solana, GitHub e i nostri account social sono altri siti, con le loro politiche.',
        linksName: 'I link che apri',
        own: 'Font, suoni e immagini provengono dal nostro dominio, quindi caricare il sito non contatta nessun altro.',
      },
      browser: {
        title: 'Cosa resta nel tuo browser',
        body: 'L’app conserva alcune impostazioni nella memoria locale del tuo browser: il tuo tema, il tuo ultimo wallet, il tuo accesso, la tua scelta del paese, l’impostazione dei suoni, la tua lingua, l’aspetto della scacchiera di Queens, lo stile della cassa, la sala della roulette e i giocatori che hai silenziato. La pagina {cookies} le elenca. Se compri fiches, l’app conserva anche nell’IndexedDB del tuo browser una chiave che il tuo wallet autorizza a giocare le tue fiches: la pagina può firmare con essa, mai leggerla.',
        cache:
          'Per aprirsi senza connessione, l’app conserva anche copie delle pagine che visiti e dei propri file nella memoria cache del tuo browser. Ogni nuova versione del sito le sostituisce.',
      },
      purposes: {
        title: 'Perché, e cosa non facciamo mai',
        body: 'Trattiamo i dati sopra indicati solo per mostrare il sito, far funzionare il gioco a cui chiedi di giocare, mantenere il sito sicuro e risolvere problemi. Non ti tracciamo, non creiamo profili pubblicitari, non mostriamo pubblicità, non vendiamo dati né li condividiamo con inserzionisti.',
      },
      rights: {
        title: 'Le tue scelte e i tuoi diritti',
        flag: 'Puoi giocare senza la bandiera del tuo paese, sotto la bandiera 🏴‍☠️ Pirata, e senza un profilo.',
        clear:
          'Puoi cancellare le impostazioni nel tuo browser in qualsiasi momento, e usare un nuovo wallet quando vuoi.',
        law: 'A seconda di dove vivi, potresti avere il diritto di accedere ai dati personali che ti riguardano, di correggerli o cancellarli, o di opporti al modo in cui vengono usati. Scrivi a {email} e ti risponderemo. A parte il profilo che puoi scegliere di creare, non conserviamo quasi nulla su di te, e non possiamo modificare o cancellare ciò che è su Solana.',
      },
      children: {
        title: 'Minori',
        body: 'S☉Lucky è per persone dai 18 anni in su. Non trattiamo consapevolmente dati di persone più giovani.',
      },
      changes: {
        title: 'Modifiche e contatti',
        body: 'Aggiorneremo questa pagina quando il sito cambierà il modo in cui tratta i dati; la data in cima mostra l’ultima modifica. Domande: {email}.',
      },
    },

    cookies: {
      description:
        'Niente cookie, niente tracker: le impostazioni che l’app conserva nel tuo browser, e come rimuoverle.',
      none: {
        title: 'Niente cookie',
        p1: 'S☉Lucky non imposta cookie e non carica script di analisi, pubblicità o tracciamento. La politica di sicurezza del sito consente solo script del suo stesso dominio.',
        p2: 'Il nostro host, Cloudflare, può impostare cookie di sicurezza strettamente necessari, come {cookie}, quando è attiva la sua protezione dai bot. Cloudflare li usa per distinguere le persone dai bot, come spiega il suo {list}.',
        list: 'elenco dei cookie',
      },
      storage: {
        title: 'Cosa conserva l’app nel tuo browser',
        intro:
          'L’app salva alcune impostazioni nella memoria locale del tuo browser, così le ritrovi la volta successiva. Restano sul tuo dispositivo, con due eccezioni: la bandiera che scegli va sui biglietti che compri ed è mostrata a tutti sul sito mentre sei lì, e il tuo accesso viene inviato al nostro server quando visiti il sito, e il server verifica che sia tuo.',
        key: 'Chiave',
        holds: 'Contenuto',
        saved: 'Salvato',
        wallet: 'L’estensione del tuo wallet conserva i propri dati, secondo la politica del suo produttore.',
        cache:
          'Per aprirsi senza connessione, l’app conserva anche copie delle pagine che visiti e dei propri file nella memoria cache del tuo browser; ogni nuova versione del sito le sostituisce. Se attivi le notifiche delle estrazioni, il tuo browser conserva anche l’iscrizione push finché non le disattivi. Se compri fiches, conserva anche in IndexedDB la chiave che il tuo wallet autorizza a giocarle. Cancellare i dati di questo sito rimuove tutto.',
      },
      keys: {
        theme: {
          holds: 'Il tuo tema chiaro o scuro.',
          when: 'Quando cambi tema.',
        },
        look: {
          holds: 'Il tema che hai scelto: i colori del sito.',
          when: 'Quando scegli un tema.',
        },
        wallet: {
          holds: 'Il nome dell’ultimo wallet che hai collegato e il suo indirizzo, così l’app può ricollegarlo.',
          when: 'Quando colleghi un wallet; rimosso quando lo disconnetti.',
        },
        session: {
          holds:
            'Il tuo accesso: il messaggio firmato dal tuo wallet, con il tuo indirizzo e la sua scadenza, così la sessione resta attiva per 30 giorni.',
          when: 'Quando accedi o crei il tuo profilo; rimosso quando disconnetti il wallet.',
        },
        country: {
          holds: 'La bandiera del paese che hai scelto per i tuoi biglietti, o la bandiera 🏴‍☠️ Pirata.',
          when: 'Quando scegli una bandiera.',
        },
        sound: {
          holds: 'Se i suoni sono attivi o no.',
          when: 'Quando disattivi o riattivi i suoni.',
        },
        lang: {
          holds: 'La lingua che hai scelto, così l’app non te ne propone di nuovo un’altra.',
          when: 'Quando scegli una lingua, o rispondi alla proposta di leggere il sito nella tua.',
        },
        queensLook: {
          holds: 'I pezzi e la scacchiera che hai scelto per la scacchiera 3D di Queens.',
          when: 'Quando li scegli sopra una partita di Queens.',
        },
        muted: {
          holds:
            'I giocatori che hai silenziato: le loro righe di chat e i loro inviti restano nascosti su questo dispositivo.',
          when: 'Quando silenzi o riattivi un giocatore in una chat.',
        },
        cashierLook: {
          holds: 'Lo stile che hai scelto per ultimo nella cassa.',
          when: 'Quando scegli uno stile nella cassa.',
        },
        room: {
          holds: 'La sala che hai scelto per il tavolo della roulette.',
          when: 'Quando scegli una sala alla roulette, o il tema Cinese o Las Vegas.',
        },
      },
      clear: {
        title: 'Rimuoverli',
        disconnect: 'Disconnetti il tuo wallet nell’app per rimuovere {key} e {session}.',
        site: 'Cancella i dati di questo sito nelle impostazioni del browser per rimuoverli tutti.',
        private: 'In una finestra privata, vengono cancellati quando la chiudi.',
        reset: 'Rimuoverli azzera solo queste impostazioni; i tuoi biglietti sono su Solana e restano tuoi.',
      },
      banner: {
        title: 'Perché non c’è un banner dei cookie',
        body: 'Niente qui ti traccia, e ogni impostazione qui sopra esiste perché l’hai impostata tu. Quindi non c’è nulla da accettare o rifiutare.',
      },
    },

    play: {
      description: 'Come funzionano le probabilità, e dove trovare aiuto se giocare smette di essere divertente.',
      basics: {
        title: 'Prima di giocare',
        age: 'S☉Lucky è per persone dai 18 anni in su, dove le lotterie sono legali.',
        test: 'Questo sito gira su Solana {cluster}: le fiches costano SOL di test, che sono gratuiti e non hanno valore. È un buon modo per vedere come funziona il gioco senza spendere nulla.',
        real: 'Questo sito gira su Solana Mainnet: le fiches costano SOL veri.',
        fun: 'Gioca per divertimento, mai per guadagnare o per recuperare soldi persi.',
      },
      odds: {
        title: 'Conosci le probabilità',
        same: 'Nelle lotterie vince il biglietto più vicino a un numero casuale: la tua probabilità è la parte dell’intervallo di numeri più vicina ai tuoi numeri che a quelli di chiunque altro. Nella roulette, una puntata che copre n dei 100 numeri vince con una probabilità di n su 100. In Indovina il numero, ogni verifica trova il numero con una probabilità pari ai nuovi tentativi divisi per i numeri non ancora provati.',
        label:
          'Nessun numero è più fortunato di un altro: il numero estratto ha la stessa probabilità di essere qualsiasi numero dell’intervallo.',
        fee: 'Il vincitore riceve l’80% del montepremi. La commissione della casa, che il programma limita al 20%, esce dal resto, e ciò che avanza va al round successivo del gioco. Nella roulette, una puntata paga la sua quota equa meno il vantaggio della casa, e l’1% della puntata alimenta il jackpot. Quindi, considerando tutti i giocatori, biglietti e puntate restituiscono i soldi spesi per essi meno quella commissione o quel vantaggio: in media, un biglietto o una puntata restituisce meno di quanto costa.',
        nothing: 'Niente sul sito cambia queste probabilità.',
      },
      final: {
        title: 'I biglietti sono definitivi',
        body: 'Un biglietto o una puntata non si può annullare o rimborsare una volta piazzati. Le fiches si possono rivendere, ma la cassa trattiene il 10%, e le fiches bonus non si possono vendere.',
      },
      habits: {
        title: 'Che resti un divertimento',
        budget: 'Decidi in anticipo quanto accetti di perdere, e fermati quando quella somma è finita.',
        chase:
          'Non cercare mai di rifarti delle perdite, e non giocare mai con soldi presi in prestito o di cui hai bisogno.',
        mood: 'Non giocare in un momento di turbamento o di stanchezza, né dopo aver bevuto.',
        breaks: 'Fai delle pause, e lascia che il gioco resti una parte della tua vita tra tante.',
      },
      limits: {
        title: 'Stabilisci i tuoi limiti',
        intro: 'S☉Lucky non ha account, quindi non può impostare limiti né escluderti. Puoi impostare i tuoi:',
        wallet: 'Tieni un wallet separato con dentro solo ciò che accetti di spendere.',
        block: 'Usa un blocco siti o il controllo parentale del tuo dispositivo per bloccare il sito.',
        trust: 'Parlane con una persona di cui ti fidi, e chiedile di aiutarti a rispettare i tuoi limiti.',
      },
      help: {
        title: 'Chiedere aiuto',
        intro:
          'Se giocare ha smesso di essere divertente, o qualcuno a te vicino se ne preoccupa, queste organizzazioni indipendenti offrono aiuto gratuito e riservato. Non siamo affiliati a loro.',
        worldwide: 'In tutto il mondo: incontri e contatti per paese.',
        us: 'Stati Uniti.',
        uk: 'Regno Unito.',
        emergency: 'Se tu o qualcun altro siete in pericolo immediato, chiama il numero di emergenza locale.',
      },
    },
  },

  chips: {
    n: '{n} fiche | {n} fiches',
    noPrompt: 'Pagato con le tue fiches: nessuna conferma dal wallet.',
    buyMore: 'Compra fiches',
    get: 'Ottieni fiches',
    open: 'Le tue fiches: {chips}. Apri la cassa',
  },
  cashier: {
    kicker: 'Fiches S☉Lucky',
    title: 'Cassa',
    description: 'Compra fiches con SOL, o rivendile.',
    close: 'Chiudi la cassa',
    theme: 'Stile della cassa',
    themes: {
      chinese: 'Cinese',
      vegas: 'Las Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    yours: 'Le tue fiches',
    chips: 'Fiches',
    bonus: 'Bonus',
    bonusHint: 'Si gioca nei giochi della casa',
    live: 'Questo browser gioca le tue fiches senza conferme dal wallet fino al {date}.',
    notLive:
      'Il tuo prossimo acquisto o la tua prossima giocata permette a questo browser di giocare le tue fiches senza conferme dal wallet, per 30 giorni.',
    connect: 'Collega un wallet per comprare fiches.',
    sell: 'Rivendi fiches',
    sellAmount: 'Fiches da rivendere',
    sellable: 'Puoi rivenderne {n}',
    all: 'Tutte',
    sellNote:
      'Pagato in SOL all’estremo superiore della forchetta di prezzo di Pyth, meno il 10% della cassa. Le fiches bonus non si possono vendere.',
    sellFor: 'Rivendi {chips}',
    chests: 'Forzieri',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'Il prezzo di SOL di Pyth è troppo vecchio o troppo incerto per scambiare ora: riprova tra un attimo.',
    closed: 'La cassa non è ancora aperta.',
    off: '-{percent}%',
    rare: 'Raro',
    mix: '{chips} fiches + {bonus} bonus',
    buy: 'Compra',
    buyChest: 'Compra un forziere da {chips}',
    buying: 'Acquisto di {chips}',
    bought: 'Hai comprato {chips}.',
    selling: 'Vendita di {chips}',
    sold: 'Hai venduto {chips}: i SOL sono nel tuo wallet.',
    notes: {
      value:
        '100 fiches valgono {usd}. I forzieri hanno un prezzo in dollari e si pagano in SOL al prezzo SOL/USD di Pyth, preso all’estremo inferiore della sua forchetta.',
      bonus:
        'Lo sconto di un forziere arriva in fiches bonus. Il bonus si gioca alla roulette e nelle lotterie, mai ai tavoli, e non si può vendere. Un montepremi che contiene bonus paga ai suoi vincitori bonus nella stessa proporzione.',
      first: 'Il tuo primo acquisto paga anche ◎{rent} di rent per l’account che contiene le tue fiches.',
    },
  },
};

export default it;
