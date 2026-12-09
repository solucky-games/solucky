/** Spanish: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const es: Dict = {
  meta: {
    title: 'S☉Lucky: juegos de lotería en Solana',
    description:
      'Gira la ruleta cada minuto, elige un número en la lotería diaria o en la horaria, o da con el número oculto. En las loterías, el ganador se lleva el 80 % del pozo; la ruleta paga cuotas fijas desde la banca de la casa y hace crecer un jackpot. Cada boleto, cada apuesta, cada pozo y cada sorteo vive en Solana, y cualquiera puede comprobarlo.',
    ogImageAlt: 'S☉Lucky, juegos de lotería en Solana',
  },

  nav: {
    play: 'Jugar',
    skip: 'Saltar al contenido',
    collapse: 'Plegar el menú',
    expand: 'Desplegar el menú',
  },

  lang: {
    label: 'Idioma',
  },

  music: {
    label: 'Reproductor de música',
    play: 'Reproducir',
    pause: 'Pausar',
    next: 'Pista siguiente',
    previous: 'Pista anterior',
    volume: 'Volumen',
    seek: 'Posición en la pista',
    credit: 'Música de {artist}, {license}',
  },
  settings: {
    label: 'Ajustes',
    theme: 'Tema',
    light: 'Claro',
    dark: 'Oscuro',
    mode: 'Modo',
    themes: {
      classic: 'Clásico',
      neon: 'Neón',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'China',
      vegas: 'Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    sound: 'Sonido',
    back: 'Atrás',
  },

  update: {
    title: 'Hay una nueva versión lista',
    hint: 'Recarga para tenerla ya. También se carga sola al cambiar de página.',
    reload: 'Recargar',
  },

  install: {
    label: 'Instalar la app',
    ios: 'Para instalar S☉Lucky, abre el menú Compartir de tu navegador y elige Añadir a pantalla de inicio.',
  },

  push: {
    on: 'Avísame cuando se gane una ronda de este juego',
    off: 'Desactivar las notificaciones de este juego',
    enabled: 'Notificaciones activadas',
    enabledHint: '{game}: recibirás una notificación cada vez que se gane una ronda.',
    disabled: 'Notificaciones desactivadas',
    blocked:
      'Las notificaciones están bloqueadas para este sitio. Permítelas en los ajustes de tu navegador y vuelve a intentarlo.',
    failed: 'No se pudieron cambiar las notificaciones. Vuelve a intentarlo.',
    lottery: 'Ronda {round}: salió el {drawn}. El boleto más cercano, el {winning}, gana {prize} fichas.',
    guess: 'Ronda {round}: el número era el {winning}. El intento que lo encontró gana {prize} fichas.',
    tablesSignIn: 'Primero inicia sesión con tu billetera, para que sepamos qué mesas son tuyas.',
    turn: 'Te toca.',
    start: 'Tu mesa empieza: se está repartiendo la primera mano.',
    won: 'La mesa ha terminado: has ganado {prize} fichas.',
    tablesOn: 'Avísame de mis mesas y partidas',
    tablesOff: 'Desactivar los avisos de mis mesas y partidas',
    tablesEnabledHint:
      'Te avisaremos cuando te toque, cuando empiece tu mesa, cuando ganes y cuando alguien te invite o te rete.',
    invite: '{name} te invita a su mesa.',
    challenge: '{name} te reta a una partida.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Obtener SOL',
    faucetTip: 'Abre el faucet de Solana con tu dirección y ◎{amount} ya puestos',
  },

  network: {
    label: 'Red',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: las fichas cuestan SOL de prueba sin valor real',
    mainHere: 'Solana Mainnet: las fichas cuestan SOL real',
    goTest: 'Juega con SOL de prueba gratis',
    goMain: 'Juega con SOL real en Solana Mainnet',
    soon: 'Próximamente',
  },

  faucet: {
    request: 'Pide SOL de prueba en el faucet',
    requestHint: 'Tu dirección y ◎{amount} ya están puestos: completa la verificación y pulsa Confirm Airdrop.',
    airdropped: 'Airdrop de ◎1 recibido',
    airdroppedHint: 'El SOL de prueba llegó a {cluster}. Ya puedes comprar boletos.',
    failed: 'Falló el airdrop',
    slow: 'El airdrop se aceptó, pero el saldo aún no se ha actualizado. Actualiza en un momento.',
  },

  footer: {
    license: 'Licencia MIT',
    program: 'Programa {address} en {cluster}.',
    age: 'Solo para mayores de 18 años. Juega por diversión, y solo donde las loterías sean legales.',
    legal: 'Legal',
    languages: 'Idiomas',
    source: 'Código fuente',
    builtOn: 'Construido en {solana}',
    madeBy: 'Hecho por {nexow}',
  },

  home: {
    lead: 'Una ruleta que gira cada minuto, un sorteo cada día, un sorteo cada hora y un número oculto por descubrir. En las loterías, el ganador se lleva el 80 % del pozo, y el resto pasa a la siguiente ronda; la ruleta paga cuotas fijas desde la banca de la casa y hace crecer un jackpot. Cada ficha, cada boleto y cada sorteo vive en Solana, donde cualquiera puede comprobarlo.',
    playNow: 'Jugar ahora',
    howItWorks: 'Cómo funciona',

    how: {
      tag: 'Cómo funciona',
    },

    fairness: {
      tag: 'Juego limpio',
      title: 'No confíes en nosotros. Compruébalo.',
      description:
        'S☉Lucky es un programa de Solana, no un servidor que guarda tu dinero. Su código hace cumplir estas reglas.',
      rules: {
        locked: {
          title: 'El pozo está bloqueado en el programa',
          description:
            'Las fichas apostadas van al pozo de la ronda, contadas en la propia cuenta de la ronda. El programa solo paga a los ganadores su parte (el 80 % en las loterías), cobra la comisión de la casa y pone el resto en la siguiente ronda del juego. En la ruleta, la banca de la casa recibe las apuestas y paga a cada apuesta ganadora su cuota, y el 1 % de cada apuesta va al jackpot. Nadie puede sacar fichas de un pozo.',
        },
        draw: {
          title: 'Un sorteo que nadie puede predecir',
          description:
            'Cada compra se mezcla en la entropía de la ronda. Cuando termina una ronda, esta fija un slot unos segundos en el futuro; el hash de ese slot, que nadie conoce hasta entonces, elige el número con el que se miden los boletos.',
        },
        anyone: {
          title: 'Cualquiera puede ejecutarlo',
          description:
            'Cerrar, sortear y pagar están abiertos a todos. Si el operador desapareciera mañana, cualquier jugador podría igualmente terminar cada ronda.',
        },
        browser: {
          title: 'Verificable en tu navegador',
          description:
            'La página de cada ronda recalcula el sorteo a partir de datos públicos: la entropía, el hash del slot, el número sorteado y el boleto más cercano. Mismas entradas, mismo ganador.',
        },
        limits: {
          title: 'Límites estrictos para la casa',
          description:
            'El programa siempre paga al ganador el 80 % del pozo de una lotería, paga a cada apuesta ganadora de la ruleta su cuota y limita la comisión al 20 %. Los cambios de precio y de comisión solo se aplican a las rondas que se abran después, y un comprador nunca paga más que el precio que se le mostró.',
        },
        guessDraw: {
          title: 'Una comprobación que nadie puede predecir',
          description:
            'Cada intento se mezcla en la entropía de la ronda. Al sellar los nuevos intentos se fija un slot unos segundos en el futuro; el hash de ese slot, que nadie conoce hasta entonces, decide si uno de ellos encontró el número.',
        },
        guessBrowser: {
          title: 'Verificable en tu navegador',
          description:
            'La página de cada ronda recalcula la comprobación que la terminó a partir de datos públicos: la entropía, el hash del slot y el intento que encontró el número. Mismas entradas, mismo ganador.',
        },
        open: {
          title: 'Código abierto',
          description: 'El programa, la app y los scripts del operador son públicos, con pruebas para cada regla.',
        },
      },
    },

    faq: {
      tag: 'Dudas',
      title: 'Preguntas',
      description: '¿Aún no lo tienes claro? El programa, la app y los scripts del operador son de código abierto.',
      readCode: 'Leer el código',
      items: {
        what: {
          q: '¿Qué es S☉Lucky?',
          a: 'S☉Lucky son cuatro juegos de lotería en Solana, creados por Nexow, Inc.: una ruleta, una lotería diaria, una lotería horaria y Adivina el número. Cada boleto, cada apuesta, cada pozo y cada sorteo es una cuenta de un programa de Solana de código abierto, así que cualquiera puede comprobarlos. En las loterías y en Adivina el número, el ganador se lleva el 80 % del pozo; la comisión de la casa sale del resto, y lo que queda pasa a la siguiente ronda del juego. En la ruleta, apuestas contra la casa: su banca paga a cada apuesta ganadora cuotas fijas, menos una pequeña ventaja, y una parte de cada apuesta hace crecer un jackpot.',
        },
        roulette: {
          q: '¿Cómo funciona la ruleta?',
          a: 'Cada minuto (UTC) abre una nueva ronda, en una rueda con los números del 0 al 99 en orden, donde el 99 está junto al 0. Apuestas contra la casa: apuesta lo que quieras a un número, una sección o un color. Segundos después de que termine el minuto, la bola se detiene en un número al azar, y cada apuesta que lo cubre gana lo apostado multiplicado por 100 dividido entre los números que cubre la apuesta, menos la ventaja de la casa del 2 %: 98 veces lo apostado en un solo número. La banca de la casa paga los premios, y nunca acepta apuestas que no podría pagar. El 1 % de cada apuesta alimenta el jackpot: una tirada que paga un premio tiene una probabilidad entre 1.440 de hacerlo saltar, y entonces sus apuestas ganadoras se reparten el 90 % de él, en proporción a sus premios. Una hora después de que termine la ronda, su cuenta se cierra.',
        },
        guess: {
          q: '¿Cómo funciona Adivina el número?',
          a: 'Se juega como si cada ronda escondiera un número del 0 al {max} que nadie conoce, ni siquiera el operador. Cada intento es un boleto sobre un número que aún nadie ha probado en la ronda. Cada pocos segundos, los nuevos intentos se sellan y se comprueban con el hash de un slot que nadie podía conocer de antemano. Si uno acierta, su dueño se lleva el 80 % del pozo y empieza una nueva ronda al instante; si no, esos números quedan descartados y la ronda sigue, sin plazo.',
        },
        real: {
          q: '¿Es dinero real?',
          a: 'Sí. Este sitio funciona en Solana Mainnet: las fichas se compran con SOL real y se venden por SOL real. Para probar antes los juegos con SOL de prueba gratis, elige la red de prueba en el menú de ajustes. Juega solo con dinero que puedas permitirte perder, y solo donde las loterías en línea sean legales para ti.',
          test: 'No. Este sitio funciona en Solana {cluster}, donde el SOL es dinero de prueba gratuito del faucet y no tiene valor, así que puedes aprender los juegos sin gastar nada. Los mismos juegos funcionan con SOL real en Solana Mainnet: elígela en el menú de ajustes.',
        },
        price: {
          q: '¿Cuánto cuesta un boleto?',
          a: 'El precio de cada juego se fija on-chain en fichas y se muestra en su página Jugar; en la ruleta es la apuesta mínima, y tú eliges tus apuestas por encima de ella. Las fichas se compran con SOL en la caja: 100 fichas valen un dólar estadounidense al precio SOL/USD de Pyth, y los cofres más grandes añaden fichas de bono, que se juegan en la ruleta y en las loterías pero no se pueden vender. Vender fichas cuesta un 10 %. La caja paga la renta de las cuentas que abren los juegos; tu primera compra paga la renta de la cuenta que guarda tus fichas.',
        },
        odds: {
          q: '¿Cómo se calculan mis probabilidades?',
          a: 'En las loterías gana el boleto más cercano al número sorteado, así que tu probabilidad es la parte del rango de números que queda más cerca de tus números que de los de cualquier otra persona: un número alejado de los demás boletos cubre una parte mayor. En la ruleta, la bola se detiene en uno de 100 números, todos igual de probables: una apuesta que cubre n números gana n veces de cada 100, y paga lo apostado multiplicado por 100 dividido entre n, menos la ventaja de la casa. En Adivina el número, cada comprobación encuentra el número con una probabilidad igual a los nuevos intentos divididos entre los números que aún no se han probado.',
        },
        draw: {
          q: '¿Y si nadie sortea la ronda?',
          a: 'Un pequeño bot (el crank) cierra, sortea y paga cada ronda de lotería a los pocos segundos de que termine, y comprueba los nuevos intentos cada pocos segundos. Cualquiera puede hacer lo mismo desde la página Jugar. Si el slot fijado llega a ser demasiado antiguo para leerlo (unos tres minutos), la ronda puede cerrarse de nuevo para fijar uno nuevo; el programa solo lo permite cuando se puede demostrar que el slot anterior está fuera de alcance.',
        },
        country: {
          q: '¿Por qué se muestra mi país?',
          a: 'S☉Lucky siempre ha mostrado una bandera junto a cada boleto: la bandera 🏴‍☠️ Pirata hasta que eliges un país, en tu perfil o antes de comprar. Se guarda on-chain con tu boleto.',
        },
        validator: {
          q: '¿Puede un validador hacer trampa en el sorteo?',
          a: 'Los jugadores no: el hash ganador no existe cuando se cierran las ventas. El validador que produce el slot fijado podría sesgarlo, eligiendo qué entra en ese bloque o saltándoselo. El sorteo aún no usa un oráculo de aleatoriedad verificable; el README en GitHub explica estos límites.',
        },
      },
    },

    live: {
      drawIn: 'Sorteo en',
      noDeadline: 'Sin fecha límite',
    },

    split: {
      title: 'de cada pozo es para el ganador',
      rouletteTitle: 'de cada apuesta vuelve en premios, en promedio',
      lead: 'El programa lo abona en fichas al dueño del boleto ganador cuando se liquida la ronda. La comisión de la casa sale del {rest} restante, y lo que queda pasa a la siguiente ronda del juego.',
      rouletteLead:
        'Cada apuesta paga su cuota justa, 100 dividido entre los números que cubre, menos la ventaja de la casa del {rest}, desde la banca de la casa, en cuanto se sortea la ronda. Además, el 1 % de cada apuesta alimenta el jackpot.',
      back: 'Devuelto',
      edge: 'Ventaja de la casa',
      winner: 'Ganador',
      fee: 'Comisión de la casa',
      carry: 'Siguiente ronda',
    },

    winners: {
      tag: 'Ganadores',
      title: 'Cada ganador, on-chain',
      description:
        'Las últimas rondas liquidadas de este juego, leídas de las cuentas del programa. Cada una enlaza a la página de su ronda, donde se puede recalcular el resultado.',
      paid: 'Pagado a ganadores',
      rounds: 'Rondas liquidadas',
      empty: 'Todavía no se ha liquidado ninguna ronda.',
      drawn: 'Sorteado: {number}',
      found: 'Número encontrado',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} en Solana',
    daily: {
      kicker: 'Lotería diaria · un sorteo al día',
      title: 'Elige un número.',
      titleEnd: 'Gana a medianoche.',
      lead: 'Una ronda al día, de 00:00 a 24:00 UTC. Elige cualquier número del 0 al {max}: justo después de la medianoche se sortea un número al azar, y el boleto más cercano a él gana el 80 % del pozo. La comisión de la casa sale del resto, y lo que queda pasa al día siguiente.',
      how: {
        title: 'Cuatro pasos, un sorteo al día',
        description:
          'Las rondas siguen el calendario UTC: una nueva abre a las 00:00 UTC y se sortea justo después de la medianoche siguiente.',
      },
      steps: {
        wallet: {
          title: 'Conecta una billetera',
          description:
            'Solflare, Phantom, Backpack o cualquier billetera compatible con el Wallet Standard. Sin cuenta y sin correo.',
          when: 'En cualquier momento',
        },
        number: {
          title: 'Elige tu número',
          description:
            'Cualquier número del 0 al {max}. Cada número solo puede tenerlo un boleto por día, así que no tardes.',
          when: 'Hasta la medianoche UTC',
        },
        pot: {
          title: 'Mira cómo crece el pozo',
          description:
            'Cada boleto suma su precio al pozo, que guarda la propia cuenta de la ronda en Solana. Nadie más puede moverlo.',
          when: 'Todo el día',
        },
        win: {
          title: 'Gana a medianoche UTC',
          description:
            'Se sortea un número al azar, y el boleto más cercano a él gana el 80 % del pozo. La comisión de la casa sale del resto, y lo que queda pasa al día siguiente.',
          when: 'Justo después de la medianoche UTC',
        },
      },
      cta: {
        kicker: 'Se sortea cada día tras la medianoche UTC',
        title: 'El pozo de hoy te espera',
        description: 'Elige un número que nadie haya elegido aún. ¡Buena suerte!',
      },
    },
    hourly: {
      kicker: 'Lotería horaria · 24 sorteos al día',
      title: 'Elige un número.',
      titleEnd: 'Gana a la hora en punto.',
      lead: 'Una nueva ronda cada hora, en punto (UTC). Elige cualquier número del 0 al {max}: justo al terminar la hora se sortea un número al azar, y el boleto más cercano a él gana el 80 % del pozo. La comisión de la casa sale del resto, y lo que queda pasa a la hora siguiente.',
      how: {
        title: 'Cuatro pasos, un sorteo por hora',
        description:
          'Las rondas siguen el reloj UTC: una nueva abre al empezar cada hora y se sortea justo después de que termine.',
      },
      steps: {
        wallet: {
          title: 'Conecta una billetera',
          description:
            'Solflare, Phantom, Backpack o cualquier billetera compatible con el Wallet Standard. Sin cuenta y sin correo.',
          when: 'En cualquier momento',
        },
        number: {
          title: 'Elige tu número',
          description:
            'Cualquier número del 0 al {max}. Cada número solo puede tenerlo un boleto por hora, así que no tardes.',
          when: 'Hasta el final de la hora',
        },
        pot: {
          title: 'Mira cómo crece el pozo',
          description:
            'Cada boleto suma su precio al pozo, que guarda la propia cuenta de la ronda en Solana. Nadie más puede moverlo.',
          when: 'Toda la hora',
        },
        win: {
          title: 'Gana a la hora en punto',
          description:
            'Se sortea un número al azar, y el boleto más cercano a él gana el 80 % del pozo. La comisión de la casa sale del resto, y lo que queda pasa a la hora siguiente.',
          when: 'Justo al terminar la hora',
        },
      },
      cta: {
        kicker: 'Se sortea cada hora, en punto',
        title: 'El pozo de esta hora te espera',
        description: 'Elige un número que nadie haya elegido en esta hora. ¡Buena suerte!',
      },
    },
    guess: {
      kicker: 'Adivina el número · sin plazo',
      title: 'Encuentra el número.',
      titleEnd: 'Antes que nadie.',
      lead: 'Cada ronda se juega como si escondiera un número del 0 al {max} que nadie conoce, ni siquiera el operador. Cada intento es un boleto sobre un número que aún nadie ha probado en la ronda. Cada pocos segundos se comprueban los nuevos intentos: el que encuentra el número gana el 80 % del pozo, y empieza una nueva ronda al instante.',
      how: {
        title: 'Cuatro pasos, sin plazo',
        description:
          'Una ronda dura hasta que un intento encuentra su número. Entonces abre la siguiente ronda, con un nuevo número por encontrar.',
      },
      steps: {
        wallet: {
          title: 'Conecta una billetera',
          description:
            'Solflare, Phantom, Backpack o cualquier billetera compatible con el Wallet Standard. Sin cuenta y sin correo.',
          when: 'En cualquier momento',
        },
        guess: {
          title: 'Haz un intento',
          description:
            'Cualquier número del 0 al {max} que nadie haya probado aún en la ronda. Cada intento es un boleto, y su precio va al pozo.',
          when: 'En cualquier momento',
        },
        check: {
          title: 'Comprobado en segundos',
          description:
            'Cada pocos segundos, los nuevos intentos se sellan y se comprueban con el hash de un slot que nadie podía conocer de antemano. Un intento fallido saca su número de la ronda.',
          when: 'Cada pocos segundos',
        },
        win: {
          title: 'Encuéntralo el primero',
          description:
            'El intento que encuentra el número gana el 80 % del pozo. La comisión de la casa sale del resto, lo que queda pasa a la siguiente ronda y empieza una nueva ronda al instante.',
          when: 'En cuanto se encuentra',
        },
      },
      cta: {
        kicker: 'Se comprueba cada pocos segundos',
        title: 'El número sigue ahí fuera',
        description: 'Prueba un número que nadie haya probado aún. ¡Buena suerte!',
      },
    },
    roulette: {
      kicker: 'Ruleta · un giro cada minuto',
      title: 'Elige un número.',
      titleEnd: 'Gana cada minuto.',
      lead: 'Una nueva ronda cada minuto (UTC), en una rueda con los números del 0 al 99. Apuesta contra la casa a números, secciones o colores: segundos después de que termine el minuto, la bola se detiene en un número al azar, y la banca de la casa paga a cada apuesta que lo cubre su cuota, hasta 98 veces lo apostado en un solo número. El 1 % de cada apuesta hace crecer un jackpot que una tirada ganadora puede hacer saltar.',
      how: {
        title: 'Cuatro pasos, un giro por minuto',
        description:
          'Las rondas siguen el reloj UTC: una nueva abre al inicio de cada minuto y se sortea segundos después de que termina.',
      },
      steps: {
        wallet: {
          title: 'Conecta una billetera',
          description:
            'Solflare, Phantom, Backpack o cualquier billetera compatible con el Wallet Standard. Sin cuenta y sin correo.',
          when: 'En cualquier momento',
        },
        number: {
          title: 'Elige tus números',
          description:
            'Elige una ficha y toca números, secciones o colores de la rueda, del 0 al 99. El tapete muestra lo que paga cada apuesta.',
          when: 'Hasta que termine el minuto',
        },
        pot: {
          title: 'El jackpot crece',
          description:
            'La banca de la casa recibe cada apuesta y reserva lo que podría pagar. El 1 % de cada apuesta alimenta el jackpot.',
          when: 'Todo el minuto',
        },
        win: {
          title: 'Gana cuando la rueda se detiene',
          description:
            'La bola se detiene en un número al azar, y cada apuesta que lo cubre cobra su cuota. Una tirada que paga un premio tiene 1 probabilidad entre 1.440 de hacer saltar el jackpot: sus apuestas ganadoras se reparten el 90 % de él.',
          when: 'Segundos después del minuto',
        },
      },
      cta: {
        kicker: 'Gira cada minuto',
        title: 'La rueda vuelve a girar pronto',
        description: 'Haz tus apuestas antes de que termine el minuto. ¡Buena suerte!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Sorteo',
    pot: 'Pozo de hoy',
    potHour: 'Pozo de esta hora',
    toDraw: 'para el sorteo · {day}',
    potMinute: 'Pozo de este minuto',
    tickets: '{n} boleto hoy | {n} boletos hoy',
    ticketsHour: '{n} boleto en esta hora | {n} boletos en esta hora',
    ticketsMinute: '{n} boleto en este minuto | {n} boletos en este minuto',
    guesses: '{n} intento en esta ronda | {n} intentos en esta ronda',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Boletos',
    bets: 'Apuestas',
    players: 'Jugadores',
    countries: 'Países',
    ticket: 'Boleto',
    yourTickets: 'Tus boletos',
    yourBets: 'Tus apuestas',
    winChance: 'Probabilidad',
    chance: 'Prob.',
    todaysPot: 'Pozo',
    waiting: 'En espera',
    numbersLeft: 'Números restantes',
    winners: 'Ganadores',
    averagePot: 'Pozo medio',
    biggestPot: 'Mayor pozo',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: 'quedan {time}',
  },

  play: {
    description:
      'Elige un número en la lotería diaria o en la horaria, o da con el número oculto, y mira cómo crece el pozo en tiempo real en Solana.',
    testMoney: 'Estás jugando en Solana {cluster}: las fichas cuestan SOL de prueba sin valor real.',
    localFunds: 'Apunta tu billetera a {url} y luego cárgala con: {command}',
    phantomFunds:
      'En Phantom: Settings → Developer Settings → activa Testnet Mode → selecciona {cluster}. Luego consigue SOL de prueba gratis en el faucet.',
    openFaucet: 'Abrir faucet',
    retry: 'Reintentar',
    rpcError: 'No se pudo conectar con el endpoint RPC de Solana ({reason})',
    fundHow: 'Conseguir SOL de prueba',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Elige un',
    title: 'Número',
    win: 'Gana',
    taken: 'Ya ocupado en esta ronda',
    range: 'Del 0 al {max}, un boleto por número',
    pad: 'Teclado numérico',
    reset: 'Reiniciar',
    delete: 'Borrar el último dígito',
    dip: 'Al azar',
    searchCountry: 'Buscar un país',
    notSetUp: 'Este juego aún no está configurado en esta red.',
    paused: 'La venta de boletos está en pausa.',
    buy: 'Comprar el {number} por {price}',
    takenToday: 'El {number} ya está ocupado',
    outOfRange: 'Número fuera de rango',
    loading: 'Cargando la ronda…',
    unavailable: 'Ronda no disponible',
    closing: 'Esta ronda está cerrando',
    over: 'Esta ronda terminó',
    full: 'Esta ronda está llena',
    keys: 'Teclas 0–9 para escribir, ⌫ para borrar, Enter para comprar.',
    best: 'Mejor hueco',
    bestHint: 'Elige el número libre con la mayor parte del sorteo ahora mismo',
    share: 'Probabilidad con el {number}',
    wins: 'Gana si el sorteo cae entre {lo} y {hi}. Los boletos comprados cerca más tarde la reducen.',
    yourPick: 'Tu número',
    line: 'Toca o arrastra por la línea para elegir un número',
  },

  batch: {
    one: 'Un número',
    many: 'Varios números',
    from: 'Desde',
    to: 'Hasta',
    count: 'Cuántos',
    upTo: 'Hasta {n}',
    random: 'Al azar',
    spread: 'Repartidos',
    randomHint: 'Números libres elegidos al azar dentro del rango.',
    spreadHint:
      'Números libres repartidos de forma uniforme por el rango. Gana el boleto más cercano, así que separarlos cubre más parte de la línea.',
    onlyFree: 'Solo hay {n} número libre en este rango | Solo hay {n} números libres en este rango',
    again: 'Volver a elegir',
    whole: 'Todo el rango',
    picked: '{n} número elegido | {n} números elegidos',
    share: 'Probabilidad con estos',
    shareHint: 'Su parte de la línea ahora mismo. Los boletos comprados cerca más tarde la reducen.',
    chance: 'Probabilidad de que uno de estos sea el número',
    none: 'No hay ningún número libre para comprar',
    buy: 'Comprar {n} boleto por {price} | Comprar {n} boletos por {price}',
    viaWallet:
      '{n} transacción, con una sola aprobación en tu billetera. | {n} transacciones, con una sola aprobación en tu billetera.',
    buying: 'Comprando {n} boleto | Comprando {n} boletos',
    bought: '{n} boleto comprado | {n} boletos comprados',
    boughtSome: 'Compraste {n} de {count} boletos: alguien se quedó antes con los demás números',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Incluye {carry} que pasaron de la ronda anterior',
    split: '80 % al ganador · {fee} de comisión de la casa · el resto a la siguiente ronda',
    inPlay: 'Números en juego',
    empty: 'Aún no hay boletos',
    beFirst: 'Elige el primer número de esta ronda.',
    search: 'Busca un número, una billetera o un país',
    clearSearch: 'Borrar la búsqueda',
    noMatch: 'Nada en juego coincide con «{query}»',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Juegos',
    title: 'Cuatro formas de jugar',
    description:
      'Números del 0 al {max} en las loterías y en Adivina el número, y del 0 al 99 en la rueda de la ruleta. En las loterías y en Adivina el número, el ganador se lleva el 80 % del pozo; la comisión de la casa sale del resto, y lo que queda pasa a la siguiente ronda. La ruleta paga cuotas fijas desde la banca de la casa y hace crecer un jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Tres formas más de jugar',
    discover: 'Descubrir',
    lottery: { short: 'Lotería' },
    poker: {
      name: 'Póker',
      short: 'Póker',
      description:
        'Mesas de torneo de Texas Hold’em en Solana: abre una con tu propio buy-in, tus ciegas y tus premios, o siéntate en una. Los ganadores cobran en fichas.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack en directo entre dos bandos de 1 a 3 jugadores: abre una mesa u ocupa un asiento pagando su entrada en fichas, y el bando que gana sus manos se lleva el bote. Cualquiera puede mirar.',
    },
    baccarat: {
      name: 'Bacará',
      short: 'Bacará',
      description:
        'Bacará en mesas en directo de 1 a 4 asientos por lado: paga la entrada de una mesa en fichas para sentarte con el Jugador o con la Banca, un slot que nadie puede conocer reparte las cartas y el lado ganador se reparte el bote. Cualquiera puede mirar.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Ajedrez con un ejército repartido, un jugador contra otro: un rey, de una a tres damas y un comodín cada uno, con reloj. Quien gana se lleva las dos apuestas.',
    },
    roulette: {
      name: 'Ruleta',
      short: 'Ruleta',
      description:
        'Una tirada cada minuto en una rueda de 100 números. Apuesta contra la casa: un solo número paga 98 veces lo apostado, y el 1 % de cada apuesta hace crecer un jackpot.',
    },
    daily: {
      name: 'Lotería diaria',
      short: 'Diaria',
      description: 'Un sorteo cada día después de la medianoche UTC. Gana el boleto más cercano al número sorteado.',
    },
    hourly: {
      name: 'Lotería horaria',
      short: 'Horaria',
      description: 'Un sorteo cada hora, en punto (UTC). Gana el boleto más cercano al número sorteado.',
    },
    guess: {
      name: 'Adivina el número',
      short: 'Adivina',
      description:
        'Sin plazo. Los nuevos intentos se comprueban cada pocos segundos hasta que uno da con el número de la ronda; entonces empieza una nueva ronda.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Hasta que alguien lo encuentre',
    odds: 'Cada comprobación encuentra el número con una probabilidad igual a los nuevos intentos divididos entre los {n} números que aún no se han probado.',
    bought: 'Tu intento {number} ya está dentro. Se comprueba en unos segundos.',
    sealing: 'Sellando los últimos intentos de la ronda {day}',
    checkNow: 'Comprobar ahora',
    checkHint:
      'Un bot comprueba los nuevos intentos cada pocos segundos. Cualquiera puede lanzar la comprobación; cuesta comisiones de red.',
    missed: 'No era el número: {numbers}',
    left: 'El número es uno de los {n} números que aún no se han probado.',
    foundByYou: '¡Lo encontraste! El número era el {number}',
    foundByOther: 'Otro jugador encontró el número',
    nextRound: 'Ya está a la venta una nueva ronda con un nuevo número.',
    perGuess: 'Cada intento: 1 entre {n} en la próxima comprobación',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Hagan sus apuestas',
    noMoreBets: 'No va más',
    lastBets: 'Últimas apuestas',
    spinning: 'Girando…',
    landed: 'La bola se detuvo en el {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Añadido a tus fichas.',
    paying: 'Se añade a tus fichas cuando se liquida la ronda.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'La casa pagó {amount} a las apuestas ganadoras.',
    nobody: 'Ninguna apuesta ganó en esta tirada.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Esta vez no.',
    table: 'Mesa de ruleta, números del 0 al {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, paga {odds}',
    area: '{label}, paga {odds}',
    selected: '{stake} por apostar',
    yourWin: 'ganas {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Un número paga',
    tapHint: 'Elige una ficha y toca el tapete.',
    hint: 'Elige una ficha y luego toca números, una sección o un color: cada toque apuesta la ficha una vez a todos los números que cubre. Si la bola se detiene en uno de ellos, la casa paga lo apostado multiplicado por 100 dividido entre los números que cubre, menos su ventaja del {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} por apostar',
    upTo: 'Gana hasta',
    fine: 'Una apuesta paga su cuota justa menos la ventaja de la casa del {edge}, y el {jackpot} de ella alimenta el jackpot. Las fichas de bono ganan fichas de bono.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Con {stake} aquí ganas {amount}',
    place: 'Apostar {price}',
    minimum: 'Apuesta mínima: {price}',
    tooMany: 'Demasiados importes distintos: usa menos tamaños de ficha',
    placing: 'Apostando {amount} en la ruleta',
    placed: 'Apuesta hecha: {amount}.',
    clear: 'Borrar',
    undo: 'Deshacer',
    repeat: 'Repetir la última apuesta',
    double: 'Doblar',
    neighbours: 'Vecinos',
    neighboursHint:
      'Vecinos: cada número que tocas pone también una ficha en sus dos vecinos a cada lado de la rueda, cinco fichas en total.',
    chips: 'Ficha',
    chip: 'Ficha de {amount}',
    custom: 'Otro importe (fichas)',
    customShort: 'Importe',
    noBets: 'Aún no hay apuestas en este minuto. Haz la primera.',
    connect: 'Conecta una billetera para jugar. Tus apuestas aparecen aquí.',
    yourNone: 'Tus apuestas de esta ronda aparecen aquí, número por número.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Gana',
    numbers: '{n} número | {n} números',
    outside: 'Apuestas exteriores',
    red: 'Rojo',
    black: 'Negro',
    green: 'Verde',
    even: 'Par',
    odd: 'Impar',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Últimas tiradas',
    hot: 'Calientes',
    cold: '{n} números sin salir en la última tirada | {n} números sin salir en las últimas {spins} tiradas',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Cada minuto',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Las tiradas en cifras',
      from: 'De la última tirada | De las últimas {n} tiradas',
      empty: 'Las cifras aparecen aquí cuando la bola se haya detenido unas cuantas veces.',
      hot: 'Donde más se detuvo',
      hotNone: 'Todavía ningún número ha salido dos veces.',
      biggest: 'Mayor premio',
      at: '{round}, número {number}',
      fair: 'Cada tirada se sortea por separado: las anteriores no cambian la siguiente.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Sala',
      classic: 'Clásica',
      vegas: 'Las Vegas',
      macau: 'Macao',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        'Lo alimenta el {feed} de cada apuesta. Una tirada que paga un premio tiene 1 probabilidad entre {odds} de hacerlo saltar: las apuestas ganadoras de esa tirada se reparten el {share} de él, en proporción a sus premios, y el resto se queda.',
      odds: '1 probabilidad entre {odds} en cada tirada ganadora de pagar {prize}',
      won: 'Incluye {amount} del jackpot',
      hit: '¡Jackpot! Las apuestas ganadoras se repartieron {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Banca de la casa',
      rules:
        'La casa paga cada apuesta ganadora desde su banca, contada on-chain. Nunca debe más de una décima parte de sus fichas a la vez: una apuesta que superaría ese límite se rechaza.',
      room: 'Aún puede cubrir {amount}',
      closed: 'La banca aún no está abierta',
      bets: 'Este minuto: {amount} en juego',
      short: 'La banca no puede cubrir esta apuesta: apuesta menos',
      upTo: 'La banca cubre hasta {amount} en esta apuesta',
      none: 'La banca no puede cubrir más en esta apuesta este minuto',
      straight: 'Demasiado para un número: la banca no puede cubrirla ahí',
    },
  },

  cards: {
    card: '{rank} de {suit}',
    down: 'Carta boca abajo',
    ranks: {
      A: 'As',
      K: 'Rey',
      Q: 'Reina',
      J: 'Jota',
      T: 'Diez',
      '9': 'Nueve',
      '8': 'Ocho',
      '7': 'Siete',
      '6': 'Seis',
      '5': 'Cinco',
      '4': 'Cuatro',
      '3': 'Tres',
      '2': 'Dos',
    },
    suits: { s: 'picas', h: 'corazones', d: 'diamantes', c: 'tréboles' },
  },

  poker: {
    table: 'Mesa de póker, Texas Hold’em',
    house: 'Casa',
    playHouse: 'Juega contra la casa',
    houseHint:
      'La casa de S☉Lucky juega en esta mesa como cualquier jugador: decide con sus dos cartas y el tablero, nunca con las de nadie más.',
    tag: 'Texas Hold’em · mesas de torneo',
    intro:
      'Abre una mesa con tus propias condiciones, o siéntate en una. Los buy-ins son el premio, que se paga en fichas a los ganadores cuando la mesa termina.',
    you: 'Tú',
    dealer: 'Repartidor',
    board: 'Cartas comunitarias',
    pot: 'Bote',
    fold: 'Retirarse',
    check: 'Pasar',
    call: 'Igualar {chips}',
    raise: 'Subir',
    raiseTo: 'Subir a {chips}',
    betOf: 'Apostar {chips}',
    allIn: 'All in',
    allInFor: 'All in, {chips}',
    min: 'Mín.',
    halfPot: '½ bote',
    fullPot: 'Bote',
    amount: 'Cantidad, en fichas',
    sit: 'Sentarse',
    sitAt: 'Sentarse en el asiento {n}',
    empty: 'Asiento libre',
    folded: 'Retirado',
    away: 'Ausente',
    out: 'Eliminado',
    yourTurn: 'Te toca',
    theirTurn: 'Le toca a {name}',
    hand: 'Mano {n}',
    blinds: 'Ciegas {sb}/{bb}',
    blindsUp: 'Las ciegas se doblan en {time}',
    lateEntry: 'Entrada tardía: quedan {time}',
    lateClosed: 'Entrada tardía cerrada',
    waiting: 'Esperando jugadores: la primera mano se reparte cuando se sienten dos.',
    starting: 'Primera mano en {n} s',
    nextHand: 'Llega la siguiente mano…',
    wins: '{name} gana {chips}',
    winsWith: '{name} gana {chips} con {hand}',
    hands: {
      high: 'carta alta',
      pair: 'una pareja',
      twoPair: 'dobles parejas',
      trips: 'un trío',
      straight: 'una escalera',
      flush: 'un color',
      fullHouse: 'un full',
      quads: 'un póker',
      straightFlush: 'una escalera de color',
    },
    over: 'La mesa ha terminado',
    place: '{n}. {name}',
    paying: 'Los premios van de camino a los ganadores…',
    back: 'Todas las mesas',
    gone: 'Esta mesa está cerrada, o nunca se abrió.',
    loading: 'Leyendo la mesa…',
    offline: 'Conectando con la mesa…',
    signIn: 'Inicia sesión para jugar',
    signInHint: 'Inicia sesión con tu billetera para que la mesa sepa que este asiento es tuyo.',
    leave: 'Salir con mi buy-in',
    cancel: 'Cerrar la mesa',
    moreChips: 'Comprar más fichas',
    rules:
      'El servidor del sitio baraja y reparte: ninguna carta está nunca on-chain. La cuenta de la mesa guarda todos los buy-ins y paga los puestos que comunica el servidor; una mesa que no se haya liquidado un día después de empezar devuelve íntegros todos los buy-ins.',
    connect: 'Conecta una billetera para jugar. Cualquiera puede mirar.',
    notSetUp: 'El póker aún no está abierto en esta red.',
    paused: 'Las mesas nuevas y los buy-ins están en pausa.',
    lobby: {
      title: 'Mesas',
      empty: 'Aún no hay mesas. Abre la primera.',
      open: 'Abrir una mesa',
      players: '{n}/{seats} jugadores',
      buyIn: 'De {min} a {max}',
      buyInOne: '{min}',
      prize: 'Premio: {pot}',
      by: 'de {name}',
      statusOpen: 'Abierta',
      statusLate: 'Entrada tardía',
      statusPlaying: 'En juego',
      statusOver: 'Terminada',
    },
    terms: {
      title: 'Abrir una mesa',
      hint: 'Tus condiciones quedan fijadas cuando la mesa se abre.',
      seats: 'Asientos',
      minBuy: 'Buy-in mínimo (fichas)',
      maxBuy: 'Buy-in máximo (fichas)',
      buyHint: 'Al menos {min}.',
      smallBlind: 'Ciega pequeña (fichas)',
      smallBlindHint: 'La ciega grande es el doble: {bb} fichas.',
      level: 'Las ciegas se doblan cada (minutos)',
      levelHint: '0 deja las ciegas como están.',
      late: 'Entrada tardía (minutos)',
      lateHint:
        'Después de la primera mano, los jugadores aún pueden sentarse o comprar más fichas durante este tiempo. Después, un jugador sin fichas queda eliminado.',
      royalty: 'Tu regalía',
      royaltyHint: 'El {percent} % de las fichas vendidas es para ti cuando se paga la mesa. Como máximo, el 30 %.',
      winners: 'Puestos premiados',
      share: 'Puesto {n} (%)',
      sum: 'Los porcentajes deben sumar 100 %, y el del primer puesto ser el más alto.',
      blindTooBig: 'La ciega grande no puede ser mayor que el buy-in mínimo.',
      split: 'De las fichas vendidas: {fee} % la casa, {royalty} % tú, {prize} % premios.',
      submit: 'Abrir la mesa',
    },
    buy: {
      title: 'Comprar fichas',
      amount: 'Buy-in (fichas)',
      range: 'Entre {min} y {max}.',
      split:
        'Las fichas vendidas son el premio: {places}. La casa se queda con el {fee} %, el creador de la mesa el {royalty} %.',
      placeShare: 'puesto {n} {percent} %',
      submit: 'Entrar por {amount}',
      closed: 'Esta mesa ya no vende fichas.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Espectadores',
      players: 'Jugadores',
      placeholder: 'Di algo…',
      send: 'Enviar',
      empty: 'Aún no se ha dicho nada.',
      signIn: 'Inicia sesión para escribir.',
      playersOnly: 'Aquí solo escriben los jugadores de la mesa.',
      page: 'Su página',
      mute: 'Silenciar',
      unmute: 'Quitar silencio',
      report: 'Reportar esta línea',
      reported: 'Reporte enviado al operador.',
      reportFailed: 'No se pudo enviar el reporte.',
      muted: 'Silenciado',
    },
    history: {
      title: 'Manos jugadas',
      empty: 'Aún no ha terminado ninguna mano.',
    },
    news: {
      sat: '{name} se ha sentado',
      left: '{name} ha dejado la mesa',
      bust: '{name} queda fuera',
      blinds: 'Las ciegas son ahora {sb}/{bb}',
      over: 'La mesa ha terminado',
      paid: '{name} gana {amount}',
      youPaid: 'Has ganado {amount}',
      yourTurn: 'Te toca en la mesa de póker',
    },
    tx: {
      opening: 'Abriendo una mesa',
      opened: 'Tu mesa está abierta',
      buying: 'Comprando fichas',
      bought: 'Fichas compradas',
      leaving: 'Saliendo de la mesa',
      left: 'Has salido, recuperas tu buy-in',
      cancelling: 'Cerrando la mesa',
      cancelled: 'Mesa cerrada',
    },
  },

  blackjack: {
    table: 'Mesa de blackjack',
    tag: 'Mesas en directo',
    intro:
      'Mesas que cualquiera puede mirar. Ocupa un asiento libre pagando la entrada de la mesa, reta a un jugador de la sala o abre tu propia mesa.',
    rules:
      'El servidor del sitio baraja y reparte: ninguna carta está nunca on-chain. Dos bandos de 1 a 3 jugadores y sin crupier, una baraja nueva en cada mano. Por turnos, pide carta o plántate: gana la mano el bando que más se acerque a 21, pasarse de 21 te deja fuera, un blackjack gana a cualquier otro 21 y las manos iguales se vuelven a jugar. {s} segundos por jugada; después te plantas. El primer bando que gane las manos de la mesa se lleva su bote.',
    split:
      'El {winners}% del bote va al bando ganador, a partes iguales, el {creator}% a quien abrió la mesa y el {house}% a la casa. Una mesa que no se paga en una hora devuelve todas las entradas.',
    you: 'Tú',
    sideA: 'Bando A',
    sideB: 'Bando B',
    versus: '{a} contra {b}',
    hand: 'Mano {n}',
    firstTo: 'Gana quien llegue a {n}',
    pot: 'Bote {sol}',
    entry: 'Entrada {sol}',
    stood: 'Se planta',
    bust: 'Pasado',
    empty: 'Asiento libre',
    sit: 'Sentarse',
    sitAt: 'Sentarse en el asiento {n} por {sol}',
    waiting: 'Esperando jugadores: {n} de {seats}',
    starting: 'Todos los asientos ocupados: repartiendo…',
    yourTurn: 'Te toca',
    theirTurn: 'Le toca a {name}',
    handWon: '{side} gana la mano',
    push: 'Empate: la mano se vuelve a jugar',
    over: '{side} gana la mesa',
    paying: 'Pagando a los ganadores…',
    paid: '{sol} para cada ganador',
    hit: 'Pedir carta',
    stand: 'Plantarse',
    rematch: 'Revancha',
    back: 'Todas las mesas',
    gone: 'Esta mesa ya no existe',
    loading: 'Cargando la mesa…',
    offline: 'Conectando con la sala…',
    signIn: 'Inicia sesión para jugar',
    signInHint: 'Firma con tu billetera para que la mesa sepa que este asiento es tuyo. No se gasta nada.',
    connect: 'Conecta una billetera para sentarte en una mesa',
    pickSeat: 'Elige un asiento libre para jugar',
    watching: 'Estás mirando esta mesa',
    leave: 'Salir con mi entrada',
    cancel: 'Cerrar la mesa',
    notSetUp: 'El blackjack aún no está abierto en esta red.',
    paused: 'Los juegos están en pausa: ahora no se puede abrir ni llenar ninguna mesa',
    lobby: {
      title: 'Mesas',
      empty: 'No hay ninguna mesa abierta. Abre la primera.',
      open: 'Abrir una mesa',
      players: '{n}/{seats}',
      by: 'de {name}',
      statusOpen: 'Abierta',
      statusPlaying: 'En juego',
      statusOver: 'Terminada',
    },
    floor: {
      title: 'La sala',
      watch: 'La mesa de {name}',
    },
    people: {
      title: 'En la sala',
      empty: 'Aún no ha iniciado sesión nadie aquí',
      signIn: 'Inicia sesión para aparecer aquí',
      challenge: 'Retar',
      invite: 'Invitar',
    },
    open: {
      title: 'Abrir una mesa',
      challenge: 'Retar a {name}',
      hint: 'Ocupas el primer asiento y pagas la entrada con él. Hasta la primera mano puedes salir con ella.',
      entry: 'Entrada (fichas)',
      entryHint: 'Como mínimo {min}. Cada asiento la paga.',
      format: 'Jugadores',
      target: 'Manos para ganar',
      split:
        'Con todos los asientos ocupados el bote es de {pot}: {each} para cada ganador de tu bando, {other} en el otro, {creator} para ti por la mesa y {house} para la casa.',
      submit: 'Abrir y sentarse por {sol}',
    },
    invite: {
      toast: '{name} te invita a una mesa: {format}, entrada {sol}',
      join: 'Ver la mesa',
      sent: 'Invitación enviada a {name}',
    },
    news: {
      sat: '{name} se ha sentado',
      left: '{name} ha dejado la mesa',
      youWon: 'Has ganado {sol}',
      yourTurn: 'Te toca en la mesa de blackjack',
    },
    tx: {
      opening: 'Abriendo la mesa',
      opened: 'Mesa abierta, ya estás sentado',
      joining: 'Ocupando el asiento',
      joined: 'Ya estás sentado',
      leaving: 'Saliendo de la mesa',
      left: 'Has salido, recuperas tu entrada',
      cancelling: 'Cerrando la mesa',
      cancelled: 'Mesa cerrada',
    },
  },

  queens: {
    challenge: 'Retar a Queens',
    challenging: 'Reta a {player}: elige una entrada y un reloj. La partida espera solo a esa persona.',
    anyone: 'Jugar contra cualquiera',
    tag: 'Uno contra otro',
    board: 'Tablero de Queens',
    light: 'claro',
    dark: 'oscuro',
    squareEmpty: '{square}, vacía',
    squarePiece: '{square}, {piece}, color {side}',
    squareTarget: '{square}, tu pieza puede mover aquí',
    pieces: {
      king: 'rey',
      queen: 'dama',
      rook: 'torre',
      bishop: 'alfil',
      knight: 'caballo',
      pawn: 'peón',
    },
    you: 'Tú',
    winner: 'Ganador',
    notSetUp: 'Queens aún no está abierto en esta red.',
    paused: 'Las partidas nuevas están en pausa. Las partidas en juego siguen hasta su final.',
    connect: 'Conecta una billetera para jugar. Cualquiera puede mirar.',
    yours: 'Tus partidas',
    modes: 'Elige una apuesta y un reloj',
    mode: '{amount} · {minutes} min',
    minutes: '{n} min cada uno',
    someoneWaits: 'Hay un jugador esperando',
    openOne: 'Abrir una partida',
    fee: 'Quien gana se lleva las dos apuestas menos una comisión de la casa del {percent} %. Unas tablas devuelven cada apuesta, sin comisión.',
    live: 'En juego',
    noLive: 'Ahora mismo no se está jugando ninguna partida.',
    recent: 'Terminadas hace poco',
    noRecent: 'Ninguna partida terminó en la última hora.',
    howTitle: 'Cómo se juega',
    how: {
      deal: 'A cada jugador se le reparte un rey, de una a tres damas y un comodín: un caballo, una torre, un alfil, un peón o nada. Las piezas empiezan en casillas al azar de las dos filas propias de cada jugador, sin nada atacado.',
      moves:
        'Las piezas se mueven como en el ajedrez. No hay enroque, ni captura al paso, ni paso doble del peón. Un peón que llega a la última fila se convierte en dama.',
      first: 'Quién mueve primero se sortea, y el primer movimiento de una partida no puede dar jaque.',
      win: 'Ganas por jaque mate, cuando se agota el reloj del otro jugador o cuando abandona.',
      draw: 'Una partida acaba en tablas por ahogado, cuando a ningún jugador le queda una dama, una torre o un peón, cuando ambos jugadores lo acuerdan, o tras 600 movimientos. Un reloj que se agota contra un jugador sin dama, torre ni peón también son tablas.',
      clock:
        'Cada jugador tiene uno, tres o cinco minutos para toda la partida. Tu reloj corre mientras es tu turno. El primero arranca diez segundos después del reparto, y los primeros 0,8 segundos de cada movimiento no se cuentan.',
      pay: 'Ambos jugadores ponen la misma apuesta. Quien gana se lleva las dos apuestas menos la comisión de la casa. Unas tablas devuelven cada apuesta, sin comisión.',
      chain:
        'El programa en Solana reparte a partir de un hash de bloque que nadie conoce cuando se une el segundo jugador, comprueba cada movimiento y ambos relojes, y paga. Una partida se queda on-chain durante una hora después de terminar.',
    },
    invited: 'Un reto te espera',
    waiting: 'Esperando a un jugador…',
    dealing: 'Repartiendo…',
    inPlay: 'Movimiento {n}',
    drawn: 'Tablas',
    wonBy: '{player} ha ganado {amount}',
    reasons: {
      pending: 'Sin terminar',
      checkmate: 'Jaque mate',
      stalemate: 'Ahogado',
      material: 'Ya nadie puede dar mate',
      agreed: 'Tablas acordadas',
      time: 'Tiempo agotado',
      resigned: 'Abandono',
      moveCap: 'Límite de movimientos alcanzado',
    },
    lobby: 'Todas las partidas',
    view3d: 'Tablero 3D',
    viewFlat: 'Tablero plano',
    gone: 'Aquí no hay ninguna partida. Una partida se cierra una hora después de terminar, y una cancelada desaparece al momento.',
    stakes: '{amount} cada uno · {pot} en la partida',
    startsIn: 'El reloj arranca en {n} s',
    yourMove: 'Te toca mover',
    theirMove: 'Le toca al otro',
    check: 'Jaque',
    sending: 'Enviando tu jugada…',
    styles: {
      label: 'Piezas y tablero',
      pieces: 'Piezas',
      board: 'Tablero',
      marble: 'Mármol',
      casino: 'Casino',
      simple: 'Sencillo',
      wood: 'Madera',
      felt: 'Tapete',
    },
    youWon: 'Has ganado {amount}',
    youLost: 'Has perdido {amount}',
    cancel: 'Cancelar y recuperar la apuesta',
    join: 'Unirse por {amount}',
    offerDraw: 'Ofrecer tablas',
    acceptDraw: 'Aceptar las tablas',
    drawOffered: 'Tablas ofrecidas',
    drawOfferedYou: 'El otro jugador ofrece tablas. Si mueves, las rechazas.',
    resign: 'Abandonar',
    resignSure: 'Abandonar y perder la partida',
    rematch: 'Revancha',
    acceptRematch: 'Aceptar la revancha',
    tx: {
      opening: 'Abriendo una partida',
      opened: 'Partida abierta. Esperando a un jugador.',
      joining: 'Uniéndote a la partida',
      joined: 'Ya estás dentro. El reparto llega en unos segundos.',
      moving: 'Movimiento',
      offering: 'Oferta de tablas',
      resigning: 'Abandono',
      cancelling: 'Cancelando la partida',
      lost: '{label}: no llegó a la cadena. Inténtalo de nuevo.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Mesas en directo',
    table: 'Mesa de bacará',
    player: 'Jugador',
    banker: 'Banca',
    /** Beside a hand’s total, for screen readers. */
    total: 'Total {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'Tú',
    /** What a seat costs each hand. */
    entry: '{amount} por asiento',
    pot: 'Bote {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Mano {n} de {of}',
    roundOpen: 'Mano {n}',
    /** A table’s creator. */
    by: 'Mesa de {name}',
    back: 'Todas las mesas',
    playerWins: 'Gana el Jugador',
    bankerWins: 'Gana la Banca',
    tie: 'Empate',
    youWon: 'Has ganado {amount}',
    youLost: 'Has perdido {amount}',
    push: 'Empate: recuperas {amount}',
    waiting: 'Esperando jugadores',
    dealing: 'Los asientos están pagados. Las cartas llegan en unos segundos.',
    deal: 'Repartir las cartas',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Toca tu carta para darle la vuelta',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Siéntate con {side} por {amount}',
    freeSeat: 'Asiento libre',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Repartir ya',
    startHint: 'Puedes repartir cuando cada lado tenga un jugador.',
    leave: 'Dejar la mesa',
    cancel: 'Terminar la mesa',
    nextHand: 'Ocupa un asiento para abrir la siguiente mano.',
    over: 'Esta mesa ya jugó sus manos.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'El lado ganador se reparte el {prize} % del bote, quien creó la mesa se lleva el {royalty} % y la casa el {fee} %. Un empate devuelve todas las entradas.',
    rules:
      'El propio programa reparte cada mano, con el hash de un slot de Solana que aún no había llegado cuando se fijó el reparto: ningún servidor ve antes las cartas. Se aplican las reglas habituales de tercera carta del punto banco y gana la mano más cercana a 9.',
    loading: 'Buscando la mesa…',
    offline: 'Sin conexión. La mesa vuelve con la conexión.',
    gone: 'Esta mesa está cerrada.',
    connect: 'Conecta una billetera para jugar.',
    notSetUp: 'El bacará aún no está abierto en esta red.',
    paused: 'Las mesas y los asientos nuevos están en pausa.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Mesas',
      empty: 'No hay ninguna mesa abierta. Abre la primera.',
      openOne: 'Abrir una mesa',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'contra',
      open: 'Asientos a la venta',
      dealing: 'Repartiendo',
      over: 'Jugada',
    },
    /** The form of a new table. */
    terms: {
      title: 'Abrir una mesa',
      entry: 'Entrada por asiento (fichas)',
      minEntry: 'Al menos {amount}',
      format: 'Asientos: Jugador contra Banca',
      playerSeats: 'Asientos del Jugador',
      bankerSeats: 'Asientos de la Banca',
      rounds: 'Manos',
      one: 'Una mano',
      many: 'Varias',
      noLimit: 'Sin límite',
      seat: 'Tu asiento',
      hostOnly: 'Solo anfitrión',
      submit: 'Abrir la mesa',
      submitFor: 'Abrir y sentarte por {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'En la sala',
      empty: 'Aún no ha entrado nadie.',
      invite: 'Invitar',
      invited: 'Invitado',
      signIn: 'Inicia sesión para que te vean aquí.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} te invita a una mesa',
      terms: '{player} contra {banker}, {amount} por asiento',
      go: 'Ver la mesa',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Manos jugadas',
      empty: 'Aún no hay manos.',
    },
    phase: {
      seats: 'Asientos',
      deal: 'Reparto',
      reveal: 'Revelación',
      result: 'Resultado',
    },
    tx: {
      opening: 'Abriendo una mesa',
      opened: 'Tu mesa está abierta',
      joining: 'Ocupando un asiento',
      joined: 'Ya estás sentado',
      leaving: 'Dejando la mesa',
      left: 'Recuperas tu entrada',
      starting: 'Empezando la mano',
      started: 'Las cartas llegan en unos segundos',
      cancelling: 'Terminando la mesa',
      cancelled: 'Mesa terminada, las entradas se devuelven',
      dealing: 'Repartiendo las cartas',
      dealt: 'Las cartas están sobre la mesa',
    },
  },

  player: {
    page: 'Jugador',
    yourPage: 'Tu página',
    noProfile: 'Esta billetera aún no tiene perfil.',
    wins: 'Rondas ganadas',
    noWins: 'Aún no hay victorias.',
    bets: 'Últimas apuestas',
    noBets: 'No hay apuestas que mostrar.',
    record: 'Historial',
    latest: 'Últimas partidas',
    outcome: { w: 'Ganada', l: 'Perdida', d: 'Empate' },
  },

  share: {
    label: 'Compartir',
    copied: 'Enlace copiado',
  },

  leaderboard: {
    title: 'Clasificación',
    description: 'Los jugadores que más han ganado en S☉Lucky, esta semana y desde siempre.',
    week: 'Esta semana',
    all: 'Desde siempre',
    game: 'Juego',
    allGames: 'Todos los juegos',
    record: 'Victorias {w} · Derrotas {l} · Empates {d}',
    empty: 'Aún no hay partidas contadas.',
    failed: 'No se pudo cargar la clasificación. Vuelve a intentarlo en un momento.',
    counts:
      'Cuenta las partidas que el sitio ve terminar en Solana: una ronda de lotería o de ruleta cuenta a su ganador; una mesa o una partida de Queens, a todos los jugadores. Las semanas empiezan el lunes a las 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Todo el sitio lo lee; escriben los jugadores con perfil.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Ronda {round}',
    winnerTakes: 'El ganador se lleva {prize}',
    lastDraw: 'Último sorteo',
    closesIn: 'Cierra en',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Aún no tienes boletos en esta ronda. Elige un número para conseguir uno.',
    connect: 'Conecta una billetera para jugar. Tus boletos aparecen aquí.',
    missed: 'Fallado',
    won: 'Ganador',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Ronda {round} sorteada',
    number: 'Número ganador',
    youWon: '¡Has ganado {amount}!',
    winner: 'El ganador se lleva {amount}',
    see: 'Ver el sorteo',
    close: 'Cerrar',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Historial',
    total: 'Total',
    games: 'partida | partidas',
    spins: 'tirada | tiradas',
    waiting: 'Esperando el sorteo',
    settle: 'Liquidar',
    settleDay: 'Liquidar {day}',
    anyone:
      'Cualquiera puede cerrar, sortear y pagar una ronda terminada. Solo cuesta comisiones de red; el premio siempre va al ganador.',
    winners: 'Ganadores',
    noWinners: 'Aún no hay ganadores',
    firstDraw: 'El primer ganador aparecerá aquí.',
    chart: 'Pozo por ronda',
    chartEmpty: 'Aún no hay rondas terminadas.',
    chartLabel:
      'Pozo de la última ronda; la lista de abajo tiene todos los valores. | Pozo de las últimas {n} rondas; la lista de abajo tiene todos los valores.',
  },

  status: {
    open: 'Abierta',
    toClose: 'Por cerrar',
    toDraw: 'Por sortear',
    checking: 'Comprobando intentos',
    unpaid: 'Sorteada, sin pagar',
    paid: 'Pagada',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} te reta a Queens',
    seeChallenge: 'Ver la partida',
    live: 'En vivo',
    connecting: 'Conectando',
    offline: 'Sin conexión',
    atTable: '{n} en la mesa',
    picking: '{n} eligiendo | {n} eligiendo',
    you: 'tú',
    joined: 'se unió',
    now: 'ahora',
    empty: 'La mesa está abierta. El próximo boleto aparece aquí en cuanto llega.',
    emptyBets: 'Las apuestas están abiertas. La próxima aparece aquí en cuanto llega.',
    joinedOne: 'Un jugador nuevo se unió a la mesa',
    joinedMany: '{n} jugador nuevo se unió a la mesa | {n} jugadores nuevos se unieron a la mesa',
    hereNow: '{n} aquí ahora',
    locked: '{who} se quedó con el {number}',
    lockedMany: '{who} se quedó con {n} números',
    potNow: 'El pozo ya es de {pot} con {n} boleto | El pozo ya es de {pot} con {n} boletos',
    potBets: 'El pozo ya es de {pot} con {n} apuesta | El pozo ya es de {pot} con {n} apuestas',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} inició sesión',
    signup: '{who} acaba de unirse a S☉Lucky',
    won: '{who} ganó {amount}',
    wonWith: '{game}, con el número {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Confirma en tu billetera…',
    cancel: 'Cancelar',
    otherWay: 'Probar de otra forma',
    abandoned: 'La página dejó de esperar a tu billetera. Si la billetera aún muestra la solicitud, recházala allí.',
    done: '{label}: hecho',
    cancelled: '{label}: cancelado',
    failed: '{label}: falló',
    view: 'Ver transacción',
    buying: 'Comprando el número {number}',
    bought: 'El número {number} es tuyo. ¡Buena suerte!',
    repin: 'Volviendo a fijar el slot del sorteo de {day}',
    closing: 'Cerrando {day}',
    drawing: 'Sorteando {day}',
    paying: 'Pagando al ganador del {day}',
    paid: 'Pagados {amount} al ganador del {day}',
    settleFailed: 'No se pudo liquidar {day}',
    slowSlot: 'El clúster tarda en llegar al slot del sorteo. Inténtalo de nuevo en un minuto.',
    noWinner: 'No se encontró el boleto ganador.',
  },

  wallet: {
    connect: 'Conectar billetera',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Recomendada',
    title: 'Conecta una billetera',
    description: 'Funciona cualquier billetera de Solana compatible con el Wallet Standard.',
    none: 'No se encontró ninguna billetera de Solana en este navegador. Instala una y luego recarga la página:',
    phone:
      'Los navegadores del móvil no tienen extensiones de billetera. Abre S☉Lucky en la app de tu billetera para conectarte:',
    openIn: 'Abrir en {wallet}',
    getApp: '¿Aún no tienes una app de billetera? Instala una y abre S☉Lucky en ella:',
    failed: 'No se pudo conectar con {wallet}',
    noAccount:
      '{wallet} no compartió ninguna cuenta de Solana. Añade o selecciona una cuenta de Solana en {wallet} y vuelve a conectarte.',
    copied: 'Dirección copiada',
    balance: 'Saldo',
    ticketsLeft: '{n} boleto restante | {n} boletos restantes',
    needMore: 'necesitas más SOL para jugar',
    numbers: 'Tus números en esta ronda',
    copy: 'Copiar dirección',
    explorer: 'Explorador',
    play: 'Jugar',
    disconnect: 'Desconectar',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Toma asiento',
      signin: 'Hola de nuevo',
      edit: 'Tu perfil',
    },
    body: 'Elige un nombre, una cara y una bandera. Todo el mundo en S☉Lucky los ve cuando inicias sesión, apuestas y ganas.',
    signinBody: 'Firma un mensaje con tu billetera para iniciar sesión como {name} en este dispositivo.',
    name: 'Nombre de usuario',
    namePlaceholder: 'pirata_suerte',
    nameHint: 'De 3 a 15 letras, números o _',
    nameTaken: 'Alguien ya tiene ese nombre.',
    reroll: 'Otra cara',
    upload: 'Subir',
    badImage: 'No se pudo usar esa imagen. Prueba con otra.',
    flag: 'Tu bandera',
    adult: 'Tengo 18 años o más',
    signNote:
      'Tu billetera te pide firmar un mensaje: sin transacción ni comisión. Así mantienes la sesión iniciada en este dispositivo durante 30 días.',
    join: 'Firmar y unirme',
    signIn: 'Iniciar sesión',
    save: 'Guardar',
    later: 'Ahora no',
    minting: 'Acuñando {name}',
    mintNote:
      'Primero tu billetera aprueba una transacción que acuña este nombre de usuario para ella en Solana: pagas la renta de la cuenta y la comisión de la red.',
    failed: 'No se guardó tu perfil',
    /** In the wallet menu. */
    edit: 'Editar perfil',
    create: 'Crear un perfil',
  },

  round: {
    title: 'Ronda {day}',
    back: 'Volver al juego',
    notDate:
      'Esto no es una ronda de este juego. Las rondas diarias se nombran YYYY-MM-DD, las horarias YYYY-MM-DDTHH, las de la ruleta YYYY-MM-DDTHH:MM y las de Adivina el número por su número.',
    pruned: 'Esta ronda ya no está on-chain',
    prunedHint:
      'La cuenta de una ronda de la ruleta se cierra una hora después de que termine la ronda, y su renta vuelve a la caja; una ronda en la que nadie jugó nunca tuvo cuenta. Su sorteo queda en el historial de transacciones del programa.',
    kicker: 'Ronda',
    nobody: 'Nadie jugó en esta ronda',
    beFirst: 'Compra el primer boleto de esta ronda.',
    onlyExists: 'Una ronda solo existe una vez vendido su primer boleto.',
    pot: 'Pozo',
    usd: '{usd} al precio de hoy',
    winner: 'Ganador',
    won: 'Ganó {payout} · comisión {fee}',
    unpaid: 'Aún sin pagar',
    anyone: 'Cualquiera puede terminar esta ronda. Solo cuesta comisiones de red.',
    settle: 'Liquidar esta ronda',
    sold: 'Boletos vendidos',
    price: 'Precio del boleto',
    minBet: 'Apuesta mínima',
    fee: 'Comisión de la casa',
    slot: 'Slot fijado',
    check: 'Verificar el sorteo',
    formula: 'aleatoriedad = sha256(entropía ‖ hash del slot ‖ slot del sorteo ‖ dirección de la ronda)',
    recompute: 'Recalcular en mi navegador',
    entropy: 'Entropía (cada compra, hasheada en orden)',
    slotHash: 'Hash del slot {slot} (leído por el programa de la sysvar SlotHashes)',
    randomness: 'Aleatoriedad',
    winning: 'Boleto ganador',
    winningFormula: 'primeros 8 bytes como u64 mod {count} = {drawn}; el boleto más cercano tiene el {number}',
    winningFormulaRoulette: 'primeros 8 bytes como u64 mod {count} = {drawn}; la bola se detuvo en el {number}',
    ball: 'La bola se detuvo en',
    guessFormula:
      'primeros 8 bytes como u64 mod {left} (números aún no probados) = {r}, menor que {batch} (intentos de la comprobación): la compra #{index} encontró el número',
    ok: 'El sorteo es correcto.',
    mismatch: 'No coincide: el resultado guardado no corresponde a las entradas.',
    got: 'Tu navegador obtuvo {hash}… y el número {number}.',
    tickets: 'Boletos',
    ticketsHint:
      'Los boletos que sus dueños cerraron después del pago ya no aparecen aquí; la ronda conserva los totales.',
    noTickets: 'No quedan boletos abiertos en esta ronda.',
    account: 'Cuenta de la ronda {address} · {day}',
  },

  country: {
    private: 'Pirata',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Error {code}',
    title: 'Aquí no hay suerte',
    body: 'Nuestro gato de la suerte saludó y saludó, pero esta página nunca apareció.',
    brokenTitle: 'Algo se rompió',
    brokenBody: 'El gato de la suerte tiró algo de la mesa. Vuelve a intentarlo en un momento.',
    home: 'Llévame al inicio',
    retry: 'Reintentar',
    pet: 'Acaricia al gato de la suerte',
    quips: {
      look: '¿Miau? He mirado debajo de cada moneda. Nada.',
      wheel: 'El {code} ni siquiera está en la ruleta. Llega hasta el 99.',
      wave: 'Saludo para dar suerte, no para encontrar páginas perdidas.',
      fetch: 'Te la traería, pero solo traigo monedas.',
      bag: 'Tampoco está en mi saco de la suerte.',
      again: 'Acaríciame otra vez. No traerá la página, pero es agradable.',
      jackpot: '¡Premio gordo! De caricias, por desgracia. La página sigue sin aparecer.',
    },
  },

  errors: {
    rejected: 'Cancelaste la solicitud en tu billetera.',
    taken: 'Alguien ya tiene este número en esta ronda. Elige otro.',
    funds: 'No hay suficiente SOL en la billetera.',
    noSol: 'Esta billetera aún no tiene SOL en esta red. Añade un poco y vuelve a intentarlo.',
    wrongCluster: 'Tu billetera envió la transacción a otra red. Cámbiala a {network} y vuelve a intentarlo.',
    notSetUp: 'Este juego aún no está configurado en esta red.',
    outdated: 'La app está desactualizada. Recarga la página y vuelve a intentarlo.',
    expired:
      'La transacción caducó antes de confirmarse. Revisa la actividad de tu billetera antes de volver a intentarlo.',
    walletFailed:
      'Tu billetera informó «Unexpected error» y no firmó. Cierra su ventana, bloquéala y desbloquéala o reinicia la extensión, y vuelve a intentarlo.',
    walletNetwork:
      'Asegúrate de que tu billetera esté en {network} (en Phantom: Settings → Developer Settings → Testnet Mode) o prueba otra billetera.',
    rateLimited: 'El endpoint RPC está limitando las solicitudes (HTTP 429). Espera un minuto y vuelve a intentarlo.',
    rpcHttp: 'El endpoint RPC respondió con el error HTTP {status}.',
    unknown: 'Algo salió mal.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Solo la autoridad puede hacer esto.',
      invalidTicketPrice: 'El precio del boleto debe ser de al menos 10 fichas.',
      feeTooHigh: 'La comisión supera el límite del 20 %.',
      invalidMaxNumber: 'El número más alto debe ser mayor que cero.',
      paused: 'La venta de boletos está en pausa.',
      wrongRound: 'Solo se pueden comprar boletos para la ronda que está a la venta.',
      numberOutOfRange: 'El número está fuera de rango.',
      invalidCountry: 'El país debe ser un código ISO 3166-1 alpha-2 en mayúsculas.',
      roundNotOpen: 'La ronda no está abierta.',
      roundNotOver: 'La ronda aún no ha terminado.',
      roundAlreadyDrawn: 'La ronda ya se sorteó.',
      drawStillPossible: 'El slot fijado todavía se puede sortear.',
      roundNotClosed: 'La ronda no está cerrada.',
      targetSlotNotReached: 'Aún no se ha alcanzado el slot fijado.',
      randomnessUnavailable:
        'El hash del slot fijado aún no se puede leer; inténtalo de nuevo en breve, o vuelve a cerrar la ronda cuando haya expirado.',
      roundNotDrawn: 'La ronda no se ha sorteado.',
      notWinningTicket: 'Este no es el boleto ganador.',
      roundNotSettled: 'La ronda no se ha liquidado.',
      overflow: 'Desbordamiento aritmético.',
      priceChanged: 'El precio del boleto es mayor que el precio que aceptaste.',
      roundFull: 'Esta ronda ya vendió todos los boletos que puede contener.',
      nothingToCheck: 'No hay nuevos intentos que comprobar.',
      batchSealed: 'Se están comprobando los últimos intentos; inténtalo de nuevo en unos segundos.',
      invalidGame: 'Juego desconocido.',
      ticketsMismatch: 'Indica una cuenta de boleto por cada número, y al menos un número.',
      wrongTicketAccount: 'Una cuenta de boleto no corresponde a su número.',
      allTaken: 'Todos los números ya estaban ocupados. Elige otros.',
      notSessionKey: 'La clave de este navegador no puede jugar estas fichas: vuelve a aprobarla con tu billetera.',
      sessionExpired:
        'El permiso de este navegador para jugar tus fichas ha terminado: tu billetera lo renueva con tu próxima jugada.',
      invalidSessionExpiry: 'Un navegador puede jugar tus fichas durante 30 días como máximo.',
      notPrunable: 'Solo se pueden eliminar las rondas de la ruleta.',
      pruneTooEarly: 'Una ronda se queda on-chain durante una hora después de terminar.',
      invalidBet: 'Una apuesta necesita números del 0 al 99 y un importe en cada uno.',
      betTooLow: 'La apuesta está por debajo del mínimo de la mesa.',
      notWinningBet: 'Esta no es una apuesta ganadora.',
      betWon: 'Esta apuesta ganó: se paga, no se cierra.',
      stakeTooLow: 'La apuesta está por debajo del mínimo de la mesa.',
      tableNotOpen: 'Esta mesa ya no está abierta.',
      seatTaken: 'Ese asiento acaba de ocuparse. Elige otro.',
      tableStarted: 'La mesa ya ha empezado: sus asientos están cerrados.',
      alreadySeated: 'Ya estás sentado en esta mesa.',
      tableNotJoined: 'Esta mesa no está esperando su reparto.',
      tableNotDealt: 'En esta mesa aún no se han repartido las cartas.',
      ownTable: 'No puedes unirte a tu propia mesa.',
      tableChanged: 'La mesa cambió: su apuesta o su lado no son los que aceptaste.',
      tableCloseTooEarly: 'Una mesa se queda on-chain durante una hora después de su reparto.',
      invalidMode: 'Esa apuesta o ese reloj no existe.',
      matchNotWaiting: 'Esta partida ya no espera a un jugador.',
      matchExpired: 'Nadie mantuvo esta partida en espera. Su apuesta vuelve al jugador que la abrió.',
      matchStillWaiting: 'Esta partida todavía espera a un jugador.',
      matchChanged: 'La partida ha cambiado: su apuesta, su comisión o su reloj no son los que aceptaste.',
      ownMatch: 'No puedes jugar contra ti mismo.',
      notInvited: 'Esta partida está reservada para otro jugador.',
      matchNotDealing: 'Esta partida no está esperando su reparto.',
      matchNotPlaying: 'Esta partida no está en juego.',
      notInMatch: 'No juegas en esta partida.',
      notYourTurn: 'No es tu turno.',
      staleMove: 'El tablero ya había avanzado cuando llegó este movimiento.',
      illegalMove: 'Ese movimiento no está permitido.',
      outOfTime: 'Tu reloj se ha agotado.',
      clockRunning: 'El reloj no se ha agotado.',
      matchNotOver: 'Esta partida no ha terminado.',
      matchNotSettled: 'Esta partida aún no se ha pagado.',
      matchCloseTooEarly: 'Una partida se queda on-chain durante una hora después de terminar.',

      notEnoughChips: 'No tienes suficientes fichas: compra más en la caja.',
      wrongPurse: 'Estas fichas pertenecen a otro jugador.',
      cashierLow:
        'La caja no puede pagar esto ahora mismo. Prueba con un importe menor, o vuelve a intentarlo más tarde.',
      chestNotOnSale: 'Ese cofre no está a la venta ahora mismo.',
      badPrice: 'Ese no es el precio SOL/USD de Pyth.',
      priceStale: 'El precio del SOL es demasiado antiguo: vuelve a intentarlo en unos segundos.',
      priceUncertain: 'El precio del SOL es demasiado incierto ahora mismo: vuelve a intentarlo en breve.',
    },
  },

  legal: {
    kicker: 'Legal',
    updated: 'Última actualización: {date}',
    onThisPage: 'En esta página',
    others: 'Otros documentos legales',
    translated: 'Esta página es una traducción del original en inglés. Si difieren, se aplica la versión en inglés.',
    readEnglish: 'Leer en inglés',
    repository: 'repositorio del código fuente',

    pages: {
      notice: {
        label: 'Aviso legal',
        description: 'Quién gestiona S☉Lucky, cómo contactarnos y los documentos que se aplican.',
      },
      terms: {
        label: 'Términos del servicio',
        description: 'Las reglas para usar el sitio y jugar, y lo que el programa promete y lo que no.',
      },
      privacy: {
        label: 'Política de privacidad',
        description: 'Qué es público en Solana, qué ven nuestros servidores y qué nunca recopilamos.',
      },
      cookies: {
        label: 'Cookies y almacenamiento',
        description: 'Sin cookies ni rastreadores: los ajustes que la app guarda en tu navegador.',
      },
      play: {
        label: 'Juego responsable',
        description: 'Cómo funcionan las probabilidades y dónde pedir ayuda si jugar deja de ser divertido.',
      },
    },

    notice: {
      description: 'Quién gestiona S☉Lucky, cómo contactarnos y los documentos que se aplican cuando lo usas.',
      operator: {
        title: 'Quién gestiona S☉Lucky',
        body: 'S☉Lucky lo crea y lo gestiona {operator}. Puedes escribirnos por correo a {email} y saber más sobre nosotros en {site}.',
      },
      software: {
        title: 'El programa y el sitio',
        intro: 'S☉Lucky tiene dos partes:',
        program:
          '{name}, un programa de Solana que vende los boletos, guarda el pozo de cada día y paga al ganador. Este sitio usa el programa en {address} en Solana {cluster}. Cualquiera puede usarlo directamente, sin este sitio.',
        programName: 'El programa',
        site: '{name}, que muestra los datos públicos del programa y te ayuda a enviar transacciones desde tu propia billetera, o desde la clave que tu billetera le deja guardar en tu navegador para jugar tus fichas. Nuestros servidores nunca guardan tus claves ni tu SOL.',
        siteName: 'Este sitio',
      },
      documents: {
        title: 'Documentos',
        intro: 'Usar el sitio implica aceptar estos documentos:',
      },
      security: {
        title: 'Cómo informar de un problema de seguridad',
        body: 'Por favor, no abras un issue público. Escribe a {email} con el asunto {subject}, y nunca hagas pruebas con los fondos de otros jugadores: usa devnet o un validador local. La política de seguridad, {file} en el {repository}, explica qué incluir y qué entra en el alcance.',
      },
      license: {
        title: 'Licencia de código abierto',
        body: 'El programa, la app y los scripts del operador son de código abierto bajo la Licencia MIT ({file} en el {repository}), © {years} {operator}. La licencia cubre el código; los {terms} cubren el uso de este sitio.',
      },
    },

    terms: {
      description: 'Las reglas para usar S☉Lucky, y lo que su programa promete y lo que no.',
      agreement: {
        title: 'Estos términos',
        p1: 'Estos términos se aplican cuando usas el sitio web y la app de S☉Lucky, gestionados por {operator} («nosotros»). Al usarlos, los aceptas, junto con la {privacy} y la página {cookies}. Si no los aceptas, no uses el sitio.',
        p2: 'El juego en sí es un programa de Solana: software de código abierto que se ejecuta en la red de Solana, no en nuestros servidores. El sitio es una forma de usarlo; cualquiera puede usar también el programa directamente.',
      },
      eligibility: {
        title: 'Quién puede jugar',
        age: 'Debes tener 18 años o más.',
        legal:
          'Solo puedes jugar donde las loterías y los juegos de azar en línea sean legales para ti. Comprobarlo es tu responsabilidad; nosotros no comprobamos dónde estás.',
        own: 'No juegues en nombre de otra persona, ni con SOL que no sea tuyo.',
      },
      money: {
        title: 'SOL de prueba y SOL real',
        test: 'Este sitio funciona en {cluster}. Las fichas cuestan SOL de prueba, que se obtiene gratis en un faucet y no tiene valor: no se puede cambiar por dinero real, y tampoco las fichas ni nada de lo que ganes con ellas.',
        real: 'Este sitio funciona en {cluster}. Las fichas cuestan SOL real y se venden por SOL real.',
      },
      rounds: {
        title: 'Cómo funciona una ronda',
        intro: 'El programa hace cumplir estas reglas; el sitio solo las muestra:',
        day: 'S☉Lucky tiene cuatro juegos. En la ruleta hay una ronda por minuto UTC; en la lotería diaria, una por día UTC, de las 00:00 UTC a la medianoche siguiente; en la lotería horaria, una por hora UTC. En Adivina el número, una ronda no tiene hora de fin: dura hasta que un intento encuentra su número.',
        number:
          'Un boleto es un número, del 0 al número más alto fijado en la configuración del programa, o del 0 al 99 en la ruleta. Cada número solo puede tenerlo un boleto por ronda.',
        price:
          'Cada juego tiene su propio precio de boleto y su propia comisión de la casa. Se copian, junto con el número más alto, cuando abre una ronda, y se mantienen fijos durante esa ronda. La comisión nunca puede superar el 20 % del pozo. Al comprar, nunca pagas más que el precio que se te mostró.',
        pot: 'El precio de cada boleto va al pozo de la ronda, que se cuenta en fichas en la propia cuenta de la ronda en Solana. En las loterías se sortea un número al azar del 0 al número más alto y gana el boleto más cercano a él; en caso de empate, gana el número más bajo. En la ruleta, los jugadores apuestan contra la banca del operador los importes que eligen a los números del 0 al 99; se sortea un número al azar del 0 al 99, y cada apuesta que lo cubre gana lo apostado multiplicado por 100 dividido entre los números que cubre, menos la ventaja de la casa fijada en la cuenta del juego, redondeado hacia abajo. La banca no acepta ninguna apuesta que haría que lo que puede deber supere una décima parte de sus fichas. El 1 % de cada apuesta va al jackpot de la ruleta. En Adivina el número, los nuevos intentos se comprueban por lotes: un lote contiene el número con una probabilidad igual a sus intentos divididos entre los números aún no probados, la misma que tendría un número oculto al abrir la ronda.',
        draw: 'Cuando una ronda de lotería ha terminado, o en cuanto hay nuevos intentos esperando una comprobación, cualquiera puede cerrar la ronda, sortearla y pagarla. El dueño del boleto ganador recibe el 80 % del pozo, la casa se queda su comisión y el resto queda en el programa para sortearse en la siguiente ronda del juego. En la ruleta, la banca paga a cada apuesta ganadora su premio, en la misma proporción de fichas de bono que lo apostado, y se queda las apuestas perdedoras. Un sorteo de la ruleta que paga un premio da con el jackpot con una probabilidad entre 1.440; las apuestas ganadoras de un sorteo que da con él se reparten el 90 % del jackpot en proporción a sus premios, y el 10 % queda en él.',
        rent: 'La caja recupera la renta de las cuentas de los juegos cuando se cierran: los boletos y las apuestas una vez pagada su ronda, una ronda de la ruleta una hora después de que termine. La cuenta de una ronda de lotería se queda en Solana para siempre, como registro público de la ronda.',
        queens:
          'Queens se juega entre dos jugadores, no por rondas. Ambos ponen la misma apuesta en fichas, que guarda la cuenta propia de la partida en Solana. El programa reparte a cada jugador un rey, de una a tres damas y un comodín a partir de un hash de bloque que nadie conoce cuando se une el segundo jugador, comprueba cada movimiento y ambos relojes, y paga: quien gana recibe las dos apuestas menos la comisión de la casa, y unas tablas devuelven cada apuesta sin comisión. Un jugador al que se le agota el reloj pierde, salvo que al otro jugador no le quede dama, torre ni peón, en cuyo caso son tablas. Una partida a la que nadie se unió devuelve su apuesta al jugador que la abrió.',
      },
      wallet: {
        title: 'Tu billetera y tus transacciones',
        own: 'Juegas con tu propia billetera. Nunca guardamos tus claves. El programa guarda tus fichas para tu billetera: solo tu billetera puede comprarlas o venderlas, y nosotros no podemos moverlas.',
        sign: 'Firmas cada transacción tú mismo, o con la clave que tu billetera deja guardar a tu navegador, y pagas las comisiones de red de Solana. Las transacciones confirmadas son definitivas: no podemos cancelarlas, revertirlas ni reembolsarlas.',
        public:
          'El número de un boleto, la dirección de su dueño y la bandera de país que elijas para él son públicos en Solana para siempre. La {privacy} explica lo que eso significa.',
        keys: 'Guarda bien las claves de tu billetera. Nadie, ni siquiera nosotros, puede recuperarlas por ti.',
      },
      operator: {
        title: 'Lo que el operador puede y no puede hacer',
        intro: 'La configuración del programa tiene una autoridad, que puede:',
        price:
          'cambiar el precio del boleto de cada juego (como mínimo 10 fichas) y su comisión de la casa (como máximo el 20 %), con efecto desde la próxima ronda de ese juego que se abra;',
        pause:
          'pausar y reanudar las rondas nuevas y la venta de cofres. Una pausa impide que se abran rondas nuevas y que se vendan cofres: una ronda ya a la venta sigue vendiendo hasta que termina, toda ronda se puede seguir sorteando y pagando, y las fichas se pueden seguir vendiendo;',
        other: 'cambiar la tesorería, el número más alto y la propia autoridad.',
        cannot:
          'El código del programa no permite a la autoridad, ni a nadie más, sacar fichas del pozo de una ronda ni abonarlas a otro destino que no sean sus ganadores, la comisión de la casa, la banca de la casa y la siguiente ronda o el jackpot del juego, quedarse con más que la comisión, mover las fichas de un jugador ni cobrar a un comprador más que el precio que se le mostró.',
        upgrade:
          'El programa es actualizable: quien tenga su autoridad de actualización podría desplegar otro código, así que confías en quien la tenga hasta que el programa se haga inmutable o se entregue a una multisig. El código fuente de cada versión es público, y un programa desplegado se puede verificar con él, como explica la sección «Verifiable builds» del README.',

        cashier:
          'elegir los cofres a la venta y mover SOL de la caja a la tesorería. Nada on-chain limita esto al SOL que no necesitan las fichas en juego, así que la venta de fichas depende de que el operador mantenga la caja con fondos;',
      },
      risks: {
        title: 'Riesgos',
        intro: 'Al jugar, aceptas que:',
        bugs: 'el software puede tener errores, incluidos el programa, la app y tu billetera, y un error podría costarte tus fichas o tu SOL;',
        network:
          'Solana o el endpoint RPC que usa el sitio pueden ser lentos, estar congestionados o caídos, y una transacción puede fallar o llegar después de que se cierre una ronda;',
        draw: 'el sorteo usa el hash de un slot de Solana que nadie conoce cuando se cierra una ronda o se sella un lote de intentos. Los jugadores no pueden predecirlo, pero el validador que produce ese slot podría sesgarlo, y quien cierra una ronda podría retener un sorteo desfavorable hasta que ese slot ya no se pueda leer. No es un oráculo de aleatoriedad verificable;',
        site: 'el sitio puede dejar de estar disponible en cualquier momento. El programa, y tus boletos, siguen funcionando sin él;',
        law: 'las leyes sobre loterías y criptoactivos varían entre países y pueden cambiar.',
      },
      use: {
        title: 'Usar el sitio de forma justa',
        body: 'No ataques ni sobrecargues el sitio o sus servidores, no intentes eludir sus límites, no interfieras con otros jugadores ni uses el sitio para infringir la ley. Podemos bloquear el acceso a quien lo haga.',
      },
      liability: {
        title: 'Sin garantía',
        body: 'El sitio y el programa se ofrecen «tal cual», sin ninguna garantía. En la medida en que la ley lo permita, no somos responsables de ninguna pérdida derivada de su uso, incluidos boletos perdidos, transacciones fallidas o tardías, errores, problemas de red o un sorteo que consideres injusto. Nada en estos términos limita una responsabilidad que la ley no nos permita limitar.',
      },
      openSource: {
        title: 'Código abierto',
        body: 'El programa, la app y los scripts del operador son de código abierto bajo la Licencia MIT: consulta el {repository}. Esa licencia cubre el código; estos términos cubren el uso de este sitio.',
      },
      changes: {
        title: 'Cambios',
        body: 'Podemos actualizar estos términos. La fecha de arriba indica el último cambio, y la versión que se muestra aquí se aplica desde esa fecha.',
      },
      contact: {
        title: 'Contacto',
        body: 'Preguntas sobre estos términos: {email}.',
      },

      chips: {
        title: 'Fichas',
        value:
          'Todos los juegos se juegan en fichas, contadas en una cuenta que el programa mantiene para tu billetera. 100 fichas valen un dólar estadounidense: un cofre tiene su precio en dólares y se paga en SOL al precio SOL/USD de Pyth, tomado en el extremo inferior de su intervalo de confianza. El programa rechaza un precio de más de dos minutos de antigüedad o con una incertidumbre superior al 2 %.',
        bonus:
          'Los cofres más grandes incluyen fichas de bono: el 10 % del cofre de 1.000, el 20 % del de 10.000, el 30 % del de 100.000, el 40 % del de 1.000.000 y el 50 % del de 10.000.000, que solo está a la venta cuando el operador lo abre. Las fichas de bono se gastan antes que tus demás fichas en la ruleta y en las loterías, no se pueden apostar en las mesas ni en Queens, y no se pueden vender. Un pozo que contiene fichas de bono paga a sus ganadores bono en la misma proporción, redondeado al alza.',
        sell: 'Puedes vender fichas en cualquier momento, incluso mientras los juegos están en pausa, por SOL al precio de Pyth tomado en el extremo superior de su intervalo de confianza, menos la comisión del 10 % de la caja, siempre que la caja tenga suficiente SOL para pagar.',
        key: 'Tu billetera puede permitir que una clave guardada en tu navegador juegue tus fichas durante un máximo de 30 días, para que las jugadas no pidan aprobación en la billetera, y le da a esa clave un poco de SOL para las comisiones de red. La clave solo puede apostar tus fichas en los juegos: comprar y vender fichas siempre requiere tu billetera.',
        rent: 'Tu primera compra paga la renta de la cuenta que guarda tus fichas. La caja paga la renta de todas las demás cuentas que abren los juegos.',
      },
    },

    privacy: {
      description: 'Qué es público en Solana, qué ven nuestros servidores y qué nunca recopilamos.',
      summary: {
        title: 'En resumen',
        account: 'No hay cuenta, correo ni registro. Juegas con una billetera.',
        cookies: 'El sitio no instala cookies ni carga analítica, anuncios ni rastreadores.',
        database: 'Solo guardamos lo que se indica en esta página, y no vendemos ni compartimos datos sobre ti.',
        public:
          'Tus boletos son públicos en Solana, por diseño: eso es lo que permite a cualquiera comprobar el juego.',
        controller: '{operator} gestiona el sitio y es responsable de los datos que trata.',
      },
      onChain: {
        title: 'Qué es público en Solana',
        intro: 'Cuando compras un boleto, la transacción y la cuenta del boleto registran, de forma pública:',
        address: 'la dirección de tu billetera y las transacciones que firma;',
        number: 'el número que elegiste, la ronda y la hora de compra;',
        flag: 'la bandera de país que elegiste para el boleto, o ninguna si mantienes la bandera 🏴‍☠️ Pirata.',
        ledger:
          'Cuando se sortea una ronda, su cuenta también registra la dirección del ganador, el número ganador y su bandera, y el premio pagado. Tus fichas se cuentan en una cuenta cuya dirección se deriva de la de tu billetera, así que cualquiera puede ver cuántas tienes. Solana es un registro público: cualquiera puede leer estos datos, mucha gente guarda copias de ellos y permanecen ahí para siempre. Cerrar un boleto elimina su cuenta, pero las transacciones que lo crearon y lo cerraron siguen en el registro. Ni nosotros ni nadie puede cambiarlo ni borrarlo.',
        link: 'Una dirección de billetera no es tu nombre, pero se puede vincular contigo, por ejemplo a través de un exchange que hayas usado. Usa una billetera aparte si quieres mantener tu juego separado del resto de tu actividad.',
      },
      servers: {
        title: 'Qué ven nuestros servidores',
        visit: 'Cada visita',
        visitBody:
          'El sitio está alojado en Cloudflare. Como cualquier sitio web, recibe tu dirección IP, el user agent de tu navegador y las páginas que solicitas, para servirlas y proteger el sitio contra abusos. Cloudflare conserva registros operativos durante un tiempo limitado según su {policy}. Solo los usamos para hacer funcionar el sitio y corregirlo.',
        policy: 'propia política de privacidad',
        live: 'La mesa en vivo',
        liveBody:
          'Mientras el sitio está abierto, tu navegador mantiene una conexión con nuestro servidor para que todos vean quién está ahí y qué pasa. Todos en el sitio ven un identificador aleatorio solo para esa conexión, la bandera que elegiste (🏴‍☠️ si mantienes la bandera Pirata), si estás introduciendo un número, nunca el número en sí, y que acabas de comprar boletos en un juego. Cuando compras, tu página también envía la ronda y tus números: nuestro servidor lee esos boletos en Solana y muestra a todos el nombre y la imagen de tu perfil, o la dirección abreviada de tu billetera si no tienes perfil, con tus números y el pozo. Los premios que paga nuestro servidor se muestran de la misma forma. Si iniciaste sesión, todos ven también tu nombre y tu imagen cuando llegas. Nada sobre la conexión se almacena ni se conserva después de que se cierra.',
        profile: 'Tu perfil',
        profileBody:
          'Si creas un perfil, nuestro servidor lo guarda asociado a la dirección de tu billetera: tu nombre de usuario, tu bandera, tu imagen (una generada, o la que subas, reducida a 64 píxeles) y cuándo confirmaste que tienes 18 años o más. Es público: cualquiera puede consultarlo con tu dirección, y todos en el sitio lo ven junto a tus apuestas y tus premios. Para iniciar sesión, tu billetera firma un mensaje que menciona este sitio, tu dirección, tu confirmación 18+ y una caducidad 30 días después. Tu navegador guarda esa firma y la envía cuando visitas el sitio; nuestro servidor la comprueba y no la guarda. Puedes cambiar tu perfil en cualquier momento; para que lo eliminemos, escribe a {email}.',
        leaderboard: 'La clasificación',
        leaderboardBody:
          'Nuestro servidor cuenta, por dirección de billetera, las partidas que ve terminar en Solana: victorias, derrotas, empates y lo que pagó cada victoria, en total, esta semana y por juego, y las últimas 50 partidas de cada billetera. Una ronda de lotería o de ruleta solo cuenta a su ganador; una mesa o una partida de Queens cuenta a todos los jugadores. Todo sale de datos públicos de Solana y también es público, en la clasificación y en la página de cada jugador. Para que borremos tu historial, escribe a {email}.',
        chat: 'Chats',
        chatBody:
          'Si escribes en el chat de una mesa o en el chat del sitio, nuestro servidor guarda tu línea con tu dirección de billetera y la hora, entre las últimas 50 líneas de ese chat, y todo el sitio la ve con tu nombre de perfil y tu foto. El operador puede quitar líneas y banear una billetera que incumpla las normas: una billetera baneada ya no puede escribir, invitar a nadie ni cambiar su perfil, y sus líneas salen del chat del sitio.',
        reportBody:
          'Si reportas una línea del chat, nuestro servidor guarda tu dirección de billetera con la línea, la dirección de su autor y la hora, entre los últimos 200 reportes, para que la lea el operador.',
        price: 'El precio del SOL',
        priceBody:
          'Para mostrar en dólares el SOL de tu billetera, nuestro servidor obtiene el precio del SOL de Coinbase, o de CoinGecko si Coinbase no responde, y lo guarda en caché durante un minuto. Estas solicitudes salen de nuestro servidor y no llevan nada sobre ti. Los precios de la caja vienen de la cuenta de precios de Pyth en Solana, que la app lee igual que los juegos.',
        push: 'Notificaciones de los sorteos',
        pushBody:
          'Si activas las notificaciones de un juego, tu navegador le da a nuestro servidor una suscripción push: una dirección en el servicio push de tu navegador (de Google, Mozilla, Apple o Microsoft, según el navegador) y las claves para cifrarle mensajes. La guardamos con tu idioma y los juegos que elegiste, y nada más: ni dirección de billetera ni dirección IP. Cuando se gana una ronda de uno de esos juegos, nuestro servidor envía el resultado, cifrado, a través de ese servicio push, que lo entrega a tu navegador según su propia política. Al desactivar las notificaciones se borra la suscripción, y también la borramos cuando el servicio push nos dice que ya no existe.',
        pushTablesBody:
          'Si además activas los avisos de tus mesas y partidas, para lo que hay que iniciar sesión, guardamos la suscripción también bajo tu dirección de billetera, para que tus mesas y partidas puedan llegarte: tu turno, una mesa que empieza, un premio pagado, una invitación o un reto. Al desactivarlos, borramos la dirección.',
      },
      thirdParties: {
        title: 'Servicios que usa tu navegador',
        rpc: '{name}, del que la app lee el juego y a través del cual envía tus transacciones: {endpoint}. Recibe tu dirección IP y las cuentas que consulta la app, incluida la de tu billetera una vez que la conectas, según la política de su operador.',
        rpcName: 'Un endpoint RPC de Solana',
        rpcHost: '{host} en este sitio',
        rpcPublic: 'El endpoint público de Solana para {cluster}',
        wallet:
          '{name}, como Solflare, Phantom o Backpack, que es software de su propio fabricante, con su propia política. El sitio solo le pide conectarse y firmar las transacciones que apruebas.',
        walletName: 'Tu billetera',
        links:
          '{name}: Solana Explorer, el faucet de Solana, GitHub y nuestras redes sociales son otros sitios, con sus propias políticas.',
        linksName: 'Los enlaces que abres',
        own: 'Las fuentes, los sonidos y las imágenes vienen de nuestro propio dominio, así que cargar el sitio no contacta con nadie más.',
      },
      browser: {
        title: 'Qué se queda en tu navegador',
        body: 'La app guarda algunos ajustes en el almacenamiento local de tu navegador: tu tema, tu última billetera, tu inicio de sesión, tu elección de país, el ajuste de sonido, tu idioma, el aspecto del tablero de Queens, el estilo de la caja, la sala de la ruleta y los jugadores que silenciaste. La página {cookies} los enumera. Si compras fichas, la app también guarda en el IndexedDB de tu navegador una clave a la que tu billetera deja jugar tus fichas: la página puede firmar con ella, pero nunca leerla.',
        cache:
          'Para abrirse sin conexión, la app también guarda copias de las páginas que visitas y de sus propios archivos en el almacenamiento de caché de tu navegador. Cada nueva versión del sitio las reemplaza.',
      },
      purposes: {
        title: 'Para qué, y lo que nunca hacemos',
        body: 'Tratamos los datos anteriores solo para mostrar el sitio, ejecutar el juego al que pides jugar, mantener el sitio seguro y corregir problemas. No te rastreamos, no creamos perfiles publicitarios, no mostramos anuncios, no vendemos datos ni los compartimos con anunciantes.',
      },
      rights: {
        title: 'Tus opciones y tus derechos',
        flag: 'Puedes jugar sin bandera de país, bajo la bandera 🏴‍☠️ Pirata, y sin perfil.',
        clear:
          'Puedes borrar los ajustes de tu navegador en cualquier momento, y usar una billetera nueva cuando quieras.',
        law: 'Según dónde vivas, puedes tener derecho a acceder a tus datos personales, corregirlos o eliminarlos, o a oponerte a cómo se usan. Escribe a {email} y te responderemos. Aparte del perfil que decidas crear, casi no guardamos nada sobre ti, y no podemos cambiar ni borrar lo que está en Solana.',
      },
      children: {
        title: 'Menores',
        body: 'S☉Lucky es para personas de 18 años o más. No tratamos a sabiendas datos de nadie menor de esa edad.',
      },
      changes: {
        title: 'Cambios y contacto',
        body: 'Actualizaremos esta página cuando el sitio cambie la forma en que trata los datos; la fecha de arriba indica el último cambio. Preguntas: {email}.',
      },
    },

    cookies: {
      description: 'Sin cookies ni rastreadores: los ajustes que la app guarda en tu navegador, y cómo eliminarlos.',
      none: {
        title: 'Sin cookies',
        p1: 'S☉Lucky no instala cookies ni carga scripts de analítica, publicidad o seguimiento. La política de seguridad del sitio solo permite scripts de su propio dominio.',
        p2: 'Nuestro proveedor de alojamiento, Cloudflare, puede instalar cookies de seguridad estrictamente necesarias, como {cookie}, cuando su protección contra bots está activada. Cloudflare las usa para distinguir a las personas de los bots, como explica su {list}.',
        list: 'lista de cookies',
      },
      storage: {
        title: 'Lo que la app guarda en tu navegador',
        intro:
          'La app guarda algunos ajustes en el almacenamiento local de tu navegador, para que sigan ahí la próxima vez. Se quedan en tu dispositivo, con dos excepciones: la bandera que eliges va en los boletos que compras y todos en el sitio la ven mientras estás ahí, y tu inicio de sesión se envía a nuestro servidor cuando visitas el sitio, y este comprueba que es tuyo.',
        key: 'Clave',
        holds: 'Qué guarda',
        saved: 'Se guarda',
        wallet: 'La extensión de tu billetera guarda sus propios datos, según la política de su fabricante.',
        cache:
          'Para abrirse sin conexión, la app también guarda copias de las páginas que visitas y de sus propios archivos en el almacenamiento de caché de tu navegador; cada nueva versión del sitio las reemplaza. Si activas las notificaciones de los sorteos, tu navegador también guarda la suscripción push hasta que las desactives. Si compras fichas, también guarda en IndexedDB la clave a la que tu billetera deja jugarlas. Borrar los datos de este sitio elimina todo esto.',
      },
      keys: {
        theme: {
          holds: 'Tu tema claro u oscuro.',
          when: 'Cuando cambias el tema.',
        },
        look: {
          holds: 'El tema que elegiste: los colores del sitio.',
          when: 'Cuando eliges un tema.',
        },
        wallet: {
          holds:
            'El nombre de la última billetera que conectaste y su dirección, para que la app pueda volver a conectarla.',
          when: 'Cuando conectas una billetera; se elimina cuando la desconectas.',
        },
        session: {
          holds:
            'Tu inicio de sesión: el mensaje que firmó tu billetera, con tu dirección y su caducidad, para que mantengas la sesión iniciada durante 30 días.',
          when: 'Cuando inicias sesión o creas tu perfil; se elimina cuando desconectas tu billetera.',
        },
        country: {
          holds: 'La bandera de país que elegiste para tus boletos, o la bandera 🏴‍☠️ Pirata.',
          when: 'Cuando eliges una bandera.',
        },
        sound: {
          holds: 'Si los sonidos están activados o desactivados.',
          when: 'Cuando silencias o activas el sonido.',
        },
        lang: {
          holds: 'El idioma que elegiste, para que la app no vuelva a ofrecerte otro.',
          when: 'Cuando eliges un idioma, o respondes a la propuesta de leer el sitio en el tuyo.',
        },
        queensLook: {
          holds: 'Las piezas y el tablero que elegiste para el tablero 3D de Queens.',
          when: 'Cuando los eliges sobre una partida de Queens.',
        },
        muted: {
          holds: 'Los jugadores que silenciaste: sus líneas de chat e invitaciones quedan ocultas en este dispositivo.',
          when: 'Cuando silencias o quitas el silencio a un jugador en un chat.',
        },
        cashierLook: {
          holds: 'El estilo que elegiste por última vez en la caja.',
          when: 'Cuando eliges un estilo en la caja.',
        },
        room: {
          holds: 'La sala que elegiste para la mesa de la ruleta.',
          when: 'Cuando eliges una sala en la ruleta, o el tema China o Vegas.',
        },
      },
      clear: {
        title: 'Cómo eliminarlo',
        disconnect: 'Desconecta tu billetera en la app para eliminar {key} y {session}.',
        site: 'Borra los datos de este sitio en los ajustes de tu navegador para eliminarlos todos.',
        private: 'En una ventana privada, se borran al cerrarla.',
        reset: 'Eliminarlos solo restablece estos ajustes; tus boletos están en Solana y siguen siendo tuyos.',
      },
      banner: {
        title: 'Por qué no hay banner de cookies',
        body: 'Nada aquí te rastrea, y cada ajuste de arriba existe porque tú lo configuraste. Así que no hay nada que aceptar ni rechazar.',
      },
    },

    play: {
      description: 'Cómo funcionan las probabilidades y dónde pedir ayuda si jugar deja de ser divertido.',
      basics: {
        title: 'Antes de jugar',
        age: 'S☉Lucky es para personas de 18 años o más, allí donde las loterías son legales.',
        test: 'Este sitio funciona en Solana {cluster}: las fichas cuestan SOL de prueba, que es gratis y no tiene valor. Es una buena forma de ver cómo funciona el juego sin gastar nada.',
        real: 'Este sitio funciona en Solana Mainnet: las fichas cuestan SOL real.',
        fun: 'Juega por diversión, nunca para ganar dinero ni para recuperar dinero que hayas perdido.',
      },
      odds: {
        title: 'Conoce las probabilidades',
        same: 'En las loterías gana el boleto más cercano a un número al azar: tu probabilidad es la parte del rango de números que queda más cerca de tus números que de los de cualquier otra persona. En la ruleta, una apuesta que cubre n de los 100 números gana con una probabilidad de n entre 100. En Adivina el número, cada comprobación encuentra el número con una probabilidad igual a los nuevos intentos divididos entre los números que aún no se han probado.',
        label:
          'Ningún número da más suerte que otro: el número sorteado tiene la misma probabilidad de ser cualquier número del rango.',
        fee: 'El ganador recibe el 80 % del pozo. La comisión de la casa, que el programa limita al 20 %, sale del resto, y lo que queda va a la siguiente ronda del juego. En la ruleta, una apuesta paga su cuota justa menos la ventaja de la casa, y el 1 % de ella alimenta el jackpot. Así que, tomando a todos los jugadores en conjunto, los boletos y las apuestas devuelven el dinero gastado en ellos menos esa comisión o esa ventaja: en promedio, un boleto o una apuesta devuelve menos de lo que cuesta.',
        nothing: 'Nada en el sitio cambia estas probabilidades.',
      },
      final: {
        title: 'Los boletos son definitivos',
        body: 'Un boleto o una apuesta no se pueden cancelar ni reembolsar una vez hechos. Las fichas se pueden vender, pero la caja se queda un 10 %, y las fichas de bono no se pueden vender.',
      },
      habits: {
        title: 'Que siga siendo divertido',
        budget: 'Decide de antemano cuánto aceptas perder, y para cuando se acabe.',
        chase: 'Nunca intentes recuperar lo perdido, y nunca juegues con dinero prestado ni con dinero que necesites.',
        mood: 'No juegues cuando estés alterado, cansado o hayas bebido.',
        breaks: 'Tómate descansos, y haz que jugar sea solo una parte de tu vida entre muchas.',
      },
      limits: {
        title: 'Pon tus propios límites',
        intro: 'S☉Lucky no tiene cuentas, así que no puede fijar límites ni excluirte. Puedes fijar los tuyos:',
        wallet: 'Ten una billetera aparte con solo lo que aceptas gastar.',
        block: 'Usa un bloqueador de sitios web o el control parental de tu dispositivo para bloquear el sitio.',
        trust: 'Cuéntaselo a alguien de confianza, y pídele que te ayude a respetar tus límites.',
      },
      help: {
        title: 'Cómo pedir ayuda',
        intro:
          'Si jugar ha dejado de ser divertido, o a alguien cercano le preocupa, estas organizaciones independientes ofrecen ayuda gratuita y confidencial. No tenemos relación con ellas.',
        worldwide: 'En todo el mundo: reuniones y contactos por país.',
        us: 'Estados Unidos.',
        uk: 'Reino Unido.',
        emergency: 'Si tú u otra persona están en peligro inmediato, llama al número de emergencias local.',
      },
    },
  },

  chips: {
    n: '{n} ficha | {n} fichas',
    noPrompt: 'Pagado con tus fichas: sin aprobación en la billetera.',
    buyMore: 'Comprar fichas',
    get: 'Conseguir fichas',
    open: 'Tus fichas: {chips}. Abrir la caja',
  },
  cashier: {
    kicker: 'Fichas de S☉Lucky',
    title: 'Caja',
    description: 'Compra fichas con SOL, o véndelas.',
    close: 'Cerrar la caja',
    theme: 'Estilo de la caja',
    themes: {
      chinese: 'China',
      vegas: 'Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    yours: 'Tus fichas',
    chips: 'Fichas',
    bonus: 'Bono',
    bonusHint: 'Se juega en los juegos de la casa',
    live: 'Este navegador juega tus fichas sin aprobación en la billetera hasta el {date}.',
    notLive:
      'Tu próxima compra o jugada permite a este navegador jugar tus fichas sin aprobación en la billetera durante 30 días.',
    connect: 'Conecta una billetera para comprar fichas.',
    sell: 'Vender fichas',
    sellAmount: 'Fichas que vender',
    sellable: 'Puedes vender {n}',
    all: 'Todas',
    sellNote:
      'Se paga en SOL en el extremo superior del intervalo de precios de Pyth, menos el 10 % de la caja. Las fichas de bono no se pueden vender.',
    sellFor: 'Vender {chips}',
    chests: 'Cofres',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue:
      'El precio del SOL de Pyth es demasiado antiguo o incierto para operar ahora mismo: vuelve a intentarlo en un momento.',
    closed: 'La caja aún no está abierta.',
    off: '-{percent} %',
    rare: 'Raro',
    mix: '{chips} fichas + {bonus} de bono',
    buy: 'Comprar',
    buyChest: 'Comprar un cofre de {chips}',
    buying: 'Comprando {chips}',
    bought: 'Has comprado {chips}.',
    selling: 'Vendiendo {chips}',
    sold: 'Has vendido {chips}: el SOL está en tu billetera.',
    notes: {
      value:
        '100 fichas valen {usd}. Los cofres tienen su precio en dólares y se pagan en SOL al precio SOL/USD de Pyth, tomado en el extremo inferior de su intervalo.',
      bonus:
        'El descuento de un cofre llega en fichas de bono. El bono se juega en la ruleta y en las loterías, nunca en las mesas, y no se puede vender. Un pozo que contiene bono paga a sus ganadores bono en la misma proporción.',
      first: 'Tu primera compra también paga ◎{rent} de renta por la cuenta que guarda tus fichas.',
    },
  },
};

export default es;
