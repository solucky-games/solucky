/** Portuguese (Brazil): translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const pt: Dict = {
  meta: {
    title: 'S☉Lucky: jogos de loteria na Solana',
    description:
      'Gire a roleta a cada minuto, escolha um número na loteria diária ou na horária, ou descubra o número escondido. Os vencedores das loterias levam 80% do pote; a roleta paga odds fixas com a banca da casa e faz crescer um jackpot. Cada bilhete, cada aposta, cada pote e cada sorteio fica na Solana e pode ser conferido por qualquer pessoa.',
    ogImageAlt: 'S☉Lucky, jogos de loteria na Solana',
  },

  nav: {
    play: 'Jogar',
    skip: 'Pular para o conteúdo',
    collapse: 'Recolher o menu',
    expand: 'Expandir o menu',
  },

  lang: {
    label: 'Idioma',
  },

  music: {
    label: 'Player de música',
    play: 'Reproduzir',
    pause: 'Pausar',
    next: 'Próxima faixa',
    previous: 'Faixa anterior',
    volume: 'Volume',
    seek: 'Posição na faixa',
    credit: 'Música de {artist}, {license}',
  },
  settings: {
    label: 'Configurações',
    theme: 'Tema',
    light: 'Claro',
    dark: 'Escuro',
    mode: 'Modo',
    themes: {
      classic: 'Clássico',
      neon: 'Neon',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'Chinês',
      vegas: 'Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    sound: 'Som',
    back: 'Voltar',
  },

  update: {
    title: 'Uma nova versão está pronta',
    hint: 'Recarregue para usá-la agora. Ela também carrega sozinha na próxima troca de página.',
    reload: 'Recarregar',
  },

  install: {
    label: 'Instalar o app',
    ios: 'Para instalar o S☉Lucky, abra o menu Compartilhar do seu navegador e escolha Adicionar à Tela de Início.',
  },

  push: {
    on: 'Avise-me quando uma rodada deste jogo for ganha',
    off: 'Desativar as notificações deste jogo',
    enabled: 'Notificações ativadas',
    enabledHint: '{game}: você vai receber uma notificação sempre que uma rodada for ganha.',
    disabled: 'Notificações desativadas',
    blocked:
      'As notificações estão bloqueadas para este site. Permita-as nas configurações do seu navegador e tente de novo.',
    failed: 'Não foi possível alterar as notificações. Tente de novo.',
    lottery: 'Rodada {round}: saiu o {drawn}. O bilhete mais próximo, {winning}, ganha {prize} fichas.',
    guess: 'Rodada {round}: o número era {winning}. O palpite que o encontrou ganha {prize} fichas.',
    tablesSignIn: 'Entre primeiro com sua carteira, para sabermos quais mesas são suas.',
    turn: 'É a sua vez.',
    start: 'Sua mesa está começando: a primeira mão está sendo distribuída.',
    won: 'A mesa terminou: você ganhou {prize} fichas.',
    tablesOn: 'Avise-me das minhas mesas e partidas',
    tablesOff: 'Desativar os avisos das minhas mesas e partidas',
    tablesEnabledHint:
      'Avisaremos quando for a sua vez, quando sua mesa começar, quando você ganhar e quando alguém convidar ou desafiar você.',
    invite: '{name} convida você para a mesa.',
    challenge: '{name} desafia você para uma partida.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Obter SOL',
    faucetTip: 'Abre o faucet da Solana com seu endereço e ◎{amount} já preenchidos',
  },

  network: {
    label: 'Rede',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: as fichas custam SOL de teste, sem valor real',
    mainHere: 'Solana Mainnet: as fichas custam SOL de verdade',
    goTest: 'Jogue com SOL de teste grátis',
    goMain: 'Jogue com SOL de verdade na Solana Mainnet',
    soon: 'Em breve',
  },

  faucet: {
    request: 'Peça SOL de teste no faucet',
    requestHint: 'Seu endereço e ◎{amount} já estão preenchidos: conclua a verificação e toque em Confirm Airdrop.',
    airdropped: 'Airdrop de ◎1 recebido',
    airdroppedHint: 'O SOL de teste chegou à {cluster}. Você já pode comprar bilhetes.',
    failed: 'O airdrop falhou',
    slow: 'O airdrop foi aceito, mas o saldo ainda não foi atualizado. Atualize daqui a pouco.',
  },

  footer: {
    license: 'Licença MIT',
    program: 'Programa {address} na {cluster}.',
    age: 'Somente para maiores de 18 anos. Jogue por diversão, e só onde loterias forem legais.',
    legal: 'Jurídico',
    languages: 'Idiomas',
    source: 'Código-fonte',
    builtOn: 'Construído na {solana}',
    madeBy: 'Feito pela {nexow}',
  },

  home: {
    lead: 'Uma roleta que gira a cada minuto, um sorteio todo dia, um sorteio toda hora e um número escondido para descobrir. Os vencedores das loterias levam 80% do pote, e o resto passa para a próxima rodada; a roleta paga odds fixas com a banca da casa e faz crescer um jackpot. Cada ficha, cada bilhete e cada sorteio fica na Solana, onde qualquer pessoa pode conferir.',
    playNow: 'Jogar agora',
    howItWorks: 'Como funciona',

    how: {
      tag: 'Como funciona',
    },

    fairness: {
      tag: 'Jogo limpo',
      title: 'Não confie em nós. Confira.',
      description:
        'O S☉Lucky é um programa da Solana, não um servidor que guarda o seu dinheiro. Estas regras são impostas pelo código dele.',
      rules: {
        locked: {
          title: 'O pote fica travado no programa',
          description:
            'As fichas apostadas vão para o pote da rodada, contadas na própria conta da rodada. O programa só paga aos vencedores a parte deles (80% nas loterias), fica com a taxa da casa e põe o resto na próxima rodada do jogo. Na roleta, a banca da casa recebe as apostas e paga a cada aposta vencedora as suas odds, e 1% de cada aposta vai para o jackpot. Ninguém pode tirar fichas de um pote.',
        },
        draw: {
          title: 'Um sorteio que ninguém pode prever',
          description:
            'Cada compra é misturada à entropia da rodada. Quando uma rodada termina, ela fixa um slot alguns segundos no futuro; o hash desse slot, desconhecido por todos até então, escolhe o número com o qual os bilhetes são comparados.',
        },
        anyone: {
          title: 'Qualquer pessoa pode executar',
          description:
            'Fechar, sortear e pagar estão abertos a todos. Se o operador sumisse amanhã, qualquer jogador ainda poderia concluir todas as rodadas.',
        },
        browser: {
          title: 'Conferível no seu navegador',
          description:
            'A página de cada rodada recalcula o sorteio a partir de dados públicos: a entropia, o hash do slot, o número sorteado e o bilhete mais próximo. Mesmas entradas, mesmo vencedor.',
        },
        limits: {
          title: 'Limites rígidos para a casa',
          description:
            'O programa sempre paga ao vencedor 80% do pote de uma loteria, paga a cada aposta vencedora da roleta as suas odds e limita a taxa a 20%. Mudanças de preço e de taxa só valem para as rodadas abertas depois, e um comprador nunca paga mais do que o preço que lhe foi mostrado.',
        },
        guessDraw: {
          title: 'Uma verificação que ninguém pode prever',
          description:
            'Cada palpite é misturado à entropia da rodada. Selar os novos palpites fixa um slot alguns segundos no futuro; o hash desse slot, desconhecido por todos até então, decide se um deles acertou o número.',
        },
        guessBrowser: {
          title: 'Conferível no seu navegador',
          description:
            'A página de cada rodada recalcula, a partir de dados públicos, a verificação que a encerrou: a entropia, o hash do slot e o palpite que acertou o número. Mesmas entradas, mesmo vencedor.',
        },
        open: {
          title: 'Código aberto',
          description: 'O programa, o app e os scripts do operador são públicos, com testes para cada regra.',
        },
      },
    },

    faq: {
      tag: 'Dúvidas',
      title: 'Perguntas',
      description: 'Ainda não tem certeza? O programa, o app e os scripts do operador são de código aberto.',
      readCode: 'Ler o código',
      items: {
        what: {
          q: 'O que é o S☉Lucky?',
          a: 'O S☉Lucky é um conjunto de quatro jogos de loteria na Solana, criado pela Nexow, Inc.: uma roleta, uma loteria diária, uma loteria horária e Adivinhe o número. Cada bilhete, cada aposta, cada pote e cada sorteio é uma conta de um programa de código aberto na Solana, então qualquer pessoa pode conferir. Nas loterias e no Adivinhe o número, o vencedor leva 80% do pote; a taxa da casa sai do restante, e o que sobra passa para a próxima rodada do jogo. Na roleta, você aposta contra a casa: a banca dela paga a cada aposta vencedora odds fixas, menos uma pequena vantagem, e uma parte de cada aposta faz crescer um jackpot.',
        },
        roulette: {
          q: 'Como funciona a roleta?',
          a: 'Uma nova rodada abre a cada minuto (UTC), numa roda com os números de 0 a 99 em ordem, em que o 99 fica ao lado do 0. Você aposta contra a casa: aposte quanto quiser em um número, uma seção ou uma cor. Segundos depois que o minuto termina, a bola para em um número aleatório, e cada aposta que o cobre ganha o valor apostado vezes 100 dividido pelos números que a aposta cobre, menos a vantagem da casa de 2%: 98 vezes o valor apostado em um único número. A banca da casa paga os prêmios, e nunca aceita apostas que não poderia pagar. 1% de cada aposta alimenta o jackpot: um giro que paga um prêmio tem uma chance em 1.440 de acertá-lo, e então as apostas vencedoras desse giro dividem 90% dele, na proporção dos seus prêmios. Uma hora depois que a rodada termina, a conta dela é fechada.',
        },
        guess: {
          q: 'Como funciona o Adivinhe o número?',
          a: 'Funciona como se cada rodada escondesse um número de 0 a {max} que ninguém conhece, nem mesmo o operador. Cada palpite é um bilhete em um número ainda não tentado na rodada. A cada poucos segundos, os novos palpites são selados e verificados com o hash de um slot que ninguém podia conhecer de antemão. Se um deles acertar, o dono leva 80% do pote e uma nova rodada começa na hora; se não, esses números saem do jogo e a rodada continua, sem prazo.',
        },
        real: {
          q: 'É dinheiro de verdade?',
          a: 'Sim. Este site roda na Solana Mainnet: as fichas são compradas com SOL de verdade e vendidas de volta por SOL de verdade. Para experimentar os jogos antes com SOL de teste gratuito, escolha a rede de teste no menu de configurações. Jogue só com dinheiro que você pode perder, e só onde loterias online são legais para você.',
          test: 'Não. Este site roda na Solana {cluster}, onde o SOL é dinheiro de teste gratuito do faucet e não tem valor, então você pode aprender os jogos sem gastar nada. Os mesmos jogos rodam com SOL de verdade na Solana Mainnet: escolha-a no menu de configurações.',
        },
        price: {
          q: 'Quanto custa um bilhete?',
          a: 'O preço de cada jogo é definido on-chain em fichas e mostrado na página Jogar dele; na roleta, ele é a aposta mínima, e você escolhe suas apostas acima dela. Você compra fichas com SOL no caixa: 100 fichas valem um dólar americano pelo preço SOL/USD da Pyth, e os baús maiores adicionam fichas de bônus, que valem na roleta e nas loterias, mas não podem ser vendidas. Vender fichas de volta custa 10%. O caixa paga o aluguel das contas que os jogos abrem; sua primeira compra paga o aluguel da conta que guarda suas fichas.',
        },
        odds: {
          q: 'Como são calculadas minhas chances?',
          a: 'Nas loterias, vence o bilhete mais próximo do número sorteado, então sua chance é a parte do intervalo de números que fica mais perto dos seus números do que dos de qualquer outra pessoa: um número longe dos outros bilhetes cobre uma parte maior. Na roleta, a bola para em um de 100 números, todos com a mesma chance: uma aposta que cobre n números ganha n vezes em 100, e paga o valor apostado vezes 100 dividido por n, menos a vantagem da casa. No Adivinhe o número, cada verificação encontra o número com chance igual aos novos palpites divididos pelos números ainda não tentados.',
        },
        draw: {
          q: 'E se ninguém sortear a rodada?',
          a: 'Um pequeno bot (o crank) fecha, sorteia e paga cada rodada de loteria segundos depois do fim dela, e verifica os novos palpites a cada poucos segundos. Qualquer pessoa pode fazer o mesmo pela página Jogar. Se o slot fixado ficar antigo demais para ser lido (cerca de três minutos), a rodada pode ser fechada de novo para fixar um novo; o programa só permite isso quando o slot antigo está comprovadamente fora de alcance.',
        },
        country: {
          q: 'Por que meu país aparece?',
          a: 'O S☉Lucky sempre mostrou uma bandeira ao lado de cada bilhete: a bandeira 🏴‍☠️ Pirata até você escolher um país, no seu perfil ou antes de comprar. Ela fica gravada on-chain com o seu bilhete.',
        },
        validator: {
          q: 'Um validador pode trapacear no sorteio?',
          a: 'Os jogadores, não: o hash vencedor não existe quando as vendas fecham. O validador que produz o slot fixado poderia enviesá-lo, escolhendo o que entra naquele bloco ou pulando-o. O sorteio ainda não usa um oráculo de aleatoriedade verificável; o README no GitHub explica esses limites.',
        },
      },
    },

    live: {
      drawIn: 'Sorteio em',
      noDeadline: 'Sem prazo',
    },

    split: {
      title: 'de cada pote vai para o vencedor',
      rouletteTitle: 'de cada aposta volta em prêmios, em média',
      lead: 'O programa credita isso em fichas ao dono do bilhete vencedor quando a rodada é liquidada. A taxa da casa sai dos outros {rest}, e o que sobra passa para a próxima rodada do jogo.',
      rouletteLead:
        'Cada aposta paga as suas odds justas, 100 dividido pelos números que cobre, menos a vantagem da casa de {rest}, com a banca da casa, assim que a rodada é sorteada. Além disso, 1% de cada aposta alimenta o jackpot.',
      back: 'Devolvido',
      edge: 'Vantagem da casa',
      winner: 'Vencedor',
      fee: 'Taxa da casa',
      carry: 'Próxima rodada',
    },

    winners: {
      tag: 'Vencedores',
      title: 'Cada vencedor, on-chain',
      description:
        'As últimas rodadas liquidadas deste jogo, lidas das contas do programa. Cada uma leva à página da sua rodada, onde o resultado pode ser recalculado.',
      paid: 'Pago aos vencedores',
      rounds: 'Rodadas liquidadas',
      empty: 'Nenhuma rodada foi liquidada ainda.',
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
    title: '{game} na Solana',
    daily: {
      kicker: 'Loteria diária · um sorteio por dia',
      title: 'Escolha um número.',
      titleEnd: 'Ganhe à meia-noite.',
      lead: 'Uma rodada por dia, das 00:00 às 24:00 UTC. Escolha qualquer número de 0 a {max}: logo depois da meia-noite, um número aleatório é sorteado, e o bilhete mais próximo dele leva 80% do pote. A taxa da casa sai do restante, e o que sobra passa para o dia seguinte.',
      how: {
        title: 'Quatro passos, um sorteio por dia',
        description:
          'As rodadas seguem o calendário UTC: uma nova abre às 00:00 UTC e é sorteada logo depois da meia-noite seguinte.',
      },
      steps: {
        wallet: {
          title: 'Conecte uma carteira',
          description:
            'Solflare, Phantom, Backpack ou qualquer carteira compatível com o Wallet Standard. Sem conta, sem e-mail.',
          when: 'A qualquer hora',
        },
        number: {
          title: 'Escolha seu número',
          description:
            'Qualquer número de 0 a {max}. Cada número só pode estar em um bilhete por dia, então não demore.',
          when: 'Até a meia-noite UTC',
        },
        pot: {
          title: 'Veja o pote crescer',
          description:
            'Cada bilhete soma seu preço ao pote, guardado pela própria conta da rodada na Solana. Ninguém mais pode movimentá-lo.',
          when: 'O dia todo',
        },
        win: {
          title: 'Ganhe à meia-noite UTC',
          description:
            'Um número aleatório é sorteado, e o bilhete mais próximo dele leva 80% do pote. A taxa da casa sai do restante, e o que sobra passa para o dia seguinte.',
          when: 'Logo após a meia-noite UTC',
        },
      },
      cta: {
        kicker: 'Sorteado todo dia após a meia-noite UTC',
        title: 'O pote de hoje está esperando',
        description: 'Escolha um número que ninguém pegou ainda. Boa sorte!',
      },
    },
    hourly: {
      kicker: 'Loteria horária · 24 sorteios por dia',
      title: 'Escolha um número.',
      titleEnd: 'Ganhe na hora cheia.',
      lead: 'Uma nova rodada a cada hora, na hora cheia (UTC). Escolha qualquer número de 0 a {max}: logo depois que a hora termina, um número aleatório é sorteado, e o bilhete mais próximo dele leva 80% do pote. A taxa da casa sai do restante, e o que sobra passa para a hora seguinte.',
      how: {
        title: 'Quatro passos, um sorteio por hora',
        description:
          'As rodadas seguem o relógio UTC: uma nova abre no início de cada hora e é sorteada logo depois que ela termina.',
      },
      steps: {
        wallet: {
          title: 'Conecte uma carteira',
          description:
            'Solflare, Phantom, Backpack ou qualquer carteira compatível com o Wallet Standard. Sem conta, sem e-mail.',
          when: 'A qualquer hora',
        },
        number: {
          title: 'Escolha seu número',
          description:
            'Qualquer número de 0 a {max}. Cada número só pode estar em um bilhete por hora, então não demore.',
          when: 'Até o fim da hora',
        },
        pot: {
          title: 'Veja o pote crescer',
          description:
            'Cada bilhete soma seu preço ao pote, guardado pela própria conta da rodada na Solana. Ninguém mais pode movimentá-lo.',
          when: 'A hora toda',
        },
        win: {
          title: 'Ganhe na hora cheia',
          description:
            'Um número aleatório é sorteado, e o bilhete mais próximo dele leva 80% do pote. A taxa da casa sai do restante, e o que sobra passa para a hora seguinte.',
          when: 'Logo após o fim da hora',
        },
      },
      cta: {
        kicker: 'Sorteado a cada hora, na hora cheia',
        title: 'O pote desta hora está esperando',
        description: 'Escolha um número que ninguém pegou nesta hora. Boa sorte!',
      },
    },
    guess: {
      kicker: 'Adivinhe o número · sem prazo',
      title: 'Encontre o número.',
      titleEnd: 'Antes de todo mundo.',
      lead: 'Cada rodada funciona como se escondesse um número de 0 a {max}, desconhecido por todos, inclusive o operador. Cada palpite é um bilhete em um número que ninguém tentou ainda na rodada. A cada poucos segundos, os novos palpites são verificados: o que acertar o número leva 80% do pote, e uma nova rodada começa na hora.',
      how: {
        title: 'Quatro passos, sem prazo',
        description:
          'Uma rodada dura até que um palpite acerte o seu número. Aí abre a próxima rodada, com um novo número para encontrar.',
      },
      steps: {
        wallet: {
          title: 'Conecte uma carteira',
          description:
            'Solflare, Phantom, Backpack ou qualquer carteira compatível com o Wallet Standard. Sem conta, sem e-mail.',
          when: 'A qualquer hora',
        },
        guess: {
          title: 'Dê um palpite',
          description:
            'Qualquer número de 0 a {max} que ninguém tentou ainda na rodada. Cada palpite é um bilhete, e o preço dele vai para o pote.',
          when: 'A qualquer hora',
        },
        check: {
          title: 'Verificado em segundos',
          description:
            'A cada poucos segundos, os novos palpites são selados e verificados com o hash de um slot que ninguém podia conhecer de antemão. Um palpite que erra tira o seu número da rodada.',
          when: 'A cada poucos segundos',
        },
        win: {
          title: 'Acerte primeiro',
          description:
            'O palpite que acertar o número leva 80% do pote. A taxa da casa sai do restante, o que sobra passa adiante, e uma nova rodada começa na hora.',
          when: 'No momento em que é encontrado',
        },
      },
      cta: {
        kicker: 'Verificado a cada poucos segundos',
        title: 'O número ainda está por aí',
        description: 'Tente um número que ninguém tentou ainda. Boa sorte!',
      },
    },
    roulette: {
      kicker: 'Roleta · um giro a cada minuto',
      title: 'Escolha um número.',
      titleEnd: 'Ganhe a cada minuto.',
      lead: 'Uma nova rodada a cada minuto (UTC), numa roda com os números de 0 a 99. Aposte contra a casa em números, seções ou cores: segundos depois que o minuto termina, a bola para em um número aleatório, e a banca da casa paga a cada aposta que o cobre as suas odds, até 98 vezes o valor apostado em um único número. 1% de cada aposta faz crescer um jackpot que um giro vencedor pode acertar.',
      how: {
        title: 'Quatro passos, um giro por minuto',
        description:
          'As rodadas seguem o relógio UTC: uma nova abre no início de cada minuto e é sorteada segundos depois que ele termina.',
      },
      steps: {
        wallet: {
          title: 'Conecte uma carteira',
          description:
            'Solflare, Phantom, Backpack ou qualquer carteira compatível com o Wallet Standard. Sem conta, sem e-mail.',
          when: 'A qualquer hora',
        },
        number: {
          title: 'Escolha seus números',
          description:
            'Escolha uma ficha e toque em números, seções ou cores da roda, de 0 a 99. A mesa mostra quanto cada aposta paga.',
          when: 'Até o fim do minuto',
        },
        pot: {
          title: 'O jackpot cresce',
          description:
            'A banca da casa recebe cada aposta e reserva o que poderia pagar. 1% de cada aposta alimenta o jackpot.',
          when: 'O minuto todo',
        },
        win: {
          title: 'Ganhe quando a roda parar',
          description:
            'A bola para em um número aleatório, e cada aposta que o cobre recebe as suas odds. Um giro que paga um prêmio tem 1 chance em 1.440 de acertar o jackpot: as apostas vencedoras desse giro dividem 90% dele.',
          when: 'Segundos após o fim do minuto',
        },
      },
      cta: {
        kicker: 'Gira a cada minuto',
        title: 'A roda gira de novo em breve',
        description: 'Faça suas apostas antes que o minuto termine. Boa sorte!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Sorteio',
    pot: 'Pote de hoje',
    potHour: 'Pote desta hora',
    toDraw: 'até o sorteio · {day}',
    potMinute: 'Pote deste minuto',
    tickets: '{n} bilhete hoje | {n} bilhetes hoje',
    ticketsHour: '{n} bilhete nesta hora | {n} bilhetes nesta hora',
    ticketsMinute: '{n} bilhete neste minuto | {n} bilhetes neste minuto',
    guesses: '{n} palpite nesta rodada | {n} palpites nesta rodada',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Bilhetes',
    bets: 'Apostas',
    players: 'Jogadores',
    countries: 'Países',
    ticket: 'Bilhete',
    yourTickets: 'Seus bilhetes',
    yourBets: 'Suas apostas',
    winChance: 'Chance de ganhar',
    chance: 'Chance',
    todaysPot: 'Pote',
    waiting: 'Aguardando',
    numbersLeft: 'Números restantes',
    winners: 'Vencedores',
    averagePot: 'Pote médio',
    biggestPot: 'Maior pote',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: 'faltam {time}',
  },

  play: {
    description:
      'Escolha um número na loteria diária ou na horária, ou descubra o número escondido, e veja o pote crescer ao vivo na Solana.',
    testMoney: 'Você está jogando na Solana {cluster}: as fichas custam SOL de teste, sem valor real.',
    localFunds: 'Aponte sua carteira para {url} e depois abasteça-a com: {command}',
    phantomFunds:
      'No Phantom: Settings → Developer Settings → ative Testnet Mode → selecione {cluster}. Depois pegue SOL de teste grátis no faucet.',
    openFaucet: 'Abrir faucet',
    retry: 'Tentar de novo',
    rpcError: 'Não foi possível acessar o endpoint RPC da Solana ({reason})',
    fundHow: 'Obter SOL de teste',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Escolha um',
    title: 'Número',
    win: 'Ganhe',
    taken: 'Já escolhido nesta rodada',
    range: 'De 0 a {max}, um bilhete por número',
    pad: 'Teclado numérico',
    reset: 'Zerar',
    delete: 'Apagar o último dígito',
    dip: 'Surpresinha',
    searchCountry: 'Buscar um país',
    notSetUp: 'Este jogo ainda não está configurado nesta rede.',
    paused: 'A venda de bilhetes está pausada.',
    buy: 'Comprar o {number} por {price}',
    takenToday: 'O {number} já foi escolhido',
    outOfRange: 'Número fora do intervalo',
    loading: 'Carregando a rodada…',
    unavailable: 'Rodada indisponível',
    closing: 'Esta rodada está fechando',
    over: 'Esta rodada acabou',
    full: 'Esta rodada está cheia',
    keys: 'Teclas 0–9 digitam, ⌫ apaga, Enter compra.',
    best: 'Melhor lugar',
    bestHint: 'Escolhe o número livre com a maior fatia do sorteio agora',
    share: 'Chance de ganhar com o {number}',
    wins: 'Ganha se o sorteio cair entre {lo} e {hi}. Bilhetes comprados perto depois diminuem isso.',
    yourPick: 'Seu número',
    line: 'Toque ou arraste ao longo da linha para escolher um número',
  },

  batch: {
    one: 'Um número',
    many: 'Vários números',
    from: 'De',
    to: 'Até',
    count: 'Quantos',
    upTo: 'Até {n}',
    random: 'Aleatórios',
    spread: 'Espalhados',
    randomHint: 'Números livres escolhidos ao acaso no intervalo.',
    spreadHint:
      'Números livres espaçados por igual em todo o intervalo. O bilhete mais próximo ganha, então espaçá-los cobre mais da linha.',
    onlyFree: 'Só {n} número livre neste intervalo | Só {n} números livres neste intervalo',
    again: 'Escolher de novo',
    whole: 'Intervalo inteiro',
    picked: '{n} número escolhido | {n} números escolhidos',
    share: 'Chance de ganhar com estes',
    shareHint: 'A fatia deles na linha agora. Bilhetes comprados perto depois diminuem isso.',
    chance: 'Chance de um destes ser o número',
    none: 'Nenhum número livre para comprar',
    buy: 'Comprar {n} bilhete por {price} | Comprar {n} bilhetes por {price}',
    viaWallet:
      '{n} transação, com uma única aprovação na sua carteira. | {n} transações, com uma única aprovação na sua carteira.',
    buying: 'Comprando {n} bilhete | Comprando {n} bilhetes',
    bought: '{n} bilhete comprado | {n} bilhetes comprados',
    boughtSome: 'Você comprou {n} de {count} bilhetes: alguém pegou os outros números antes',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Inclui {carry} que vieram da rodada anterior',
    split: '80% para o vencedor · {fee} de taxa da casa · o resto para a próxima rodada',
    inPlay: 'Números em jogo',
    empty: 'Nenhum bilhete ainda',
    beFirst: 'Escolha o primeiro número desta rodada.',
    search: 'Buscar um número, carteira ou país',
    clearSearch: 'Limpar a busca',
    noMatch: 'Nada em jogo corresponde a “{query}”',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Jogos',
    title: 'Quatro jeitos de jogar',
    description:
      'Números de 0 a {max} nas loterias e no Adivinhe o número, e de 0 a 99 na roda da roleta. Nas loterias e no Adivinhe o número, o vencedor leva 80% do pote; a taxa da casa sai do restante, e o que sobra passa para a próxima rodada. A roleta paga odds fixas com a banca da casa e faz crescer um jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Mais três jeitos de jogar',
    discover: 'Descobrir',
    lottery: { short: 'Loteria' },
    poker: {
      name: 'Pôquer',
      short: 'Pôquer',
      description:
        'Mesas de torneio de Texas Hold’em na Solana: abra uma com seu próprio buy-in, blinds e prêmios, ou sente-se em uma. Os vencedores recebem em fichas.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack ao vivo entre dois lados de 1 a 3 jogadores: abra uma mesa ou ocupe um lugar pagando a entrada dela em fichas, e o lado que vencer suas mãos leva o pote. Qualquer pessoa pode assistir.',
    },
    baccarat: {
      name: 'Bacará',
      short: 'Bacará',
      description:
        'Bacará em mesas ao vivo de 1 a 4 lugares por lado: pague a entrada de uma mesa em fichas para se sentar com o Jogador ou com a Banca, um slot que ninguém pode conhecer distribui as cartas, e o lado vencedor divide o pote. Qualquer pessoa pode assistir.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Xadrez com um exército sorteado, um jogador contra outro: um rei, de uma a três damas e um curinga para cada, com relógio. O vencedor leva as duas entradas.',
    },
    roulette: {
      name: 'Roleta',
      short: 'Roleta',
      description:
        'Um giro a cada minuto numa roda de 100 números. Aposte contra a casa: um único número paga 98 vezes o valor apostado, e 1% de cada aposta faz crescer um jackpot.',
    },
    daily: {
      name: 'Loteria diária',
      short: 'Diária',
      description: 'Um sorteio todo dia depois da meia-noite UTC. Vence o bilhete mais próximo do número sorteado.',
    },
    hourly: {
      name: 'Loteria horária',
      short: 'Horária',
      description: 'Um sorteio a cada hora, na hora cheia (UTC). Vence o bilhete mais próximo do número sorteado.',
    },
    guess: {
      name: 'Adivinhe o número',
      short: 'Adivinhe',
      description:
        'Sem prazo. Os novos palpites são verificados a cada poucos segundos até que um acerte o número da rodada; aí começa uma nova rodada.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Até alguém acertar',
    odds: 'Cada verificação encontra o número com chance igual aos novos palpites divididos pelos {n} números ainda não tentados.',
    bought: 'O palpite {number} está valendo. Ele será verificado em poucos segundos.',
    sealing: 'Selando os últimos palpites da rodada {day}',
    checkNow: 'Verificar agora',
    checkHint:
      'Um bot verifica os novos palpites a cada poucos segundos. Qualquer pessoa pode rodar a verificação; ela custa taxas de rede.',
    missed: 'Não era o número: {numbers}',
    left: 'O número é um dos {n} números ainda não tentados.',
    foundByYou: 'Você acertou! O número era {number}',
    foundByOther: 'Outro jogador acertou o número',
    nextRound: 'Uma nova rodada com um novo número está à venda.',
    perGuess: 'Cada palpite: 1 em {n} na próxima verificação',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Façam suas apostas',
    noMoreBets: 'Apostas encerradas',
    lastBets: 'Últimas apostas',
    spinning: 'Girando…',
    landed: 'A bola parou no {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Adicionado às suas fichas.',
    paying: 'Adicionado às suas fichas quando a rodada for liquidada.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'A casa pagou {amount} às apostas vencedoras.',
    nobody: 'Nenhuma aposta ganhou neste giro.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Não foi desta vez.',
    table: 'Mesa de roleta, números de 0 a {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, paga {odds}',
    area: '{label}, paga {odds}',
    selected: '{stake} a apostar',
    yourWin: 'você ganha {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Um número paga',
    tapHint: 'Escolha uma ficha e toque na mesa.',
    hint: 'Escolha uma ficha e toque em números, em uma seção ou em uma cor: cada toque aposta a ficha uma vez em todos os números cobertos. Se a bola parar em um deles, a casa paga o valor apostado vezes 100 dividido pelos números cobertos, menos a vantagem dela de {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} a apostar',
    upTo: 'Ganha até',
    fine: 'Uma aposta paga as suas odds justas menos a vantagem da casa de {edge}, e {jackpot} dela alimenta o jackpot. Fichas de bônus ganham fichas de bônus.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Com {stake} aqui, você ganha {amount}',
    place: 'Apostar {price}',
    minimum: 'Aposta mínima: {price}',
    tooMany: 'Valores de aposta diferentes demais: use menos tamanhos de ficha',
    placing: 'Apostando {amount} na roleta',
    placed: 'Aposta feita: {amount}.',
    clear: 'Limpar',
    undo: 'Desfazer',
    repeat: 'Repetir a última aposta',
    double: 'Dobrar',
    neighbours: 'Vizinhos',
    neighboursHint:
      'Vizinhos: cada número que você toca também recebe uma ficha nos seus dois vizinhos de cada lado da roda, cinco fichas no total.',
    chips: 'Ficha',
    chip: 'Ficha de {amount}',
    custom: 'Outro valor (fichas)',
    customShort: 'Valor',
    noBets: 'Nenhuma aposta ainda neste minuto. Seja o primeiro.',
    connect: 'Conecte uma carteira para jogar. Suas apostas aparecem aqui.',
    yourNone: 'Suas apostas desta rodada aparecem aqui, número por número.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Ganha',
    numbers: '{n} número | {n} números',
    outside: 'Apostas externas',
    red: 'Vermelho',
    black: 'Preto',
    green: 'Verde',
    even: 'Par',
    odd: 'Ímpar',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Últimos giros',
    hot: 'Quentes',
    cold: '{n} números que não saíram no último giro | {n} números que não saíram nos últimos {spins} giros',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'A cada minuto',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Os giros em números',
      from: 'Do último giro | Dos últimos {n} giros',
      empty: 'Os números aparecem aqui depois que a bola parar algumas vezes.',
      hot: 'Onde mais parou',
      hotNone: 'Nenhum número saiu duas vezes ainda.',
      biggest: 'Maior prêmio',
      at: '{round}, número {number}',
      fair: 'Cada giro é sorteado por si só: os anteriores não mudam o próximo.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Sala',
      classic: 'Clássica',
      vegas: 'Las Vegas',
      macau: 'Macau',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} de cada aposta o alimenta. Um giro que paga um prêmio tem 1 chance em {odds} de acertá-lo: as apostas vencedoras desse giro dividem {share} dele, na proporção dos seus prêmios, e o resto fica.',
      odds: '1 chance em {odds} a cada giro vencedor de pagar {prize}',
      won: 'Inclui {amount} do jackpot',
      hit: 'Jackpot! As apostas vencedoras dividiram {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Banca da casa',
      rules:
        'A casa paga cada aposta vencedora com a sua banca, contada on-chain. Ela nunca deve mais de um décimo das suas fichas de uma vez: uma aposta que passaria disso é recusada.',
      room: 'Ainda pode cobrir {amount}',
      closed: 'A banca ainda não está aberta',
      bets: 'Neste minuto: {amount} apostados',
      short: 'A banca não pode cobrir esta aposta: aposte menos',
      upTo: 'A banca cobre até {amount} nesta aposta',
      none: 'A banca não pode cobrir mais nesta aposta neste minuto',
      straight: 'Alto demais para um número: a banca não pode cobri-lo aí',
    },
  },

  cards: {
    card: '{rank} de {suit}',
    down: 'Carta virada para baixo',
    ranks: {
      A: 'Ás',
      K: 'Rei',
      Q: 'Dama',
      J: 'Valete',
      T: 'Dez',
      '9': 'Nove',
      '8': 'Oito',
      '7': 'Sete',
      '6': 'Seis',
      '5': 'Cinco',
      '4': 'Quatro',
      '3': 'Três',
      '2': 'Dois',
    },
    suits: { s: 'espadas', h: 'copas', d: 'ouros', c: 'paus' },
  },

  poker: {
    table: 'Mesa de pôquer, Texas Hold’em',
    house: 'Casa',
    playHouse: 'Jogue contra a casa',
    houseHint:
      'A casa da S☉Lucky joga nesta mesa como qualquer jogador: decide pelas suas duas cartas e pela mesa, nunca pelas cartas dos outros.',
    tag: 'Texas Hold’em · mesas de torneio',
    intro:
      'Abra uma mesa com as suas próprias condições, ou sente-se em uma. Os buy-ins são o prêmio, pago em fichas aos vencedores quando a mesa termina.',
    you: 'Você',
    dealer: 'Dealer',
    board: 'Cartas comunitárias',
    pot: 'Pote',
    fold: 'Desistir',
    check: 'Passar',
    call: 'Pagar {chips}',
    raise: 'Aumentar',
    raiseTo: 'Aumentar para {chips}',
    betOf: 'Apostar {chips}',
    allIn: 'All-in',
    allInFor: 'All-in, {chips}',
    min: 'Mín.',
    halfPot: '½ pote',
    fullPot: 'Pote',
    amount: 'Valor, em fichas',
    sit: 'Sentar',
    sitAt: 'Sentar no lugar {n}',
    empty: 'Lugar livre',
    folded: 'Desistiu',
    away: 'Ausente',
    out: 'Eliminado',
    yourTurn: 'Sua vez',
    theirTurn: 'Vez de {name}',
    hand: 'Mão {n}',
    blinds: 'Blinds {sb}/{bb}',
    blindsUp: 'Os blinds dobram em {time}',
    lateEntry: 'Entrada tardia: restam {time}',
    lateClosed: 'Entrada tardia encerrada',
    waiting: 'Aguardando jogadores: a primeira mão é distribuída quando dois se sentarem.',
    starting: 'Primeira mão em {n} s',
    nextHand: 'A próxima mão já vem…',
    wins: '{name} ganha {chips}',
    winsWith: '{name} ganha {chips} com {hand}',
    hands: {
      high: 'carta alta',
      pair: 'um par',
      twoPair: 'dois pares',
      trips: 'uma trinca',
      straight: 'uma sequência',
      flush: 'um flush',
      fullHouse: 'um full house',
      quads: 'uma quadra',
      straightFlush: 'um straight flush',
    },
    over: 'A mesa terminou',
    place: '{n}. {name}',
    paying: 'Os prêmios estão a caminho dos vencedores…',
    back: 'Todas as mesas',
    gone: 'Esta mesa está fechada, ou nunca foi aberta.',
    loading: 'Lendo a mesa…',
    offline: 'Conectando à mesa…',
    signIn: 'Entre para jogar',
    signInHint: 'Entre com sua carteira para a mesa saber que este lugar é seu.',
    leave: 'Sair com meu buy-in',
    cancel: 'Fechar a mesa',
    moreChips: 'Comprar mais fichas',
    rules:
      'O servidor do site embaralha e distribui: nenhuma carta fica on-chain, nunca. A conta da mesa guarda todos os buy-ins e paga as colocações que o servidor informa; uma mesa não liquidada um dia depois de começar devolve todos os buy-ins por inteiro.',
    connect: 'Conecte uma carteira para jogar. Qualquer pessoa pode assistir.',
    notSetUp: 'O pôquer ainda não está aberto nesta rede.',
    paused: 'Novas mesas e buy-ins estão pausados.',
    lobby: {
      title: 'Mesas',
      empty: 'Ainda não há mesas. Abra a primeira.',
      open: 'Abrir uma mesa',
      players: '{n}/{seats} jogadores',
      buyIn: 'De {min} a {max}',
      buyInOne: '{min}',
      prize: 'Prêmio: {pot}',
      by: 'de {name}',
      statusOpen: 'Aberta',
      statusLate: 'Entrada tardia',
      statusPlaying: 'Em jogo',
      statusOver: 'Encerrada',
    },
    terms: {
      title: 'Abrir uma mesa',
      hint: 'Suas condições ficam fixas assim que a mesa abre.',
      seats: 'Lugares',
      minBuy: 'Buy-in mínimo (fichas)',
      maxBuy: 'Buy-in máximo (fichas)',
      buyHint: 'Pelo menos {min}.',
      smallBlind: 'Small blind (fichas)',
      smallBlindHint: 'O big blind é o dobro: {bb} fichas.',
      level: 'Os blinds dobram a cada (minutos)',
      levelHint: '0 mantém os blinds como estão.',
      late: 'Entrada tardia (minutos)',
      lateHint:
        'Depois da primeira mão, os jogadores ainda podem se sentar ou comprar mais fichas durante esse tempo. Depois, um jogador sem fichas é eliminado.',
      royalty: 'Seu royalty',
      royaltyHint: '{percent}% das fichas vendidas vão para você quando a mesa é paga. No máximo 30%.',
      winners: 'Colocações pagas',
      share: 'Colocação {n} (%)',
      sum: 'As parcelas devem somar 100%, com a da primeira colocação sendo a maior.',
      blindTooBig: 'O big blind não pode ser maior que o buy-in mínimo.',
      split: 'Das fichas vendidas: {fee}% casa, {royalty}% você, {prize}% prêmios.',
      submit: 'Abrir a mesa',
    },
    buy: {
      title: 'Comprar fichas',
      amount: 'Buy-in (fichas)',
      range: 'Entre {min} e {max}.',
      split: 'As fichas vendidas são o prêmio: {places}. A casa fica com {fee}%, o criador da mesa com {royalty}%.',
      placeShare: 'colocação {n} {percent}%',
      submit: 'Entrar com {amount}',
      closed: 'Esta mesa não vende mais fichas.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Espectadores',
      players: 'Jogadores',
      placeholder: 'Diga alguma coisa…',
      send: 'Enviar',
      empty: 'Nada foi dito ainda.',
      signIn: 'Entre para escrever.',
      playersOnly: 'Só os jogadores da mesa escrevem aqui.',
      page: 'Página do jogador',
      mute: 'Silenciar',
      unmute: 'Reativar',
      report: 'Denunciar esta linha',
      reported: 'Denúncia enviada ao operador.',
      reportFailed: 'Não foi possível enviar a denúncia.',
      muted: 'Silenciado',
    },
    history: {
      title: 'Mãos jogadas',
      empty: 'Ainda não terminou nenhuma mão.',
    },
    news: {
      sat: '{name} sentou-se',
      left: '{name} saiu da mesa',
      bust: '{name} está fora',
      blinds: 'Os blinds agora são {sb}/{bb}',
      over: 'A mesa terminou',
      paid: '{name} ganha {amount}',
      youPaid: 'Você ganhou {amount}',
      yourTurn: 'Sua vez na mesa de pôquer',
    },
    tx: {
      opening: 'Abrindo uma mesa',
      opened: 'Sua mesa está aberta',
      buying: 'Comprando fichas',
      bought: 'Fichas compradas',
      leaving: 'Saindo da mesa',
      left: 'Você saiu, seu buy-in voltou',
      cancelling: 'Fechando a mesa',
      cancelled: 'Mesa fechada',
    },
  },

  blackjack: {
    table: 'Mesa de blackjack',
    tag: 'Mesas ao vivo',
    intro:
      'Mesas que qualquer pessoa pode assistir. Ocupe um lugar livre pagando a entrada da mesa, desafie um jogador da sala ou abra a sua própria mesa.',
    rules:
      'O servidor do site embaralha e distribui: nenhuma carta fica on-chain, nunca. Dois lados de 1 a 3 jogadores e sem dealer, um baralho novo a cada mão. Em turnos, peça carta ou pare: o lado com a mão mais perto de 21 vence a mão, passar de 21 deixa você fora, um blackjack vence qualquer outro 21 e mãos iguais são jogadas de novo. {s} segundos por jogada; depois, você para. O primeiro lado a vencer as mãos da mesa leva o pote dela.',
    split:
      '{winners}% do pote vai para o lado vencedor, em partes iguais, {creator}% para quem abriu a mesa e {house}% para a casa. Uma mesa que não é paga em uma hora devolve todas as entradas.',
    you: 'Você',
    sideA: 'Lado A',
    sideB: 'Lado B',
    versus: '{a} contra {b}',
    hand: 'Mão {n}',
    firstTo: 'Vence quem chegar a {n}',
    pot: 'Pote {sol}',
    entry: 'Entrada {sol}',
    stood: 'Parou',
    bust: 'Estourou',
    empty: 'Lugar livre',
    sit: 'Sentar',
    sitAt: 'Sentar no lugar {n} por {sol}',
    waiting: 'Aguardando jogadores: {n} de {seats}',
    starting: 'Todos os lugares ocupados: distribuindo…',
    yourTurn: 'Sua vez',
    theirTurn: 'Vez de {name}',
    handWon: '{side} vence a mão',
    push: 'Empate: a mão é jogada de novo',
    over: '{side} vence a mesa',
    paying: 'Pagando os vencedores…',
    paid: '{sol} para cada vencedor',
    hit: 'Pedir',
    stand: 'Parar',
    rematch: 'Revanche',
    back: 'Todas as mesas',
    gone: 'Esta mesa não existe mais',
    loading: 'Carregando a mesa…',
    offline: 'Conectando à sala…',
    signIn: 'Entre para jogar',
    signInHint: 'Assine com sua carteira para a mesa saber que este lugar é seu. Nada é gasto.',
    connect: 'Conecte uma carteira para se sentar em uma mesa',
    pickSeat: 'Escolha um lugar livre para jogar',
    watching: 'Você está assistindo a esta mesa',
    leave: 'Sair com minha entrada',
    cancel: 'Fechar a mesa',
    notSetUp: 'O blackjack ainda não está aberto nesta rede.',
    paused: 'Os jogos estão pausados: nenhuma mesa pode abrir nem encher agora',
    lobby: {
      title: 'Mesas',
      empty: 'Nenhuma mesa aberta. Abra a primeira.',
      open: 'Abrir uma mesa',
      players: '{n}/{seats}',
      by: 'de {name}',
      statusOpen: 'Aberta',
      statusPlaying: 'Em jogo',
      statusOver: 'Encerrada',
    },
    floor: {
      title: 'O salão',
      watch: 'A mesa de {name}',
    },
    people: {
      title: 'Na sala',
      empty: 'Ninguém entrou aqui ainda',
      signIn: 'Entre para aparecer aqui',
      challenge: 'Desafiar',
      invite: 'Convidar',
    },
    open: {
      title: 'Abrir uma mesa',
      challenge: 'Desafiar {name}',
      hint: 'Você ocupa o primeiro lugar e paga a entrada com ele. Até a primeira mão, você pode sair com ela.',
      entry: 'Entrada (fichas)',
      entryHint: 'No mínimo {min}. Cada lugar paga.',
      format: 'Jogadores',
      target: 'Mãos para vencer',
      split:
        'Com todos os lugares ocupados, o pote é de {pot}: {each} para cada vencedor do seu lado, {other} no outro, {creator} para você pela mesa e {house} para a casa.',
      submit: 'Abrir e sentar por {sol}',
    },
    invite: {
      toast: '{name} convida você para uma mesa: {format}, entrada {sol}',
      join: 'Ver a mesa',
      sent: 'Convite enviado para {name}',
    },
    news: {
      sat: '{name} sentou-se',
      left: '{name} saiu da mesa',
      youWon: 'Você ganhou {sol}',
      yourTurn: 'Sua vez na mesa de blackjack',
    },
    tx: {
      opening: 'Abrindo a mesa',
      opened: 'Mesa aberta, você está sentado',
      joining: 'Ocupando o lugar',
      joined: 'Você está sentado',
      leaving: 'Saindo da mesa',
      left: 'Você saiu, sua entrada voltou',
      cancelling: 'Fechando a mesa',
      cancelled: 'Mesa fechada',
    },
  },

  queens: {
    challenge: 'Desafiar no Queens',
    challenging: 'Desafie {player}: escolha uma entrada e um relógio. A partida espera só por essa pessoa.',
    anyone: 'Jogar contra qualquer um',
    tag: 'Um contra um',
    board: 'Tabuleiro de Queens',
    light: 'claras',
    dark: 'escuras',
    squareEmpty: '{square}, vazia',
    squarePiece: '{square}, {piece} das {side}',
    squareTarget: '{square}, sua peça pode ir para cá',
    pieces: {
      king: 'rei',
      queen: 'dama',
      rook: 'torre',
      bishop: 'bispo',
      knight: 'cavalo',
      pawn: 'peão',
    },
    you: 'Você',
    winner: 'Vencedor',
    notSetUp: 'Queens ainda não está aberto nesta rede.',
    paused: 'Novas partidas estão pausadas. As partidas em andamento seguem até o fim.',
    connect: 'Conecte uma carteira para jogar. Qualquer pessoa pode assistir.',
    yours: 'Suas partidas',
    modes: 'Escolha uma entrada e um relógio',
    mode: '{amount} · {minutes} min',
    minutes: '{n} min para cada',
    someoneWaits: 'Um jogador está aguardando',
    openOne: 'Abrir uma partida',
    fee: 'O vencedor leva as duas entradas menos a taxa da casa de {percent}%. Um empate devolve cada entrada, sem taxa.',
    live: 'Em andamento',
    noLive: 'Nenhuma partida em andamento agora.',
    recent: 'Encerradas há pouco',
    noRecent: 'Nenhuma partida terminou na última hora.',
    howTitle: 'Como se joga',
    how: {
      deal: 'Cada jogador recebe um rei, de uma a três damas e um curinga: um cavalo, uma torre, um bispo, um peão ou nada. As peças começam em casas aleatórias das duas fileiras de cada jogador, sem nada atacado.',
      moves:
        'As peças se movem como no xadrez. Não há roque, nem en passant, nem avanço duplo do peão. Um peão que chega à última fileira vira dama.',
      first: 'Quem joga primeiro é sorteado, e o primeiro lance de uma partida não pode dar xeque.',
      win: 'Você vence por xeque-mate, quando o relógio do outro jogador se esgota ou quando ele abandona.',
      draw: 'Uma partida empata por afogamento, quando nenhum jogador tem mais dama, torre ou peão, quando os dois jogadores concordam, ou depois de 600 lances. Um relógio que se esgota contra um jogador sem dama, torre nem peão também é empate.',
      clock:
        'Cada jogador tem um, três ou cinco minutos para a partida inteira. Seu relógio corre enquanto é a sua vez. O primeiro começa dez segundos depois da distribuição, e os primeiros 0.8 segundos de cada lance não são contados.',
      pay: 'Os dois jogadores apostam a mesma entrada. O vencedor leva as duas entradas menos a taxa da casa. Um empate devolve cada entrada, sem taxa.',
      chain:
        'O programa na Solana distribui as peças a partir de um hash de bloco que ninguém conhece quando o segundo jogador entra, confere cada lance e os dois relógios, e paga. Uma partida fica on-chain por uma hora depois de terminar.',
    },
    invited: 'Um desafio espera por você',
    waiting: 'Aguardando um jogador…',
    dealing: 'Distribuindo…',
    inPlay: 'Lance {n}',
    drawn: 'Empate',
    wonBy: '{player} ganhou {amount}',
    reasons: {
      pending: 'Não terminou',
      checkmate: 'Xeque-mate',
      stalemate: 'Afogamento',
      material: 'Ninguém mais consegue dar mate',
      agreed: 'Empate por acordo',
      time: 'Tempo esgotado',
      resigned: 'Abandono',
      moveCap: 'Limite de lances atingido',
    },
    lobby: 'Todas as partidas',
    view3d: 'Tabuleiro 3D',
    viewFlat: 'Tabuleiro plano',
    gone: 'Não há partida aqui. Uma partida é fechada uma hora depois de terminar, e uma cancelada some na hora.',
    stakes: '{amount} cada · {pot} na partida',
    startsIn: 'O relógio começa em {n} s',
    yourMove: 'Sua vez',
    theirMove: 'Vez do adversário',
    check: 'Xeque',
    sending: 'Enviando sua jogada…',
    styles: {
      label: 'Peças e tabuleiro',
      pieces: 'Peças',
      board: 'Tabuleiro',
      marble: 'Mármore',
      casino: 'Cassino',
      simple: 'Simples',
      wood: 'Madeira',
      felt: 'Feltro',
    },
    youWon: 'Você ganhou {amount}',
    youLost: 'Você perdeu {amount}',
    cancel: 'Cancelar e recuperar a entrada',
    join: 'Entrar por {amount}',
    offerDraw: 'Propor empate',
    acceptDraw: 'Aceitar o empate',
    drawOffered: 'Empate proposto',
    drawOfferedYou: 'O outro jogador propõe empate. Fazer um lance recusa a proposta.',
    resign: 'Abandonar',
    resignSure: 'Abandonar e perder a partida',
    rematch: 'Revanche',
    acceptRematch: 'Aceitar a revanche',
    tx: {
      opening: 'Abrindo uma partida',
      opened: 'Partida aberta. Aguardando um jogador.',
      joining: 'Entrando na partida',
      joined: 'Você entrou. A distribuição vem em poucos segundos.',
      moving: 'Lance',
      offering: 'Proposta de empate',
      resigning: 'Abandono',
      cancelling: 'Cancelando a partida',
      lost: '{label}: não foi registrado. Tente de novo.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Mesas ao vivo',
    table: 'Mesa de bacará',
    player: 'Jogador',
    banker: 'Banca',
    /** Beside a hand’s total, for screen readers. */
    total: 'Total {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'Você',
    /** What a seat costs each hand. */
    entry: '{amount} por lugar',
    pot: 'Pote {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Mão {n} de {of}',
    roundOpen: 'Mão {n}',
    /** A table’s creator. */
    by: 'Mesa de {name}',
    back: 'Todas as mesas',
    playerWins: 'O Jogador vence',
    bankerWins: 'A Banca vence',
    tie: 'Empate',
    youWon: 'Você ganhou {amount}',
    youLost: 'Você perdeu {amount}',
    push: 'Empate: {amount} de volta para você',
    waiting: 'Aguardando jogadores',
    dealing: 'Os lugares estão pagos. As cartas chegam em poucos segundos.',
    deal: 'Distribuir as cartas',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Toque na sua carta para virá-la',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Sente-se com {side} por {amount}',
    freeSeat: 'Lugar livre',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Distribuir agora',
    startHint: 'Você pode distribuir quando cada lado tiver um jogador.',
    leave: 'Sair da mesa',
    cancel: 'Encerrar a mesa',
    nextHand: 'Ocupe um lugar para abrir a próxima mão.',
    over: 'Esta mesa já jogou suas mãos.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'O lado vencedor divide {prize}% do pote, quem criou a mesa fica com {royalty}% e a casa com {fee}%. Um empate devolve todas as entradas.',
    rules:
      'O próprio programa distribui cada mão, a partir do hash de um slot da Solana que ainda estava por vir quando a distribuição foi marcada: nenhum servidor vê as cartas antes. Valem as regras habituais de terceira carta do punto banco, e ganha a mão mais próxima de 9.',
    loading: 'Procurando a mesa…',
    offline: 'Sem conexão. A mesa volta com a conexão.',
    gone: 'Esta mesa está fechada.',
    connect: 'Conecte uma carteira para jogar.',
    notSetUp: 'O bacará ainda não está aberto nesta rede.',
    paused: 'Novas mesas e novos lugares estão pausados.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Mesas',
      empty: 'Nenhuma mesa aberta. Abra a primeira.',
      openOne: 'Abrir uma mesa',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'contra',
      open: 'Lugares à venda',
      dealing: 'Distribuindo',
      over: 'Jogada',
    },
    /** The form of a new table. */
    terms: {
      title: 'Abrir uma mesa',
      entry: 'Entrada de um lugar (fichas)',
      minEntry: 'Pelo menos {amount}',
      format: 'Lugares: Jogador contra Banca',
      playerSeats: 'Lugares do Jogador',
      bankerSeats: 'Lugares da Banca',
      rounds: 'Mãos',
      one: 'Uma mão',
      many: 'Várias',
      noLimit: 'Sem limite',
      seat: 'Seu lugar',
      hostOnly: 'Só hospedar',
      submit: 'Abrir a mesa',
      submitFor: 'Abrir e sentar por {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Na sala',
      empty: 'Ninguém entrou ainda.',
      invite: 'Convidar',
      invited: 'Convidado',
      signIn: 'Entre para aparecer aqui.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} convida você para uma mesa',
      terms: '{player} contra {banker}, {amount} por lugar',
      go: 'Ver a mesa',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Mãos jogadas',
      empty: 'Nenhuma mão ainda.',
    },
    phase: {
      seats: 'Lugares',
      deal: 'Distribuição',
      reveal: 'Revelação',
      result: 'Resultado',
    },
    tx: {
      opening: 'Abrindo uma mesa',
      opened: 'Sua mesa está aberta',
      joining: 'Ocupando um lugar',
      joined: 'Você está sentado',
      leaving: 'Saindo da mesa',
      left: 'Sua entrada voltou',
      starting: 'Iniciando a mão',
      started: 'As cartas chegam em poucos segundos',
      cancelling: 'Encerrando a mesa',
      cancelled: 'Mesa encerrada, as entradas voltaram',
      dealing: 'Distribuindo as cartas',
      dealt: 'As cartas estão na mesa',
    },
  },

  player: {
    page: 'Jogador',
    yourPage: 'Sua página',
    noProfile: 'Esta carteira ainda não tem perfil.',
    wins: 'Rodadas vencidas',
    noWins: 'Nenhuma vitória ainda.',
    bets: 'Últimas apostas',
    noBets: 'Nenhuma aposta para mostrar.',
    record: 'Histórico',
    latest: 'Últimas partidas',
    outcome: { w: 'Vitória', l: 'Derrota', d: 'Empate' },
  },

  share: {
    label: 'Compartilhar',
    copied: 'Link copiado',
  },

  leaderboard: {
    title: 'Classificação',
    description: 'Os jogadores que mais ganharam no S☉Lucky, nesta semana e desde sempre.',
    week: 'Nesta semana',
    all: 'Desde sempre',
    game: 'Jogo',
    allGames: 'Todos os jogos',
    record: 'Vitórias {w} · Derrotas {l} · Empates {d}',
    empty: 'Nenhuma partida contada ainda.',
    failed: 'Não foi possível carregar a classificação. Tente de novo em instantes.',
    counts:
      'Conta as partidas que o site vê terminar na Solana: uma rodada da loteria ou da roleta conta o vencedor, uma mesa ou uma partida de Queens conta cada jogador. As semanas começam na segunda-feira às 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Todo o site lê; jogadores com perfil escrevem.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Rodada {round}',
    winnerTakes: 'O vencedor leva {prize}',
    lastDraw: 'Último sorteio',
    closesIn: 'Fecha em',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Ainda sem bilhetes nesta rodada. Escolha um número para ter um.',
    connect: 'Conecte uma carteira para jogar. Seus bilhetes aparecem aqui.',
    missed: 'Errou',
    won: 'Ganhou',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Rodada {round} sorteada',
    number: 'Número vencedor',
    youWon: 'Você ganhou {amount}!',
    winner: 'O vencedor leva {amount}',
    see: 'Ver o sorteio',
    close: 'Fechar',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Histórico',
    total: 'Total',
    games: 'partida | partidas',
    spins: 'giro | giros',
    waiting: 'Aguardando o sorteio',
    settle: 'Liquidar',
    settleDay: 'Liquidar {day}',
    anyone:
      'Qualquer pessoa pode fechar, sortear e pagar uma rodada encerrada. Custa só as taxas de rede; o prêmio sempre vai para o vencedor.',
    winners: 'Vencedores',
    noWinners: 'Nenhum vencedor ainda',
    firstDraw: 'O primeiro vencedor aparece aqui.',
    chart: 'Pote por rodada',
    chartEmpty: 'Nenhuma rodada encerrada ainda.',
    chartLabel:
      'Pote de {n} rodada, a mais recente; a lista abaixo traz todos os valores. | Pote das últimas {n} rodadas; a lista abaixo traz todos os valores.',
  },

  status: {
    open: 'Aberta',
    toClose: 'Aguardando fechamento',
    toDraw: 'Aguardando sorteio',
    checking: 'Verificando palpites',
    unpaid: 'Sorteada, não paga',
    paid: 'Paga',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} desafia você no Queens',
    seeChallenge: 'Ver a partida',
    live: 'Ao vivo',
    connecting: 'Conectando',
    offline: 'Offline',
    atTable: '{n} na mesa',
    picking: '{n} escolhendo | {n} escolhendo',
    you: 'você',
    joined: 'entrou',
    now: 'agora',
    empty: 'A mesa está aberta. O próximo bilhete aparece aqui assim que chegar.',
    emptyBets: 'As apostas estão abertas. A próxima aparece aqui assim que chegar.',
    joinedOne: 'Um novo jogador entrou na mesa',
    joinedMany: '{n} novo jogador entrou na mesa | {n} novos jogadores entraram na mesa',
    hereNow: '{n} aqui agora',
    locked: '{who} garantiu o {number}',
    lockedMany: '{who} garantiu {n} números',
    potNow: 'O pote agora é de {pot} com {n} bilhete | O pote agora é de {pot} com {n} bilhetes',
    potBets: 'O pote agora é de {pot} com {n} aposta | O pote agora é de {pot} com {n} apostas',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} fez login',
    signup: '{who} acabou de entrar no S☉Lucky',
    won: '{who} ganhou {amount}',
    wonWith: '{game}, com o número {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Confirme na sua carteira…',
    cancel: 'Cancelar',
    otherWay: 'Tentar de outro jeito',
    abandoned: 'A página parou de esperar pela sua carteira. Se a carteira ainda mostrar o pedido, recuse-o nela.',
    done: '{label}: concluído',
    cancelled: '{label}: cancelado',
    failed: '{label}: falhou',
    view: 'Ver transação',
    buying: 'Comprando o número {number}',
    bought: 'O número {number} é seu. Boa sorte!',
    repin: 'Fixando de novo o slot do sorteio de {day}',
    closing: 'Fechando {day}',
    drawing: 'Sorteando {day}',
    paying: 'Pagando o vencedor de {day}',
    paid: '{amount} pagos ao vencedor de {day}',
    settleFailed: 'Não foi possível liquidar {day}',
    slowSlot: 'O cluster está demorando para chegar ao slot do sorteio. Tente de novo em um minuto.',
    noWinner: 'Não foi possível encontrar o bilhete vencedor.',
  },

  wallet: {
    connect: 'Conectar carteira',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Recomendada',
    title: 'Conecte uma carteira',
    description: 'Qualquer carteira da Solana compatível com o Wallet Standard funciona.',
    none: 'Nenhuma carteira da Solana foi encontrada neste navegador. Instale uma e depois recarregue a página:',
    phone:
      'Os navegadores do celular não têm extensões de carteira. Abra o S☉Lucky no app da sua carteira para conectar:',
    openIn: 'Abrir no {wallet}',
    getApp: 'Ainda não tem um app de carteira? Instale um e abra o S☉Lucky nele:',
    failed: 'Falha ao conectar {wallet}',
    noAccount:
      '{wallet} não compartilhou nenhuma conta Solana. Adicione ou selecione uma conta Solana em {wallet} e conecte de novo.',
    copied: 'Endereço copiado',
    balance: 'Saldo',
    ticketsLeft: '{n} bilhete restante | {n} bilhetes restantes',
    needMore: 'precisa de mais SOL para jogar',
    numbers: 'Seus números nesta rodada',
    copy: 'Copiar endereço',
    explorer: 'Explorador',
    play: 'Jogar',
    disconnect: 'Desconectar',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Puxe uma cadeira',
      signin: 'Que bom ver você de novo',
      edit: 'Seu perfil',
    },
    body: 'Escolha um nome, um rosto e uma bandeira. Todo mundo no S☉Lucky vê tudo isso quando você entra, aposta e ganha.',
    signinBody: 'Assine uma mensagem com sua carteira para entrar como {name} neste dispositivo.',
    name: 'Nome de usuário',
    namePlaceholder: 'pirata_sortudo',
    nameHint: 'De 3 a 15 letras, números ou _',
    nameTaken: 'Alguém já tem esse nome.',
    reroll: 'Outro rosto',
    upload: 'Enviar',
    badImage: 'Não foi possível usar essa imagem. Tente outra.',
    flag: 'Sua bandeira',
    adult: 'Tenho 18 anos ou mais',
    signNote:
      'Sua carteira pede que você assine uma mensagem: sem transação, sem taxa. Assim sua sessão fica ativa neste dispositivo por 30 dias.',
    join: 'Assinar e entrar',
    signIn: 'Entrar',
    save: 'Salvar',
    later: 'Agora não',
    minting: 'Cunhando {name}',
    mintNote:
      'Primeiro sua carteira aprova uma transação que cunha este nome de usuário para ela na Solana: você paga o aluguel da conta e a taxa da rede.',
    failed: 'Seu perfil não foi salvo',
    /** In the wallet menu. */
    edit: 'Editar perfil',
    create: 'Criar um perfil',
  },

  round: {
    title: 'Rodada {day}',
    back: 'Voltar ao jogo',
    notDate:
      'Isto não é uma rodada deste jogo. As rodadas diárias são nomeadas YYYY-MM-DD, as horárias YYYY-MM-DDTHH, as da roleta YYYY-MM-DDTHH:MM e as do Adivinhe o número pelo número delas.',
    pruned: 'Esta rodada não está mais on-chain',
    prunedHint:
      'A conta de uma rodada da roleta é fechada uma hora depois que a rodada termina, e o aluguel dela volta para o caixa; uma rodada em que ninguém jogou nunca teve conta. O sorteio dela continua no histórico de transações do programa.',
    kicker: 'Rodada',
    nobody: 'Ninguém jogou nesta rodada',
    beFirst: 'Compre o primeiro bilhete desta rodada.',
    onlyExists: 'Uma rodada só passa a existir quando o primeiro bilhete dela é vendido.',
    pot: 'Pote',
    usd: '{usd} na cotação de hoje',
    winner: 'Vencedor',
    won: 'Ganhou {payout} · taxa {fee}',
    unpaid: 'Ainda não pago',
    anyone: 'Qualquer pessoa pode concluir esta rodada. Custa só as taxas de rede.',
    settle: 'Liquidar esta rodada',
    sold: 'Bilhetes vendidos',
    price: 'Preço do bilhete',
    minBet: 'Aposta mínima',
    fee: 'Taxa da casa',
    slot: 'Slot fixado',
    check: 'Conferir o sorteio',
    formula: 'aleatoriedade = sha256(entropia ‖ hash do slot ‖ slot do sorteio ‖ endereço da rodada)',
    recompute: 'Recalcular no meu navegador',
    entropy: 'Entropia (cada compra, hasheada em ordem)',
    slotHash: 'Hash do slot {slot} (lido pelo programa na sysvar SlotHashes)',
    randomness: 'Aleatoriedade',
    winning: 'Bilhete vencedor',
    winningFormula: 'primeiros 8 bytes como u64 mod {count} = {drawn}; o bilhete mais próximo tem o {number}',
    winningFormulaRoulette: 'primeiros 8 bytes como u64 mod {count} = {drawn}; a bola parou no {number}',
    ball: 'A bola parou no',
    guessFormula:
      'primeiros 8 bytes como u64 mod {left} (números ainda não tentados) = {r}, abaixo de {batch} (palpites na verificação): a compra #{index} acertou o número',
    ok: 'O sorteio confere.',
    mismatch: 'Divergência: o resultado gravado não confere com as entradas.',
    got: 'Seu navegador obteve {hash}… e o número {number}.',
    tickets: 'Bilhetes',
    ticketsHint: 'Bilhetes fechados pelos donos depois do pagamento não aparecem mais aqui; a rodada mantém os totais.',
    noTickets: 'Não restam bilhetes abertos nesta rodada.',
    account: 'Conta da rodada {address} · {day}',
  },

  country: {
    private: 'Pirata',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Erro {code}',
    title: 'Nada de sorte aqui',
    body: 'Nosso gato da sorte acenou e acenou, mas esta página nunca apareceu.',
    brokenTitle: 'Algo quebrou',
    brokenBody: 'O gato da sorte derrubou alguma coisa da mesa. Tente de novo daqui a pouco.',
    home: 'Voltar ao início',
    retry: 'Tentar de novo',
    pet: 'Fazer carinho no gato da sorte',
    quips: {
      look: 'Miau? Olhei embaixo de cada moeda. Nada.',
      wheel: 'O {code} nem está na roleta. Ela vai só até 99.',
      wave: 'Eu aceno para dar sorte, não para achar páginas perdidas.',
      fetch: 'Eu buscaria para você, mas só busco moedas.',
      bag: 'Também não está no meu saquinho da sorte.',
      again: 'Faça carinho de novo. Não vai trazer a página de volta, mas é gostoso.',
      jackpot: 'Jackpot! De carinho, infelizmente. A página continua sumida.',
    },
  },

  errors: {
    rejected: 'Você cancelou a solicitação na sua carteira.',
    taken: 'Alguém já tem este número nesta rodada. Escolha outro.',
    funds: 'Não há SOL suficiente na carteira.',
    noSol: 'Esta carteira ainda não tem SOL nesta rede. Adicione um pouco e tente de novo.',
    wrongCluster: 'Sua carteira enviou a transação para outra rede. Mude para {network} e tente de novo.',
    notSetUp: 'Este jogo ainda não está configurado nesta rede.',
    outdated: 'O app está desatualizado. Recarregue a página e tente de novo.',
    expired:
      'A transação expirou antes de ser confirmada. Verifique a atividade da sua carteira antes de tentar de novo.',
    walletFailed:
      'Sua carteira informou “Unexpected error” e não assinou. Feche a janela dela, bloqueie e desbloqueie a carteira ou reinicie a extensão, depois tente de novo.',
    walletNetwork:
      'Confira se a sua carteira está na {network} (no Phantom: Settings → Developer Settings → Testnet Mode) ou tente outra carteira.',
    rateLimited: 'O endpoint RPC está limitando as requisições (HTTP 429). Espere um minuto e tente de novo.',
    rpcHttp: 'O endpoint RPC respondeu com o erro HTTP {status}.',
    unknown: 'Algo deu errado.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Só a autoridade pode fazer isso.',
      invalidTicketPrice: 'O preço do bilhete deve ser de pelo menos 10 fichas.',
      feeTooHigh: 'A taxa está acima do limite de 20%.',
      invalidMaxNumber: 'O maior número deve ser maior que zero.',
      paused: 'A venda de bilhetes está pausada.',
      wrongRound: 'Só é possível comprar bilhetes para a rodada à venda.',
      numberOutOfRange: 'O número está fora do intervalo.',
      invalidCountry: 'O país deve ser um código ISO 3166-1 alpha-2 em maiúsculas.',
      roundNotOpen: 'A rodada não está aberta.',
      roundNotOver: 'A rodada ainda não terminou.',
      roundAlreadyDrawn: 'A rodada já foi sorteada.',
      drawStillPossible: 'O slot fixado ainda pode ser sorteado.',
      roundNotClosed: 'A rodada não está fechada.',
      targetSlotNotReached: 'O slot fixado ainda não foi alcançado.',
      randomnessUnavailable:
        'O hash do slot fixado ainda não pode ser lido; tente de novo em instantes, ou feche a rodada outra vez depois que ele expirar.',
      roundNotDrawn: 'A rodada não foi sorteada.',
      notWinningTicket: 'Este não é o bilhete vencedor.',
      roundNotSettled: 'A rodada não foi liquidada.',
      overflow: 'Overflow aritmético.',
      priceChanged: 'O preço do bilhete é maior do que o preço que você aceitou.',
      roundFull: 'Esta rodada já vendeu todos os bilhetes que comporta.',
      nothingToCheck: 'Não há novos palpites para verificar.',
      batchSealed: 'Os últimos palpites estão sendo verificados; tente de novo em alguns segundos.',
      invalidGame: 'Jogo desconhecido.',
      ticketsMismatch: 'Informe uma conta de bilhete para cada número, e pelo menos um número.',
      wrongTicketAccount: 'Uma conta de bilhete não corresponde ao seu número.',
      allTaken: 'Todos os números já tinham sido escolhidos. Escolha outros.',
      notSessionKey: 'A chave deste navegador não pode jogar estas fichas: aprove-a de novo com a sua carteira.',
      sessionExpired:
        'A permissão deste navegador para jogar suas fichas terminou: sua carteira a renova na sua próxima jogada.',
      invalidSessionExpiry: 'Um navegador pode jogar suas fichas por no máximo 30 dias.',
      notPrunable: 'Só rodadas da roleta podem ser removidas.',
      pruneTooEarly: 'Uma rodada fica on-chain por uma hora depois que termina.',
      invalidBet: 'Uma aposta precisa de números de 0 a 99 e de um valor em cada um.',
      betTooLow: 'A aposta está abaixo do mínimo da mesa.',
      notWinningBet: 'Esta não é uma aposta vencedora.',
      betWon: 'Esta aposta venceu: ela é paga, não fechada.',
      stakeTooLow: 'A aposta está abaixo do mínimo da mesa.',
      tableNotOpen: 'Esta mesa não está mais aberta.',
      seatTaken: 'Esse lugar acabou de ser ocupado. Escolhe outro.',
      tableStarted: 'A mesa já começou: os seus lugares estão fechados.',
      alreadySeated: 'Já estás sentado nesta mesa.',
      tableNotJoined: 'Esta mesa não está aguardando a distribuição.',
      tableNotDealt: 'As cartas desta mesa ainda não foram distribuídas.',
      ownTable: 'Você não pode entrar na sua própria mesa.',
      tableChanged: 'A mesa mudou: a aposta ou o lado não são os que você aceitou.',
      tableCloseTooEarly: 'Uma mesa fica on-chain por uma hora depois da distribuição.',
      invalidMode: 'Essa entrada ou esse relógio não existe.',
      matchNotWaiting: 'Esta partida não está mais aguardando um jogador.',
      matchExpired: 'Ninguém manteve esta partida em espera. A entrada volta para o jogador que a abriu.',
      matchStillWaiting: 'Esta partida ainda está aguardando um jogador.',
      matchChanged: 'A partida mudou: a entrada, a taxa ou o relógio não são os que você aceitou.',
      ownMatch: 'Você não pode jogar contra si mesmo.',
      notInvited: 'Esta partida está reservada para outro jogador.',
      matchNotDealing: 'Esta partida não está aguardando a distribuição.',
      matchNotPlaying: 'Esta partida não está em andamento.',
      notInMatch: 'Você não joga nesta partida.',
      notYourTurn: 'Não é a sua vez.',
      staleMove: 'O tabuleiro já tinha mudado quando isto chegou.',
      illegalMove: 'Esse lance não é permitido.',
      outOfTime: 'Seu relógio se esgotou.',
      clockRunning: 'O relógio ainda não se esgotou.',
      matchNotOver: 'Esta partida não terminou.',
      matchNotSettled: 'Esta partida ainda não foi paga.',
      matchCloseTooEarly: 'Uma partida fica on-chain por uma hora depois de terminar.',

      notEnoughChips: 'Fichas insuficientes: compre mais no caixa.',
      wrongPurse: 'Estas fichas pertencem a outro jogador.',
      cashierLow: 'O caixa não pode pagar isso agora. Tente um valor menor, ou tente de novo mais tarde.',
      chestNotOnSale: 'Esse baú não está à venda agora.',
      badPrice: 'Esse não é o preço SOL/USD da Pyth.',
      priceStale: 'O preço do SOL está antigo demais: tente de novo em alguns segundos.',
      priceUncertain: 'O preço do SOL está incerto demais agora: tente de novo daqui a pouco.',
    },
  },

  legal: {
    kicker: 'Jurídico',
    updated: 'Última atualização: {date}',
    onThisPage: 'Nesta página',
    others: 'Outros documentos legais',
    translated: 'Esta página é uma tradução do original em inglês. Se houver divergência, vale a versão em inglês.',
    readEnglish: 'Ler em inglês',
    repository: 'repositório do código-fonte',

    pages: {
      notice: {
        label: 'Aviso legal',
        description: 'Quem opera o S☉Lucky, como falar com a gente e os documentos que se aplicam.',
      },
      terms: {
        label: 'Termos de Serviço',
        description: 'As regras para usar o site e jogar, e o que o programa promete e o que não promete.',
      },
      privacy: {
        label: 'Política de Privacidade',
        description: 'O que é público na Solana, o que nossos servidores veem e o que nunca coletamos.',
      },
      cookies: {
        label: 'Cookies e armazenamento',
        description: 'Sem cookies, sem rastreadores: as configurações que o app guarda no seu navegador.',
      },
      play: {
        label: 'Jogo responsável',
        description: 'Como funcionam as chances e onde buscar ajuda se jogar deixar de ser divertido.',
      },
    },

    notice: {
      description: 'Quem opera o S☉Lucky, como falar com a gente e os documentos que se aplicam quando você o usa.',
      operator: {
        title: 'Quem opera o S☉Lucky',
        body: 'O S☉Lucky é criado e operado pela {operator}. Você pode falar com a gente pelo e-mail {email} e saber mais sobre nós em {site}.',
      },
      software: {
        title: 'O programa e o site',
        intro: 'O S☉Lucky tem duas partes:',
        program:
          '{name}, um programa da Solana que vende os bilhetes, guarda o pote de cada dia e paga o vencedor. Este site usa o programa em {address} na Solana {cluster}. Qualquer pessoa pode usá-lo diretamente, sem este site.',
        programName: 'O programa',
        site: '{name}, que mostra os dados públicos do programa e ajuda você a enviar transações da sua própria carteira, ou da chave que a sua carteira o deixa guardar no seu navegador para jogar suas fichas. Nossos servidores nunca guardam suas chaves nem o seu SOL.',
        siteName: 'Este site',
      },
      documents: {
        title: 'Documentos',
        intro: 'Usar o site significa aceitar estes documentos:',
      },
      security: {
        title: 'Como relatar um problema de segurança',
        body: 'Por favor, não abra uma issue pública. Envie um e-mail para {email} com o assunto {subject}, e nunca faça testes com os fundos de outros jogadores: use a devnet ou um validador local. A política de segurança, {file} no {repository}, explica o que incluir e o que está no escopo.',
      },
      license: {
        title: 'Licença de código aberto',
        body: 'O programa, o app e os scripts do operador são de código aberto sob a Licença MIT ({file} no {repository}), © {years} {operator}. A licença cobre o código; os {terms} cobrem o uso deste site.',
      },
    },

    terms: {
      description: 'As regras para usar o S☉Lucky, e o que o programa dele promete e o que não promete.',
      agreement: {
        title: 'Estes termos',
        p1: 'Estes termos se aplicam quando você usa o site e o app do S☉Lucky, operados pela {operator} (“nós”). Ao usá-los, você os aceita, junto com a {privacy} e a página {cookies}. Se você não os aceitar, não use o site.',
        p2: 'O jogo em si é um programa da Solana: software de código aberto que roda na rede Solana, não nos nossos servidores. O site é uma forma de usá-lo; qualquer pessoa também pode usar o programa diretamente.',
      },
      eligibility: {
        title: 'Quem pode jogar',
        age: 'Você precisa ter 18 anos ou mais.',
        legal:
          'Você só pode jogar onde loterias e jogos de azar online forem legais para você. Verificar isso é responsabilidade sua; nós não verificamos onde você está.',
        own: 'Não jogue por outra pessoa, nem com SOL que não seja seu.',
      },
      money: {
        title: 'SOL de teste e SOL real',
        test: 'Este site roda na {cluster}. As fichas custam SOL de teste, que é gratuito em um faucet e não tem valor: ele não pode ser trocado por dinheiro real, assim como as fichas e nada do que você ganhar com elas.',
        real: 'Este site roda na {cluster}. As fichas custam SOL real e são vendidas de volta por SOL real.',
      },
      rounds: {
        title: 'Como funciona uma rodada',
        intro: 'O programa impõe estas regras; o site só as mostra:',
        day: 'O S☉Lucky tem quatro jogos. Na roleta, há uma rodada por minuto UTC; na loteria diária, uma por dia UTC, das 00:00 UTC até a meia-noite seguinte; na loteria horária, uma por hora UTC. No Adivinhe o número, uma rodada não tem horário de término: ela dura até que um palpite acerte o número dela.',
        number:
          'Um bilhete é um número, de 0 até o maior número definido na configuração do programa, ou de 0 a 99 na roleta. Cada número só pode estar em um bilhete por rodada.',
        price:
          'Cada jogo tem seu próprio preço de bilhete e sua própria taxa da casa. Eles são copiados, junto com o maior número, quando uma rodada abre, e ficam fixos durante essa rodada. A taxa nunca pode passar de 20% do pote. Ao comprar, você nunca paga mais do que o preço que lhe foi mostrado.',
        pot: 'O preço de cada bilhete vai para o pote da rodada, contado em fichas na própria conta da rodada na Solana. Nas loterias, um número aleatório de 0 até o maior número é sorteado e vence o bilhete mais próximo dele; em caso de empate, vence o número menor. Na roleta, os jogadores apostam contra a banca do operador os valores que escolhem nos números de 0 a 99; um número aleatório de 0 a 99 é sorteado, e cada aposta que o cobre ganha o valor apostado vezes 100 dividido pelos números que cobre, menos a vantagem da casa definida na conta do jogo, arredondado para baixo. A banca não aceita nenhuma aposta que faria o que ela pode dever passar de um décimo das suas fichas. 1% de cada aposta vai para o jackpot da roleta. No Adivinhe o número, os novos palpites são verificados em lotes: um lote contém o número com chance igual aos palpites dele divididos pelos números ainda não tentados, a mesma chance de um número escondido na abertura da rodada.',
        draw: 'Depois que uma rodada de loteria termina, ou assim que novos palpites aguardam uma verificação, qualquer pessoa pode fechar a rodada, sorteá-la e pagá-la. O dono do bilhete vencedor recebe 80% do pote, a casa fica com a taxa dela, e o resto fica no programa para ser sorteado na próxima rodada do jogo. Na roleta, a banca paga a cada aposta vencedora o seu prêmio, na mesma proporção de fichas de bônus que o valor apostado, e fica com as apostas perdedoras. Um sorteio da roleta que paga um prêmio acerta o jackpot com uma chance em 1.440; as apostas vencedoras de um sorteio que o acerta dividem 90% do jackpot na proporção dos seus prêmios, e 10% ficam nele.',
        rent: 'O caixa recebe de volta o aluguel das contas dos jogos quando elas são fechadas: bilhetes e apostas depois que a rodada deles é paga, uma rodada da roleta uma hora depois que termina. A conta de uma rodada de loteria fica na Solana para sempre, como registro público da rodada.',
        queens:
          'Queens é jogado entre dois jogadores, não em rodadas. Os dois apostam a mesma entrada em fichas, guardada pela conta da própria partida na Solana. O programa sorteia para cada jogador um rei, de uma a três damas e um curinga a partir de um hash de bloco que ninguém conhece quando o segundo jogador entra, confere cada lance e os dois relógios, e paga: o vencedor recebe as duas entradas menos a taxa da casa, e um empate devolve cada entrada, sem taxa. O jogador cujo relógio se esgota perde, a menos que o outro jogador não tenha mais dama, torre nem peão, o que é um empate. Uma partida em que ninguém entrou devolve a entrada ao jogador que a abriu.',
      },
      wallet: {
        title: 'Sua carteira e suas transações',
        own: 'Você joga com a sua própria carteira. Nunca guardamos suas chaves. Suas fichas são guardadas pelo programa para a sua carteira: só a sua carteira pode comprá-las ou vendê-las, e nós não podemos movimentá-las.',
        sign: 'É você quem assina cada transação, ou a chave que a sua carteira deixa o seu navegador guardar, e é você quem paga as taxas de rede da Solana. Transações confirmadas são definitivas: não podemos cancelá-las, revertê-las nem reembolsá-las.',
        public:
          'O número de um bilhete, o endereço do dono dele e a bandeira de país que você escolher para ele ficam públicos na Solana para sempre. A {privacy} explica o que isso significa.',
        keys: 'Guarde bem as chaves da sua carteira. Ninguém, nem mesmo nós, pode recuperá-las para você.',
      },
      operator: {
        title: 'O que o operador pode e não pode fazer',
        intro: 'A configuração do programa tem uma autoridade, que pode:',
        price:
          'alterar o preço do bilhete de cada jogo (no mínimo 10 fichas) e a taxa da casa dele (no máximo 20%), com efeito a partir da próxima rodada desse jogo que abrir;',
        pause:
          'pausar e retomar novas rodadas e a venda de baús. Uma pausa impede que novas rodadas abram e que baús sejam vendidos: uma rodada já à venda continua vendendo até terminar, toda rodada ainda pode ser sorteada e paga, e as fichas ainda podem ser vendidas de volta;',
        other: 'alterar a tesouraria, o maior número e a própria autoridade.',
        cannot:
          'O código do programa não permite que a autoridade, ou qualquer outra pessoa, tire fichas do pote de uma rodada ou as credite em outro lugar que não sejam os vencedores dela, a taxa da casa, a banca da casa e a próxima rodada ou o jackpot do jogo, fique com mais do que a taxa, movimente as fichas de um jogador ou cobre de um comprador mais do que o preço que lhe foi mostrado.',
        upgrade:
          'O programa é atualizável: quem detém a autoridade de atualização dele poderia implantar um código diferente, então você está confiando em quem a detém até que o programa se torne imutável ou seja entregue a uma multisig. O código-fonte de cada versão é público, e um programa implantado pode ser conferido com ele, como explica a seção “Verifiable builds” do README.',

        cashier:
          'escolher os baús à venda, e transferir SOL do caixa para a tesouraria. Nada on-chain limita isso ao SOL de que as fichas em jogo não precisam, então a venda de fichas de volta depende de o operador manter o caixa abastecido;',
      },
      risks: {
        title: 'Riscos',
        intro: 'Ao jogar, você aceita que:',
        bugs: 'softwares podem ter bugs, inclusive o programa, o app e a sua carteira, e um bug pode fazer você perder suas fichas ou seu SOL;',
        network:
          'a Solana ou o endpoint RPC que o site usa podem ficar lentos, congestionados ou fora do ar, e uma transação pode falhar ou chegar depois que uma rodada fechar;',
        draw: 'o sorteio usa o hash de um slot da Solana que ninguém conhece quando uma rodada fecha ou um lote de palpites é selado. Os jogadores não conseguem prevê-lo, mas o validador que produz esse slot poderia enviesá-lo, e quem fecha uma rodada poderia segurar um sorteio desfavorável até que esse slot não possa mais ser lido. Não é um oráculo de aleatoriedade verificável;',
        site: 'o site pode ficar indisponível a qualquer momento. O programa, e os seus bilhetes, continuam funcionando sem ele;',
        law: 'as leis sobre loterias e criptoativos variam entre países e podem mudar.',
      },
      use: {
        title: 'Usar o site de forma justa',
        body: 'Não ataque nem sobrecarregue o site ou os servidores dele, não tente contornar os limites deles, não interfira com outros jogadores e não use o site para infringir a lei. Podemos bloquear o acesso de quem fizer isso.',
      },
      liability: {
        title: 'Sem garantia',
        body: 'O site e o programa são fornecidos “no estado em que se encontram”, sem nenhuma garantia. Na medida permitida por lei, não nos responsabilizamos por nenhuma perda decorrente do uso deles, incluindo bilhetes perdidos, transações que falharam ou atrasaram, bugs, problemas de rede ou um sorteio que você considere injusto. Nada nestes termos limita uma responsabilidade que a lei não nos permite limitar.',
      },
      openSource: {
        title: 'Código aberto',
        body: 'O programa, o app e os scripts do operador são de código aberto sob a Licença MIT: veja o {repository}. Essa licença cobre o código; estes termos cobrem o uso deste site.',
      },
      changes: {
        title: 'Alterações',
        body: 'Podemos atualizar estes termos. A data no topo mostra a última alteração, e a versão mostrada aqui vale a partir dessa data.',
      },
      contact: {
        title: 'Contato',
        body: 'Dúvidas sobre estes termos: {email}.',
      },

      chips: {
        title: 'Fichas',
        value:
          'Todos os jogos são jogados em fichas, contadas em uma conta que o programa mantém para a sua carteira. 100 fichas valem um dólar americano: um baú tem preço em dólares e é pago em SOL pelo preço SOL/USD da Pyth, tomado no limite inferior do intervalo de confiança dele. O programa recusa um preço com mais de dois minutos ou com incerteza maior que 2%.',
        bonus:
          'Os baús maiores vêm com fichas de bônus: 10% do baú de 1.000, 20% do de 10.000, 30% do de 100.000, 40% do de 1.000.000 e 50% do de 10.000.000, que só fica à venda quando o operador o abre. As fichas de bônus são gastas antes das suas outras fichas na roleta e nas loterias, não podem ser apostadas nas mesas nem em Queens, e não podem ser vendidas. Um pote com fichas de bônus paga aos vencedores bônus na mesma proporção, arredondado para cima.',
        sell: 'Você pode vender fichas de volta a qualquer momento, mesmo com os jogos pausados, por SOL pelo preço da Pyth tomado no limite superior do intervalo de confiança dele, menos a taxa de 10% do caixa, desde que o caixa tenha SOL suficiente para pagar.',
        key: 'Sua carteira pode deixar uma chave guardada no seu navegador jogar suas fichas por até 30 dias, para que as jogadas não peçam confirmação na carteira, e dá a essa chave um pouco de SOL para as taxas de rede. A chave só pode apostar suas fichas nos jogos: comprar e vender fichas sempre exige a sua carteira.',
        rent: 'Sua primeira compra paga o aluguel da conta que guarda suas fichas. O caixa paga o aluguel de todas as outras contas que os jogos abrem.',
      },
    },

    privacy: {
      description: 'O que é público na Solana, o que nossos servidores veem e o que nunca coletamos.',
      summary: {
        title: 'Em resumo',
        account: 'Não há conta, e-mail nem cadastro. Você joga com uma carteira.',
        cookies: 'O site não grava cookies e não carrega ferramentas de análise, anúncios nem rastreadores.',
        database: 'Guardamos apenas o que esta página lista, e não vendemos nem compartilhamos dados sobre você.',
        public:
          'Seus bilhetes são públicos na Solana, por design: é isso que permite que qualquer pessoa confira o jogo.',
        controller: 'A {operator} opera o site e é responsável pelos dados que ele trata.',
      },
      onChain: {
        title: 'O que é público na Solana',
        intro: 'Quando você compra um bilhete, a transação e a conta do bilhete registram, publicamente:',
        address: 'o endereço da sua carteira e as transações que ela assina;',
        number: 'o número que você escolheu, a rodada e o horário da compra;',
        flag: 'a bandeira de país que você escolheu para o bilhete, ou nenhuma, se você mantiver a bandeira 🏴‍☠️ Pirata.',
        ledger:
          'Quando uma rodada é sorteada, a conta dela também registra o endereço do vencedor, o número vencedor e a bandeira dele, e o valor pago. Suas fichas são contadas em uma conta cujo endereço vem do endereço da sua carteira, então qualquer pessoa pode ver quantas você tem. A Solana é um registro público: qualquer pessoa pode ler esses dados, muita gente guarda cópias deles e eles ficam lá para sempre. Fechar um bilhete apaga a conta dele, mas as transações que o criaram e o fecharam continuam no registro. Nem nós nem ninguém pode alterá-lo ou apagá-lo.',
        link: 'Um endereço de carteira não é o seu nome, mas pode ser ligado a você, por exemplo por meio de uma exchange que você usou. Use uma carteira separada se quiser manter o seu jogo separado do resto da sua atividade.',
      },
      servers: {
        title: 'O que nossos servidores veem',
        visit: 'Cada visita',
        visitBody:
          'O site é hospedado na Cloudflare. Como qualquer site, ele recebe seu endereço IP, o user agent do seu navegador e as páginas que você solicita, para entregá-las e proteger o site contra abusos. A Cloudflare mantém logs operacionais por tempo limitado, conforme a sua {policy}. Só os usamos para manter o site funcionando e corrigi-lo.',
        policy: 'própria política de privacidade',
        live: 'A mesa ao vivo',
        liveBody:
          'Enquanto o site está aberto, seu navegador mantém uma conexão com nosso servidor para que todo mundo veja quem está ali e o que acontece. Todo mundo no site vê um id aleatório só daquela conexão, a bandeira que você escolheu (🏴‍☠️ se você mantiver a bandeira Pirata), se você está digitando um número, nunca o número em si, e que você acabou de comprar bilhetes em um jogo. Quando você compra, sua página também envia a rodada e seus números: nosso servidor lê esses bilhetes na Solana e mostra para todo mundo o nome e a imagem do seu perfil, ou o endereço abreviado da sua carteira se você não tiver perfil, com seus números e o pote. Os prêmios que nosso servidor paga aparecem do mesmo jeito. Se você entrou na sua conta, todo mundo também vê seu nome e sua imagem quando você chega. Nada sobre a conexão é armazenado ou mantido depois que ela fecha.',
        profile: 'Seu perfil',
        profileBody:
          'Se você criar um perfil, nosso servidor o guarda vinculado ao endereço da sua carteira: seu nome de usuário, sua bandeira, sua imagem (uma gerada, ou a que você enviar, reduzida a 64 pixels) e quando você confirmou que tem 18 anos ou mais. Ele é público: qualquer pessoa pode consultá-lo pelo seu endereço, e todo mundo no site o vê ao lado das suas apostas e dos seus prêmios. Para entrar, sua carteira assina uma mensagem que cita este site, seu endereço, sua confirmação 18+ e uma data de expiração 30 dias depois. Seu navegador guarda essa assinatura e a envia quando você visita o site; nosso servidor a verifica e não a guarda. Você pode alterar seu perfil a qualquer momento; para que ele seja apagado, envie um e-mail para {email}.',
        leaderboard: 'A classificação',
        leaderboardBody:
          'Nosso servidor conta, por endereço de carteira, as partidas que vê terminar na Solana: vitórias, derrotas, empates e quanto cada vitória pagou, no total, nesta semana e por jogo, além das últimas 50 partidas de cada carteira. Uma rodada da loteria ou da roleta conta só o vencedor; uma mesa ou uma partida de Queens conta cada jogador. Tudo vem de dados públicos da Solana e também é público, na classificação e na página de cada jogador. Para apagar seu histórico, envie um e-mail para {email}.',
        chat: 'Chats',
        chatBody:
          'Se você escrever no chat de uma mesa ou no chat do site, nosso servidor guarda sua linha com o endereço da sua carteira e a hora, entre as últimas 50 linhas daquele chat, e todo o site a vê com seu nome de perfil e sua foto. O operador pode remover linhas e banir uma carteira que viole as regras: uma carteira banida não pode mais escrever, convidar ninguém nem mudar o perfil, e suas linhas saem do chat do site.',
        reportBody:
          'Se você denunciar uma linha do chat, nosso servidor guarda o endereço da sua carteira com a linha, o endereço do autor e a hora, entre as últimas 200 denúncias, para o operador ler.',
        price: 'O preço do SOL',
        priceBody:
          'Para mostrar em dólares o SOL da sua carteira, nosso servidor busca o preço do SOL na Coinbase, ou na CoinGecko se a Coinbase não responder, e o mantém em cache por um minuto. Essas solicitações partem do nosso servidor e não levam nada sobre você. Os preços do caixa vêm da conta de preço da Pyth na Solana, que o app lê como os jogos.',
        push: 'Notificações dos sorteios',
        pushBody:
          'Se você ativar as notificações de um jogo, seu navegador entrega ao nosso servidor uma inscrição push: um endereço no serviço push do seu navegador (operado pelo Google, pela Mozilla, pela Apple ou pela Microsoft, conforme o navegador) e as chaves para criptografar mensagens para ele. Nós a guardamos com o seu idioma e os jogos que você escolheu, e nada mais: nenhum endereço de carteira, nenhum endereço IP. Quando uma rodada de um desses jogos é ganha, nosso servidor envia o resultado, criptografado, por esse serviço push, que o entrega ao seu navegador conforme a própria política. Desativar as notificações apaga a inscrição, e nós também a apagamos quando o serviço push nos informa que ela não existe mais.',
        pushTablesBody:
          'Se você também ativar os avisos das suas mesas e partidas, o que exige login, guardamos a assinatura também sob o endereço da sua carteira, para que suas mesas e partidas possam alcançar você: sua vez, uma mesa começando, um prêmio pago, um convite ou um desafio. Ao desativá-los, o endereço é removido.',
      },
      thirdParties: {
        title: 'Serviços que seu navegador usa',
        rpc: '{name}, de onde o app lê o jogo e por onde envia suas transações: {endpoint}. Ele recebe seu endereço IP e as contas que o app consulta, inclusive a da sua carteira depois que você a conecta, conforme a política do operador dele.',
        rpcName: 'Um endpoint RPC da Solana',
        rpcHost: '{host} neste site',
        rpcPublic: 'O endpoint público da Solana para a {cluster}',
        wallet:
          '{name}, como Solflare, Phantom ou Backpack, que é um software do próprio fabricante, com a própria política. O site só pede que ela se conecte e assine as transações que você aprova.',
        walletName: 'Sua carteira',
        links:
          '{name}: o Solana Explorer, o faucet da Solana, o GitHub e nossas redes sociais são outros sites, com as próprias políticas.',
        linksName: 'Links que você abre',
        own: 'Fontes, sons e imagens vêm do nosso próprio domínio, então carregar o site não contata mais ninguém.',
      },
      browser: {
        title: 'O que fica no seu navegador',
        body: 'O app guarda algumas configurações no armazenamento local do seu navegador: seu tema, sua última carteira, seu login, sua escolha de país, a configuração de som, seu idioma, a aparência do tabuleiro de Queens, o estilo do caixa, a sala da roleta e os jogadores que você silenciou. A página {cookies} lista todas elas. Se você comprar fichas, o app também guarda no IndexedDB do seu navegador uma chave que a sua carteira deixa jogar suas fichas: a página pode assinar com ela, nunca lê-la.',
        cache:
          'Para abrir sem conexão, o app também guarda cópias das páginas que você visita e dos próprios arquivos no armazenamento de cache do seu navegador. Cada nova versão do site as substitui.',
      },
      purposes: {
        title: 'Para quê, e o que nunca fazemos',
        body: 'Tratamos os dados acima apenas para exibir o site, rodar o jogo que você pede para jogar, manter o site seguro e corrigir problemas. Não rastreamos você, não criamos perfis de publicidade, não exibimos anúncios, não vendemos dados nem os compartilhamos com anunciantes.',
      },
      rights: {
        title: 'Suas escolhas e direitos',
        flag: 'Você pode jogar sem bandeira de país, sob a bandeira 🏴‍☠️ Pirata, e sem perfil.',
        clear:
          'Você pode limpar as configurações no seu navegador a qualquer momento, e usar uma carteira nova quando quiser.',
        law: 'Dependendo de onde você mora, você pode ter o direito de acessar, corrigir ou excluir dados pessoais sobre você, ou de se opor à forma como eles são usados. Envie um e-mail para {email} e responderemos. Fora o perfil que você pode escolher criar, não guardamos quase nada sobre você, e não podemos alterar nem apagar o que está na Solana.',
      },
      children: {
        title: 'Menores de idade',
        body: 'O S☉Lucky é para pessoas com 18 anos ou mais. Não tratamos intencionalmente dados de ninguém mais jovem.',
      },
      changes: {
        title: 'Alterações e contato',
        body: 'Atualizaremos esta página quando o site mudar a forma como trata dados; a data no topo mostra a última alteração. Dúvidas: {email}.',
      },
    },

    cookies: {
      description:
        'Sem cookies, sem rastreadores: as configurações que o app guarda no seu navegador, e como removê-las.',
      none: {
        title: 'Sem cookies',
        p1: 'O S☉Lucky não grava cookies e não carrega scripts de análise, publicidade ou rastreamento. A política de segurança do site só permite scripts do próprio domínio.',
        p2: 'Nossa hospedagem, a Cloudflare, pode gravar cookies de segurança estritamente necessários, como {cookie}, quando a proteção contra bots dela está ativada. A Cloudflare os usa para distinguir pessoas de bots, como explica a {list} dela.',
        list: 'lista de cookies',
      },
      storage: {
        title: 'O que o app guarda no seu navegador',
        intro:
          'O app salva algumas configurações no armazenamento local do seu navegador, para que continuem lá da próxima vez. Elas ficam no seu dispositivo, com duas exceções: a bandeira que você escolhe vai nos bilhetes que você compra e aparece para todo mundo no site enquanto você está lá, e seu login vai para o nosso servidor quando você visita o site, e o servidor confere se ele é seu.',
        key: 'Chave',
        holds: 'O que guarda',
        saved: 'Salvo',
        wallet: 'A extensão da sua carteira guarda os próprios dados, conforme a política do fabricante.',
        cache:
          'Para abrir sem conexão, o app também guarda cópias das páginas que você visita e dos próprios arquivos no armazenamento de cache do seu navegador; cada nova versão do site as substitui. Se você ativar as notificações dos sorteios, seu navegador também guarda a inscrição push até você desativá-las. Se você comprar fichas, ele também guarda no IndexedDB a chave que a sua carteira deixa jogá-las. Limpar os dados deste site remove tudo isso.',
      },
      keys: {
        theme: {
          holds: 'Seu tema claro ou escuro.',
          when: 'Quando você troca o tema.',
        },
        look: {
          holds: 'O tema que você escolheu: as cores do site.',
          when: 'Quando você escolhe um tema.',
        },
        wallet: {
          holds: 'O nome da última carteira que você conectou e o endereço dela, para que o app possa reconectá-la.',
          when: 'Quando você conecta uma carteira; removido quando você a desconecta.',
        },
        session: {
          holds:
            'Seu login: a mensagem que sua carteira assinou, com seu endereço e a data de expiração, para sua sessão ficar ativa por 30 dias.',
          when: 'Quando você entra ou cria seu perfil; removido quando você desconecta sua carteira.',
        },
        country: {
          holds: 'A bandeira de país que você escolheu para seus bilhetes, ou a bandeira 🏴‍☠️ Pirata.',
          when: 'Quando você escolhe uma bandeira.',
        },
        sound: {
          holds: 'Se os sons estão ligados ou desligados.',
          when: 'Quando você ativa ou desativa o som.',
        },
        lang: {
          holds: 'O idioma que você escolheu, para que o app não ofereça outro de novo.',
          when: 'Quando você escolhe um idioma, ou responde à sugestão de ler o site no seu.',
        },
        queensLook: {
          holds: 'As peças e o tabuleiro que você escolheu para o tabuleiro 3D de Queens.',
          when: 'Quando você os escolhe numa partida de Queens.',
        },
        muted: {
          holds:
            'Os jogadores que você silenciou: as linhas de chat e os convites deles ficam ocultos neste dispositivo.',
          when: 'Quando você silencia ou reativa um jogador em um chat.',
        },
        cashierLook: {
          holds: 'O estilo que você escolheu por último no caixa.',
          when: 'Quando você escolhe um estilo no caixa.',
        },
        room: {
          holds: 'A sala que você escolheu para a mesa da roleta.',
          when: 'Quando você escolhe uma sala na roleta, ou o tema Chinês ou Vegas.',
        },
      },
      clear: {
        title: 'Como remover',
        disconnect: 'Desconecte sua carteira no app para remover {key} e {session}.',
        site: 'Limpe os dados deste site nas configurações do navegador para remover todos eles.',
        private: 'Em uma janela anônima, eles são apagados quando você a fecha.',
        reset: 'Removê-los só redefine essas configurações; seus bilhetes estão na Solana e continuam sendo seus.',
      },
      banner: {
        title: 'Por que não há banner de cookies',
        body: 'Nada aqui rastreia você, e cada configuração acima existe porque você a definiu. Então não há nada para aceitar ou recusar.',
      },
    },

    play: {
      description: 'Como funcionam as chances e onde buscar ajuda se jogar deixar de ser divertido.',
      basics: {
        title: 'Antes de jogar',
        age: 'O S☉Lucky é para pessoas com 18 anos ou mais, onde loterias são legais.',
        test: 'Este site roda na Solana {cluster}: as fichas custam SOL de teste, que é gratuito e não tem valor. É uma boa forma de ver como o jogo funciona sem gastar nada.',
        real: 'Este site roda na Solana Mainnet: as fichas custam SOL real.',
        fun: 'Jogue por diversão, nunca para ganhar dinheiro ou recuperar dinheiro que você perdeu.',
      },
      odds: {
        title: 'Conheça as chances',
        same: 'Nas loterias, vence o bilhete mais próximo de um número aleatório: sua chance é a parte do intervalo de números que fica mais perto dos seus números do que dos de qualquer outra pessoa. Na roleta, uma aposta que cobre n dos 100 números ganha com uma chance de n em 100. No Adivinhe o número, cada verificação encontra o número com chance igual aos novos palpites divididos pelos números ainda não tentados.',
        label:
          'Nenhum número dá mais sorte que outro: o número sorteado tem a mesma chance de ser qualquer número do intervalo.',
        fee: 'O vencedor recebe 80% do pote. A taxa da casa, que o programa limita a 20%, sai do restante, e o que sobra vai para a próxima rodada do jogo. Na roleta, uma aposta paga as suas odds justas menos a vantagem da casa, e 1% dela alimenta o jackpot. Assim, considerando todos os jogadores, os bilhetes e as apostas devolvem o dinheiro gasto neles menos essa taxa ou essa vantagem: em média, um bilhete ou uma aposta retorna menos do que custa.',
        nothing: 'Nada no site muda essas chances.',
      },
      final: {
        title: 'Bilhetes são definitivos',
        body: 'Um bilhete ou uma aposta não pode ser cancelado nem reembolsado depois de feito. As fichas podem ser vendidas de volta, mas o caixa fica com 10%, e as fichas de bônus não podem ser vendidas.',
      },
      habits: {
        title: 'Mantenha a diversão',
        budget: 'Decida antes quanto você aceita perder, e pare quando esse valor acabar.',
        chase: 'Nunca tente recuperar perdas, e nunca jogue com dinheiro emprestado ou de que você precisa.',
        mood: 'Não jogue quando estiver chateado, cansado ou tiver bebido.',
        breaks: 'Faça pausas, e deixe o jogo ser só uma parte da sua vida entre muitas.',
      },
      limits: {
        title: 'Defina seus próprios limites',
        intro: 'O S☉Lucky não tem contas, então não pode definir limites nem excluir você. Você pode definir os seus:',
        wallet: 'Tenha uma carteira separada só com o que você aceita gastar.',
        block: 'Use um bloqueador de sites ou o controle parental do seu dispositivo para bloquear o site.',
        trust: 'Conte para alguém de confiança, e peça ajuda para manter seus limites.',
      },
      help: {
        title: 'Como buscar ajuda',
        intro:
          'Se jogar deixou de ser divertido, ou alguém próximo de você está preocupado com isso, estas organizações independentes oferecem ajuda gratuita e confidencial. Não temos vínculo com elas.',
        worldwide: 'No mundo todo: reuniões e contatos por país.',
        us: 'Estados Unidos.',
        uk: 'Reino Unido.',
        emergency: 'Se você ou outra pessoa estiver em perigo imediato, ligue para o número de emergência local.',
      },
    },
  },

  chips: {
    n: '{n} ficha | {n} fichas',
    noPrompt: 'Pago com suas fichas: sem confirmação na carteira.',
    buyMore: 'Comprar fichas',
    get: 'Obter fichas',
    open: 'Suas fichas: {chips}. Abrir o caixa',
  },
  cashier: {
    kicker: 'Fichas S☉Lucky',
    title: 'Caixa',
    description: 'Compre fichas com SOL, ou venda-as de volta.',
    close: 'Fechar o caixa',
    theme: 'Estilo do caixa',
    themes: {
      chinese: 'Chinês',
      vegas: 'Vegas',
      pirate: 'Pirata',
      bitcoin: 'Bitcoin',
    },
    yours: 'Suas fichas',
    chips: 'Fichas',
    bonus: 'Bônus',
    bonusHint: 'Vale nos jogos da casa',
    live: 'Este navegador joga suas fichas sem confirmação na carteira até {date}.',
    notLive:
      'Sua próxima compra ou jogada deixa este navegador jogar suas fichas sem confirmação na carteira, por 30 dias.',
    connect: 'Conecte uma carteira para comprar fichas.',
    sell: 'Vender fichas',
    sellAmount: 'Fichas a vender',
    sellable: 'Você pode vender {n}',
    all: 'Todas',
    sellNote:
      'Pago em SOL no limite superior da faixa de preço da Pyth, menos os 10% do caixa. Fichas de bônus não podem ser vendidas.',
    sellFor: 'Vender {chips}',
    chests: 'Baús',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'O preço do SOL da Pyth está antigo ou incerto demais para negociar agora: tente de novo em instantes.',
    closed: 'O caixa ainda não abriu.',
    off: '-{percent}%',
    rare: 'Raro',
    mix: '{chips} fichas + {bonus} de bônus',
    buy: 'Comprar',
    buyChest: 'Comprar um baú de {chips}',
    buying: 'Comprando {chips}',
    bought: 'Você comprou {chips}.',
    selling: 'Vendendo {chips}',
    sold: 'Você vendeu {chips}: o SOL está na sua carteira.',
    notes: {
      value:
        '100 fichas valem {usd}. Os baús têm preço em dólares e são pagos em SOL pelo preço SOL/USD da Pyth, tomado no limite inferior da faixa dele.',
      bonus:
        'O desconto de um baú vem em fichas de bônus. O bônus vale na roleta e nas loterias, nunca nas mesas, e não pode ser vendido. Um pote com bônus paga aos vencedores bônus na mesma proporção.',
      first: 'Sua primeira compra também paga ◎{rent} de aluguel pela conta que guarda suas fichas.',
    },
  },
};

export default pt;
