/** German: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const de: Dict = {
  meta: {
    title: 'S☉Lucky: Lotteriespiele auf Solana',
    description:
      'Dreh jede Minute das Roulette, wähle eine Zahl in der täglichen oder stündlichen Lotterie, oder spür die versteckte Zahl auf. In den Lotterien erhält der Gewinner 80 % des Pots; das Roulette zahlt feste Quoten aus der Bank des Hauses und lässt einen Jackpot wachsen. Jedes Ticket, jeder Einsatz, jeder Pot und jede Ziehung liegt auf Solana und kann von allen überprüft werden.',
    ogImageAlt: 'S☉Lucky, Lotteriespiele auf Solana',
  },

  nav: {
    play: 'Spielen',
    skip: 'Zum Inhalt springen',
    collapse: 'Menü einklappen',
    expand: 'Menü ausklappen',
  },

  lang: {
    label: 'Sprache',
  },

  music: {
    label: 'Musikplayer',
    play: 'Abspielen',
    pause: 'Pause',
    next: 'Nächster Titel',
    previous: 'Vorheriger Titel',
    volume: 'Lautstärke',
    seek: 'Position im Titel',
    credit: 'Musik von {artist}, {license}',
  },
  settings: {
    label: 'Einstellungen',
    theme: 'Design',
    light: 'Hell',
    dark: 'Dunkel',
    mode: 'Modus',
    themes: {
      classic: 'Klassisch',
      neon: 'Neon',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Polarlicht',
      chinese: 'Chinesisch',
      vegas: 'Vegas',
      pirate: 'Piraten',
      bitcoin: 'Bitcoin',
    },
    sound: 'Ton',
    back: 'Zurück',
  },

  update: {
    title: 'Eine neue Version ist bereit',
    hint: 'Neu laden, um sie sofort zu erhalten. Sie lädt sich auch beim nächsten Seitenwechsel von selbst.',
    reload: 'Neu laden',
  },

  install: {
    label: 'App installieren',
    ios: 'Um S☉Lucky zu installieren, öffne das Teilen-Menü deines Browsers und wähle „Zum Home-Bildschirm“.',
  },

  push: {
    on: 'Benachrichtige mich, wenn eine Runde dieses Spiels gewonnen wird',
    off: 'Benachrichtigungen für dieses Spiel ausschalten',
    enabled: 'Benachrichtigungen an',
    enabledHint: '{game}: Du bekommst jedes Mal eine Benachrichtigung, wenn eine Runde gewonnen wird.',
    disabled: 'Benachrichtigungen aus',
    blocked:
      'Benachrichtigungen sind für diese Website blockiert. Erlaube sie in den Einstellungen deines Browsers und versuch es dann noch einmal.',
    failed: 'Benachrichtigungen konnten nicht geändert werden. Versuch es noch einmal.',
    lottery: 'Runde {round}: Gezogen wurde {drawn}. Das nächstgelegene Ticket, {winning}, gewinnt {prize} Chips.',
    guess: 'Runde {round}: Die Zahl war {winning}. Der Tipp, der sie gefunden hat, gewinnt {prize} Chips.',
    tablesSignIn: 'Melde dich zuerst mit deiner Wallet an, damit wir wissen, welche Tische deine sind.',
    turn: 'Du bist dran.',
    start: 'Dein Tisch startet: Die erste Hand wird ausgeteilt.',
    won: 'Der Tisch ist beendet: Du hast {prize} Chips gewonnen.',
    tablesOn: 'Benachrichtige mich zu meinen Tischen und Partien',
    tablesOff: 'Benachrichtigungen zu meinen Tischen und Partien ausschalten',
    tablesEnabledHint:
      'Du erfährst, wenn du am Zug bist, wenn dein Tisch beginnt, wenn du gewinnst und wenn dich jemand einlädt oder herausfordert.',
    invite: '{name} lädt dich an einen Tisch ein.',
    challenge: '{name} fordert dich zu einer Partie heraus.',
  },

  header: {
    beta: 'Beta',
    getSol: 'SOL holen',
    faucetTip: 'Öffnet den Solana-Faucet mit deiner Adresse und ◎{amount} schon eingetragen',
  },

  network: {
    label: 'Netzwerk',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: Chips kosten Test-SOL ohne echten Wert',
    mainHere: 'Solana Mainnet: Chips kosten echte SOL',
    goTest: 'Mit kostenlosen Test-SOL spielen',
    goMain: 'Mit echten SOL im Solana Mainnet spielen',
    soon: 'Demnächst',
  },

  faucet: {
    request: 'Fordere Test-SOL im Faucet an',
    requestHint:
      'Deine Adresse und ◎{amount} sind schon eingetragen: Schließ die Prüfung ab und tippe dann auf „Confirm Airdrop“.',
    airdropped: 'Airdrop von ◎1 erhalten',
    airdroppedHint: 'Die Test-SOL sind auf {cluster} angekommen. Du kannst jetzt Tickets kaufen.',
    failed: 'Airdrop fehlgeschlagen',
    slow: 'Der Airdrop wurde angenommen, aber das Guthaben ist noch nicht aktualisiert. Lade gleich neu.',
  },

  footer: {
    license: 'MIT-Lizenz',
    program: 'Programm {address} auf {cluster}.',
    age: 'Nur ab 18. Spiel zum Spaß und nur dort, wo Lotterien legal sind.',
    legal: 'Rechtliches',
    languages: 'Sprachen',
    source: 'Quellcode',
    builtOn: 'Gebaut auf {solana}',
    madeBy: 'Entwickelt von {nexow}',
  },

  home: {
    lead: 'Ein Roulette, das sich jede Minute dreht, eine Ziehung jeden Tag, eine Ziehung jede Stunde und eine versteckte Zahl zum Aufspüren. In den Lotterien erhält der Gewinner 80 % des Pots, und der Rest geht in die nächste Runde über; das Roulette zahlt feste Quoten aus der Bank des Hauses und lässt einen Jackpot wachsen. Jeder Chip, jedes Ticket und jede Ziehung liegt auf Solana, wo alle es überprüfen können.',
    playNow: 'Jetzt spielen',
    howItWorks: 'So funktioniert’s',

    how: {
      tag: 'So funktioniert’s',
    },

    fairness: {
      tag: 'Fairness',
      title: 'Vertrau uns nicht. Prüf nach.',
      description:
        'S☉Lucky ist ein Solana-Programm, kein Server, der dein Geld verwahrt. Diese Regeln setzt sein Code durch.',
      rules: {
        locked: {
          title: 'Der Pot ist im Programm eingeschlossen',
          description:
            'Gesetzte Chips gehen in den Pot der Runde und werden im eigenen Konto der Runde gezählt. Das Programm zahlt davon nur den Gewinnern ihren Anteil (80 % in den Lotterien), nimmt die Hausgebühr und gibt den Rest an die nächste Runde des Spiels. Beim Roulette nimmt die Bank des Hauses die Einsätze an und zahlt jedem gewinnenden Einsatz seine Quote, und 1 % jedes Einsatzes geht in den Jackpot. Niemand kann Chips aus einem Pot nehmen.',
        },
        draw: {
          title: 'Eine Ziehung, die niemand vorhersagen kann',
          description:
            'Jeder Kauf fließt in die Entropie der Runde ein. Wenn eine Runde endet, legt sie einen Slot einige Sekunden in der Zukunft fest; der Hash dieses Slots, bis dahin allen unbekannt, bestimmt die Zahl, an der die Tickets gemessen werden.',
        },
        anyone: {
          title: 'Alle können es ausführen',
          description:
            'Schließen, Ziehen und Auszahlen stehen allen offen. Wäre der Betreiber morgen verschwunden, könnte jeder Spieler trotzdem jede Runde zu Ende bringen.',
        },
        browser: {
          title: 'Prüfbar in deinem Browser',
          description:
            'Jede Rundenseite berechnet die Ziehung aus öffentlichen Daten neu: der Entropie, dem Slot-Hash, der gezogenen Zahl und dem nächstgelegenen Ticket. Gleiche Eingaben, gleicher Gewinner.',
        },
        limits: {
          title: 'Harte Grenzen für das Haus',
          description:
            'Das Programm zahlt dem Gewinner immer 80 % eines Lotterie-Pots, zahlt jedem gewinnenden Roulette-Einsatz seine Quote und begrenzt die Gebühr auf 20 %. Preis- und Gebührenänderungen gelten erst für danach geöffnete Runden, und wer kauft, zahlt nie mehr als den angezeigten Preis.',
        },
        guessDraw: {
          title: 'Eine Prüfung, die niemand vorhersagen kann',
          description:
            'Jeder Tipp fließt in die Entropie der Runde ein. Das Versiegeln der neuen Tipps legt einen Slot einige Sekunden in der Zukunft fest; der Hash dieses Slots, bis dahin allen unbekannt, entscheidet, ob einer von ihnen die Zahl gefunden hat.',
        },
        guessBrowser: {
          title: 'Prüfbar in deinem Browser',
          description:
            'Jede Rundenseite berechnet die Prüfung, die sie beendet hat, aus öffentlichen Daten neu: der Entropie, dem Slot-Hash und dem Tipp, der die Zahl gefunden hat. Gleiche Eingaben, gleicher Gewinner.',
        },
        open: {
          title: 'Open Source',
          description: 'Das Programm, die App und die Betreiberskripte sind öffentlich, mit Tests für jede Regel.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Fragen',
      description: 'Noch unsicher? Das Programm, die App und die Betreiberskripte sind Open Source.',
      readCode: 'Code lesen',
      items: {
        what: {
          q: 'Was ist S☉Lucky?',
          a: 'S☉Lucky sind vier Lotteriespiele auf Solana, entwickelt von Nexow, Inc.: ein Roulette, eine tägliche Lotterie, eine stündliche Lotterie und Errate die Zahl. Jedes Ticket, jeder Einsatz, jeder Pot und jede Ziehung ist ein Konto eines quelloffenen Solana-Programms, sodass alle sie überprüfen können. In den Lotterien und bei „Errate die Zahl“ erhält der Gewinner 80 % des Pots; die Hausgebühr geht vom Rest ab, und was übrig bleibt, geht in die nächste Runde des Spiels über. Beim Roulette spielst du gegen das Haus: Seine Bank zahlt jedem gewinnenden Einsatz feste Quoten, abzüglich eines kleinen Hausvorteils, und ein Teil jedes Einsatzes lässt einen Jackpot wachsen.',
        },
        roulette: {
          q: 'Wie funktioniert das Roulette?',
          a: 'Jede Minute (UTC) öffnet eine neue Runde, auf einem Rad mit den Zahlen 0 bis 99 der Reihe nach, auf dem die 99 neben der 0 liegt. Du spielst gegen das Haus: Setze, so viel du willst, auf eine Zahl, einen Abschnitt oder eine Farbe. Sekunden nach dem Ende der Minute bleibt die Kugel auf einer Zufallszahl liegen, und jeder Einsatz, der sie abdeckt, gewinnt seinen Einsatz mal 100 geteilt durch die Anzahl der Zahlen, die er abdeckt, abzüglich des Hausvorteils von 2 %: das 98-Fache des Einsatzes auf einer einzelnen Zahl. Die Bank des Hauses zahlt die Gewinne aus und nimmt nie Einsätze an, die sie nicht bezahlen könnte. 1 % jedes Einsatzes fließt in den Jackpot: Eine Drehung, die einen Gewinn auszahlt, hat eine Chance von eins zu 1.440, ihn zu treffen, und dann teilen sich ihre gewinnenden Einsätze 90 % davon, im Verhältnis zu ihren Gewinnen. Eine Stunde nach dem Ende der Runde wird ihr Konto geschlossen.',
        },
        guess: {
          q: 'Wie funktioniert Errate die Zahl?',
          a: 'Es spielt sich so, als würde jede Runde eine Zahl von 0 bis {max} verstecken, die niemand kennt, auch der Betreiber nicht. Jeder Tipp ist ein Ticket auf eine Zahl, die in der Runde noch niemand versucht hat. Alle paar Sekunden werden die neuen Tipps versiegelt und mit dem Hash eines Slots geprüft, den vorher niemand kennen konnte. Trifft einer, gewinnt sein Besitzer 80 % des Pots, und sofort beginnt eine neue Runde; sonst scheiden diese Zahlen aus, und die Runde geht weiter, ohne Frist.',
        },
        real: {
          q: 'Ist das echtes Geld?',
          a: 'Ja. Diese Website läuft auf Solana Mainnet: Chips werden mit echten SOL gekauft und für echte SOL zurückverkauft. Um die Spiele erst mit kostenlosen Test-SOL auszuprobieren, wähle im Einstellungsmenü das Testnetz. Spiele nur mit Geld, dessen Verlust du dir leisten kannst, und nur dort, wo Online-Lotterien für dich legal sind.',
          test: 'Nein. Diese Website läuft auf Solana {cluster}, wo SOL kostenloses Testgeld aus dem Faucet ist und keinen Wert hat. So lernst du die Spiele kennen, ohne etwas auszugeben. Dieselben Spiele laufen mit echten SOL auf Solana Mainnet: Wähle es im Einstellungsmenü.',
        },
        price: {
          q: 'Was kostet ein Ticket?',
          a: 'Der Preis jedes Spiels wird on-chain in Chips festgelegt und auf seiner Seite „Spielen“ angezeigt; beim Roulette ist er der Mindesteinsatz, und du wählst deine Einsätze darüber. Chips kaufst du mit SOL an der Kasse: 100 Chips sind zum SOL/USD-Kurs von Pyth einen US-Dollar wert, und die größeren Truhen enthalten Bonuschips, die beim Roulette und in den Lotterien spielen, aber nicht verkauft werden können. Der Rückverkauf von Chips kostet 10 %. Die Kasse zahlt die Rent der Konten, die die Spiele eröffnen; dein erster Kauf zahlt die Rent des Kontos, das deine Chips verwahrt.',
        },
        odds: {
          q: 'Wie werden meine Chancen berechnet?',
          a: 'In den Lotterien gewinnt das Ticket, das der gezogenen Zahl am nächsten liegt. Deine Chance ist also der Anteil des Zahlenbereichs, der näher an deinen Zahlen liegt als an denen aller anderen: Eine Zahl weit weg von den anderen Tickets deckt mehr davon ab. Beim Roulette bleibt die Kugel auf einer von 100 Zahlen liegen, jede gleich wahrscheinlich: Ein Einsatz, der n Zahlen abdeckt, gewinnt n-mal von 100 und zahlt seinen Einsatz mal 100 geteilt durch n, abzüglich des Hausvorteils. Bei „Errate die Zahl“ findet jede Prüfung die Zahl mit einer Chance von neuen Tipps geteilt durch die noch nicht probierten Zahlen.',
        },
        draw: {
          q: 'Was, wenn niemand die Runde zieht?',
          a: 'Ein kleiner Bot (der Crank) schließt, zieht und zahlt jede Lotterierunde innerhalb von Sekunden nach ihrem Ende aus und prüft alle paar Sekunden neue Tipps. Alle können dasselbe auf der Seite „Spielen“ tun. Wird der festgelegte Slot jemals zu alt, um ihn zu lesen (etwa drei Minuten), kann die Runde erneut geschlossen werden, um einen neuen festzulegen; das Programm erlaubt das nur, wenn der alte Slot nachweislich außer Reichweite ist.',
        },
        country: {
          q: 'Warum zeigt ihr mein Land an?',
          a: 'S☉Lucky hat schon immer neben jedem Ticket eine Flagge angezeigt: die 🏴‍☠️ Piratenflagge, bis du ein Land wählst, in deinem Profil oder vor dem Kauf. Sie wird mit deinem Ticket on-chain gespeichert.',
        },
        validator: {
          q: 'Kann ein Validator bei der Ziehung betrügen?',
          a: 'Spieler können es nicht: Der Gewinner-Hash existiert noch nicht, wenn der Verkauf schließt. Der Validator, der den festgelegten Slot produziert, könnte ihn beeinflussen, indem er wählt, was in diesen Block kommt, oder ihn auslässt. Die Ziehung nutzt noch kein verifizierbares Zufallsorakel; das README auf GitHub erklärt diese Grenzen.',
        },
      },
    },

    live: {
      drawIn: 'Ziehung in',
      noDeadline: 'Ohne Frist',
    },

    split: {
      title: 'jedes Pots gehen an den Gewinner',
      rouletteTitle: 'jedes Einsatzes kommen im Durchschnitt als Gewinne zurück',
      lead: 'Das Programm schreibt sie dem Besitzer des Gewinnertickets in Chips gut, sobald die Runde abgewickelt ist. Die Hausgebühr geht von den übrigen {rest} ab, und was übrig bleibt, geht in die nächste Runde des Spiels über.',
      rouletteLead:
        'Jeder Einsatz zahlt seine faire Quote, 100 geteilt durch die Anzahl der Zahlen, die er abdeckt, abzüglich des Hausvorteils von {rest}, aus der Bank des Hauses, sobald die Runde gezogen ist. Zusätzlich fließt 1 % jedes Einsatzes in den Jackpot.',
      back: 'Zurückgezahlt',
      edge: 'Hausvorteil',
      winner: 'Gewinner',
      fee: 'Hausgebühr',
      carry: 'Nächste Runde',
    },

    winners: {
      tag: 'Gewinner',
      title: 'Jeder Gewinner, on-chain',
      description:
        'Die zuletzt abgewickelten Runden dieses Spiels, gelesen aus den Konten des Programms. Jede verlinkt auf ihre Rundenseite, wo sich das Ergebnis nachrechnen lässt.',
      paid: 'An Gewinner ausgezahlt',
      rounds: 'Abgewickelte Runden',
      empty: 'Noch keine Runde wurde abgewickelt.',
      drawn: 'Gezogen: {number}',
      found: 'Zahl gefunden',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} auf Solana',
    daily: {
      kicker: 'Tägliche Lotterie · eine Ziehung am Tag',
      title: 'Wähle eine Zahl.',
      titleEnd: 'Gewinne um Mitternacht.',
      lead: 'Eine Runde am Tag, von 00:00 bis 24:00 UTC. Wähle eine beliebige Zahl von 0 bis {max}: Direkt nach Mitternacht wird eine Zufallszahl gezogen, und das Ticket, das ihr am nächsten liegt, gewinnt 80 % des Pots. Die Hausgebühr geht vom Rest ab, und was übrig bleibt, wird auf den nächsten Tag übertragen.',
      how: {
        title: 'Vier Schritte, eine Ziehung am Tag',
        description:
          'Die Runden folgen dem UTC-Kalender: Eine neue öffnet um 00:00 UTC und wird direkt nach der nächsten Mitternacht gezogen.',
      },
      steps: {
        wallet: {
          title: 'Verbinde eine Wallet',
          description:
            'Solflare, Phantom, Backpack oder jede Wallet, die den Wallet Standard unterstützt. Kein Konto, keine E-Mail.',
          when: 'Jederzeit',
        },
        number: {
          title: 'Wähle deine Zahl',
          description:
            'Eine beliebige Zahl von 0 bis {max}. Jede Zahl kann pro Tag nur von einem Ticket belegt werden, also sei schnell.',
          when: 'Bis Mitternacht UTC',
        },
        pot: {
          title: 'Sieh dem Pot beim Wachsen zu',
          description:
            'Jedes Ticket legt seinen Preis in den Pot, den das eigene Konto der Runde auf Solana verwahrt. Niemand sonst kann ihn bewegen.',
          when: 'Den ganzen Tag',
        },
        win: {
          title: 'Gewinne um Mitternacht UTC',
          description:
            'Eine Zufallszahl wird gezogen, und das Ticket, das ihr am nächsten liegt, gewinnt 80 % des Pots. Die Hausgebühr geht vom Rest ab, und was übrig bleibt, wird auf den nächsten Tag übertragen.',
          when: 'Direkt nach Mitternacht UTC',
        },
      },
      cta: {
        kicker: 'Jeden Tag nach Mitternacht UTC gezogen',
        title: 'Der heutige Pot wartet',
        description: 'Wähle eine Zahl, die noch niemand genommen hat. Viel Glück!',
      },
    },
    hourly: {
      kicker: 'Stündliche Lotterie · 24 Ziehungen am Tag',
      title: 'Wähle eine Zahl.',
      titleEnd: 'Gewinne zur vollen Stunde.',
      lead: 'Jede Stunde eine neue Runde, zur vollen Stunde (UTC). Wähle eine beliebige Zahl von 0 bis {max}: Direkt nach Ende der Stunde wird eine Zufallszahl gezogen, und das Ticket, das ihr am nächsten liegt, gewinnt 80 % des Pots. Die Hausgebühr geht vom Rest ab, und was übrig bleibt, wird auf die nächste Stunde übertragen.',
      how: {
        title: 'Vier Schritte, eine Ziehung pro Stunde',
        description:
          'Die Runden folgen der UTC-Uhr: Eine neue öffnet zu Beginn jeder Stunde und wird direkt nach deren Ende gezogen.',
      },
      steps: {
        wallet: {
          title: 'Verbinde eine Wallet',
          description:
            'Solflare, Phantom, Backpack oder jede Wallet, die den Wallet Standard unterstützt. Kein Konto, keine E-Mail.',
          when: 'Jederzeit',
        },
        number: {
          title: 'Wähle deine Zahl',
          description:
            'Eine beliebige Zahl von 0 bis {max}. Jede Zahl kann pro Stunde nur von einem Ticket belegt werden, also sei schnell.',
          when: 'Bis zum Ende der Stunde',
        },
        pot: {
          title: 'Sieh dem Pot beim Wachsen zu',
          description:
            'Jedes Ticket legt seinen Preis in den Pot, den das eigene Konto der Runde auf Solana verwahrt. Niemand sonst kann ihn bewegen.',
          when: 'Die ganze Stunde',
        },
        win: {
          title: 'Gewinne zur vollen Stunde',
          description:
            'Eine Zufallszahl wird gezogen, und das Ticket, das ihr am nächsten liegt, gewinnt 80 % des Pots. Die Hausgebühr geht vom Rest ab, und was übrig bleibt, wird auf die nächste Stunde übertragen.',
          when: 'Direkt nach Ende der Stunde',
        },
      },
      cta: {
        kicker: 'Jede Stunde gezogen, zur vollen Stunde',
        title: 'Der Pot dieser Stunde wartet',
        description: 'Wähle eine Zahl, die in dieser Stunde noch niemand genommen hat. Viel Glück!',
      },
    },
    guess: {
      kicker: 'Errate die Zahl · ohne Frist',
      title: 'Finde die Zahl.',
      titleEnd: 'Vor allen anderen.',
      lead: 'Jede Runde spielt sich so, als würde sie eine Zahl von 0 bis {max} verstecken, die niemand kennt, auch der Betreiber nicht. Jeder Tipp ist ein Ticket auf eine Zahl, die in der Runde noch niemand versucht hat. Alle paar Sekunden werden die neuen Tipps geprüft: Der Tipp, der die Zahl findet, gewinnt 80 % des Pots, und sofort beginnt eine neue Runde.',
      how: {
        title: 'Vier Schritte, ohne Frist',
        description:
          'Eine Runde dauert, bis ein Tipp ihre Zahl findet. Dann öffnet die nächste Runde, mit einer neuen Zahl zum Finden.',
      },
      steps: {
        wallet: {
          title: 'Verbinde eine Wallet',
          description:
            'Solflare, Phantom, Backpack oder jede Wallet, die den Wallet Standard unterstützt. Kein Konto, keine E-Mail.',
          when: 'Jederzeit',
        },
        guess: {
          title: 'Gib einen Tipp ab',
          description:
            'Eine beliebige Zahl von 0 bis {max}, die in der Runde noch niemand versucht hat. Jeder Tipp ist ein Ticket, und sein Preis fließt in den Pot.',
          when: 'Jederzeit',
        },
        check: {
          title: 'In Sekunden geprüft',
          description:
            'Alle paar Sekunden werden die neuen Tipps versiegelt und mit dem Hash eines Slots geprüft, den vorher niemand kennen konnte. Ein Tipp, der danebenliegt, nimmt seine Zahl aus der Runde.',
          when: 'Alle paar Sekunden',
        },
        win: {
          title: 'Finde sie zuerst',
          description:
            'Der Tipp, der die Zahl findet, gewinnt 80 % des Pots. Die Hausgebühr geht vom Rest ab, was übrig bleibt, wird übertragen, und sofort beginnt eine neue Runde.',
          when: 'Sobald sie gefunden ist',
        },
      },
      cta: {
        kicker: 'Alle paar Sekunden geprüft',
        title: 'Die Zahl ist noch da draußen',
        description: 'Versuch eine Zahl, die noch niemand versucht hat. Viel Glück!',
      },
    },
    roulette: {
      kicker: 'Roulette · jede Minute ein Dreh',
      title: 'Wähle eine Zahl.',
      titleEnd: 'Gewinne jede Minute.',
      lead: 'Jede Minute eine neue Runde (UTC), auf einem Rad mit den Zahlen 0 bis 99. Setze gegen das Haus auf Zahlen, Abschnitte oder Farben: Sekunden nach dem Ende der Minute bleibt die Kugel auf einer Zufallszahl liegen, und die Bank des Hauses zahlt jedem Einsatz, der sie abdeckt, seine Quote, bis zum 98-Fachen des Einsatzes auf einer einzelnen Zahl. 1 % jedes Einsatzes lässt einen Jackpot wachsen, den eine gewinnende Drehung treffen kann.',
      how: {
        title: 'Vier Schritte, ein Dreh pro Minute',
        description:
          'Die Runden folgen der UTC-Uhr: Eine neue öffnet zu Beginn jeder Minute und wird Sekunden nach deren Ende gezogen.',
      },
      steps: {
        wallet: {
          title: 'Verbinde eine Wallet',
          description:
            'Solflare, Phantom, Backpack oder jede Wallet, die den Wallet Standard unterstützt. Kein Konto, keine E-Mail.',
          when: 'Jederzeit',
        },
        number: {
          title: 'Wähle deine Zahlen',
          description:
            'Wähle einen Chip und tippe auf Zahlen, Abschnitte oder Farben des Rads, von 0 bis 99. Der Tisch zeigt, was jeder Einsatz zahlt.',
          when: 'Bis zum Ende der Minute',
        },
        pot: {
          title: 'Der Jackpot wächst',
          description:
            'Die Bank des Hauses nimmt jeden Einsatz an und hält bereit, was sie auszahlen könnte. 1 % jedes Einsatzes fließt in den Jackpot.',
          when: 'Die ganze Minute',
        },
        win: {
          title: 'Gewinne, wenn das Rad stehen bleibt',
          description:
            'Die Kugel bleibt auf einer Zufallszahl liegen, und jeder Einsatz, der sie abdeckt, erhält seine Quote ausgezahlt. Eine Drehung, die einen Gewinn auszahlt, hat eine Chance von 1 zu 1.440, den Jackpot zu treffen: Ihre gewinnenden Einsätze teilen sich 90 % davon.',
          when: 'Sekunden nach Ende der Minute',
        },
      },
      cta: {
        kicker: 'Jede Minute gedreht',
        title: 'Das Rad dreht sich bald wieder',
        description: 'Platziere deine Einsätze, bevor die Minute endet. Viel Glück!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Ziehung',
    pot: 'Heutiger Pot',
    potHour: 'Pot dieser Stunde',
    toDraw: 'bis zur Ziehung · {day}',
    potMinute: 'Pot dieser Minute',
    tickets: 'heute {n} Ticket | heute {n} Tickets',
    ticketsHour: '{n} Ticket in dieser Stunde | {n} Tickets in dieser Stunde',
    ticketsMinute: '{n} Ticket in dieser Minute | {n} Tickets in dieser Minute',
    guesses: '{n} Tipp in dieser Runde | {n} Tipps in dieser Runde',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Tickets',
    bets: 'Einsätze',
    players: 'Spieler',
    countries: 'Länder',
    ticket: 'Ticket',
    yourTickets: 'Deine Tickets',
    yourBets: 'Deine Einsätze',
    winChance: 'Gewinnchance',
    chance: 'Chance',
    todaysPot: 'Pot',
    waiting: 'Wartend',
    numbersLeft: 'Übrige Zahlen',
    winners: 'Gewinner',
    averagePot: 'Pot im Schnitt',
    biggestPot: 'Größter Pot',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: 'noch {time}',
  },

  play: {
    description:
      'Wähle eine Zahl in der täglichen oder stündlichen Lotterie, oder spür die versteckte auf, und sieh live auf Solana zu, wie der Pot wächst.',
    testMoney: 'Du spielst auf Solana {cluster}: Chips kosten Test-SOL ohne echten Wert.',
    localFunds: 'Richte deine Wallet auf {url} aus und lade sie dann auf mit: {command}',
    phantomFunds:
      'In Phantom: Settings → Developer Settings → Testnet Mode aktivieren → {cluster} auswählen. Hol dir dann kostenlose Test-SOL vom Faucet.',
    openFaucet: 'Faucet öffnen',
    retry: 'Erneut versuchen',
    rpcError: 'Der Solana-RPC-Endpunkt ist nicht erreichbar ({reason})',
    fundHow: 'Test-SOL holen',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Wähle eine',
    title: 'Zahl',
    win: 'Gewinne',
    taken: 'In dieser Runde schon vergeben',
    range: '0 bis {max}, ein Ticket pro Zahl',
    pad: 'Ziffernblock',
    reset: 'Zurücksetzen',
    delete: 'Letzte Ziffer löschen',
    dip: 'Quicktipp',
    searchCountry: 'Land suchen',
    notSetUp: 'Dieses Spiel ist in diesem Netzwerk noch nicht eingerichtet.',
    paused: 'Der Ticketverkauf ist pausiert.',
    buy: '{number} für {price} kaufen',
    takenToday: '{number} ist vergeben',
    outOfRange: 'Zahl außerhalb des Bereichs',
    loading: 'Runde wird geladen…',
    unavailable: 'Runde nicht verfügbar',
    closing: 'Diese Runde schließt gleich',
    over: 'Diese Runde ist vorbei',
    full: 'Diese Runde ist voll',
    keys: 'Mit 0–9 tippen, ⌫ löscht, Enter kauft.',
    best: 'Bester Platz',
    bestHint: 'Wählt die freie Zahl mit dem größten Anteil an der Ziehung, Stand jetzt',
    share: 'Gewinnchance mit {number}',
    wins: 'Gewinnt, wenn die Ziehung zwischen {lo} und {hi} landet. Später in der Nähe gekaufte Lose verkleinern das.',
    yourPick: 'Deine Zahl',
    line: 'Tippe oder ziehe auf der Linie, um eine Zahl zu wählen',
  },

  batch: {
    one: 'Eine Zahl',
    many: 'Mehrere Zahlen',
    from: 'Von',
    to: 'Bis',
    count: 'Wie viele',
    upTo: 'Bis zu {n}',
    random: 'Zufällig',
    spread: 'Verteilt',
    randomHint: 'Freie Zahlen, zufällig aus dem Bereich gewählt.',
    spreadHint:
      'Freie Zahlen, gleichmäßig über den Bereich verteilt. Das nächstgelegene Ticket gewinnt, darum decken verteilte Zahlen mehr von der Linie ab.',
    onlyFree: 'Nur {n} freie Zahl in diesem Bereich | Nur {n} freie Zahlen in diesem Bereich',
    again: 'Neu wählen',
    whole: 'Ganzer Bereich',
    picked: '{n} Zahl gewählt | {n} Zahlen gewählt',
    share: 'Gewinnchance mit diesen',
    shareHint: 'Ihr Anteil an der Linie, Stand jetzt. Später in der Nähe gekaufte Tickets verkleinern ihn.',
    chance: 'Chance, dass eine davon die Zahl ist',
    none: 'Keine freie Zahl zum Kaufen',
    buy: '{n} Ticket für {price} kaufen | {n} Tickets für {price} kaufen',
    viaWallet:
      '{n} Transaktion, mit einer einzigen Freigabe in deiner Wallet. | {n} Transaktionen, mit einer einzigen Freigabe in deiner Wallet.',
    buying: 'Kauf von {n} Ticket | Kauf von {n} Tickets',
    bought: '{n} Ticket gekauft | {n} Tickets gekauft',
    boughtSome: '{n} von {count} Tickets gekauft: Jemand war bei den anderen Zahlen schneller',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Enthält {carry}, übertragen aus der letzten Runde',
    split: '80 % an den Gewinner · {fee} Hausgebühr · der Rest an die nächste Runde',
    inPlay: 'Zahlen im Spiel',
    empty: 'Noch keine Tickets',
    beFirst: 'Sei der Erste, der in dieser Runde eine Zahl wählt.',
    search: 'Zahl, Wallet oder Land suchen',
    clearSearch: 'Suche löschen',
    noMatch: 'Nichts im Spiel passt zu „{query}“',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Spiele',
    title: 'Vier Arten zu spielen',
    description:
      'Zahlen von 0 bis {max} in den Lotterien und bei „Errate die Zahl“, und von 0 bis 99 auf dem Rad des Roulettes. In den Lotterien und bei „Errate die Zahl“ erhält der Gewinner 80 % des Pots; die Hausgebühr geht vom Rest ab, und was übrig bleibt, geht in die nächste Runde über. Das Roulette zahlt feste Quoten aus der Bank des Hauses und lässt einen Jackpot wachsen.',
    /** On a game's page, over the cards of the three others. */
    others: 'Drei weitere Arten zu spielen',
    discover: 'Entdecken',
    lottery: { short: 'Lotterie' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Texas-Hold’em-Turniertische auf Solana: Eröffne einen mit deinem eigenen Buy-in, deinen Blinds und Preisen, oder nimm Platz. Die Gewinner werden in Chips ausgezahlt.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack live zwischen zwei Seiten mit 1 bis 3 Spielern: Eröffne einen Tisch oder nimm für seinen Einsatz in Chips Platz, und die Seite, die ihre Hände gewinnt, holt den Pot. Zuschauen kann jeder.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat an Live-Tischen mit 1 bis 4 Plätzen pro Seite: Zahl den Einsatz eines Tisches in Chips, um beim Spieler oder bei der Bank Platz zu nehmen, ein Slot, den niemand kennen kann, teilt die Karten aus, und die Gewinnerseite teilt sich den Pot. Zuschauen kann jeder.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Schach mit einer ausgeteilten Armee, ein Spieler gegen einen anderen: je ein König, eine bis drei Damen und ein Joker, mit Uhr. Der Gewinner erhält beide Einsätze.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'Eine Drehung jede Minute auf einem Rad mit 100 Zahlen. Setze gegen das Haus: Eine einzelne Zahl zahlt das 98-Fache des Einsatzes, und 1 % jedes Einsatzes lässt einen Jackpot wachsen.',
    },
    daily: {
      name: 'Tägliche Lotterie',
      short: 'Täglich',
      description:
        'Eine Ziehung jeden Tag nach Mitternacht UTC. Das Ticket, das der gezogenen Zahl am nächsten liegt, gewinnt.',
    },
    hourly: {
      name: 'Stündliche Lotterie',
      short: 'Stündlich',
      description:
        'Eine Ziehung jede Stunde, zur vollen Stunde (UTC). Das Ticket, das der gezogenen Zahl am nächsten liegt, gewinnt.',
    },
    guess: {
      name: 'Errate die Zahl',
      short: 'Raten',
      description:
        'Ohne Frist. Neue Tipps werden alle paar Sekunden geprüft, bis einer die Zahl der Runde findet; dann beginnt eine neue Runde.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Bis jemand sie findet',
    odds: 'Jede Prüfung findet die Zahl mit einer Chance von neuen Tipps geteilt durch die {n} noch nicht probierten Zahlen.',
    bought: 'Tipp {number} ist drin. Er wird in ein paar Sekunden geprüft.',
    sealing: 'Versiegelung der letzten Tipps von Runde {day}',
    checkNow: 'Jetzt prüfen',
    checkHint:
      'Ein Bot prüft alle paar Sekunden neue Tipps. Alle können die Prüfung ausführen; sie kostet Netzwerkgebühren.',
    missed: 'Nicht die Zahl: {numbers}',
    left: 'Die Zahl ist eine der {n} noch nicht probierten Zahlen.',
    foundByYou: 'Du hast sie gefunden! {number} war die Zahl',
    foundByOther: 'Ein anderer Spieler hat die Zahl gefunden',
    nextRound: 'Eine neue Runde mit einer neuen Zahl ist im Verkauf.',
    perGuess: 'Jeder Tipp: 1 zu {n} bei der nächsten Prüfung',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Machen Sie Ihr Spiel',
    noMoreBets: 'Nichts geht mehr',
    lastBets: 'Letzte Einsätze',
    spinning: 'Das Rad dreht sich…',
    landed: 'Die Kugel ist auf {number} liegen geblieben',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Deinen Chips gutgeschrieben.',
    paying: 'Wird deinen Chips gutgeschrieben, sobald die Runde abgewickelt ist.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'Das Haus hat {amount} an die gewinnenden Einsätze ausgezahlt.',
    nobody: 'Kein Einsatz hat bei dieser Drehung gewonnen.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Diesmal nicht.',
    table: 'Roulettetisch, Zahlen 0 bis {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, zahlt {odds}',
    area: '{label}, zahlt {odds}',
    selected: '{stake} zum Setzen',
    yourWin: 'du gewinnst {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Eine Zahl zahlt',
    tapHint: 'Wähle einen Chip und tippe dann auf den Tisch.',
    hint: 'Wähle einen Chip und tippe dann auf Zahlen, einen Abschnitt oder eine Farbe: Jedes Tippen setzt den Chip einmal auf alle abgedeckten Zahlen. Bleibt die Kugel auf einer davon liegen, zahlt das Haus den Einsatz mal 100 geteilt durch die Anzahl der abgedeckten Zahlen, abzüglich seines Hausvorteils von {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} zum Setzen',
    upTo: 'Gewinnt bis zu',
    fine: 'Ein Einsatz zahlt seine faire Quote abzüglich des Hausvorteils von {edge}, und {jackpot} davon fließt in den Jackpot. Bonuschips gewinnen Bonuschips.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Mit {stake} hier gewinnst du {amount}',
    place: '{price} setzen',
    minimum: 'Mindesteinsatz: {price}',
    tooMany: 'Zu viele verschiedene Beträge: Nutze weniger Chipgrößen',
    placing: '{amount} werden am Roulette gesetzt',
    placed: 'Einsatz platziert: {amount}.',
    clear: 'Leeren',
    undo: 'Rückgängig',
    repeat: 'Letzten Einsatz wiederholen',
    double: 'Verdoppeln',
    neighbours: 'Nachbarn',
    neighboursHint:
      'Nachbarn: Jede Zahl, die du antippst, bekommt auch einen Chip auf ihre zwei Nachbarn zu jeder Seite des Rads, fünf Chips insgesamt.',
    chips: 'Chip',
    chip: 'Chip zu {amount}',
    custom: 'Anderer Betrag (Chips)',
    customShort: 'Betrag',
    noBets: 'Noch keine Einsätze in dieser Minute. Sei der Erste.',
    connect: 'Verbinde eine Wallet, um zu spielen. Deine Einsätze erscheinen hier.',
    yourNone: 'Deine Einsätze dieser Runde erscheinen hier, Zahl für Zahl.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Gewinnt',
    numbers: '{n} Zahl | {n} Zahlen',
    outside: 'Außenwetten',
    red: 'Rot',
    black: 'Schwarz',
    green: 'Grün',
    even: 'Gerade',
    odd: 'Ungerade',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Letzte Drehungen',
    hot: 'Heiß',
    cold: '{n} Zahlen in der letzten Drehung nicht gesehen | {n} Zahlen in den letzten {spins} Drehungen nicht gesehen',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Jede Minute',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Die Drehungen in Zahlen',
      from: 'Aus der letzten Drehung | Aus den letzten {n} Drehungen',
      empty: 'Die Zahlen erscheinen hier, sobald die Kugel ein paarmal liegen geblieben ist.',
      hot: 'Wo sie am häufigsten liegen blieb',
      hotNone: 'Noch keine Zahl ist zweimal gekommen.',
      biggest: 'Größter Gewinn',
      at: '{round}, Zahl {number}',
      fair: 'Jede Drehung wird für sich gezogen: Die vorigen ändern nichts an der nächsten.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Saal',
      classic: 'Klassisch',
      vegas: 'Las Vegas',
      macau: 'Macau',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} jedes Einsatzes fließt hinein. Eine Drehung, die einen Gewinn auszahlt, hat eine Chance von 1 zu {odds}, ihn zu treffen: Die gewinnenden Einsätze dieser Drehung teilen sich {share} davon, im Verhältnis zu ihren Gewinnen, und der Rest bleibt.',
      odds: 'Chance von 1 zu {odds} bei jeder gewinnenden Drehung, {prize} auszuzahlen',
      won: 'Davon {amount} aus dem Jackpot',
      hit: 'Jackpot! Die gewinnenden Einsätze haben sich {amount} geteilt.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Bank des Hauses',
      rules:
        'Das Haus zahlt jeden gewinnenden Einsatz aus seiner Bank, on-chain gezählt. Es schuldet nie mehr als ein Zehntel seiner Chips auf einmal: Ein Einsatz, der darüber hinausginge, wird abgelehnt.',
      room: 'Kann noch {amount} decken',
      closed: 'Die Bank ist noch nicht geöffnet',
      bets: 'Diese Minute: {amount} gesetzt',
      short: 'Die Bank kann diesen Einsatz nicht decken: Setze weniger',
      upTo: 'Die Bank deckt bis zu {amount} auf diesen Einsatz',
      none: 'Die Bank kann diesen Einsatz in dieser Minute nicht weiter decken',
      straight: 'Zu hoch für eine Zahl: Die Bank kann ihn dort nicht decken',
    },
  },

  cards: {
    card: '{suit}-{rank}',
    down: 'Verdeckte Karte',
    ranks: {
      A: 'Ass',
      K: 'König',
      Q: 'Dame',
      J: 'Bube',
      T: 'Zehn',
      '9': 'Neun',
      '8': 'Acht',
      '7': 'Sieben',
      '6': 'Sechs',
      '5': 'Fünf',
      '4': 'Vier',
      '3': 'Drei',
      '2': 'Zwei',
    },
    suits: { s: 'Pik', h: 'Herz', d: 'Karo', c: 'Kreuz' },
  },

  poker: {
    table: 'Pokertisch, Texas Hold’em',
    house: 'Haus',
    playHouse: 'Gegen das Haus spielen',
    houseHint:
      'Das Haus von S☉Lucky spielt an diesem Tisch wie jeder Spieler: Es entscheidet nur nach seinen zwei Karten und dem Board, nie nach den Karten anderer.',
    tag: 'Texas Hold’em · Turniertische',
    intro:
      'Eröffne einen Tisch zu deinen eigenen Bedingungen oder nimm an einem Platz. Die Buy-ins sind der Preis, der den Gewinnern in Chips ausgezahlt wird, wenn der Tisch endet.',
    you: 'Du',
    dealer: 'Dealer',
    board: 'Gemeinschaftskarten',
    pot: 'Pot',
    fold: 'Aussteigen',
    check: 'Checken',
    call: 'Mitgehen {chips}',
    raise: 'Erhöhen',
    raiseTo: 'Erhöhen auf {chips}',
    betOf: 'Setzen {chips}',
    allIn: 'All-in',
    allInFor: 'All-in, {chips}',
    min: 'Min.',
    halfPot: '½ Pot',
    fullPot: 'Pot',
    amount: 'Betrag, in Chips',
    sit: 'Platz nehmen',
    sitAt: 'Platz {n} nehmen',
    empty: 'Freier Platz',
    folded: 'Ausgestiegen',
    away: 'Abwesend',
    out: 'Ausgeschieden',
    yourTurn: 'Du bist dran',
    theirTurn: '{name} ist dran',
    hand: 'Hand {n}',
    blinds: 'Blinds {sb}/{bb}',
    blindsUp: 'Blinds verdoppeln sich in {time}',
    lateEntry: 'Später Einstieg: noch {time}',
    lateClosed: 'Später Einstieg geschlossen',
    waiting: 'Warte auf Spieler: Die erste Hand wird ausgeteilt, sobald zwei sitzen.',
    starting: 'Erste Hand in {n} s',
    nextHand: 'Die nächste Hand kommt…',
    wins: '{name} gewinnt {chips}',
    winsWith: '{name} gewinnt {chips} mit {hand}',
    hands: {
      high: 'einer High Card',
      pair: 'einem Paar',
      twoPair: 'zwei Paaren',
      trips: 'einem Drilling',
      straight: 'einer Straße',
      flush: 'einem Flush',
      fullHouse: 'einem Full House',
      quads: 'einem Vierling',
      straightFlush: 'einem Straight Flush',
    },
    over: 'Der Tisch ist beendet',
    place: '{n}. {name}',
    paying: 'Die Preise sind auf dem Weg zu den Gewinnern…',
    back: 'Alle Tische',
    gone: 'Dieser Tisch ist geschlossen oder wurde nie eröffnet.',
    loading: 'Tisch wird gelesen…',
    offline: 'Verbindung zum Tisch…',
    signIn: 'Zum Spielen anmelden',
    signInHint: 'Melde dich mit deiner Wallet an, damit der Tisch weiß, dass dieser Platz deiner ist.',
    leave: 'Mit meinem Buy-in gehen',
    cancel: 'Tisch schließen',
    moreChips: 'Mehr Chips kaufen',
    rules:
      'Der Server der Website mischt und teilt aus: Keine Karte ist jemals on-chain. Das Konto des Tisches hält jedes Buy-in und zahlt die Plätze aus, die der Server meldet; ein Tisch, der einen Tag nach seinem Start nicht abgewickelt ist, erstattet jedes Buy-in vollständig.',
    connect: 'Verbinde eine Wallet, um zu spielen. Zuschauen kann jeder.',
    notSetUp: 'Poker ist in diesem Netzwerk noch nicht geöffnet.',
    paused: 'Neue Tische und Buy-ins sind pausiert.',
    lobby: {
      title: 'Tische',
      empty: 'Noch keine Tische. Eröffne den ersten.',
      open: 'Tisch eröffnen',
      players: '{n}/{seats} Spieler',
      buyIn: '{min} bis {max}',
      buyInOne: '{min}',
      prize: 'Preis {pot}',
      by: 'von {name}',
      statusOpen: 'Offen',
      statusLate: 'Später Einstieg',
      statusPlaying: 'Läuft',
      statusOver: 'Beendet',
    },
    terms: {
      title: 'Tisch eröffnen',
      hint: 'Deine Bedingungen stehen fest, sobald der Tisch öffnet.',
      seats: 'Plätze',
      minBuy: 'Niedrigstes Buy-in (Chips)',
      maxBuy: 'Höchstes Buy-in (Chips)',
      buyHint: 'Mindestens {min}.',
      smallBlind: 'Small Blind (Chips)',
      smallBlindHint: 'Der Big Blind ist das Doppelte: {bb} Chips.',
      level: 'Blinds verdoppeln sich alle (Minuten)',
      levelHint: '0 lässt die Blinds, wie sie sind.',
      late: 'Später Einstieg (Minuten)',
      lateHint:
        'Nach der ersten Hand können Spieler so lange noch Platz nehmen oder mehr Chips kaufen. Danach ist ein Spieler ohne Chips ausgeschieden.',
      royalty: 'Deine Provision',
      royaltyHint: '{percent} % der verkauften Chips gehen an dich, wenn der Tisch ausgezahlt wird. Höchstens 30 %.',
      winners: 'Bezahlte Plätze',
      share: 'Platz {n} (%)',
      sum: 'Die Anteile müssen zusammen 100 % ergeben, der erste Platz hat den höchsten.',
      blindTooBig: 'Der Big Blind darf nicht höher sein als das niedrigste Buy-in.',
      split: 'Von den verkauften Chips: {fee} % Haus, {royalty} % du, {prize} % Preise.',
      submit: 'Tisch eröffnen',
    },
    buy: {
      title: 'Chips kaufen',
      amount: 'Buy-in (Chips)',
      range: 'Zwischen {min} und {max}.',
      split:
        'Die verkauften Chips sind der Preis: {places}. Das Haus behält {fee} %, der Ersteller des Tisches {royalty} %.',
      placeShare: 'Platz {n} {percent} %',
      submit: 'Für {amount} einkaufen',
      closed: 'Dieser Tisch verkauft keine Chips mehr.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Zuschauer',
      players: 'Spieler',
      placeholder: 'Sag etwas…',
      send: 'Senden',
      empty: 'Noch nichts gesagt.',
      signIn: 'Melde dich an, um zu schreiben.',
      playersOnly: 'Hier schreiben nur die Spieler am Tisch.',
      page: 'Profilseite',
      mute: 'Stummschalten',
      unmute: 'Stummschaltung aufheben',
      report: 'Diese Zeile melden',
      reported: 'Meldung an den Betreiber gesendet.',
      reportFailed: 'Die Meldung konnte nicht gesendet werden.',
      muted: 'Stummgeschaltet',
    },
    history: {
      title: 'Gespielte Hände',
      empty: 'Noch keine Hand beendet.',
    },
    news: {
      sat: '{name} hat Platz genommen',
      left: '{name} hat den Tisch verlassen',
      bust: '{name} ist ausgeschieden',
      blinds: 'Die Blinds sind jetzt {sb}/{bb}',
      over: 'Der Tisch ist beendet',
      paid: '{name} gewinnt {amount}',
      youPaid: 'Du hast {amount} gewonnen',
      yourTurn: 'Du bist dran am Pokertisch',
    },
    tx: {
      opening: 'Eröffnung eines Tisches',
      opened: 'Dein Tisch ist offen',
      buying: 'Kauf von Chips',
      bought: 'Chips gekauft',
      leaving: 'Verlassen des Tisches',
      left: 'Du bist gegangen, dein Buy-in ist zurück',
      cancelling: 'Schließen des Tisches',
      cancelled: 'Tisch geschlossen',
    },
  },

  blackjack: {
    table: 'Blackjack-Tisch',
    tag: 'Live-Tische',
    intro:
      'Tische, bei denen jeder zuschauen kann. Nimm für den Einsatz des Tisches einen freien Platz, fordere einen Spieler im Raum heraus oder eröffne deinen eigenen Tisch.',
    rules:
      'Der Server der Website mischt und teilt aus: Keine Karte ist jemals on-chain. Zwei Seiten mit 1 bis 3 Spielern und kein Dealer, für jede Hand ein neues Deck. Abwechselnd ziehen oder stehen: Die Seite mit der Hand, die 21 am nächsten kommt, gewinnt sie, wer über 21 kommt, ist raus, ein Blackjack schlägt jede andere 21, und gleiche Hände werden neu gespielt. {s} Sekunden pro Zug, danach stehst du. Die erste Seite, die die Hände des Tisches gewinnt, holt seinen Pot.',
    split:
      '{winners} % des Pots gehen zu gleichen Teilen an die Gewinnerseite, {creator} % an den, der den Tisch eröffnet hat, und {house} % an das Haus. Ein Tisch, der nicht binnen einer Stunde ausgezahlt wird, gibt jeden Einsatz zurück.',
    you: 'Du',
    sideA: 'Seite A',
    sideB: 'Seite B',
    versus: '{a} gegen {b}',
    hand: 'Hand {n}',
    firstTo: 'Wer zuerst {n} gewinnt',
    pot: 'Pot {sol}',
    entry: 'Einsatz {sol}',
    stood: 'Steht',
    bust: 'Über 21',
    empty: 'Freier Platz',
    sit: 'Platz nehmen',
    sitAt: 'Platz {n} für {sol} nehmen',
    waiting: 'Warte auf Spieler: {n} von {seats}',
    starting: 'Alle Plätze besetzt: Es wird ausgeteilt…',
    yourTurn: 'Du bist dran',
    theirTurn: '{name} ist dran',
    handWon: '{side} gewinnt die Hand',
    push: 'Unentschieden: Die Hand wird neu gespielt',
    over: '{side} gewinnt den Tisch',
    paying: 'Die Gewinner werden ausgezahlt…',
    paid: '{sol} für jeden Gewinner',
    hit: 'Karte',
    stand: 'Stehen',
    rematch: 'Revanche',
    back: 'Alle Tische',
    gone: 'Diesen Tisch gibt es nicht mehr',
    loading: 'Tisch wird geladen…',
    offline: 'Verbindung zum Raum…',
    signIn: 'Zum Spielen anmelden',
    signInHint:
      'Signiere mit deiner Wallet, damit der Tisch weiß, dass dieser Platz deiner ist. Es wird nichts ausgegeben.',
    connect: 'Verbinde eine Wallet, um an einem Tisch Platz zu nehmen',
    pickSeat: 'Wähle einen freien Platz, um zu spielen',
    watching: 'Du schaust an diesem Tisch zu',
    leave: 'Mit meinem Einsatz gehen',
    cancel: 'Tisch schließen',
    notSetUp: 'Blackjack ist in diesem Netzwerk noch nicht geöffnet.',
    paused: 'Die Spiele sind pausiert: Gerade kann kein Tisch öffnen oder sich füllen',
    lobby: {
      title: 'Tische',
      empty: 'Kein Tisch ist offen. Eröffne den ersten.',
      open: 'Tisch eröffnen',
      players: '{n}/{seats}',
      by: 'von {name}',
      statusOpen: 'Offen',
      statusPlaying: 'Läuft',
      statusOver: 'Beendet',
    },
    floor: {
      title: 'Der Saal',
      watch: 'Der Tisch von {name}',
    },
    people: {
      title: 'Im Raum',
      empty: 'Hier hat sich noch niemand angemeldet',
      signIn: 'Melde dich an, um hier gesehen zu werden',
      challenge: 'Herausfordern',
      invite: 'Einladen',
    },
    open: {
      title: 'Tisch eröffnen',
      challenge: '{name} herausfordern',
      hint: 'Du nimmst den ersten Platz und zahlst damit den Einsatz. Bis zur ersten Hand kannst du mit ihm wieder gehen.',
      entry: 'Einsatz (Chips)',
      entryHint: 'Mindestens {min}. Jeder Platz zahlt ihn.',
      format: 'Spieler',
      target: 'Hände zum Sieg',
      split:
        'Sind alle Plätze besetzt, liegt der Pot bei {pot}: {each} für jeden Gewinner auf deiner Seite, {other} auf der anderen, {creator} für dich für den Tisch und {house} für das Haus.',
      submit: 'Eröffnen und für {sol} Platz nehmen',
    },
    invite: {
      toast: '{name} lädt dich an einen Tisch ein: {format}, Einsatz {sol}',
      join: 'Tisch ansehen',
      sent: 'Einladung an {name} gesendet',
    },
    news: {
      sat: '{name} hat Platz genommen',
      left: '{name} hat den Tisch verlassen',
      youWon: 'Du hast {sol} gewonnen',
      yourTurn: 'Du bist dran am Blackjack-Tisch',
    },
    tx: {
      opening: 'Tisch wird eröffnet',
      opened: 'Tisch offen, du sitzt',
      joining: 'Platz wird genommen',
      joined: 'Du sitzt',
      leaving: 'Verlassen des Tisches',
      left: 'Du bist gegangen, dein Einsatz ist zurück',
      cancelling: 'Schließen des Tisches',
      cancelled: 'Tisch geschlossen',
    },
  },

  queens: {
    challenge: 'Zu Queens herausfordern',
    challenging:
      'Fordere {player} heraus: Wähle einen Einsatz und eine Bedenkzeit. Die Partie wartet nur auf diese Person.',
    anyone: 'Lieber gegen jeden spielen',
    tag: 'Einer gegen einen',
    board: 'Queens-Brett',
    light: 'hell',
    dark: 'dunkel',
    squareEmpty: '{square}, leer',
    squarePiece: '{square}, {piece}, {side}',
    squareTarget: '{square}, deine Figur kann hierhin ziehen',
    pieces: {
      king: 'König',
      queen: 'Dame',
      rook: 'Turm',
      bishop: 'Läufer',
      knight: 'Springer',
      pawn: 'Bauer',
    },
    you: 'Du',
    winner: 'Gewinner',
    notSetUp: 'Queens ist in diesem Netzwerk noch nicht geöffnet.',
    paused: 'Neue Partien sind pausiert. Laufende Partien werden zu Ende gespielt.',
    connect: 'Verbinde eine Wallet, um zu spielen. Zuschauen kann jeder.',
    yours: 'Deine Partien',
    modes: 'Wähle einen Einsatz und eine Uhr',
    mode: '{amount} · {minutes} Min.',
    minutes: 'Je {n} Min.',
    someoneWaits: 'Ein Spieler wartet',
    openOne: 'Partie eröffnen',
    fee: 'Der Gewinner erhält beide Einsätze abzüglich der Hausgebühr von {percent} %. Bei Remis geht jeder Einsatz zurück, ohne Gebühr.',
    live: 'Laufende Partien',
    noLive: 'Gerade wird keine Partie gespielt.',
    recent: 'Kürzlich beendet',
    noRecent: 'In der letzten Stunde ist keine Partie zu Ende gegangen.',
    howTitle: 'So wird gespielt',
    how: {
      deal: 'Jeder Spieler bekommt einen König, eine bis drei Damen und einen Joker ausgeteilt: einen Springer, einen Turm, einen Läufer, einen Bauern oder nichts. Die Figuren starten auf zufälligen Feldern der beiden eigenen Reihen jedes Spielers, und nichts ist angegriffen.',
      moves:
        'Die Figuren ziehen wie im Schach. Es gibt keine Rochade, kein En passant und keinen Doppelschritt für den Bauern. Ein Bauer, der die letzte Reihe erreicht, wird zur Dame.',
      first: 'Wer zuerst zieht, wird ausgelost, und der erste Zug einer Partie darf kein Schach geben.',
      win: 'Du gewinnst durch Schachmatt, wenn die Uhr des anderen Spielers abläuft oder wenn er aufgibt.',
      draw: 'Eine Partie endet remis durch Patt, wenn kein Spieler mehr eine Dame, einen Turm oder einen Bauern hat, wenn sich beide Spieler einigen oder nach 600 Zügen. Läuft die Uhr gegen einen Spieler ab, der keine Dame, keinen Turm und keinen Bauern hat, ist das ebenfalls remis.',
      clock:
        'Jeder Spieler hat eine, drei oder fünf Minuten für die ganze Partie. Deine Uhr läuft, solange du am Zug bist. Die erste startet zehn Sekunden nach dem Austeilen, und die ersten 0,8 Sekunden jedes Zuges werden nicht gezählt.',
      pay: 'Beide Spieler setzen denselben Einsatz. Der Gewinner erhält beide Einsätze abzüglich der Hausgebühr. Bei Remis geht jeder Einsatz zurück, ohne Gebühr.',
      chain:
        'Das Programm auf Solana teilt aus einem Blockhash aus, den niemand kennt, wenn der zweite Spieler beitritt, prüft jeden Zug und beide Uhren und zahlt aus. Eine Partie bleibt nach ihrem Ende eine Stunde lang on-chain.',
    },
    invited: 'Eine Herausforderung wartet auf dich',
    waiting: 'Warte auf einen Spieler…',
    dealing: 'Es wird ausgeteilt…',
    inPlay: 'Zug {n}',
    drawn: 'Remis',
    wonBy: '{player} hat {amount} gewonnen',
    reasons: {
      pending: 'Nicht beendet',
      checkmate: 'Schachmatt',
      stalemate: 'Patt',
      material: 'Niemand kann mehr mattsetzen',
      agreed: 'Remis vereinbart',
      time: 'Zeit abgelaufen',
      resigned: 'Aufgabe',
      moveCap: 'Zuglimit erreicht',
    },
    lobby: 'Alle Partien',
    view3d: '3D-Brett',
    viewFlat: 'Flaches Brett',
    gone: 'Hier gibt es keine Partie. Eine Partie wird eine Stunde nach ihrem Ende geschlossen, und eine abgebrochene ist sofort weg.',
    stakes: 'Je {amount} · {pot} in der Partie',
    startsIn: 'Die Uhr startet in {n} s',
    yourMove: 'Du bist am Zug',
    theirMove: 'Der Gegner ist am Zug',
    check: 'Schach',
    sending: 'Dein Zug wird gesendet…',
    styles: {
      label: 'Figuren und Brett',
      pieces: 'Figuren',
      board: 'Brett',
      marble: 'Marmor',
      casino: 'Casino',
      simple: 'Schlicht',
      wood: 'Holz',
      felt: 'Filz',
    },
    youWon: 'Du hast {amount} gewonnen',
    youLost: 'Du hast {amount} verloren',
    cancel: 'Abbrechen und den Einsatz zurückholen',
    join: 'Für {amount} beitreten',
    offerDraw: 'Remis anbieten',
    acceptDraw: 'Remis annehmen',
    drawOffered: 'Remis angeboten',
    drawOfferedYou: 'Der andere Spieler bietet Remis an. Mit einem Zug lehnst du ab.',
    resign: 'Aufgeben',
    resignSure: 'Aufgeben und die Partie verlieren',
    rematch: 'Revanche',
    acceptRematch: 'Revanche annehmen',
    tx: {
      opening: 'Eröffnung einer Partie',
      opened: 'Partie offen. Warte auf einen Spieler.',
      joining: 'Beitritt zur Partie',
      joined: 'Du bist dabei. In wenigen Sekunden wird ausgeteilt.',
      moving: 'Zug',
      offering: 'Remisangebot',
      resigning: 'Aufgabe',
      cancelling: 'Abbruch der Partie',
      lost: '{label}: nicht angekommen. Versuch es noch einmal.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Live-Tische',
    table: 'Baccarat-Tisch',
    player: 'Spieler',
    banker: 'Bank',
    /** Beside a hand’s total, for screen readers. */
    total: 'Summe {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'Du',
    /** What a seat costs each hand. */
    entry: '{amount} pro Platz',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Hand {n} von {of}',
    roundOpen: 'Hand {n}',
    /** A table’s creator. */
    by: 'Tisch von {name}',
    back: 'Alle Tische',
    playerWins: 'Spieler gewinnt',
    bankerWins: 'Bank gewinnt',
    tie: 'Unentschieden',
    youWon: 'Du hast {amount} gewonnen',
    youLost: 'Du hast {amount} verloren',
    push: 'Unentschieden: Du bekommst {amount} zurück',
    waiting: 'Warte auf Spieler',
    dealing: 'Die Plätze sind bezahlt. Die Karten kommen in wenigen Sekunden.',
    deal: 'Karten austeilen',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Tippe auf deine Karte, um sie umzudrehen',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Für {amount} bei {side} Platz nehmen',
    freeSeat: 'Freier Platz',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Jetzt austeilen',
    startHint: 'Du kannst austeilen, sobald jede Seite einen Spieler hat.',
    leave: 'Tisch verlassen',
    cancel: 'Tisch beenden',
    nextHand: 'Nimm Platz, um die nächste Hand zu eröffnen.',
    over: 'Dieser Tisch hat seine Hände gespielt.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Die Gewinnerseite teilt sich {prize} % des Pots, der Ersteller des Tisches erhält {royalty} % und das Haus {fee} %. Bei Unentschieden geht jeder Einsatz zurück.',
    rules:
      'Das Programm teilt jede Hand selbst aus, mit dem Hash eines Solana-Slots, der noch bevorstand, als das Austeilen festgelegt wurde: Kein Server sieht die Karten vorher. Es gelten die üblichen Ziehregeln von Punto Banco, und die Hand näher an 9 gewinnt.',
    loading: 'Tisch wird gesucht…',
    offline: 'Nicht verbunden. Der Tisch kommt mit der Verbindung zurück.',
    gone: 'Dieser Tisch ist geschlossen.',
    connect: 'Verbinde eine Wallet, um zu spielen.',
    notSetUp: 'Baccarat ist in diesem Netzwerk noch nicht geöffnet.',
    paused: 'Neue Tische und Plätze sind pausiert.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Tische',
      empty: 'Kein Tisch ist offen. Eröffne den ersten.',
      openOne: 'Tisch eröffnen',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'gegen',
      open: 'Plätze frei',
      dealing: 'Karten werden ausgeteilt',
      over: 'Gespielt',
    },
    /** The form of a new table. */
    terms: {
      title: 'Tisch eröffnen',
      entry: 'Einsatz pro Platz (Chips)',
      minEntry: 'Mindestens {amount}',
      format: 'Plätze: Spieler gegen Bank',
      playerSeats: 'Plätze des Spielers',
      bankerSeats: 'Plätze der Bank',
      rounds: 'Hände',
      one: 'Eine Hand',
      many: 'Mehrere',
      noLimit: 'Ohne Limit',
      seat: 'Dein Platz',
      hostOnly: 'Nur Gastgeber',
      submit: 'Tisch eröffnen',
      submitFor: 'Eröffnen und für {amount} Platz nehmen',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Im Raum',
      empty: 'Noch niemand angemeldet.',
      invite: 'Einladen',
      invited: 'Eingeladen',
      signIn: 'Melde dich an, um hier gesehen zu werden.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} lädt dich an einen Tisch ein',
      terms: '{player} gegen {banker}, {amount} pro Platz',
      go: 'Tisch ansehen',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Gespielte Hände',
      empty: 'Noch keine Hand.',
    },
    phase: {
      seats: 'Plätze',
      deal: 'Austeilen',
      reveal: 'Aufdecken',
      result: 'Ergebnis',
    },
    tx: {
      opening: 'Eröffnung eines Tisches',
      opened: 'Dein Tisch ist offen',
      joining: 'Platz wird genommen',
      joined: 'Du sitzt am Tisch',
      leaving: 'Tisch wird verlassen',
      left: 'Dein Einsatz ist zurück',
      starting: 'Hand wird gestartet',
      started: 'Die Karten kommen in wenigen Sekunden',
      cancelling: 'Tisch wird beendet',
      cancelled: 'Tisch beendet, die Einsätze sind zurück',
      dealing: 'Austeilen der Karten',
      dealt: 'Die Karten liegen auf dem Tisch',
    },
  },

  player: {
    page: 'Spieler',
    yourPage: 'Deine Seite',
    noProfile: 'Diese Wallet hat noch kein Profil.',
    wins: 'Gewonnene Runden',
    noWins: 'Noch keine Gewinne.',
    bets: 'Letzte Einsätze',
    noBets: 'Keine Einsätze zum Anzeigen.',
    record: 'Bilanz',
    latest: 'Letzte Spiele',
    outcome: { w: 'Gewonnen', l: 'Verloren', d: 'Unentschieden' },
  },

  share: {
    label: 'Teilen',
    copied: 'Link kopiert',
  },

  leaderboard: {
    title: 'Bestenliste',
    description: 'Die Spieler, die bei S☉Lucky am meisten gewonnen haben, diese Woche und insgesamt.',
    week: 'Diese Woche',
    all: 'Insgesamt',
    game: 'Spiel',
    allGames: 'Alle Spiele',
    record: 'Siege {w} · Niederlagen {l} · Unentschieden {d}',
    empty: 'Noch keine Spiele gezählt.',
    failed: 'Die Bestenliste konnte nicht geladen werden. Versuch es gleich noch einmal.',
    counts:
      'Gezählt werden die Spiele, die die Seite auf Solana enden sieht: Eine Lotterie- oder Roulette-Runde zählt ihren Gewinner, ein Tisch oder eine Queens-Partie jeden Spieler. Wochen beginnen montags um 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Alle auf der Seite lesen mit; schreiben können Spieler mit Profil.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Runde {round}',
    winnerTakes: 'Der Gewinner erhält {prize}',
    lastDraw: 'Letzte Ziehung',
    closesIn: 'Schließt in',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Noch keine Lose in dieser Runde. Wähle eine Zahl, um eins zu bekommen.',
    connect: 'Verbinde eine Wallet, um zu spielen. Deine Lose erscheinen hier.',
    missed: 'Daneben',
    won: 'Gewonnen',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Runde {round} ist gezogen',
    number: 'Gewinnzahl',
    youWon: 'Du hast {amount} gewonnen!',
    winner: 'Der Gewinner erhält {amount}',
    see: 'Ziehung ansehen',
    close: 'Schließen',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Verlauf',
    total: 'Gesamt',
    games: 'Spiel | Spiele',
    spins: 'Drehung | Drehungen',
    waiting: 'Warten auf die Ziehung',
    settle: 'Abwickeln',
    settleDay: '{day} abwickeln',
    anyone:
      'Alle können eine beendete Runde schließen, ziehen und auszahlen. Das kostet nur Netzwerkgebühren; der Gewinn geht immer an den Gewinner.',
    winners: 'Gewinner',
    noWinners: 'Noch keine Gewinner',
    firstDraw: 'Der erste Gewinner erscheint hier.',
    chart: 'Pot pro Runde',
    chartEmpty: 'Noch keine beendeten Runden.',
    chartLabel:
      'Pot der letzten Runde; die Liste darunter enthält jeden Wert. | Pot der letzten {n} Runden; die Liste darunter enthält jeden Wert.',
  },

  status: {
    open: 'Offen',
    toClose: 'Wartet auf Schließung',
    toDraw: 'Wartet auf Ziehung',
    checking: 'Tipps werden geprüft',
    unpaid: 'Gezogen, unbezahlt',
    paid: 'Ausgezahlt',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} fordert dich zu Queens heraus',
    seeChallenge: 'Partie ansehen',
    live: 'Live',
    connecting: 'Verbinden',
    offline: 'Offline',
    atTable: '{n} am Tisch',
    picking: '{n} wählt | {n} wählen',
    you: 'du',
    joined: 'beigetreten',
    now: 'jetzt',
    empty: 'Der Tisch ist offen. Das nächste Ticket erscheint hier, sobald es landet.',
    emptyBets: 'Die Einsätze sind offen. Der nächste erscheint hier, sobald er landet.',
    joinedOne: 'Ein neuer Spieler hat am Tisch Platz genommen',
    joinedMany: '{n} neuer Spieler hat am Tisch Platz genommen | {n} neue Spieler haben am Tisch Platz genommen',
    hereNow: '{n} gerade hier',
    locked: '{who} sichert sich {number}',
    lockedMany: '{who} sichert sich {n} Zahlen',
    potNow: 'Der Pot liegt jetzt bei {pot} mit {n} Ticket | Der Pot liegt jetzt bei {pot} mit {n} Tickets',
    potBets: 'Der Pot liegt jetzt bei {pot} mit {n} Einsatz | Der Pot liegt jetzt bei {pot} mit {n} Einsätzen',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} hat sich angemeldet',
    signup: '{who} ist neu bei S☉Lucky',
    won: '{who} hat {amount} gewonnen',
    wonWith: '{game}, mit der Zahl {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'In deiner Wallet bestätigen…',
    cancel: 'Abbrechen',
    otherWay: 'Anders versuchen',
    abandoned:
      'Die Seite wartet nicht mehr auf deine Wallet. Wenn die Wallet die Anfrage noch zeigt, lehne sie dort ab.',
    done: '{label}: erledigt',
    cancelled: '{label}: abgebrochen',
    failed: '{label} fehlgeschlagen',
    view: 'Transaktion ansehen',
    buying: 'Kauf der Zahl {number}',
    bought: 'Die Zahl {number} gehört dir. Viel Glück!',
    repin: 'Neufestlegung des Ziehungs-Slots für {day}',
    closing: 'Schließung von {day}',
    drawing: 'Ziehung von {day}',
    paying: 'Auszahlung an den Gewinner von {day}',
    paid: '{amount} an den Gewinner von {day} ausgezahlt',
    settleFailed: '{day} konnte nicht abgewickelt werden',
    slowSlot: 'Der Cluster braucht lange, um den Ziehungs-Slot zu erreichen. Versuch es in einer Minute noch einmal.',
    noWinner: 'Das Gewinnerticket wurde nicht gefunden.',
  },

  wallet: {
    connect: 'Wallet verbinden',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Empfohlen',
    title: 'Verbinde eine Wallet',
    description: 'Jede Solana-Wallet, die den Wallet Standard unterstützt, funktioniert.',
    none: 'In diesem Browser wurde keine Solana-Wallet gefunden. Installiere eine und lade die Seite dann neu:',
    phone:
      'Browser auf dem Handy haben keine Wallet-Erweiterungen. Öffne S☉Lucky in deiner Wallet-App, um dich zu verbinden:',
    openIn: 'In {wallet} öffnen',
    getApp: 'Noch keine Wallet-App? Installiere eine und öffne S☉Lucky darin:',
    failed: '{wallet} konnte nicht verbunden werden',
    noAccount:
      '{wallet} hat kein Solana-Konto freigegeben. Füge in {wallet} ein Solana-Konto hinzu oder wähle eines aus, dann verbinde dich erneut.',
    copied: 'Adresse kopiert',
    balance: 'Guthaben',
    ticketsLeft: 'noch {n} Ticket | noch {n} Tickets',
    needMore: 'mehr SOL zum Spielen nötig',
    numbers: 'Deine Zahlen in dieser Runde',
    copy: 'Adresse kopieren',
    explorer: 'Explorer',
    play: 'Spielen',
    disconnect: 'Trennen',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Nimm Platz',
      signin: 'Willkommen zurück',
      edit: 'Dein Profil',
    },
    body: 'Wähle einen Namen, ein Gesicht und eine Flagge. Alle auf S☉Lucky sehen sie, wenn du dich anmeldest, setzt und gewinnst.',
    signinBody: 'Signiere eine Nachricht mit deiner Wallet, um dich auf diesem Gerät als {name} anzumelden.',
    name: 'Benutzername',
    namePlaceholder: 'gluecks_pirat',
    nameHint: '3 bis 15 Buchstaben, Ziffern oder _',
    nameTaken: 'Diesen Namen hat schon jemand.',
    reroll: 'Neues Gesicht',
    upload: 'Hochladen',
    badImage: 'Dieses Bild ließ sich nicht verwenden. Versuch es mit einem anderen.',
    flag: 'Deine Flagge',
    adult: 'Ich bin 18 oder älter',
    signNote:
      'Deine Wallet bittet dich, eine Nachricht zu signieren: keine Transaktion, keine Gebühr. So bleibst du auf diesem Gerät 30 Tage lang angemeldet.',
    join: 'Signieren & beitreten',
    signIn: 'Anmelden',
    save: 'Speichern',
    later: 'Jetzt nicht',
    minting: '{name} wird gemintet',
    mintNote:
      'Deine Wallet bestätigt zuerst eine Transaktion, die diesen Benutzernamen auf Solana für sie mintet: Du zahlst die Rent des Kontos und die Netzwerkgebühr.',
    failed: 'Dein Profil wurde nicht gespeichert',
    /** In the wallet menu. */
    edit: 'Profil bearbeiten',
    create: 'Profil erstellen',
  },

  round: {
    title: 'Runde {day}',
    back: 'Zurück zum Spiel',
    notDate:
      'Das ist keine Runde dieses Spiels. Tägliche Runden heißen YYYY-MM-DD, stündliche YYYY-MM-DDTHH, Roulette-Runden YYYY-MM-DDTHH:MM und Runden von „Errate die Zahl“ nach ihrer Nummer.',
    pruned: 'Diese Runde ist nicht mehr on-chain',
    prunedHint:
      'Das Konto einer Roulette-Runde wird eine Stunde nach dem Ende der Runde geschlossen, und seine Rent geht zurück an die Kasse; eine Runde, in der niemand gespielt hat, hatte nie eines. Ihre Ziehung bleibt im Transaktionsverlauf des Programms.',
    kicker: 'Runde',
    nobody: 'In dieser Runde hat niemand gespielt',
    beFirst: 'Sei der Erste, der in dieser Runde ein Ticket kauft.',
    onlyExists: 'Eine Runde existiert erst, wenn ihr erstes Ticket verkauft ist.',
    pot: 'Pot',
    usd: '{usd} zum heutigen Kurs',
    winner: 'Gewinner',
    won: '{payout} gewonnen · Gebühr {fee}',
    unpaid: 'Noch nicht ausgezahlt',
    anyone: 'Alle können diese Runde zu Ende bringen. Das kostet nur Netzwerkgebühren.',
    settle: 'Diese Runde abwickeln',
    sold: 'Verkaufte Tickets',
    price: 'Ticketpreis',
    minBet: 'Mindesteinsatz',
    fee: 'Hausgebühr',
    slot: 'Festgelegter Slot',
    check: 'Ziehung prüfen',
    formula: 'Zufallswert = sha256(Entropie ‖ Slot-Hash ‖ Ziehungs-Slot ‖ Rundenadresse)',
    recompute: 'In meinem Browser nachrechnen',
    entropy: 'Entropie (jeder Kauf, der Reihe nach gehasht)',
    slotHash: 'Slot-Hash von Slot {slot} (vom Programm aus der Sysvar SlotHashes gelesen)',
    randomness: 'Zufallswert',
    winning: 'Gewinnerticket',
    winningFormula: 'erste 8 Bytes als u64 mod {count} = {drawn}; das nächstgelegene Ticket hält {number}',
    winningFormulaRoulette: 'erste 8 Bytes als u64 mod {count} = {drawn}; die Kugel ist auf {number} liegen geblieben',
    ball: 'Die Kugel landete auf',
    guessFormula:
      'erste 8 Bytes als u64 mod {left} (noch nicht probierte Zahlen) = {r}, unter {batch} (Tipps in der Prüfung): Kauf #{index} hat die Zahl gefunden',
    ok: 'Die Ziehung stimmt.',
    mismatch: 'Abweichung: Das gespeicherte Ergebnis passt nicht zu den Eingaben.',
    got: 'Dein Browser kam auf {hash}… und die Zahl {number}.',
    tickets: 'Tickets',
    ticketsHint:
      'Tickets, die ihre Besitzer nach der Auszahlung geschlossen haben, erscheinen hier nicht mehr; die Runde behält die Summen.',
    noTickets: 'Für diese Runde sind keine offenen Tickets mehr übrig.',
    account: 'Rundenkonto {address} · {day}',
  },

  country: {
    private: 'Pirat',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Fehler {code}',
    title: 'Hier kein Glück',
    body: 'Unsere Glückskatze hat gewinkt und gewinkt, aber diese Seite ist nie aufgetaucht.',
    brokenTitle: 'Etwas ist kaputtgegangen',
    brokenBody: 'Die Glückskatze hat etwas vom Tisch geworfen. Versuch es gleich noch einmal.',
    home: 'Bring mich zur Startseite',
    retry: 'Erneut versuchen',
    pet: 'Die Glückskatze streicheln',
    quips: {
      look: 'Miau? Ich habe unter jeder Münze nachgesehen. Nichts.',
      wheel: 'Die {code} ist nicht mal auf dem Rad. Es geht nur bis 99.',
      wave: 'Ich winke für Glück, nicht für verlorene Seiten.',
      fetch: 'Ich würde sie dir holen, aber ich hole nur Münzen.',
      bag: 'In meinem Glückssack ist sie auch nicht.',
      again: 'Streichel mich noch mal. Die Seite kommt davon nicht zurück, aber es ist schön.',
      jackpot: 'Jackpot! Leider nur an Streicheleinheiten. Die Seite bleibt verschwunden.',
    },
  },

  errors: {
    rejected: 'Du hast die Anfrage in deiner Wallet abgebrochen.',
    taken: 'Jemand hat diese Zahl in dieser Runde schon. Wähle eine andere.',
    funds: 'Nicht genug SOL in der Wallet.',
    noSol: 'Diese Wallet hat in diesem Netzwerk noch kein SOL. Lade etwas auf, dann versuche es noch einmal.',
    wrongCluster:
      'Deine Wallet hat die Transaktion in ein anderes Netzwerk gesendet. Stelle sie auf {network} um, dann versuche es noch einmal.',
    notSetUp: 'Dieses Spiel ist in diesem Netzwerk noch nicht eingerichtet.',
    outdated: 'Die App ist veraltet. Lade die Seite neu, dann versuche es noch einmal.',
    expired:
      'Die Transaktion ist abgelaufen, bevor sie bestätigt wurde. Prüfe die Aktivität deiner Wallet, bevor du es noch einmal versuchst.',
    walletFailed:
      'Deine Wallet meldete „Unexpected error“ und hat nicht signiert. Schließe ihr Fenster, sperre und entsperre sie oder starte die Erweiterung neu, dann versuche es noch einmal.',
    walletNetwork:
      'Achte darauf, dass deine Wallet auf {network} steht (in Phantom: Settings → Developer Settings → Testnet Mode), oder nimm eine andere Wallet.',
    rateLimited: 'Der RPC-Endpunkt begrenzt die Anfragen (HTTP 429). Warte eine Minute und versuche es noch einmal.',
    rpcHttp: 'Der RPC-Endpunkt antwortete mit dem HTTP-Fehler {status}.',
    unknown: 'Etwas ist schiefgelaufen.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Nur die Authority kann das tun.',
      invalidTicketPrice: 'Der Ticketpreis muss mindestens 10 Chips betragen.',
      feeTooHigh: 'Die Gebühr liegt über der Obergrenze von 20 %.',
      invalidMaxNumber: 'Die höchste Zahl muss größer als null sein.',
      paused: 'Der Ticketverkauf ist pausiert.',
      wrongRound: 'Tickets können nur für die Runde im Verkauf gekauft werden.',
      numberOutOfRange: 'Die Zahl liegt außerhalb des Bereichs.',
      invalidCountry: 'Das Land muss ein Code nach ISO 3166-1 alpha-2 in Großbuchstaben sein.',
      roundNotOpen: 'Die Runde ist nicht offen.',
      roundNotOver: 'Die Runde ist noch nicht beendet.',
      roundAlreadyDrawn: 'Die Runde wurde bereits gezogen.',
      drawStillPossible: 'Der festgelegte Slot kann noch gezogen werden.',
      roundNotClosed: 'Die Runde ist nicht geschlossen.',
      targetSlotNotReached: 'Der festgelegte Slot ist noch nicht erreicht.',
      randomnessUnavailable:
        'Der Hash des festgelegten Slots ist noch nicht lesbar; versuch es gleich noch einmal oder schließe die Runde erneut, sobald er abgelaufen ist.',
      roundNotDrawn: 'Die Runde wurde noch nicht gezogen.',
      notWinningTicket: 'Das ist nicht das Gewinnerticket.',
      roundNotSettled: 'Die Runde wurde noch nicht abgewickelt.',
      overflow: 'Arithmetischer Überlauf.',
      priceChanged: 'Der Ticketpreis ist höher als der Preis, den du akzeptiert hast.',
      roundFull: 'Diese Runde hat alle Tickets verkauft, die sie aufnehmen kann.',
      nothingToCheck: 'Es gibt keine neuen Tipps zu prüfen.',
      batchSealed: 'Die letzten Tipps werden gerade geprüft; versuch es in ein paar Sekunden noch einmal.',
      invalidGame: 'Unbekanntes Spiel.',
      ticketsMismatch: 'Gib mindestens eine Zahl an, und für jede Zahl ein Ticketkonto.',
      wrongTicketAccount: 'Ein Ticketkonto passt nicht zu seiner Zahl.',
      allTaken: 'Alle Zahlen waren schon vergeben. Wähle andere.',
      notSessionKey:
        'Der Schlüssel dieses Browsers kann diese Chips nicht spielen: Bestätige ihn erneut mit deiner Wallet.',
      sessionExpired:
        'Die Erlaubnis dieses Browsers, deine Chips zu spielen, ist abgelaufen: Deine Wallet erneuert sie bei deinem nächsten Einsatz.',
      invalidSessionExpiry: 'Ein Browser kann deine Chips höchstens 30 Tage lang spielen.',
      notPrunable: 'Nur Roulette-Runden können entfernt werden.',
      pruneTooEarly: 'Eine Runde bleibt nach ihrem Ende eine Stunde lang on-chain.',
      invalidBet: 'Ein Einsatz braucht Zahlen von 0 bis 99 und einen Betrag auf jeder.',
      betTooLow: 'Der Einsatz liegt unter dem Minimum des Tisches.',
      notWinningBet: 'Das ist kein Gewinneinsatz.',
      betWon: 'Dieser Einsatz hat gewonnen: Er wird ausgezahlt, nicht geschlossen.',
      stakeTooLow: 'Der Einsatz liegt unter dem Minimum des Tisches.',
      tableNotOpen: 'Dieser Tisch ist nicht mehr offen.',
      seatTaken: 'Dieser Platz wurde gerade besetzt. Wähle einen anderen.',
      tableStarted: 'Der Tisch hat begonnen: Seine Plätze sind geschlossen.',
      alreadySeated: 'Du sitzt bereits an diesem Tisch.',
      tableNotJoined: 'Dieser Tisch wartet nicht auf das Austeilen.',
      tableNotDealt: 'An diesem Tisch wurde noch nicht ausgeteilt.',
      ownTable: 'Du kannst deinem eigenen Tisch nicht beitreten.',
      tableChanged: 'Der Tisch hat sich geändert: Einsatz oder Seite sind nicht die, die du angenommen hast.',
      tableCloseTooEarly: 'Ein Tisch bleibt nach dem Austeilen eine Stunde lang on-chain.',
      invalidMode: 'Diesen Einsatz oder diese Uhr gibt es nicht.',
      matchNotWaiting: 'Diese Partie wartet nicht mehr auf einen Spieler.',
      matchExpired:
        'Niemand hat diese Partie am Warten gehalten. Ihr Einsatz geht an den Spieler zurück, der sie eröffnet hat.',
      matchStillWaiting: 'Diese Partie wartet noch auf einen Spieler.',
      matchChanged: 'Die Partie hat sich geändert: Einsatz, Gebühr oder Uhr sind nicht die, die du akzeptiert hast.',
      ownMatch: 'Du kannst nicht gegen dich selbst spielen.',
      notInvited: 'Diese Partie ist für einen anderen Spieler reserviert.',
      matchNotDealing: 'Diese Partie wartet nicht auf das Austeilen.',
      matchNotPlaying: 'Diese Partie wird nicht gespielt.',
      notInMatch: 'Du spielst in dieser Partie nicht mit.',
      notYourTurn: 'Du bist nicht am Zug.',
      staleMove: 'Das Brett war schon weiter, als dieser Zug ankam.',
      illegalMove: 'Dieser Zug ist nicht erlaubt.',
      outOfTime: 'Deine Uhr ist abgelaufen.',
      clockRunning: 'Die Uhr ist nicht abgelaufen.',
      matchNotOver: 'Diese Partie ist nicht zu Ende.',
      matchNotSettled: 'Diese Partie ist noch nicht ausgezahlt.',
      matchCloseTooEarly: 'Eine Partie bleibt nach ihrem Ende eine Stunde lang on-chain.',

      notEnoughChips: 'Nicht genug Chips: Kauf mehr an der Kasse.',
      wrongPurse: 'Diese Chips gehören einem anderen Spieler.',
      cashierLow:
        'Die Kasse kann das gerade nicht auszahlen. Versuche einen kleineren Betrag oder versuche es später erneut.',
      chestNotOnSale: 'Diese Truhe ist gerade nicht im Verkauf.',
      badPrice: 'Das ist nicht der SOL/USD-Kurs von Pyth.',
      priceStale: 'Der SOL-Kurs ist zu alt: Versuche es in ein paar Sekunden erneut.',
      priceUncertain: 'Der SOL-Kurs ist gerade zu unsicher: Versuche es gleich noch einmal.',
    },
  },

  legal: {
    kicker: 'Rechtliches',
    updated: 'Zuletzt aktualisiert am {date}',
    onThisPage: 'Auf dieser Seite',
    others: 'Weitere rechtliche Dokumente',
    translated:
      'Diese Seite ist eine Übersetzung des englischen Originals. Weichen beide voneinander ab, gilt die englische Fassung.',
    readEnglish: 'Auf Englisch lesen',
    repository: 'Quellcode-Repository',

    pages: {
      notice: {
        label: 'Rechtliche Hinweise',
        description: 'Wer S☉Lucky betreibt, wie du uns erreichst und welche Dokumente gelten.',
      },
      terms: {
        label: 'Nutzungsbedingungen',
        description:
          'Die Regeln für die Nutzung der Website und das Spielen, und was das Programm verspricht und was nicht.',
      },
      privacy: {
        label: 'Datenschutzerklärung',
        description: 'Was auf Solana öffentlich ist, was unsere Server sehen und was wir nie erheben.',
      },
      cookies: {
        label: 'Cookies & Speicher',
        description: 'Keine Cookies, keine Tracker: die Einstellungen, die die App in deinem Browser speichert.',
      },
      play: {
        label: 'Verantwortungsvolles Spielen',
        description: 'Wie die Chancen funktionieren und wo du Hilfe bekommst, wenn das Spielen keinen Spaß mehr macht.',
      },
    },

    notice: {
      description: 'Wer S☉Lucky betreibt, wie du uns erreichst und welche Dokumente gelten, wenn du es nutzt.',
      operator: {
        title: 'Wer S☉Lucky betreibt',
        body: 'S☉Lucky wird von {operator} entwickelt und betrieben. Du erreichst uns per E-Mail unter {email} und erfährst mehr über uns auf {site}.',
      },
      software: {
        title: 'Das Programm und die Website',
        intro: 'S☉Lucky besteht aus zwei Teilen:',
        program:
          '{name}, ein Solana-Programm, das die Tickets verkauft, den Pot jedes Tages verwahrt und den Gewinner auszahlt. Diese Website nutzt das Programm unter {address} auf Solana {cluster}. Alle können es direkt nutzen, ohne diese Website.',
        programName: 'Das Programm',
        site: '{name}, die die öffentlichen Daten des Programms anzeigt und dir hilft, Transaktionen aus deiner eigenen Wallet zu senden oder mit dem Schlüssel, den sie mit Erlaubnis deiner Wallet in deinem Browser aufbewahrt, um deine Chips zu spielen. Unsere Server verwahren nie deine Schlüssel oder deine SOL.',
        siteName: 'Diese Website',
      },
      documents: {
        title: 'Dokumente',
        intro: 'Wer die Website nutzt, akzeptiert diese Dokumente:',
      },
      security: {
        title: 'Eine Sicherheitslücke melden',
        body: 'Bitte eröffne kein öffentliches Issue. Schreib eine E-Mail an {email} mit dem Betreff {subject} und teste niemals mit dem Geld anderer Spieler: Nutze das Devnet oder einen lokalen Validator. Die Sicherheitsrichtlinie, {file} im {repository}, erklärt, was du angeben solltest und was in den Geltungsbereich fällt.',
      },
      license: {
        title: 'Open-Source-Lizenz',
        body: 'Das Programm, die App und die Betreiberskripte sind Open Source unter der MIT-Lizenz ({file} im {repository}), © {years} {operator}. Die Lizenz gilt für den Code; für die Nutzung dieser Website gelten die {terms}.',
      },
    },

    terms: {
      description: 'Die Regeln für die Nutzung von S☉Lucky und was sein Programm verspricht und was nicht.',
      agreement: {
        title: 'Diese Bedingungen',
        p1: 'Diese Bedingungen gelten, wenn du die Website und die App von S☉Lucky nutzt, die von {operator} („wir“, „uns“) betrieben werden. Mit der Nutzung akzeptierst du diese Bedingungen, zusammen mit der {privacy} und der Seite {cookies}. Wenn du sie nicht akzeptierst, nutze die Website nicht.',
        p2: 'Das Spiel selbst ist ein Solana-Programm: Open-Source-Software, die im Solana-Netzwerk läuft, nicht auf unseren Servern. Die Website ist ein Weg, es zu nutzen; alle können das Programm auch direkt nutzen.',
      },
      eligibility: {
        title: 'Wer spielen darf',
        age: 'Du musst mindestens 18 Jahre alt sein.',
        legal:
          'Du darfst nur dort spielen, wo Lotterien und Online-Glücksspiele für dich legal sind. Das zu prüfen liegt in deiner Verantwortung; wir prüfen nicht, wo du dich befindest.',
        own: 'Spiel nicht für jemand anderen und nicht mit SOL, die dir nicht gehören.',
      },
      money: {
        title: 'Test-SOL und echte SOL',
        test: 'Diese Website läuft auf {cluster}. Chips kosten Test-SOL, die kostenlos über einen Faucet erhältlich sind und keinen Wert haben: Sie können nicht in echtes Geld umgetauscht werden, und ebenso wenig Chips oder irgendetwas, das du damit gewinnst.',
        real: 'Diese Website läuft auf {cluster}. Chips kosten echte SOL und werden für echte SOL zurückverkauft.',
      },
      rounds: {
        title: 'Wie eine Runde abläuft',
        intro: 'Das Programm setzt diese Regeln durch; die Website zeigt sie nur an:',
        day: 'S☉Lucky hat vier Spiele. Beim Roulette läuft pro UTC-Minute eine Runde; in der täglichen Lotterie pro UTC-Tag, von 00:00 UTC bis zur nächsten Mitternacht; in der stündlichen Lotterie pro UTC-Stunde. Bei „Errate die Zahl“ hat eine Runde kein Ende: Sie läuft, bis ein Tipp ihre Zahl findet.',
        number:
          'Ein Ticket ist eine Zahl, von 0 bis zur höchsten Zahl, die in der Konfiguration des Programms festgelegt ist, oder beim Roulette von 0 bis 99. Jede Zahl kann pro Runde nur von einem Ticket belegt werden.',
        price:
          'Jedes Spiel hat seinen eigenen Ticketpreis und seine eigene Hausgebühr. Sie werden beim Öffnen einer Runde zusammen mit der höchsten Zahl übernommen und bleiben für diese Runde fest. Die Gebühr kann nie mehr als 20 % des Pots betragen. Beim Kauf zahlst du nie mehr als den Preis, der dir angezeigt wurde.',
        pot: 'Der Preis jedes Tickets fließt in den Pot der Runde und wird in Chips im eigenen Konto der Runde auf Solana gezählt. In den Lotterien wird eine Zufallszahl von 0 bis zur höchsten Zahl gezogen, und das Ticket, das ihr am nächsten liegt, gewinnt; bei Gleichstand gewinnt die niedrigere Zahl. Beim Roulette setzen die Spieler gegen die Bank des Betreibers die Beträge ihrer Wahl auf die Zahlen 0 bis 99; es wird eine Zufallszahl von 0 bis 99 gezogen, und jeder Einsatz, der sie abdeckt, gewinnt seinen Einsatz mal 100 geteilt durch die Anzahl der Zahlen, die er abdeckt, abzüglich des im Konto des Spiels festgelegten Hausvorteils, abgerundet. Die Bank nimmt keinen Einsatz an, durch den das, was sie schulden könnte, ein Zehntel ihrer Chips übersteigen würde. 1 % jedes Einsatzes geht in den Jackpot des Roulettes. Bei „Errate die Zahl“ werden neue Tipps in Stapeln geprüft: Ein Stapel enthält die Zahl mit einer Chance von seinen Tipps geteilt durch die noch nicht probierten Zahlen, dieselbe Chance wie für eine Zahl, die beim Öffnen der Runde versteckt wurde.',
        draw: 'Sobald eine Lotterierunde beendet ist oder neue Tipps auf eine Prüfung warten, können alle die Runde schließen, ziehen und auszahlen. Der Besitzer des Gewinnertickets erhält 80 % des Pots, das Haus behält seine Gebühr, und der Rest bleibt im Programm für die nächste gezogene Runde des Spiels. Beim Roulette zahlt die Bank jedem gewinnenden Einsatz seinen Gewinn aus, mit demselben Anteil an Bonuschips wie sein Einsatz, und behält die verlorenen Einsätze. Eine Roulette-Ziehung, die einen Gewinn auszahlt, trifft den Jackpot mit einer Chance von eins zu 1.440; die gewinnenden Einsätze einer Ziehung, die ihn trifft, teilen sich 90 % des Jackpots im Verhältnis zu ihren Gewinnen, und 10 % bleiben darin.',
        rent: 'Die Kasse bekommt die Rent der Konten der Spiele zurück, wenn sie geschlossen werden: bei Tickets und Einsätzen, sobald ihre Runde ausgezahlt ist, bei einer Roulette-Runde eine Stunde nach ihrem Ende. Das Konto einer Lotterierunde bleibt dauerhaft auf Solana, als öffentlicher Nachweis der Runde.',
        queens:
          'Queens wird zwischen zwei Spielern gespielt, nicht in Runden. Beide setzen denselben Einsatz in Chips, den das eigene Konto der Partie auf Solana hält. Das Programm teilt jedem Spieler einen König, eine bis drei Damen und einen Joker aus einem Blockhash aus, den niemand kennt, wenn der zweite Spieler beitritt, prüft jeden Zug und beide Uhren und zahlt aus: Der Gewinner erhält beide Einsätze abzüglich der Hausgebühr, und bei Remis geht jeder Einsatz ohne Gebühr zurück. Ein Spieler, dessen Uhr abläuft, verliert, es sei denn, der andere Spieler hat keine Dame, keinen Turm und keinen Bauern mehr; dann ist es remis. Eine Partie, der niemand beigetreten ist, gibt ihren Einsatz an den Spieler zurück, der sie eröffnet hat.',
      },
      wallet: {
        title: 'Deine Wallet und Transaktionen',
        own: 'Du spielst mit deiner eigenen Wallet. Wir verwahren nie deine Schlüssel. Deine Chips verwahrt das Programm für deine Wallet: Nur deine Wallet kann sie kaufen oder verkaufen, und wir können sie nicht bewegen.',
        sign: 'Du signierst jede Transaktion selbst oder mit dem Schlüssel, den dein Browser mit Erlaubnis deiner Wallet aufbewahrt, und zahlst die Netzwerkgebühren von Solana. Bestätigte Transaktionen sind endgültig: Wir können sie nicht stornieren, rückgängig machen oder erstatten.',
        public:
          'Die Zahl eines Tickets, die Adresse seines Besitzers und die Länderflagge, die du dafür wählst, sind auf Solana dauerhaft öffentlich. Die {privacy} erklärt, was das bedeutet.',
        keys: 'Bewahre die Schlüssel deiner Wallet sicher auf. Niemand, auch wir nicht, kann sie für dich wiederherstellen.',
      },
      operator: {
        title: 'Was der Betreiber tun kann und was nicht',
        intro: 'Die Konfiguration des Programms hat eine Authority, die:',
        price:
          'den Ticketpreis (mindestens 10 Chips) und die Hausgebühr (höchstens 20 %) jedes Spiels ändern kann, wirksam ab der nächsten Runde dieses Spiels, die öffnet;',
        pause:
          'neue Runden und den Verkauf von Truhen pausieren und fortsetzen kann. Eine Pause verhindert, dass neue Runden beginnen und Truhen verkauft werden: Eine Runde, die bereits läuft, verkauft weiter bis zu ihrem Ende, jede Runde kann weiterhin gezogen und ausgezahlt werden, und Chips können weiterhin zurückverkauft werden;',
        other: 'die Treasury, die höchste Zahl und die Authority selbst ändern kann.',
        cannot:
          'Der Code des Programms erlaubt es weder der Authority noch sonst jemandem, Chips aus dem Pot einer Runde zu nehmen oder sie jemand anderem gutzuschreiben als ihren Gewinnern, der Hausgebühr, der Bank des Hauses und der nächsten Runde oder dem Jackpot des Spiels, mehr als die Gebühr zu nehmen, die Chips eines Spielers zu bewegen oder einem Käufer mehr als den ihm angezeigten Preis zu berechnen.',
        upgrade:
          'Das Programm ist upgradebar: Wer seine Upgrade-Authority hält, könnte anderen Code deployen, du vertraust dieser Person also, bis das Programm unveränderlich gemacht oder an eine Multisig übergeben wird. Der Quellcode jeder Version ist öffentlich, und ein deploytes Programm kann damit abgeglichen werden, wie es der Abschnitt „Verifiable builds“ im README erklärt.',

        cashier:
          'die angebotenen Truhen auswählen und SOL von der Kasse an die Treasury übertragen kann. Nichts on-chain beschränkt dies auf die SOL, die die Chips im Spiel nicht benötigen; der Rückverkauf von Chips hängt also davon ab, dass der Betreiber die Kasse gedeckt hält;',
      },
      risks: {
        title: 'Risiken',
        intro: 'Mit dem Spielen akzeptierst du, dass:',
        bugs: 'Software Fehler haben kann, auch das Programm, die App und deine Wallet, und ein Fehler dich deine Chips oder deine SOL kosten könnte;',
        network:
          'Solana oder der RPC-Endpunkt, den die Website nutzt, langsam, überlastet oder ausgefallen sein können und eine Transaktion fehlschlagen oder erst nach dem Schließen einer Runde ankommen kann;',
        draw: 'die Ziehung den Hash eines Solana-Slots nutzt, den niemand kennt, wenn eine Runde schließt oder ein Stapel von Tipps versiegelt wird. Spieler können ihn nicht vorhersagen, aber der Validator, der diesen Slot produziert, könnte ihn beeinflussen, und wer eine Runde schließt, könnte eine ungünstige Ziehung zurückhalten, bis dieser Slot nicht mehr gelesen werden kann. Sie ist kein verifizierbares Zufallsorakel;',
        site: 'die Website jederzeit nicht verfügbar sein kann. Das Programm und deine Tickets funktionieren ohne sie weiter;',
        law: 'Gesetze zu Lotterien und Kryptowerten sich von Land zu Land unterscheiden und sich ändern können.',
      },
      use: {
        title: 'Faire Nutzung der Website',
        body: 'Greif die Website oder ihre Server nicht an und überlaste sie nicht, versuch nicht, ihre Limits zu umgehen, stör andere Spieler nicht und nutze die Website nicht, um gegen das Gesetz zu verstoßen. Wir können allen, die das tun, den Zugang sperren.',
      },
      liability: {
        title: 'Keine Gewährleistung',
        body: 'Die Website und das Programm werden „wie besehen“ bereitgestellt, ohne jegliche Gewährleistung. Soweit gesetzlich zulässig, haften wir nicht für Verluste, die aus ihrer Nutzung entstehen, einschließlich verlorener Tickets, fehlgeschlagener oder verspäteter Transaktionen, Fehler, Netzwerkprobleme oder einer Ziehung, die du für unfair hältst. Nichts in diesen Bedingungen beschränkt eine Haftung, deren Beschränkung uns gesetzlich nicht erlaubt ist.',
      },
      openSource: {
        title: 'Open Source',
        body: 'Das Programm, die App und die Betreiberskripte sind Open Source unter der MIT-Lizenz: siehe das {repository}. Diese Lizenz gilt für den Code; diese Bedingungen gelten für die Nutzung dieser Website.',
      },
      changes: {
        title: 'Änderungen',
        body: 'Wir können diese Bedingungen aktualisieren. Das Datum oben zeigt die letzte Änderung, und die hier angezeigte Fassung gilt ab diesem Datum.',
      },
      contact: {
        title: 'Kontakt',
        body: 'Fragen zu diesen Bedingungen: {email}.',
      },

      chips: {
        title: 'Chips',
        value:
          'Jedes Spiel wird in Chips gespielt, die in einem Konto gezählt werden, das das Programm für deine Wallet führt. 100 Chips sind einen US-Dollar wert: Eine Truhe hat einen Preis in Dollar und wird in SOL zum SOL/USD-Kurs von Pyth bezahlt, genommen am unteren Ende seines Konfidenzbereichs. Das Programm lehnt einen Kurs ab, der älter als zwei Minuten oder unsicherer als 2 % ist.',
        bonus:
          'Die größeren Truhen enthalten Bonuschips: 10 % bei der Truhe zu 1.000, 20 % bei der zu 10.000, 30 % bei der zu 100.000, 40 % bei der zu 1.000.000 und 50 % bei der zu 10.000.000, die nur im Verkauf ist, wenn der Betreiber sie freigibt. Bonuschips werden beim Roulette und in den Lotterien vor deinen anderen Chips ausgegeben, können nicht an den Tischen oder bei Queens gesetzt und nicht verkauft werden. Ein Pot mit Bonuschips zahlt seinen Gewinnern Bonus im selben Verhältnis aus, aufgerundet.',
        sell: 'Du kannst Chips jederzeit zurückverkaufen, auch während die Spiele pausiert sind, für SOL zum Kurs von Pyth, genommen am oberen Ende seines Konfidenzbereichs, abzüglich der Gebühr der Kasse von 10 %, solange die Kasse genug SOL zum Auszahlen hat.',
        key: 'Deine Wallet kann einem in deinem Browser aufbewahrten Schlüssel erlauben, deine Chips bis zu 30 Tage lang zu spielen, sodass Einsätze keine Wallet-Abfrage brauchen, und gibt diesem Schlüssel etwas SOL für Netzwerkgebühren. Der Schlüssel kann deine Chips nur in den Spielen setzen: Kauf und Verkauf von Chips erfordern immer deine Wallet.',
        rent: 'Dein erster Kauf zahlt die Rent des Kontos, das deine Chips verwahrt. Die Kasse zahlt die Rent jedes anderen Kontos, das die Spiele eröffnen.',
      },
    },

    privacy: {
      description: 'Was auf Solana öffentlich ist, was unsere Server sehen und was wir nie erheben.',
      summary: {
        title: 'Kurz gesagt',
        account: 'Es gibt kein Benutzerkonto, keine E-Mail und keine Registrierung. Du spielst mit einer Wallet.',
        cookies: 'Die Website setzt keine Cookies und lädt keine Analyse-Tools, Werbung oder Tracker.',
        database: 'Wir speichern nur, was diese Seite aufführt, und wir verkaufen oder teilen keine Daten über dich.',
        public:
          'Deine Tickets sind auf Solana öffentlich, und zwar absichtlich: Genau das ermöglicht es allen, das Spiel zu prüfen.',
        controller: '{operator} betreibt die Website und ist für die Daten verantwortlich, die sie verarbeitet.',
      },
      onChain: {
        title: 'Was auf Solana öffentlich ist',
        intro: 'Wenn du ein Ticket kaufst, halten die Transaktion und das Konto des Tickets öffentlich fest:',
        address: 'deine Wallet-Adresse und die Transaktionen, die sie signiert;',
        number: 'die Zahl, die du gewählt hast, die Runde und den Zeitpunkt des Kaufs;',
        flag: 'die Länderflagge, die du für das Ticket gewählt hast, oder keine, wenn du bei der 🏴‍☠️ Piratenflagge bleibst.',
        ledger:
          'Wenn eine Runde gezogen wird, hält ihr Konto außerdem die Adresse des Gewinners, die Gewinnzahl und ihre Flagge sowie die Auszahlung fest. Deine Chips werden in einem Konto gezählt, dessen Adresse von der deiner Wallet abgeleitet ist, sodass alle sehen können, wie viele du hast. Solana ist ein öffentliches Hauptbuch: Alle können diese Daten lesen, viele bewahren Kopien davon auf, und sie bleiben dauerhaft dort. Das Schließen eines Tickets löscht sein Konto, aber die Transaktionen, die es erstellt und geschlossen haben, bleiben im Hauptbuch. Weder wir noch sonst jemand kann sie ändern oder löschen.',
        link: 'Eine Wallet-Adresse ist nicht dein Name, kann aber mit dir in Verbindung gebracht werden, zum Beispiel über eine Börse, die du genutzt hast. Nutze eine separate Wallet, wenn du dein Spielen vom Rest deiner Aktivität getrennt halten willst.',
      },
      servers: {
        title: 'Was unsere Server sehen',
        visit: 'Jeder Besuch',
        visitBody:
          'Die Website wird bei Cloudflare gehostet. Wie jede Website empfängt sie deine IP-Adresse, den User-Agent deines Browsers und die Seiten, die du aufrufst, um sie auszuliefern und die Website vor Missbrauch zu schützen. Cloudflare speichert Betriebslogs für begrenzte Zeit gemäß seiner {policy}. Wir nutzen sie nur, um die Website zu betreiben und zu reparieren.',
        policy: 'eigenen Datenschutzrichtlinie',
        live: 'Der Live-Tisch',
        liveBody:
          'Solange die Website geöffnet ist, hält dein Browser eine Verbindung zu unserem Server, damit alle sehen können, wer da ist und was passiert. Alle auf der Website sehen eine zufällige ID nur für diese Verbindung, die Flagge, die du gewählt hast (🏴‍☠️, wenn du bei der Piratenflagge bleibst), ob du gerade eine Zahl eingibst, nie die Zahl selbst, und dass du gerade Tickets in einem Spiel gekauft hast. Wenn du kaufst, sendet deine Seite außerdem die Runde und deine Zahlen: Unser Server liest diese Tickets auf Solana und zeigt allen deinen Profilnamen und dein Profilbild, oder ohne Profil deine gekürzte Wallet-Adresse, zusammen mit deinen Zahlen und dem Pot. Gewinne, die unser Server auszahlt, werden genauso angezeigt. Wenn du angemeldet bist, sehen alle außerdem deinen Namen und dein Bild, sobald du ankommst. Nichts über die Verbindung wird gespeichert oder nach ihrem Ende aufbewahrt.',
        profile: 'Dein Profil',
        profileBody:
          'Wenn du ein Profil erstellst, speichert unser Server es unter deiner Wallet-Adresse: deinen Benutzernamen, deine Flagge, dein Bild (ein generiertes oder eines, das du hochlädst, verkleinert auf 64 Pixel) und wann du bestätigt hast, dass du 18 oder älter bist. Es ist öffentlich: Alle können es über deine Adresse abrufen, und alle auf der Website sehen es neben deinen Einsätzen und Gewinnen. Zum Anmelden signiert deine Wallet eine Nachricht, die diese Website, deine Adresse, deine 18+-Bestätigung und ein Ablaufdatum 30 Tage später nennt. Dein Browser behält diese Signatur und sendet sie mit, wenn du die Website besuchst; unser Server prüft sie und speichert sie nicht. Du kannst dein Profil jederzeit ändern; um es löschen zu lassen, schreib an {email}.',
        leaderboard: 'Die Bestenliste',
        leaderboardBody:
          'Unser Server zählt nach Wallet-Adresse die Spiele, die er auf Solana enden sieht: Siege, Niederlagen, Unentschieden und was jeder Sieg ausgezahlt hat, insgesamt, diese Woche und pro Spiel, dazu die letzten 50 Spiele jeder Wallet. Eine Lotterie- oder Roulette-Runde zählt nur ihren Gewinner, ein Tisch oder eine Queens-Partie jeden Spieler. Alles stammt aus öffentlichen Solana-Daten und ist ebenfalls öffentlich, in der Bestenliste und auf der Seite jedes Spielers. Wenn du deine Bilanz löschen lassen möchtest, schreib an {email}.',
        chat: 'Chats',
        chatBody:
          'Wenn du im Chat eines Tisches oder im Chat der Seite schreibst, speichert unser Server deine Zeile mit deiner Wallet-Adresse und der Uhrzeit, unter den letzten 50 Zeilen dieses Chats, und alle auf der Seite sehen sie mit deinem Profilnamen und Bild. Der Betreiber kann Zeilen entfernen und eine Wallet sperren, die gegen die Regeln verstößt: Eine gesperrte Wallet kann nicht mehr schreiben, niemanden einladen und ihr Profil nicht ändern, und ihre Zeilen verschwinden aus dem Chat der Seite.',
        reportBody:
          'Wenn du eine Chatzeile meldest, speichert unser Server deine Wallet-Adresse mit der Zeile, der Adresse ihres Verfassers und der Uhrzeit, unter den letzten 200 Meldungen, damit der Betreiber sie liest.',
        price: 'Der SOL-Kurs',
        priceBody:
          'Um die SOL deiner Wallet in Dollar anzuzeigen, ruft unser Server den SOL-Kurs bei Coinbase ab, oder bei CoinGecko, falls Coinbase nicht antwortet, und speichert ihn eine Minute lang zwischen. Diese Anfragen kommen von unserem Server und enthalten nichts über dich. Die Preise der Kasse stammen aus dem Preiskonto von Pyth auf Solana, das die App wie die Spiele ausliest.',
        push: 'Benachrichtigungen zu Ziehungen',
        pushBody:
          'Wenn du Benachrichtigungen für ein Spiel einschaltest, gibt dein Browser unserem Server ein Push-Abonnement: eine Adresse beim Push-Dienst deines Browsers (betrieben von Google, Mozilla, Apple oder Microsoft, je nach Browser) und die Schlüssel, um Nachrichten dafür zu verschlüsseln. Wir speichern es zusammen mit deiner Sprache und den gewählten Spielen, sonst nichts: keine Wallet-Adresse, keine IP-Adresse. Wenn eine Runde eines dieser Spiele gewonnen wird, schickt unser Server das Ergebnis verschlüsselt über diesen Push-Dienst, der es nach seiner eigenen Richtlinie an deinen Browser zustellt. Schaltest du die Benachrichtigungen aus, wird das Abonnement gelöscht; wir löschen es auch, wenn der Push-Dienst meldet, dass es nicht mehr existiert.',
        pushTablesBody:
          'Wenn du zusätzlich Benachrichtigungen zu deinen Tischen und Partien einschaltest, wofür du dich anmelden musst, speichern wir das Abo auch unter deiner Wallet-Adresse, damit deine Tische und Partien dich erreichen: dein Zug, ein Tisch, der beginnt, ein ausgezahlter Gewinn, eine Einladung oder eine Herausforderung. Schaltest du sie aus, löschen wir die Adresse.',
      },
      thirdParties: {
        title: 'Dienste, die dein Browser nutzt',
        rpc: '{name}, über den die App das Spiel liest und deine Transaktionen sendet: {endpoint}. Er empfängt deine IP-Adresse und die Konten, die die App abfragt, einschließlich des Kontos deiner Wallet, sobald du sie verbindest, gemäß der Richtlinie seines Betreibers.',
        rpcName: 'Ein Solana-RPC-Endpunkt',
        rpcHost: '{host} auf dieser Website',
        rpcPublic: 'der öffentliche Endpunkt von Solana für {cluster}',
        wallet:
          '{name}, etwa Solflare, Phantom oder Backpack, ist Software ihres eigenen Herstellers, mit eigener Richtlinie. Die Website bittet sie nur, sich zu verbinden und die Transaktionen zu signieren, die du freigibst.',
        walletName: 'Deine Wallet',
        links:
          '{name}: Solana Explorer, der Solana-Faucet, GitHub und unsere Social-Media-Konten sind andere Websites mit eigenen Richtlinien.',
        linksName: 'Links, die du öffnest',
        own: 'Schriften, Sounds und Bilder kommen von unserer eigenen Domain, daher kontaktiert das Laden der Website niemanden sonst.',
      },
      browser: {
        title: 'Was in deinem Browser bleibt',
        body: 'Die App speichert einige Einstellungen im lokalen Speicher deines Browsers: dein Farbschema, deine zuletzt genutzte Wallet, deine Anmeldung, deine Länderwahl, die Sound-Einstellung, deine Sprache, das Aussehen des Queens-Bretts, den Stil der Kasse, den Saal des Roulettes und die Spieler, die du stummgeschaltet hast. Die Seite {cookies} listet sie auf. Wenn du Chips kaufst, speichert die App außerdem in der IndexedDB deines Browsers einen Schlüssel, dem deine Wallet erlaubt, deine Chips zu spielen: Die Seite kann damit signieren, ihn aber nie auslesen.',
        cache:
          'Damit sie auch ohne Verbindung startet, speichert die App außerdem Kopien der besuchten Seiten und ihrer eigenen Dateien im Cache-Speicher deines Browsers. Jede neue Version der Website ersetzt sie.',
      },
      purposes: {
        title: 'Wozu, und was wir nie tun',
        body: 'Wir verarbeiten die oben genannten Daten nur, um die Website anzuzeigen, das Spiel auszuführen, das du spielen möchtest, die Website sicher zu halten und Probleme zu beheben. Wir verfolgen dich nicht, erstellen keine Werbeprofile, zeigen keine Werbung, verkaufen keine Daten und teilen sie nicht mit Werbetreibenden.',
      },
      rights: {
        title: 'Deine Wahlmöglichkeiten und Rechte',
        flag: 'Du kannst ohne Länderflagge spielen, unter der 🏴‍☠️ Piratenflagge, und ohne Profil.',
        clear:
          'Du kannst die Einstellungen in deinem Browser jederzeit löschen und eine neue Wallet nutzen, wann immer du willst.',
        law: 'Je nachdem, wo du lebst, hast du möglicherweise das Recht, auf personenbezogene Daten über dich zuzugreifen, sie berichtigen oder löschen zu lassen oder ihrer Verwendung zu widersprechen. Schreib an {email}, und wir antworten. Abgesehen von dem Profil, das du anlegen kannst, haben wir fast nichts über dich gespeichert, und was auf Solana steht, können wir nicht ändern oder löschen.',
      },
      children: {
        title: 'Kinder',
        body: 'S☉Lucky ist für Personen ab 18 Jahren. Wir verarbeiten nicht wissentlich Daten über jüngere Personen.',
      },
      changes: {
        title: 'Änderungen und Kontakt',
        body: 'Wir aktualisieren diese Seite, wenn die Website ändert, wie sie mit Daten umgeht; das Datum oben zeigt die letzte Änderung. Fragen: {email}.',
      },
    },

    cookies: {
      description:
        'Keine Cookies, keine Tracker: die Einstellungen, die die App in deinem Browser speichert, und wie du sie entfernst.',
      none: {
        title: 'Keine Cookies',
        p1: 'S☉Lucky setzt keine Cookies und lädt keine Analyse-, Werbe- oder Tracking-Skripte. Die Sicherheitsrichtlinie der Website erlaubt nur Skripte von ihrer eigenen Domain.',
        p2: 'Unser Hoster, Cloudflare, kann unbedingt notwendige Sicherheits-Cookies wie {cookie} setzen, wenn sein Bot-Schutz aktiv ist. Cloudflare nutzt sie, um Menschen von Bots zu unterscheiden, wie seine {list} erklärt.',
        list: 'Cookie-Liste',
      },
      storage: {
        title: 'Was die App in deinem Browser speichert',
        intro:
          'Die App speichert einige Einstellungen im lokalen Speicher deines Browsers, damit sie beim nächsten Mal noch da sind. Sie bleiben auf deinem Gerät, mit zwei Ausnahmen: Die Flagge, die du wählst, kommt auf die Tickets, die du kaufst, und wird allen auf der Website angezeigt, solange du dort bist, und deine Anmeldung geht bei jedem Besuch an unseren Server, der prüft, dass sie dir gehört.',
        key: 'Schlüssel',
        holds: 'Inhalt',
        saved: 'Gespeichert',
        wallet: 'Deine Wallet-Erweiterung speichert ihre eigenen Daten, gemäß der Richtlinie ihres Herstellers.',
        cache:
          'Damit sie auch ohne Verbindung startet, speichert die App außerdem Kopien der besuchten Seiten und ihrer eigenen Dateien im Cache-Speicher deines Browsers; jede neue Version der Website ersetzt sie. Wenn du Benachrichtigungen zu Ziehungen einschaltest, speichert dein Browser zusätzlich das Push-Abonnement, bis du sie ausschaltest. Wenn du Chips kaufst, speichert er außerdem in IndexedDB den Schlüssel, dem deine Wallet erlaubt, sie zu spielen. Das Löschen der Daten dieser Website entfernt all das.',
      },
      keys: {
        theme: {
          holds: 'Dein helles oder dunkles Farbschema.',
          when: 'Wenn du das Farbschema wechselst.',
        },
        look: {
          holds: 'Das Design, das du gewählt hast: die Farben der Seite.',
          when: 'Wenn du ein Design wählst.',
        },
        wallet: {
          holds: 'Der Name der zuletzt verbundenen Wallet und ihre Adresse, damit die App sie wieder verbinden kann.',
          when: 'Wenn du eine Wallet verbindest; entfernt, wenn du sie trennst.',
        },
        session: {
          holds:
            'Deine Anmeldung: die Nachricht, die deine Wallet signiert hat, mit deiner Adresse und ihrem Ablaufdatum, damit du 30 Tage lang angemeldet bleibst.',
          when: 'Wenn du dich anmeldest oder dein Profil erstellst; entfernt, wenn du deine Wallet trennst.',
        },
        country: {
          holds: 'Die Länderflagge, die du für deine Tickets gewählt hast, oder die 🏴‍☠️ Piratenflagge.',
          when: 'Wenn du eine Flagge wählst.',
        },
        sound: {
          holds: 'Ob Sounds an oder aus sind.',
          when: 'Wenn du den Ton aus- oder einschaltest.',
        },
        lang: {
          holds: 'Die Sprache, die du gewählt hast, damit die App dir nicht noch einmal eine andere anbietet.',
          when: 'Wenn du eine Sprache wählst oder auf das Angebot antwortest, die Website in deiner zu lesen.',
        },
        queensLook: {
          holds: 'Die Figuren und das Brett, die du für das 3D-Brett von Queens gewählt hast.',
          when: 'Wenn du sie über einer Queens-Partie auswählst.',
        },
        muted: {
          holds:
            'Die Spieler, die du stummgeschaltet hast: Ihre Chatzeilen und Einladungen bleiben auf diesem Gerät ausgeblendet.',
          when: 'Wenn du einen Spieler in einem Chat stummschaltest oder die Stummschaltung aufhebst.',
        },
        cashierLook: {
          holds: 'Der Stil, den du zuletzt in der Kasse gewählt hast.',
          when: 'Wenn du in der Kasse einen Stil wählst.',
        },
        room: {
          holds: 'Der Saal, den du für den Roulettetisch gewählt hast.',
          when: 'Wenn du beim Roulette einen Saal wählst oder das Farbschema „Chinesisch“ oder „Vegas“.',
        },
      },
      clear: {
        title: 'Entfernen',
        disconnect: 'Trenne deine Wallet in der App, um {key} und {session} zu entfernen.',
        site: 'Lösche die Daten dieser Website in den Einstellungen deines Browsers, um alle zu entfernen.',
        private: 'In einem privaten Fenster werden sie gelöscht, wenn du es schließt.',
        reset: 'Das Entfernen setzt nur diese Einstellungen zurück; deine Tickets sind auf Solana und bleiben deine.',
      },
      banner: {
        title: 'Warum es keinen Cookie-Banner gibt',
        body: 'Nichts hier trackt dich, und jede Einstellung oben existiert, weil du sie gesetzt hast. Es gibt also nichts zu akzeptieren oder abzulehnen.',
      },
    },

    play: {
      description: 'Wie die Chancen funktionieren und wo du Hilfe bekommst, wenn das Spielen keinen Spaß mehr macht.',
      basics: {
        title: 'Bevor du spielst',
        age: 'S☉Lucky ist für Personen ab 18 Jahren, dort, wo Lotterien legal sind.',
        test: 'Diese Website läuft auf Solana {cluster}: Chips kosten Test-SOL, die kostenlos sind und keinen Wert haben. Das ist eine gute Möglichkeit zu sehen, wie das Spiel funktioniert, ohne etwas auszugeben.',
        real: 'Diese Website läuft auf Solana Mainnet: Chips kosten echte SOL.',
        fun: 'Spiel zum Spaß, nie, um Geld zu verdienen oder verlorenes Geld zurückzugewinnen.',
      },
      odds: {
        title: 'Kenne die Chancen',
        same: 'In den Lotterien gewinnt das Ticket, das einer Zufallszahl am nächsten liegt: Deine Chance ist der Anteil des Zahlenbereichs, der näher an deinen Zahlen liegt als an denen aller anderen. Beim Roulette gewinnt ein Einsatz, der n der 100 Zahlen abdeckt, mit einer Chance von n zu 100. Bei „Errate die Zahl“ findet jede Prüfung die Zahl mit einer Chance von neuen Tipps geteilt durch die noch nicht probierten Zahlen.',
        label:
          'Keine Zahl bringt mehr Glück als eine andere: Die gezogene Zahl ist mit gleicher Wahrscheinlichkeit jede Zahl im Bereich.',
        fee: 'Der Gewinner erhält 80 % des Pots. Die Hausgebühr, die das Programm auf 20 % begrenzt, geht vom Rest ab, und was übrig bleibt, geht an die nächste Runde des Spiels. Beim Roulette zahlt ein Einsatz seine faire Quote abzüglich des Hausvorteils, und 1 % davon fließt in den Jackpot. Über alle Spieler betrachtet zahlen Tickets und Einsätze also das für sie ausgegebene Geld abzüglich dieser Gebühr oder dieses Hausvorteils zurück: Im Durchschnitt bringt ein Ticket oder ein Einsatz weniger ein, als dafür ausgegeben wurde.',
        nothing: 'Nichts auf der Website ändert diese Chancen.',
      },
      final: {
        title: 'Tickets sind endgültig',
        body: 'Ein Ticket oder ein Einsatz kann nach der Platzierung weder storniert noch erstattet werden. Chips können zurückverkauft werden, aber die Kasse behält 10 %, und Bonuschips können nicht verkauft werden.',
      },
      habits: {
        title: 'Damit es Spaß bleibt',
        budget: 'Leg vorher fest, wie viel du bereit bist zu verlieren, und hör auf, wenn es weg ist.',
        chase: 'Jag Verlusten nie hinterher und spiel nie mit geliehenem Geld oder Geld, das du brauchst.',
        mood: 'Spiel nicht, wenn du aufgewühlt oder müde bist oder getrunken hast.',
        breaks: 'Mach Pausen und lass das Spielen ein Teil deines Lebens unter vielen bleiben.',
      },
      limits: {
        title: 'Eigene Limits setzen',
        intro:
          'S☉Lucky hat keine Benutzerkonten, kann also keine Limits setzen oder dich sperren. Du kannst deine eigenen setzen:',
        wallet: 'Nutze eine separate Wallet, die nur so viel enthält, wie du auszugeben bereit bist.',
        block: 'Sperre die Website mit einem Website-Blocker oder der Kindersicherung deines Geräts.',
        trust: 'Erzähl es jemandem, dem du vertraust, und bitte diese Person, dir zu helfen, deine Limits einzuhalten.',
      },
      help: {
        title: 'Hilfe bekommen',
        intro:
          'Wenn das Spielen keinen Spaß mehr macht oder sich jemand, der dir nahesteht, deswegen Sorgen macht, bieten diese unabhängigen Organisationen kostenlose und vertrauliche Hilfe an. Wir sind nicht mit ihnen verbunden.',
        worldwide: 'Weltweit: Treffen und Kontakte nach Land.',
        us: 'Vereinigte Staaten.',
        uk: 'Vereinigtes Königreich.',
        emergency: 'Wenn du oder jemand anderes in unmittelbarer Gefahr ist, ruf deine örtliche Notrufnummer an.',
      },
    },
  },

  chips: {
    n: '{n} Chip | {n} Chips',
    noPrompt: 'Aus deinen Chips bezahlt: keine Wallet-Abfrage.',
    buyMore: 'Chips kaufen',
    get: 'Chips holen',
    open: 'Deine Chips: {chips}. Kasse öffnen',
  },
  cashier: {
    kicker: 'S☉Lucky-Chips',
    title: 'Kasse',
    description: 'Kauf Chips mit SOL oder verkaufe sie zurück.',
    close: 'Kasse schließen',
    theme: 'Stil der Kasse',
    themes: {
      chinese: 'Chinesisch',
      vegas: 'Vegas',
      pirate: 'Piraten',
      bitcoin: 'Bitcoin',
    },
    yours: 'Deine Chips',
    chips: 'Chips',
    bonus: 'Bonus',
    bonusHint: 'Spielt in den Spielen des Hauses',
    live: 'Dieser Browser spielt deine Chips bis {date} ohne Wallet-Abfrage.',
    notLive:
      'Dein nächster Kauf oder Einsatz erlaubt diesem Browser, deine Chips 30 Tage lang ohne Wallet-Abfrage zu spielen.',
    connect: 'Verbinde eine Wallet, um Chips zu kaufen.',
    sell: 'Chips verkaufen',
    sellAmount: 'Zu verkaufende Chips',
    sellable: 'Du kannst {n} verkaufen',
    all: 'Alle',
    sellNote:
      'Ausgezahlt in SOL am oberen Ende der Kursspanne von Pyth, abzüglich 10 % für die Kasse. Bonuschips können nicht verkauft werden.',
    sellFor: '{chips} verkaufen',
    chests: 'Truhen',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'Der SOL-Kurs von Pyth ist gerade zu alt oder zu unsicher zum Handeln: Versuche es gleich noch einmal.',
    closed: 'Die Kasse ist noch nicht geöffnet.',
    off: '-{percent} %',
    rare: 'Selten',
    mix: '{chips} Chips + {bonus} Bonus',
    buy: 'Kaufen',
    buyChest: 'Truhe mit {chips} kaufen',
    buying: '{chips} werden gekauft',
    bought: '{chips} gekauft.',
    selling: '{chips} werden verkauft',
    sold: '{chips} verkauft: Die SOL sind in deiner Wallet.',
    notes: {
      value:
        '100 Chips sind {usd} wert. Truhen haben einen Preis in Dollar und werden in SOL zum SOL/USD-Kurs von Pyth bezahlt, genommen am unteren Ende seiner Spanne.',
      bonus:
        'Der Rabatt einer Truhe kommt als Bonuschips. Bonus spielt beim Roulette und in den Lotterien, nie an den Tischen, und kann nicht verkauft werden. Ein Pot mit Bonus zahlt seinen Gewinnern Bonus im selben Verhältnis aus.',
      first: 'Dein erster Kauf zahlt außerdem ◎{rent} Rent für das Konto, das deine Chips verwahrt.',
    },
  },
};

export default de;
