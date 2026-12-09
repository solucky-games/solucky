/** Japanese: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const ja: Dict = {
  meta: {
    title: 'S☉Lucky：Solana上の宝くじゲーム',
    description:
      'ルーレットを毎分回すか、毎日または毎時の宝くじで番号を選ぶか、隠された番号を探し当てましょう。宝くじの当選者はポットの80%を獲得し、ルーレットはハウスのバンクから固定配当を支払い、ジャックポットを積み立てます。チケット、ベット、ポット、抽選のすべてがSolana上にあり、誰でも確認できます。',
    ogImageAlt: 'S☉Lucky、Solana上の宝くじゲーム',
  },

  nav: {
    play: 'プレイ',
    skip: 'メインコンテンツへ移動',
    collapse: 'メニューをたたむ',
    expand: 'メニューを広げる',
  },

  lang: {
    label: '言語',
  },

  music: {
    label: '音楽プレーヤー',
    play: '再生',
    pause: '一時停止',
    next: '次の曲',
    previous: '前の曲',
    volume: '音量',
    seek: '再生位置',
    credit: '音楽：{artist}、{license}',
  },
  settings: {
    label: '設定',
    theme: 'テーマ',
    light: 'ライト',
    dark: 'ダーク',
    mode: 'モード',
    themes: {
      classic: 'クラシック',
      neon: 'ネオン',
      jade: '翡翠',
      sakura: '桜',
      aurora: 'オーロラ',
      chinese: 'チャイナ',
      vegas: 'ベガス',
      pirate: '海賊',
      bitcoin: 'ビットコイン',
    },
    sound: 'サウンド',
    back: '戻る',
  },

  update: {
    title: '新しいバージョンの準備ができました',
    hint: '再読み込みするとすぐに使えます。次にページを移動したときにも自動で読み込まれます。',
    reload: '再読み込み',
  },

  install: {
    label: 'アプリをインストール',
    ios: 'S☉Luckyをインストールするには、ブラウザの共有メニューを開き、「ホーム画面に追加」を選んでください。',
  },

  push: {
    on: 'このゲームのラウンドに当選者が出たら通知する',
    off: 'このゲームの通知をオフにする',
    enabled: '通知をオンにしました',
    enabledHint: '{game}：ラウンドに当選者が出るたびに通知が届きます。',
    disabled: '通知をオフにしました',
    blocked: 'このサイトの通知はブロックされています。ブラウザの設定で許可してから、もう一度お試しください。',
    failed: '通知を変更できませんでした。もう一度お試しください。',
    lottery: 'ラウンド{round}：{drawn}が抽選されました。最も近いチケット{winning}が{prize}チップを獲得します。',
    guess: 'ラウンド{round}：正解は{winning}でした。それを見つけた予想が{prize}チップを獲得します。',
    tablesSignIn: 'まずウォレットでログインしてください。どのテーブルがあなたのものか分かるようになります。',
    turn: 'あなたの番です。',
    start: 'あなたのテーブルが始まります。最初のハンドを配っています。',
    won: 'テーブルが終了しました。{prize}チップを獲得しました。',
    tablesOn: '自分のテーブルと対局について通知する',
    tablesOff: 'テーブルと対局の通知をオフにする',
    tablesEnabledHint:
      'あなたの番が来たとき、テーブルが始まるとき、勝ったとき、誰かに招待や挑戦をされたときにお知らせします。',
    invite: '{name}さんがテーブルに招待しています。',
    challenge: '{name}さんが対局を申し込んでいます。',
  },

  header: {
    beta: 'ベータ',
    getSol: 'SOLを入手',
    faucetTip: 'アドレスと◎{amount}を入力済みの状態でSolanaのフォーセットを開きます',
  },

  network: {
    label: 'ネットワーク',
    test: 'テストネット',
    main: 'メインネット',
    testHere: 'Solana {cluster}：チップの代金は、実際の価値がないテストSOLです',
    mainHere: 'Solana Mainnet：チップの代金は本物のSOLです',
    goTest: '無料のテストSOLでプレイ',
    goMain: 'Solana Mainnetで本物のSOLを使ってプレイ',
    soon: '近日公開',
  },

  faucet: {
    request: 'フォーセットでテストSOLをリクエスト',
    requestHint: 'アドレスと◎{amount}は入力済みです。認証を済ませてから「Confirm Airdrop」を押してください。',
    airdropped: '◎1をエアドロップしました',
    airdroppedHint: 'テストSOLが{cluster}に届きました。これでチケットを購入できます。',
    failed: 'エアドロップに失敗しました',
    slow: 'エアドロップは受け付けられましたが、残高はまだ更新されていません。少し待ってから再読み込みしてください。',
  },

  footer: {
    license: 'MITライセンス',
    program: 'プログラム{address}（{cluster}）。',
    age: '18歳以上限定。楽しみとして、宝くじが合法な地域でのみプレイしてください。',
    legal: '法的情報',
    languages: '言語',
    source: 'ソースコード',
    builtOn: '{solana}で構築',
    madeBy: '制作：{nexow}',
  },

  home: {
    lead: '毎分回るルーレット、毎日の抽選、毎時の抽選、そして探し当てる隠された番号。宝くじの当選者はポットの80%を獲得し、残りは次のラウンドに繰り越されます。ルーレットはハウスのバンクから固定配当を支払い、ジャックポットを積み立てます。すべてのチップ、すべてのチケット、すべての抽選がSolana上にあり、誰でも確認できます。',
    playNow: '今すぐプレイ',
    howItWorks: '仕組みを見る',

    how: {
      tag: '仕組み',
    },

    fairness: {
      tag: '公平性',
      title: '信じなくていい。確かめよう。',
      description:
        'S☉Luckyは、あなたのお金を預かるサーバーではなく、Solanaのプログラムです。以下のルールは、そのコードによって強制されます。',
      rules: {
        locked: {
          title: 'ポットはプログラムにロックされる',
          description:
            '賭けられたチップはラウンドのポットに入り、そのラウンド専用のアカウントで計上されます。プログラムが行うのは、勝者への取り分（宝くじでは80%）の支払い、運営手数料の徴収、そして残りをそのゲームの次のラウンドに回すことだけです。ルーレットでは、ハウスのバンクがベットを受けて勝った各ベットに配当を支払い、すべてのベットの1%がジャックポットに入ります。誰もポットからチップを取り出すことはできません。',
        },
        draw: {
          title: '誰にも予測できない抽選',
          description:
            '購入のたびに、その内容がラウンドのエントロピーに混ぜ込まれます。ラウンドが終わると、数秒先のスロットを固定します。その時点まで誰も知らないそのスロットのハッシュが、チケットと比べる番号を決めます。',
        },
        anyone: {
          title: '誰でも実行できる',
          description:
            'ラウンドの締め切り、抽選、払い出しは誰でも実行できます。たとえ運営者が明日いなくなっても、どのプレイヤーでもすべてのラウンドを最後まで進められます。',
        },
        browser: {
          title: 'ブラウザで検証できる',
          description:
            '各ラウンドのページは、公開データ（エントロピー、スロットハッシュ、抽選された番号、最も近いチケット）から抽選を再計算します。入力が同じなら、当選者も同じです。',
        },
        limits: {
          title: '運営側への厳格な制限',
          description:
            'プログラムは常に、宝くじではポットの80%を当選者に支払い、ルーレットでは勝ったすべてのベットに配当を支払い、手数料の上限を20%に定めています。価格や手数料の変更が適用されるのはその後に始まるラウンドからで、購入者が表示された価格より多く支払うことはありません。',
        },
        guessDraw: {
          title: '誰にも予測できない判定',
          description:
            '予想のたびに、その内容がラウンドのエントロピーに混ぜ込まれます。新しい予想を封印すると、数秒先のスロットが固定されます。その時点まで誰も知らないそのスロットのハッシュが、どれかの予想が番号を見つけたかどうかを決めます。',
        },
        guessBrowser: {
          title: 'ブラウザで検証できる',
          description:
            '各ラウンドのページは、公開データ（エントロピー、スロットハッシュ、番号を見つけた予想）から、そのラウンドを終わらせた判定を再計算します。入力が同じなら、当選者も同じです。',
        },
        open: {
          title: 'オープンソース',
          description: 'プログラム、アプリ、運営用スクリプトはすべて公開されており、どのルールにもテストがあります。',
        },
      },
    },

    faq: {
      tag: 'よくある質問',
      title: '質問と回答',
      description: 'まだ不安ですか？プログラム、アプリ、運営用スクリプトはオープンソースです。',
      readCode: 'コードを読む',
      items: {
        what: {
          q: 'S☉Luckyとは？',
          a: 'S☉Luckyは、Nexow, Inc.が作ったSolana上の4つの宝くじゲームです。ルーレット、毎日の宝くじ、毎時の宝くじ、そして数字当て。すべてのチケット、ベット、ポット、抽選はオープンソースのSolanaプログラムのアカウントなので、誰でも確認できます。宝くじと数字当てでは、当選者はポットの80%を獲得し、運営手数料は残りから差し引かれ、余った分はそのゲームの次のラウンドに繰り越されます。ルーレットでは、ハウスを相手に賭けます。ハウスのバンクが勝ったすべてのベットに、わずかなエッジを差し引いた固定配当を支払い、すべてのベットの一部がジャックポットを積み立てます。',
        },
        roulette: {
          q: 'ルーレットはどんなゲームですか？',
          a: '毎分（UTC）新しいラウンドが始まります。舞台は0から99までの数字が順に並ぶホイールで、99の隣は0です。ハウスを相手に、番号、セクション、色に好きな額を賭けます。その1分が終わった数秒後、ボールがランダムな番号に止まり、その番号を含むすべてのベットが、賭け金に100をベットの番号の数で割った値を掛けた額から、ハウスエッジ2%を差し引いた額を獲得します。番号1つへのベットなら賭け金の98倍です。勝ち分はハウスのバンクが支払い、バンクは支払えないベットを受けません。すべてのベットの1%がジャックポットに積み立てられます。勝ちが出たスピンは1,440分の1の確率でジャックポットに当たり、そのときはそのスピンの勝ったベットが、獲得額に比例してその90%を分け合います。ラウンドの終了から1時間後、そのアカウントはクローズされます。',
        },
        guess: {
          q: '数字当てはどんなゲームですか？',
          a: '各ラウンドが、運営者を含め誰も知らない0から{max}までの番号を1つ隠しているかのように進みます。予想はそれぞれ、そのラウンドでまだ誰も試していない番号へのチケットです。数秒ごとに新しい予想が封印され、事前には誰にも分からないスロットのハッシュで判定されます。どれかが当たれば、その持ち主がポットの80%を獲得し、すぐに新しいラウンドが始まります。外れれば、その番号は除外され、ラウンドは締め切りなしで続きます。',
        },
        real: {
          q: 'これは本物のお金ですか？',
          a: 'はい。このサイトはSolana Mainnetで動いています。チップは本物のSOLで買い、売り戻すと本物のSOLになります。まず無料のテスト用SOLでゲームを試すには、設定メニューでテスト用ネットワークを選んでください。失っても困らない範囲のお金だけで、オンライン宝くじが合法な地域でのみ遊んでください。',
          test: 'いいえ。このサイトはSolana {cluster}で動いており、そこでのSOLはフォーセットで無料で手に入る、価値のないテスト用のお金です。お金を使わずにゲームを覚えられます。同じゲームはSolana Mainnetで本物のSOLを使って遊べます。設定メニューで選んでください。',
        },
        price: {
          q: 'チケットはいくらですか？',
          a: '各ゲームの価格はオンチェーンでチップ単位で設定され、それぞれのプレイページに表示されます。ルーレットではこれが最低ベット額で、それ以上の額を自分で決めて賭けます。チップはキャッシャーでSOLで購入します。PythのSOL/USD価格で100チップが1米ドルに相当し、大きな宝箱にはボーナスチップが付きます。ボーナスチップはルーレットと宝くじで使えますが、売ることはできません。チップを売り戻すと10%かかります。ゲームが開くアカウントのレントはキャッシャーが支払い、最初の購入では、あなたのチップを保管するアカウントのレントを支払います。',
        },
        odds: {
          q: '当選確率はどう計算されますか？',
          a: '宝くじでは、抽選された番号に最も近いチケットが当選します。そのため、あなたの確率は、番号の範囲のうち、ほかの誰の番号よりもあなたの番号に近い部分の割合です。ほかのチケットから離れた番号ほど、その範囲を広くカバーします。ルーレットでは、ボールは100個の番号のいずれかに等しい確率で止まります。n個の番号を含むベットは100回中n回勝ち、賭け金の100÷n倍からハウスエッジを差し引いた額を支払います。「数字当て」では、各判定で番号が見つかる確率は、新しい予想の数を、まだ試されていない番号の数で割ったものです。',
        },
        draw: {
          q: '誰もラウンドを抽選しなかったら？',
          a: '小さなボット（クランク）が、宝くじの各ラウンドを終了から数秒以内に締め切り、抽選し、支払います。また、数秒ごとに新しい予想を判定します。誰でもプレイページから同じことができます。固定されたスロットが古くなりすぎて読めなくなった場合（約3分）、ラウンドを再度締め切って新しいスロットを固定できます。プログラムがそれを許すのは、古いスロットがもう読めないことを証明できる場合だけです。',
        },
        country: {
          q: 'なぜ私の国が表示されるのですか？',
          a: 'S☉Luckyは当初から、各チケットの横に旗を表示してきました。プロフィールで、または購入前に国を選ぶまでは、🏴‍☠️ 海賊旗です。旗はチケットと一緒にオンチェーンに保存されます。',
        },
        validator: {
          q: 'バリデーターは抽選で不正ができますか？',
          a: 'プレイヤーにはできません。販売終了の時点では、当選を決めるハッシュはまだ存在しないからです。固定されたスロットを生成するバリデーターは、そのブロックに何を入れるかを選んだり、ブロックをスキップしたりすることで、結果を偏らせることができます。抽選にはまだ検証可能な乱数オラクルを使っていません。これらの制約はGitHubのREADMEで説明しています。',
        },
      },
    },

    live: {
      drawIn: '抽選まで',
      noDeadline: '期限なし',
    },

    split: {
      title: 'がどのポットでも当選者のものに',
      rouletteTitle: 'が平均して、すべてのベットから勝ち分として戻ります',
      lead: 'ラウンドが精算されると、プログラムがこの分をチップで当選チケットの持ち主に付与します。運営手数料は残りの{rest}から差し引かれ、余った分はそのゲームの次のラウンドに繰り越されます。',
      rouletteLead:
        'すべてのベットには、公正な配当（100をカバーする番号の数で割った値）からハウスの{rest}のエッジを差し引いた額が、ラウンドの抽選が済みしだいハウスのバンクから支払われます。さらに、すべてのベットの1%がジャックポットに積み立てられます。',
      back: '払い戻し',
      edge: 'ハウスエッジ',
      winner: '当選者',
      fee: '運営手数料',
      carry: '次のラウンド',
    },

    winners: {
      tag: '当選者',
      title: 'すべての当選者がオンチェーンに',
      description:
        'このゲームで最近精算されたラウンドを、プログラムのアカウントから直接読み取っています。それぞれのラウンドページで結果を再計算できます。',
      paid: '当選者への支払い',
      rounds: '精算済みラウンド',
      empty: '精算済みのラウンドはまだありません。',
      drawn: '抽選番号：{number}',
      found: '番号が見つかりました',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: 'Solana上の{game}',
    daily: {
      kicker: '毎日の宝くじ · 抽選は1日1回',
      title: '番号を選ぶ。',
      titleEnd: '午前0時に当選。',
      lead: 'ラウンドは1日1回、UTC 00:00から24:00まで。0から{max}までの好きな番号を選びましょう。午前0時の直後にランダムな番号が抽選され、それに最も近いチケットがポットの80%を獲得します。運営手数料は残りから差し引かれ、余った分は翌日に繰り越されます。',
      how: {
        title: '4つのステップ、抽選は1日1回',
        description:
          'ラウンドはUTCの暦に従います。新しいラウンドはUTC 00:00に始まり、次の午前0時の直後に抽選されます。',
      },
      steps: {
        wallet: {
          title: 'ウォレットを接続',
          description:
            'Solflare、Phantom、Backpack、またはWallet Standardに対応したウォレットなら何でも使えます。アカウントもメールアドレスも不要です。',
          when: 'いつでも',
        },
        number: {
          title: '番号を選ぶ',
          description: '0から{max}までの好きな番号を選べます。各番号を持てるのは1日1枚のチケットだけなので、お早めに。',
          when: 'UTCの午前0時まで',
        },
        pot: {
          title: 'ポットが増えるのを見守る',
          description:
            'チケットが売れるたびに、その価格がポットに加わります。ポットはSolana上のそのラウンド専用のアカウントに保管され、ほかの誰も動かせません。',
          when: '一日中',
        },
        win: {
          title: 'UTCの午前0時に当選',
          description:
            'ランダムな番号が抽選され、それに最も近いチケットがポットの80%を獲得します。運営手数料は残りから差し引かれ、余った分は翌日に繰り越されます。',
          when: 'UTCの午前0時の直後',
        },
      },
      cta: {
        kicker: '毎日UTCの午前0時過ぎに抽選',
        title: '今日のポットがあなたを待っています',
        description: 'まだ誰も選んでいない番号を選びましょう。幸運を祈ります！',
      },
    },
    hourly: {
      kicker: '毎時の宝くじ · 抽選は1日24回',
      title: '番号を選ぶ。',
      titleEnd: '毎時ちょうどに当選。',
      lead: '毎時ちょうど（UTC）に新しいラウンドが始まります。0から{max}までの好きな番号を選びましょう。その1時間が終わった直後にランダムな番号が抽選され、それに最も近いチケットがポットの80%を獲得します。運営手数料は残りから差し引かれ、余った分は次の1時間に繰り越されます。',
      how: {
        title: '4つのステップ、抽選は1時間に1回',
        description:
          'ラウンドはUTCの時刻に従います。新しいラウンドは毎時ちょうどに始まり、その1時間が終わった直後に抽選されます。',
      },
      steps: {
        wallet: {
          title: 'ウォレットを接続',
          description:
            'Solflare、Phantom、Backpack、またはWallet Standardに対応したウォレットなら何でも使えます。アカウントもメールアドレスも不要です。',
          when: 'いつでも',
        },
        number: {
          title: '番号を選ぶ',
          description:
            '0から{max}までの好きな番号を選べます。各番号を持てるのは1時間に1枚のチケットだけなので、お早めに。',
          when: 'その1時間の終わりまで',
        },
        pot: {
          title: 'ポットが増えるのを見守る',
          description:
            'チケットが売れるたびに、その価格がポットに加わります。ポットはSolana上のそのラウンド専用のアカウントに保管され、ほかの誰も動かせません。',
          when: '1時間ずっと',
        },
        win: {
          title: '毎時ちょうどに当選',
          description:
            'ランダムな番号が抽選され、それに最も近いチケットがポットの80%を獲得します。運営手数料は残りから差し引かれ、余った分は次の1時間に繰り越されます。',
          when: '毎時ちょうどの直後',
        },
      },
      cta: {
        kicker: '毎時ちょうどに抽選',
        title: 'この1時間のポットがあなたを待っています',
        description: 'この1時間でまだ誰も選んでいない番号を選びましょう。幸運を祈ります！',
      },
    },
    guess: {
      kicker: '数字当て · 締め切りなし',
      title: '番号を見つける。',
      titleEnd: '誰よりも先に。',
      lead: '各ラウンドは、運営者を含め誰も知らない0から{max}までの番号を1つ隠しているかのように進みます。予想はそれぞれ、そのラウンドでまだ誰も試していない番号へのチケットです。数秒ごとに新しい予想が判定され、番号を見つけた予想がポットの80%を獲得し、すぐに新しいラウンドが始まります。',
      how: {
        title: '4つのステップ、締め切りなし',
        description:
          'ラウンドは、予想がその番号を見つけるまで続きます。見つかると次のラウンドが始まり、また新しい番号を探します。',
      },
      steps: {
        wallet: {
          title: 'ウォレットを接続',
          description:
            'Solflare、Phantom、Backpack、またはWallet Standardに対応したウォレットなら何でも使えます。アカウントもメールアドレスも不要です。',
          when: 'いつでも',
        },
        guess: {
          title: '予想する',
          description:
            '0から{max}までで、そのラウンドでまだ誰も試していない番号なら何でも選べます。予想1回がチケット1枚で、その価格はポットに入ります。',
          when: 'いつでも',
        },
        check: {
          title: '数秒で判定',
          description:
            '数秒ごとに新しい予想が封印され、事前には誰にも分からないスロットのハッシュで判定されます。外れた予想の番号は、そのラウンドから除外されます。',
          when: '数秒ごと',
        },
        win: {
          title: '誰よりも先に見つける',
          description:
            '番号を見つけた予想がポットの80%を獲得します。運営手数料は残りから差し引かれ、余った分は繰り越され、すぐに新しいラウンドが始まります。',
          when: '見つかった瞬間',
        },
      },
      cta: {
        kicker: '数秒ごとに判定',
        title: '番号はまだ見つかっていません',
        description: 'まだ誰も試していない番号を試しましょう。幸運を祈ります！',
      },
    },
    roulette: {
      kicker: 'ルーレット · 毎分1回転',
      title: '番号を選ぶ。',
      titleEnd: '1分ごとに当選。',
      lead: '毎分（UTC）、0から99までの数字が並ぶホイールで新しいラウンドが始まります。ハウスを相手に、番号、セクション、色に賭けましょう。その1分が終わった数秒後、ボールがランダムな番号に止まり、ハウスのバンクがその番号を含むすべてのベットに配当を支払います。番号1つへのベットなら賭け金の98倍です。すべてのベットの1%が、勝ちが出たスピンで当たる可能性のあるジャックポットを積み立てます。',
      how: {
        title: '4つのステップ、1分に1回転',
        description:
          'ラウンドはUTCの時刻に従います。新しいラウンドは毎分の始まりに開き、その1分が終わった数秒後に抽選されます。',
      },
      steps: {
        wallet: {
          title: 'ウォレットを接続',
          description:
            'Solflare、Phantom、Backpack、またはWallet Standardに対応したウォレットなら何でも使えます。アカウントもメールアドレスも不要です。',
          when: 'いつでも',
        },
        number: {
          title: '番号を選ぶ',
          description:
            'チップを選び、ホイールの0から99までの番号、セクション、色をタップします。各ベットの配当はテーブルに表示されます。',
          when: 'その1分の終わりまで',
        },
        pot: {
          title: 'ジャックポットが増えていく',
          description:
            'ハウスのバンクがすべてのベットを受け、支払う可能性のある額を確保します。すべてのベットの1%がジャックポットに積み立てられます。',
          when: '1分ずっと',
        },
        win: {
          title: 'ホイールが止まったら当選',
          description:
            'ボールがランダムな番号に止まり、その番号を含むすべてのベットに配当が支払われます。勝ちが出たスピンは1,440分の1の確率でジャックポットに当たり、そのスピンの勝ったベットがその90%を分け合います。',
          when: '1分が終わった数秒後',
        },
      },
      cta: {
        kicker: '毎分回転',
        title: 'ホイールはまもなく再び回ります',
        description: '1分が終わる前にベットしましょう。幸運を祈ります！',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: '抽選',
    pot: '今日のポット',
    potHour: 'この1時間のポット',
    toDraw: '抽選まで · {day}',
    potMinute: 'この1分のポット',
    tickets: '今日のチケット{n}枚',
    ticketsHour: 'この1時間のチケット{n}枚',
    ticketsMinute: 'この1分のチケット{n}枚',
    guesses: 'このラウンドの予想{n}件',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'チケット',
    bets: 'ベット',
    players: 'プレイヤー',
    countries: '国',
    ticket: 'チケット',
    yourTickets: 'あなたのチケット',
    yourBets: 'あなたのベット',
    winChance: '当選確率',
    chance: '確率',
    todaysPot: 'ポット',
    waiting: '判定待ち',
    numbersLeft: '残りの番号',
    winners: '当選者',
    averagePot: '平均ポット',
    biggestPot: '最大ポット',
  },

  countdown: {
    h: '時',
    m: '分',
    s: '秒',
    left: '残り{time}',
  },

  play: {
    description:
      '毎日または毎時の宝くじで番号を選ぶか、隠された番号を探し当て、Solana上でポットが増えていく様子をライブで見守りましょう。',
    testMoney: 'Solana {cluster}でプレイしています。チップの代金は、実際の価値がないテストSOLです。',
    localFunds: 'ウォレットの接続先を{url}に設定してから、次のコマンドで入金してください：{command}',
    phantomFunds:
      'Phantomで：Settings → Developer Settings → Testnet Modeを有効化 → {cluster}を選択。その後、フォーセットから無料のテストSOLを入手してください。',
    openFaucet: 'フォーセットを開く',
    retry: '再試行',
    rpcError: 'SolanaのRPCエンドポイントに接続できませんでした（{reason}）',
    fundHow: 'テスト用SOLをもらう',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: '好きな',
    title: '番号',
    win: '賞金',
    taken: 'このラウンドではすでに選ばれています',
    range: '0〜{max}、1つの番号につきチケット1枚',
    pad: '数字パッド',
    reset: 'リセット',
    delete: '最後の桁を削除',
    dip: 'おまかせ',
    searchCountry: '国を検索',
    notSetUp: 'このネットワークでは、このゲームはまだ設定されていません。',
    paused: 'チケットの販売は一時停止中です。',
    buy: '{number}を{price}で購入',
    takenToday: '{number}はすでに選ばれています',
    outOfRange: '番号が範囲外です',
    loading: 'ラウンドを読み込み中…',
    unavailable: 'ラウンドを読み込めません',
    closing: 'このラウンドはまもなく締め切り',
    over: 'このラウンドは終了しました',
    full: 'このラウンドは満員です',
    keys: '0〜9キーで入力、⌫で削除、Enterで購入。',
    best: 'ベストな位置',
    bestHint: '今いちばん大きな当選範囲を持てる空き番号を選びます',
    share: '{number}の当選確率',
    wins: '抽選結果が{lo}〜{hi}なら当選。あとから近くの番号が買われると範囲は狭くなります。',
    yourPick: 'あなたの番号',
    line: 'ライン上をタップまたはドラッグして番号を選べます',
  },

  batch: {
    one: '1つの番号',
    many: '複数の番号',
    from: '下限',
    to: '上限',
    count: '個数',
    upTo: '最大{n}個',
    random: 'ランダム',
    spread: '均等に分散',
    randomHint: '範囲内の空き番号をランダムに選びます。',
    spreadHint:
      '範囲全体に均等な間隔で空き番号を選びます。最も近いチケットが当選するので、間隔を空けるとラインのより広い部分をカバーできます。',
    onlyFree: 'この範囲の空き番号は{n}個だけです',
    again: '選び直す',
    whole: '範囲全体',
    picked: '選んだ番号（{n}個）',
    share: 'これらの番号の当選確率',
    shareHint: '今これらの番号がライン上で占める割合です。あとから近くの番号が買われると小さくなります。',
    chance: 'このうちどれかが正解の番号である確率',
    none: '購入できる空き番号がありません',
    buy: 'チケット{n}枚を{price}で購入',
    viaWallet: '{n}件のトランザクションを、ウォレットで1回承認します。',
    buying: 'チケット{n}枚の購入',
    bought: 'チケット{n}枚を購入しました',
    boughtSome: 'チケット{count}枚中{n}枚を購入しました：ほかの番号は先に別の人に選ばれました',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: '前のラウンドから繰り越された{carry}を含みます',
    split: '80%は当選者へ · 運営手数料{fee} · 残りは次のラウンドへ',
    inPlay: '参加中の番号',
    empty: 'チケットはまだありません',
    beFirst: 'このラウンドで最初に番号を選びましょう。',
    search: '番号・ウォレット・国で検索',
    clearSearch: '検索をクリア',
    noMatch: '「{query}」に一致するものはありません',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'ゲーム',
    title: '4つの遊び方',
    description:
      '宝くじと数字当ての番号は0から{max}まで、ルーレットのホイールの番号は0から99までです。宝くじと数字当てでは、当選者はポットの80%を獲得し、運営手数料は残りから差し引かれ、余った分は次のラウンドに繰り越されます。ルーレットはハウスのバンクから固定配当を支払い、ジャックポットを積み立てます。',
    others: 'ほかの3つの遊び方',
    discover: '詳しく見る',
    lottery: { short: '宝くじ' },
    poker: {
      name: 'ポーカー',
      short: 'ポーカー',
      description:
        'Solana上のテキサスホールデムのトーナメントテーブル。バイイン、ブラインド、賞金を自分で決めてテーブルを開くか、席に着きましょう。勝者には賞金がチップで支払われます。',
    },
    blackjack: {
      name: 'ブラックジャック',
      short: 'ブラックジャック',
      description:
        '1〜3人ずつの2チームがリアルタイムで対戦するブラックジャック：テーブルを開くか、チップで参加費を払って席に着き、ハンドを制したチームがポットを獲得します。観戦は誰でもできます。',
    },
    baccarat: {
      name: 'バカラ',
      short: 'バカラ',
      description:
        '1サイド1〜4席のライブテーブルで遊ぶバカラ：チップで参加費を払ってプレイヤー側かバンカー側の席に着くと、誰も事前に知りえないスロットがカードを配り、勝ったサイドがポットを分け合います。観戦は誰でもできます。',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        '配られた駒で戦う、1対1のチェス。それぞれにキング1つ、クイーン1〜3つ、ワイルドカード1つが配られ、持ち時間つきで対局します。勝者は両者の参加費を受け取ります。',
    },
    roulette: {
      name: 'ルーレット',
      short: 'ルーレット',
      description:
        '100個の番号が並ぶホイールで毎分スピン。ハウスを相手に賭けましょう。番号1つへのベットは賭け金の98倍を支払い、すべてのベットの1%がジャックポットを積み立てます。',
    },
    daily: {
      name: '毎日の宝くじ',
      short: '毎日',
      description: '毎日、UTCの午前0時過ぎに抽選。抽選された番号に最も近いチケットが当選します。',
    },
    hourly: {
      name: '毎時の宝くじ',
      short: '毎時',
      description: '毎時ちょうど（UTC）に抽選。抽選された番号に最も近いチケットが当選します。',
    },
    guess: {
      name: '数字当て',
      short: '数字当て',
      description:
        '締め切りはありません。新しい予想は数秒ごとに判定され、どれかがそのラウンドの番号を見つけるまで続きます。見つかると、新しいラウンドが始まります。',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: '誰かが見つけるまで',
    odds: '各判定で番号が見つかる確率は、新しい予想の数を、まだ試されていない{n}個の番号で割ったものです。',
    bought: '予想{number}を受け付けました。数秒後に判定されます。',
    sealing: 'ラウンド{day}の最新の予想の確定',
    checkNow: '今すぐ判定',
    checkHint: 'ボットが数秒ごとに新しい予想を判定します。判定は誰でも実行でき、ネットワーク手数料がかかります。',
    missed: 'はずれ：{numbers}',
    left: '正解の番号は、まだ試されていない{n}個の番号のどれかです。',
    foundByYou: '見つけました！正解は{number}でした',
    foundByOther: 'ほかのプレイヤーが番号を見つけました',
    nextRound: '新しい番号で、新しいラウンドが販売中です。',
    perGuess: '1回の予想ごとに、次の判定で{n}分の1',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'プレイス・ユア・ベット',
    noMoreBets: 'ノーモアベット',
    lastBets: 'ラストベット',
    spinning: '回転中…',
    landed: 'ボールは{number}で止まりました',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'チップに追加されました。',
    paying: 'ラウンドの精算後、チップに追加されます。',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'ハウスは勝ったベットに{amount}を支払いました。',
    nobody: 'このスピンで勝ったベットはありません。',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: '今回は外れです。',
    table: 'ルーレットテーブル、0から{max}までの番号',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}、配当{odds}',
    area: '{label}、配当{odds}',
    selected: '{stake}をベット予定',
    yourWin: '{amount}を獲得',
    /** Over the felt: what a single number pays. */
    straight: '番号1つの配当',
    tapHint: 'チップを選んで、テーブルをタップ。',
    hint: 'チップを選び、番号、セクション、色をタップしましょう。タップするたびに、その範囲のすべての番号にまとめてチップ1枚分が賭けられます。ボールがそのいずれかに止まると、ハウスは賭け金に100をカバーする番号の数で割った値を掛けた額から、{edge}のエッジを差し引いて支払います。',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount}をベット予定',
    upTo: '最大獲得額',
    fine: 'ベットには公正な配当からハウスの{edge}のエッジを差し引いた額が支払われ、その{jackpot}がジャックポットに積み立てられます。ボーナスチップで勝つと、ボーナスチップを獲得します。',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'ここに{stake}で{amount}を獲得',
    place: '{price}をベット',
    minimum: '最低ベット額：{price}',
    tooMany: '賭け金の種類が多すぎます。チップの種類を減らしてください',
    placing: 'ルーレットに{amount}をベット中',
    placed: 'ベットしました：{amount}。',
    clear: 'クリア',
    undo: '元に戻す',
    repeat: '前回のベットを繰り返す',
    double: '倍にする',
    neighbours: 'ネイバー',
    neighboursHint:
      'ネイバー：タップした数字に加えて、ホイール上で両側それぞれ2つ隣の数字にもチップを置きます。合計5枚です。',
    chips: 'チップ',
    chip: '{amount}のチップ',
    custom: 'その他の額（チップ）',
    customShort: '金額',
    noBets: 'この1分にはまだベットがありません。最初の1人になりましょう。',
    connect: 'ウォレットを接続してプレイしましょう。あなたのベットはここに表示されます。',
    yourNone: 'このラウンドのあなたの賭け金が、番号ごとにここに表示されます。',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: '獲得額',
    numbers: '{n}個の番号',
    outside: 'アウトサイドベット',
    red: '赤',
    black: '黒',
    green: '緑',
    even: '偶数',
    odd: '奇数',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: '直近のスピン',
    hot: 'ホット',
    cold: '直近{spins}回のスピンで出ていない番号：{n}個',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: '毎分',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'スピンの記録',
      from: '直近{n}回のスピンから',
      empty: 'ボールが何度か止まると、ここに数字が表示されます。',
      hot: 'よく止まった番号',
      hotNone: '2回出た番号はまだありません。',
      biggest: '最高額の当選',
      at: '{round}・番号{number}',
      fair: '各スピンは個別に抽選されます。過去の結果が次に影響することはありません。',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'ルーム',
      classic: 'クラシック',
      vegas: 'ラスベガス',
      macau: 'マカオ',
      velvet: 'ベルベットクラブ',
    },
    jackpot: {
      title: 'ジャックポット',
      rules:
        'すべてのベットの{feed}がここに積み立てられます。勝ちが出たスピンは{odds}分の1の確率でジャックポットに当たり、そのスピンの勝ったベットが獲得額に比例してその{share}を分け合います。残りはジャックポットに残ります。',
      odds: '勝ちが出た各スピンで、{odds}分の1の確率で{prize}を支払い',
      won: 'うち{amount}はジャックポットから',
      hit: 'ジャックポット！勝ったベットが{amount}を分け合いました。',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'ハウスのバンク',
      rules:
        'ハウスは、オンチェーンで計上されるバンクから、勝ったすべてのベットに支払います。一度に負う支払い義務がチップの10分の1を超えることはなく、それを超えることになるベットは拒否されます。',
      room: 'あと{amount}まで対応可能',
      closed: 'バンクはまだ開いていません',
      bets: 'この1分：{amount}のベット',
      short: 'バンクはこのベットに対応できません。額を減らしてください',
      upTo: 'バンクがこのベットに対応できるのは {amount} まで',
      none: 'この1分間、バンクはこのベットにこれ以上対応できません',
      straight: '1つの数字には大きすぎます。バンクが対応できません',
    },
  },

  cards: {
    card: '{suit}の{rank}',
    down: '裏向きのカード',
    ranks: {
      A: 'エース',
      K: 'キング',
      Q: 'クイーン',
      J: 'ジャック',
      T: '10',
      '9': '9',
      '8': '8',
      '7': '7',
      '6': '6',
      '5': '5',
      '4': '4',
      '3': '3',
      '2': '2',
    },
    suits: { s: 'スペード', h: 'ハート', d: 'ダイヤ', c: 'クラブ' },
  },

  poker: {
    table: 'ポーカーテーブル、テキサスホールデム',
    house: 'ハウス',
    playHouse: 'ハウスと対戦',
    houseHint:
      'S☉Luckyのハウスはこのテーブルで他のプレイヤーと同じようにプレイします。判断に使うのは自分の2枚のカードとボードだけで、他の人のカードは見ません。',
    tag: 'テキサスホールデム · トーナメントテーブル',
    intro:
      '自分の条件でテーブルを開くか、テーブルの席に着きましょう。バイインが賞金となり、テーブルの終了時にチップで勝者に支払われます。',
    you: 'あなた',
    dealer: 'ディーラー',
    board: 'ボード',
    pot: 'ポット',
    fold: 'フォールド',
    check: 'チェック',
    call: 'コール {chips}',
    raise: 'レイズ',
    raiseTo: '{chips}にレイズ',
    betOf: 'ベット {chips}',
    allIn: 'オールイン',
    allInFor: 'オールイン、{chips}',
    min: '最小',
    halfPot: '½ポット',
    fullPot: 'ポット',
    amount: '金額（チップ）',
    sit: '着席',
    sitAt: '{n}番席に着く',
    empty: '空席',
    folded: 'フォールド済み',
    away: '離席中',
    out: '敗退',
    yourTurn: 'あなたの番',
    theirTurn: '{name}の番',
    hand: 'ハンド{n}',
    blinds: 'ブラインド {sb}/{bb}',
    blindsUp: 'ブラインドは{time}後に2倍',
    lateEntry: 'レイトエントリー：残り{time}',
    lateClosed: 'レイトエントリー終了',
    waiting: 'プレイヤーを待っています。2人が着席すると最初のハンドが配られます。',
    starting: '最初のハンドまで{n}秒',
    nextHand: 'まもなく次のハンド…',
    wins: '{name}が{chips}を獲得',
    winsWith: '{name}が{hand}で{chips}を獲得',
    hands: {
      high: 'ハイカード',
      pair: 'ワンペア',
      twoPair: 'ツーペア',
      trips: 'スリーカード',
      straight: 'ストレート',
      flush: 'フラッシュ',
      fullHouse: 'フルハウス',
      quads: 'フォーカード',
      straightFlush: 'ストレートフラッシュ',
    },
    over: 'テーブルは終了しました',
    place: '{n}位 {name}',
    paying: '賞金を勝者に送っています…',
    back: 'すべてのテーブル',
    gone: 'このテーブルは閉じられたか、開かれたことがありません。',
    loading: 'テーブルを読み込み中…',
    offline: 'テーブルに接続中…',
    signIn: 'ログインしてプレイ',
    signInHint: 'ウォレットでログインすると、この席があなたのものだとテーブルに伝わります。',
    leave: 'バイインを持って退席',
    cancel: 'テーブルを閉じる',
    moreChips: 'チップを追加購入',
    rules:
      'サイトのサーバーがシャッフルして配ります。カードがオンチェーンに載ることはありません。テーブルのアカウントがすべてのバイインを保管し、サーバーが報告した順位に支払います。開始から1日たっても精算されないテーブルは、すべてのバイインを全額返金します。',
    connect: 'ウォレットを接続してプレイしましょう。観戦は誰でもできます。',
    notSetUp: 'このネットワークでは、ポーカーはまだオープンしていません。',
    paused: '新しいテーブルの開設とバイインは一時停止中です。',
    lobby: {
      title: 'テーブル',
      empty: 'まだテーブルがありません。最初のテーブルを開きましょう。',
      open: 'テーブルを開く',
      players: '{n}/{seats}人',
      buyIn: '{min}〜{max}',
      buyInOne: '{min}',
      prize: '賞金 {pot}',
      by: '{name}が開設',
      statusOpen: 'オープン',
      statusLate: 'レイトエントリー',
      statusPlaying: 'プレイ中',
      statusOver: '終了',
    },
    terms: {
      title: 'テーブルを開く',
      hint: 'テーブルを開くと条件は変更できません。',
      seats: '席数',
      minBuy: '最低バイイン（チップ）',
      maxBuy: '最高バイイン（チップ）',
      buyHint: '{min}以上。',
      smallBlind: 'スモールブラインド（チップ）',
      smallBlindHint: 'ビッグブラインドはその2倍の{bb}チップです。',
      level: 'ブラインドが2倍になる間隔（分）',
      levelHint: '0にするとブラインドは変わりません。',
      late: 'レイトエントリー（分）',
      lateHint:
        '最初のハンドの後も、この時間内は着席やチップの追加購入ができます。それ以降は、チップがなくなったプレイヤーは敗退です。',
      royalty: 'あなたのロイヤリティ',
      royaltyHint: 'テーブルの賞金支払い時に、販売されたチップの{percent}%があなたに支払われます。最大30%。',
      winners: '入賞人数',
      share: '{n}位（%）',
      sum: '配分の合計は100%で、1位が最も高くなければなりません。',
      blindTooBig: 'ビッグブラインドは最低バイインを超えられません。',
      split: '販売されたチップの内訳：運営{fee}%、あなた{royalty}%、賞金{prize}%。',
      submit: 'テーブルを開く',
    },
    buy: {
      title: 'チップを購入',
      amount: 'バイイン（チップ）',
      range: '{min}から{max}まで。',
      split: '販売されたチップが賞金です：{places}。運営が{fee}%、テーブルの開設者が{royalty}%を受け取ります。',
      placeShare: '{n}位 {percent}%',
      submit: '{amount}でバイイン',
      closed: 'このテーブルはチップの販売を終了しました。',
    },
    chat: {
      title: 'チャット',
      viewers: '観戦者',
      players: 'プレイヤー',
      placeholder: 'メッセージを入力…',
      send: '送信',
      empty: 'まだ発言はありません。',
      signIn: 'ログインすると書き込めます。',
      playersOnly: 'ここに書き込めるのはテーブルのプレイヤーだけです。',
      page: 'プレイヤーのページ',
      mute: 'ミュート',
      unmute: 'ミュート解除',
      report: 'この発言を報告',
      reported: '運営者に報告を送りました。',
      reportFailed: '報告を送れませんでした。',
      muted: 'ミュート中',
    },
    history: {
      title: 'ハンド履歴',
      empty: 'まだ終わったハンドはありません。',
    },
    news: {
      sat: '{name}が着席しました',
      left: '{name}がテーブルを離れました',
      bust: '{name}が敗退しました',
      blinds: 'ブラインドが{sb}/{bb}になりました',
      over: 'テーブルは終了しました',
      paid: '{name}が{amount}を獲得',
      youPaid: '{amount}を獲得しました',
      yourTurn: 'ポーカーテーブルであなたの番です',
    },
    tx: {
      opening: 'テーブルを開いています',
      opened: 'テーブルが開きました',
      buying: 'チップを購入中',
      bought: 'チップを購入しました',
      leaving: 'テーブルを離れています',
      left: '退席しました。バイインが戻りました',
      cancelling: 'テーブルを閉じています',
      cancelled: 'テーブルを閉じました',
    },
  },

  blackjack: {
    table: 'ブラックジャックテーブル',
    tag: 'ライブテーブル',
    intro:
      '誰でも観戦できるテーブルです。テーブルの参加費を払って空席に着くか、ルームにいるプレイヤーに挑戦するか、自分のテーブルを開きましょう。',
    rules:
      'サイトのサーバーがシャッフルして配ります。カードがオンチェーンに載ることはありません。1〜3人ずつの2チームで対戦し、ディーラーはいません。毎ハンド新しいデッキを使います。交互にヒットかスタンドを選び、21に最も近い手札を持つチームがそのハンドを取ります。21を超えると脱落、ブラックジャックはほかのどの21にも勝ち、同点のハンドはやり直しです。1手{s}秒、時間切れでスタンドになります。テーブルの規定ハンド数を先に取ったチームがポットを獲得します。',
    split:
      'ポットの{winners}%は勝ったチームに均等に分配され、{creator}%はテーブルの開設者、{house}%は運営に入ります。1時間以内に支払われなかったテーブルは、参加費を全員に返金します。',
    you: 'あなた',
    sideA: 'チームA',
    sideB: 'チームB',
    versus: '{a} 対 {b}',
    hand: '第{n}ハンド',
    firstTo: '{n}ハンド先取',
    pot: 'ポット {sol}',
    entry: '参加費 {sol}',
    stood: 'スタンド',
    bust: 'バースト',
    empty: '空席',
    sit: '着席',
    sitAt: '{sol}で{n}番席に着く',
    waiting: 'プレイヤーを待っています：{n}/{seats}',
    starting: '満席になりました：カードを配っています…',
    yourTurn: 'あなたの番',
    theirTurn: '{name}の番',
    handWon: '{side}がこのハンドを取りました',
    push: '引き分け：このハンドはやり直しです',
    over: '{side}がテーブルを制しました',
    paying: '勝者に支払い中…',
    paid: '勝者1人につき{sol}',
    hit: 'ヒット',
    stand: 'スタンド',
    rematch: '再戦',
    back: 'すべてのテーブル',
    gone: 'このテーブルはもうありません',
    loading: 'テーブルを読み込み中…',
    offline: 'ルームに接続中…',
    signIn: 'ログインしてプレイ',
    signInHint: 'ウォレットで署名すると、この席があなたのものだとテーブルに伝わります。費用はかかりません。',
    connect: 'ウォレットを接続してテーブルに着きましょう',
    pickSeat: '空席を選んでプレイ',
    watching: 'このテーブルを観戦中です',
    leave: '参加費を持って退席',
    cancel: 'テーブルを閉じる',
    notSetUp: 'このネットワークでは、ブラックジャックはまだオープンしていません。',
    paused: 'ゲームは一時停止中です：いまはテーブルの開設も着席もできません',
    lobby: {
      title: 'テーブル',
      empty: '開いているテーブルがありません。最初のテーブルを開きましょう。',
      open: 'テーブルを開く',
      players: '{n}/{seats}',
      by: '{name}が開設',
      statusOpen: '募集中',
      statusPlaying: 'プレイ中',
      statusOver: '終了',
    },
    floor: {
      title: 'フロア',
      watch: '{name}のテーブル',
    },
    people: {
      title: 'ルームにいる人',
      empty: 'まだ誰もログインしていません',
      signIn: 'ログインするとここに表示されます',
      challenge: '挑戦する',
      invite: '招待する',
    },
    open: {
      title: 'テーブルを開く',
      challenge: '{name}に挑戦',
      hint: 'あなたが最初の席に着き、その席の参加費を支払います。最初のハンドが始まるまでは、参加費を持って退席できます。',
      entry: '参加費（チップ）',
      entryHint: '{min}以上。すべての席が同じ額を支払います。',
      format: 'プレイヤー数',
      target: '勝利に必要なハンド数',
      split:
        '満席の場合、ポットは{pot}です：あなたのチームが勝てば勝者1人につき{each}、相手チームなら{other}、テーブルの開設者であるあなたに{creator}、運営に{house}。',
      submit: '{sol}で開いて着席',
    },
    invite: {
      toast: '{name}からテーブルへの招待：{format}、参加費{sol}',
      join: 'テーブルを見る',
      sent: '{name}に招待を送りました',
    },
    news: {
      sat: '{name}が着席しました',
      left: '{name}が退席しました',
      youWon: '{sol}を獲得しました',
      yourTurn: 'ブラックジャックテーブルであなたの番です',
    },
    tx: {
      opening: 'テーブルを開いています',
      opened: 'テーブルが開き、着席しました',
      joining: '席に着いています',
      joined: '着席しました',
      leaving: '退席しています',
      left: '退席しました。参加費が戻りました',
      cancelling: 'テーブルを閉じています',
      cancelled: 'テーブルを閉じました',
    },
  },

  queens: {
    challenge: 'Queensで挑戦する',
    challenging: '{player}さんに挑戦：参加費と持ち時間を選んでください。対局はその人だけを待ちます。',
    anyone: '誰とでも対局する',
    /** The page’s tag. */
    tag: '1対1',
    board: 'Queensの盤',
    /** The two sides, by the colour of their pieces. */
    light: '明色',
    dark: '暗色',
    /** A square of the board, for screen readers. */
    squareEmpty: '{square}、空き',
    squarePiece: '{square}、{side}の{piece}',
    /** A square the picked piece may go to: `square` is one of the two lines above. */
    squareTarget: '{square}、あなたの駒はここに動けます',
    pieces: {
      king: 'キング',
      queen: 'クイーン',
      rook: 'ルーク',
      bishop: 'ビショップ',
      knight: 'ナイト',
      pawn: 'ポーン',
    },
    you: 'あなた',
    winner: '勝者',
    notSetUp: 'このネットワークでは、Queensはまだオープンしていません。',
    paused: '新しい対局の開始は一時停止中です。進行中の対局は最後まで続きます。',
    connect: 'ウォレットを接続してプレイしましょう。観戦は誰でもできます。',
    yours: 'あなたの対局',
    modes: '参加費と持ち時間を選ぶ',
    /** A match’s mode: its entry and each player’s time. */
    mode: '{amount}・{minutes}分',
    minutes: '各{n}分',
    someoneWaits: 'プレイヤーが待っています',
    openOne: '対局を開く',
    fee: '勝者は両者の参加費から運営手数料{percent}%を引いた額を受け取ります。引き分けなら、手数料なしでそれぞれの参加費が戻ります。',
    live: '対局中',
    noLive: '現在、進行中の対局はありません。',
    recent: '最近終了',
    noRecent: '過去1時間に終了した対局はありません。',
    howTitle: '遊び方',
    how: {
      deal: '各プレイヤーには、キング1つ、クイーン1〜3つ、そしてワイルドカード（ナイト、ルーク、ビショップ、ポーン、またはなし）が配られます。駒は各プレイヤーの自陣2段のランダムなマスに置かれ、最初はどの駒も攻撃されていません。',
      moves:
        '駒の動きはチェスと同じです。キャスリング、アンパッサン、ポーンの2マス前進はありません。相手側の最奥の段に到達したポーンはクイーンになります。',
      first: '先手はランダムに決まります。対局の最初の手でチェックをかけることはできません。',
      win: 'チェックメイトしたとき、相手の持ち時間が切れたとき、または相手が投了したときに勝ちとなります。',
      draw: 'ステイルメイトのとき、どちらのプレイヤーにもクイーン、ルーク、ポーンが残っていないとき、両者が合意したとき、または600手に達したときは引き分けです。クイーン、ルーク、ポーンのいずれも持たないプレイヤーを相手に持ち時間が切れた場合も引き分けです。',
      clock:
        '各プレイヤーの持ち時間は、対局全体で1分、3分、または5分です。自分の手番の間、自分の時計が進みます。最初の時計は駒が配られてから10秒後に動き始め、各手の最初の0.8秒は数えません。',
      pay: '両プレイヤーは同額の参加費を賭けます。勝者は両者の参加費から運営手数料を引いた額を受け取ります。引き分けなら、手数料なしでそれぞれの参加費が戻ります。',
      chain:
        'Solana上のプログラムが、2人目のプレイヤーが参加する時点では誰も知らないブロックハッシュから駒を配り、すべての手と両者の持ち時間を確認し、支払いを行います。対局は終了後1時間、オンチェーンに残ります。',
    },
    /** A match’s state, in the lists and over its board. */
    invited: '挑戦が届いています',
    waiting: 'プレイヤーを待っています…',
    dealing: '駒を配っています…',
    inPlay: '{n}手目',
    drawn: '引き分け',
    wonBy: '{player}が{amount}を獲得',
    reasons: {
      pending: '対局中',
      checkmate: 'チェックメイト',
      stalemate: 'ステイルメイト',
      material: 'どちらもメイトできません',
      agreed: '合意による引き分け',
      time: '時間切れ',
      resigned: '投了',
      moveCap: '手数の上限に到達',
    },
    lobby: 'すべての対局',
    view3d: '3D盤',
    viewFlat: '平面の盤',
    gone: 'ここに対局はありません。対局は終了の1時間後にクローズされ、キャンセルされた対局はすぐになくなります。',
    /** Over the board: each player’s entry and what the match holds. */
    stakes: '各{amount}・対局の合計{pot}',
    startsIn: '時計は{n}秒後に動き始めます',
    yourMove: 'あなたの手番',
    theirMove: '相手の手番',
    check: 'チェック',
    sending: '手を送信中…',
    styles: {
      label: '駒と盤',
      pieces: '駒',
      board: '盤',
      marble: '大理石',
      casino: 'カジノ',
      simple: 'シンプル',
      wood: '木',
      felt: 'フェルト',
    },
    youWon: '{amount}を獲得しました',
    youLost: '{amount}を失いました',
    cancel: 'キャンセルして参加費を取り戻す',
    join: '{amount}で参加',
    offerDraw: '引き分けを提案',
    acceptDraw: '引き分けを受け入れる',
    drawOffered: '引き分けを提案中',
    drawOfferedYou: '相手が引き分けを提案しています。手を指すと断ることになります。',
    resign: '投了',
    resignSure: '投了して対局に負ける',
    rematch: '再戦',
    acceptRematch: '再戦を受ける',
    tx: {
      opening: '対局の開始',
      opened: '対局を開きました。プレイヤーを待っています。',
      joining: '対局への参加',
      joined: '参加しました。数秒で駒が配られます。',
      moving: '着手',
      offering: '引き分けの提案',
      resigning: '投了',
      cancelling: '対局のキャンセル',
      /** A step sent without the wallet did not show up on-chain in time. */
      lost: '{label}：反映されませんでした。もう一度お試しください。',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'ライブテーブル',
    table: 'バカラテーブル',
    player: 'プレイヤー',
    banker: 'バンカー',
    /** Beside a hand’s total, for screen readers. */
    total: '合計{n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'ナチュラル',
    you: 'あなた',
    /** What a seat costs each hand. */
    entry: '1席{amount}',
    pot: 'ポット {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'ハンド {n}/{of}',
    roundOpen: 'ハンド {n}',
    /** A table’s creator. */
    by: '{name}のテーブル',
    back: 'すべてのテーブル',
    playerWins: 'プレイヤーの勝ち',
    bankerWins: 'バンカーの勝ち',
    tie: '引き分け',
    youWon: '{amount}を獲得しました',
    youLost: '{amount}を失いました',
    push: '引き分け：{amount}が戻りました',
    waiting: 'プレイヤーを待っています',
    dealing: '席の支払いが済みました。数秒でカードが配られます。',
    deal: 'カードを配る',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: '自分のカードをタップしてめくる',
    /** A free seat’s button: the side and the entry. */
    joinSide: '{amount}で{side}側に着席',
    freeSeat: '空席',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: '今すぐ配る',
    startHint: '両サイドにプレイヤーが1人ずつ着くと配れます。',
    leave: 'テーブルを離れる',
    cancel: 'テーブルを終了する',
    nextHand: '席に着くと次のハンドが始まります。',
    over: 'このテーブルはすべてのハンドを終えました。',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      '勝ったサイドがポットの{prize}%を分け合い、テーブルの作成者が{royalty}%、運営が{fee}%を受け取ります。引き分けなら参加費はすべて戻ります。',
    rules:
      '各ハンドはプログラム自身が配ります。配ることが決まった時点ではまだ来ていなかったSolanaのスロットのハッシュを使うので、どのサーバーも先にカードを見ることはできません。プント・バンコの通常の引きルールが適用され、9に近いハンドが勝ちます。',
    loading: 'テーブルを探しています…',
    offline: '接続されていません。接続が戻るとテーブルも戻ります。',
    gone: 'このテーブルは閉じられました。',
    connect: 'ウォレットを接続してプレイしましょう。',
    notSetUp: 'このネットワークでは、バカラはまだオープンしていません。',
    paused: '新しいテーブルと席の受付は一時停止中です。',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'テーブル',
      empty: 'オープン中のテーブルはありません。最初のテーブルを開きましょう。',
      openOne: 'テーブルを開く',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: '対',
      open: '席を販売中',
      dealing: '配布中',
      over: '終了',
    },
    /** The form of a new table. */
    terms: {
      title: 'テーブルを開く',
      entry: '1席の参加費（チップ）',
      minEntry: '{amount}以上',
      format: '席：プレイヤー対バンカー',
      playerSeats: 'プレイヤーの席',
      bankerSeats: 'バンカーの席',
      rounds: 'ハンド数',
      one: '1ハンド',
      many: '複数',
      noLimit: '無制限',
      seat: 'あなたの席',
      hostOnly: 'ホストのみ',
      submit: 'テーブルを開く',
      submitFor: '{amount}で開いて着席',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'ルームにいる人',
      empty: 'まだ誰もサインインしていません。',
      invite: '招待',
      invited: '招待済み',
      signIn: 'サインインするとここに表示されます。',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name}さんからテーブルへの招待が届きました',
      terms: '{player}対{banker}、1席{amount}',
      go: 'テーブルを見る',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'プレイ済みのハンド',
      empty: 'まだハンドはありません。',
    },
    phase: {
      seats: '着席',
      deal: '配札',
      reveal: 'オープン',
      result: '結果',
    },
    tx: {
      opening: 'テーブルの開設',
      opened: 'テーブルを開きました',
      joining: '着席',
      joined: '着席しました',
      leaving: 'テーブルからの退席',
      left: '参加費が戻りました',
      starting: 'ハンドの開始',
      started: '数秒でカードが配られます',
      cancelling: 'テーブルの終了',
      cancelled: 'テーブルを終了しました。参加費は戻りました',
      dealing: 'カードの配布',
      dealt: 'カードが配られました',
    },
  },

  player: {
    page: 'プレイヤー',
    yourPage: 'あなたのページ',
    noProfile: 'このウォレットにはまだプロフィールがありません。',
    wins: '勝ったラウンド',
    noWins: 'まだ勝ちはありません。',
    bets: '最近のベット',
    noBets: '表示するベットはありません。',
    record: '成績',
    latest: '最近のゲーム',
    outcome: { w: '勝ち', l: '負け', d: '引き分け' },
  },

  share: {
    label: '共有',
    copied: 'リンクをコピーしました',
  },

  leaderboard: {
    title: 'ランキング',
    description: 'S☉Luckyで最も多く獲得したプレイヤー（今週と累計）。',
    week: '今週',
    all: '累計',
    game: 'ゲーム',
    allGames: 'すべてのゲーム',
    record: '勝ち {w} · 負け {l} · 引き分け {d}',
    empty: 'まだ集計されたゲームはありません。',
    failed: 'ランキングを読み込めませんでした。少し待ってからもう一度お試しください。',
    counts:
      'サイトがSolana上で終了を確認したゲームを集計します。宝くじやルーレットのラウンドは勝者を、テーブルやQueensの対局はすべてのプレイヤーを数えます。週は月曜日の00:00 UTCに始まります。',
  },

  siteChat: {
    title: 'チャット',
    description: 'サイトの全員が読めます。書き込めるのはプロフィールのあるプレイヤーです。',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'ラウンド {round}',
    winnerTakes: '当選者の賞金 {prize}',
    lastDraw: '前回の抽選',
    closesIn: '締め切りまで',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'このラウンドのチケットはまだありません。番号を選んで購入しましょう。',
    connect: 'ウォレットを接続して遊べます。チケットはここに表示されます。',
    missed: 'はずれ',
    won: '当選',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'ラウンド {round} の抽選結果',
    number: '当選番号',
    youWon: '{amount}が当たりました！',
    winner: '当選者の賞金は{amount}',
    see: '抽選を見る',
    close: '閉じる',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: '履歴',
    total: '合計',
    games: '回',
    spins: '回',
    waiting: '抽選待ち',
    settle: '精算',
    settleDay: '{day}を精算',
    anyone:
      '終了したラウンドは、誰でも締め切り、抽選し、支払うことができます。かかるのはネットワーク手数料だけで、賞金は必ず当選者に支払われます。',
    winners: '当選者',
    noWinners: '当選者はまだいません',
    firstDraw: '最初の当選者がここに表示されます。',
    chart: 'ラウンド別ポット',
    chartEmpty: '終了したラウンドはまだありません。',
    chartLabel: '直近{n}ラウンドのポット。すべての値は下のリストにあります。',
  },

  status: {
    open: '受付中',
    toClose: '締め切り待ち',
    toDraw: '抽選待ち',
    checking: '予想を判定中',
    unpaid: '抽選済み・未払い',
    paid: '支払い済み',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who}さんからQueensの挑戦が届きました',
    seeChallenge: '対局を見る',
    live: 'ライブ',
    connecting: '接続中',
    offline: 'オフライン',
    atTable: 'テーブルに{n}人',
    picking: '{n}人が選択中',
    you: 'あなた',
    joined: '参加',
    now: 'たった今',
    empty: 'テーブルは開いています。次のチケットは、確定した瞬間にここに表示されます。',
    emptyBets: 'ベット受付中です。次のベットは、確定した瞬間にここに表示されます。',
    joinedOne: '新しいプレイヤーがテーブルに参加しました',
    joinedMany: '新しいプレイヤー{n}人がテーブルに参加しました',
    hereNow: '現在{n}人が参加中',
    locked: '{who}が{number}を確保しました',
    lockedMany: '{who}が{n}個の番号を確保しました',
    potNow: 'ポットは{pot}になりました（チケット{n}枚）',
    potBets: 'ポットは{pot}になりました（ベット{n}件）',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who}がログインしました',
    signup: '{who}がS☉Luckyに参加しました',
    won: '{who}が{amount}を獲得しました',
    wonWith: '{game}で番号{number}が当選',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'ウォレットで承認してください…',
    cancel: 'キャンセル',
    otherWay: '別の方法で試す',
    abandoned:
      'ページはウォレットの応答を待つのをやめました。ウォレットにまだリクエストが表示されている場合は、そこで拒否してください。',
    done: '{label}：完了',
    cancelled: '{label}：キャンセルされました',
    failed: '{label}に失敗しました',
    view: 'トランザクションを見る',
    buying: '番号{number}の購入',
    bought: '番号{number}はあなたのものです。幸運を祈ります！',
    repin: '{day}の抽選スロットの再固定',
    closing: '{day}の締め切り',
    drawing: '{day}の抽選',
    paying: '{day}の当選者への支払い',
    paid: '{day}の当選者に{amount}を支払いました',
    settleFailed: '{day}を精算できませんでした',
    slowSlot: 'クラスターが抽選スロットに到達するまで時間がかかっています。1分後にもう一度お試しください。',
    noWinner: '当選チケットが見つかりませんでした。',
  },

  wallet: {
    connect: 'ウォレットを接続',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'おすすめ',
    title: 'ウォレットを接続',
    description: 'Wallet Standardに対応したSolanaウォレットなら、どれでも使えます。',
    none: 'このブラウザにSolanaウォレットが見つかりません。ウォレットをインストールしてから、ページを再読み込みしてください：',
    phone: 'スマホのブラウザにはウォレット拡張機能がありません。ウォレットアプリでS☉Luckyを開いて接続してください：',
    openIn: '{wallet}で開く',
    getApp: 'ウォレットアプリをお持ちでない場合は、インストールしてからその中でS☉Luckyを開いてください：',
    failed: '{wallet}に接続できませんでした',
    noAccount:
      '{wallet}からSolanaアカウントが共有されませんでした。{wallet}でSolanaアカウントを追加または選択してから、もう一度接続してください。',
    copied: 'アドレスをコピーしました',
    balance: '残高',
    ticketsLeft: 'あとチケット{n}枚分',
    needMore: 'プレイにはさらにSOLが必要です',
    numbers: 'このラウンドのあなたの番号',
    copy: 'アドレスをコピー',
    explorer: 'エクスプローラー',
    play: 'プレイ',
    disconnect: '切断',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: '席へどうぞ',
      signin: 'おかえりなさい',
      edit: 'あなたのプロフィール',
    },
    body: '名前、アイコン、旗を選んでください。あなたがログイン、ベット、当選するたびに、S☉Luckyにいる全員に表示されます。',
    signinBody: 'ウォレットでメッセージに署名すると、この端末で{name}としてログインできます。',
    name: 'ユーザー名',
    namePlaceholder: 'lucky_pirate',
    nameHint: '英字・数字・_ で3〜15文字',
    nameTaken: 'その名前はすでに使われています。',
    reroll: '別のアイコン',
    upload: 'アップロード',
    badImage: 'その画像は使用できませんでした。別の画像をお試しください。',
    flag: 'あなたの旗',
    adult: '18歳以上です',
    signNote:
      'ウォレットからメッセージへの署名を求められます。トランザクションではなく、手数料もかかりません。この端末で30日間ログインしたままになります。',
    join: '署名して参加',
    signIn: 'ログイン',
    save: '保存',
    later: '今はしない',
    minting: '{name} をミント中',
    mintNote:
      'まずウォレットで、このユーザー名を Solana 上でそのウォレットにミントするトランザクションを承認します。アカウントのレントとネットワーク手数料はあなたの負担です。',
    failed: 'プロフィールを保存できませんでした',
    /** In the wallet menu. */
    edit: 'プロフィールを編集',
    create: 'プロフィールを作成',
  },

  round: {
    title: '{day}のラウンド',
    back: 'ゲームに戻る',
    notDate:
      'これはこのゲームのラウンドではありません。毎日の宝くじのラウンドはYYYY-MM-DD、毎時の宝くじのラウンドはYYYY-MM-DDTHH、ルーレットのラウンドはYYYY-MM-DDTHH:MM、数字当てのラウンドは通し番号で名付けられています。',
    pruned: 'このラウンドはもうオンチェーンにありません',
    prunedHint:
      'ルーレットのラウンドのアカウントは、ラウンドの終了から1時間後にクローズされ、そのレントはキャッシャーに戻ります。誰もプレイしなかったラウンドには、もともとアカウントがありません。その抽選は、プログラムのトランザクション履歴に残ります。',
    kicker: 'ラウンド',
    nobody: 'このラウンドは誰もプレイしませんでした',
    beFirst: 'このラウンドで最初のチケットを買いましょう。',
    onlyExists: 'ラウンドは、最初のチケットが売れた時点で初めて作られます。',
    pot: 'ポット',
    usd: '今日の価格で{usd}',
    winner: '当選者',
    won: '{payout}を獲得 · 手数料{fee}',
    unpaid: '未払い',
    anyone: 'このラウンドは誰でも完了させられます。かかるのはネットワーク手数料だけです。',
    settle: 'このラウンドを精算',
    sold: '販売済みチケット',
    price: 'チケット価格',
    minBet: '最低ベット額',
    fee: '運営手数料',
    slot: '固定スロット',
    check: '抽選を検証',
    formula: '乱数 = sha256(エントロピー ‖ スロットハッシュ ‖ 抽選スロット ‖ ラウンドアドレス)',
    recompute: 'ブラウザで再計算',
    entropy: 'エントロピー（すべての購入を順にハッシュしたもの）',
    slotHash: 'スロット{slot}のスロットハッシュ（プログラムがSlotHashes sysvarから読み取ったもの）',
    randomness: '乱数',
    winning: '当選チケット',
    winningFormula: '先頭8バイトをu64として mod {count} = {drawn}、最も近いチケットは{number}',
    winningFormulaRoulette: '先頭8バイトをu64として mod {count} = {drawn}、ボールは{number}に止まりました',
    ball: 'ボールが止まった番号',
    guessFormula:
      '先頭8バイトをu64として mod {left}（まだ試されていない番号の数）= {r}、{batch}（この判定の予想の数）未満：購入#{index}が番号を見つけました',
    ok: '抽選結果は正しく検証されました。',
    mismatch: '不一致：保存された結果が入力と一致しません。',
    got: 'あなたのブラウザでの結果：{hash}…、番号{number}。',
    tickets: 'チケット',
    ticketsHint: '払い出し後に所有者がクローズしたチケットは、ここには表示されません。合計はラウンドに残ります。',
    noTickets: 'このラウンドには、クローズされていないチケットは残っていません。',
    account: 'ラウンドのアカウント{address} · {day}',
  },

  country: {
    private: '海賊',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'エラー {code}',
    title: 'ここに運はありません',
    body: '招き猫が何度も招いてみましたが、このページは現れませんでした。',
    brokenTitle: '何かが壊れました',
    brokenBody: '招き猫がテーブルから何かを落としてしまいました。少ししてからもう一度お試しください。',
    home: 'ホームに戻る',
    retry: '再試行',
    pet: '招き猫をなでる',
    quips: {
      look: 'ニャー？コインの下を全部探しましたが、何もありませんでした。',
      wheel: '{code}はルーレットにすらありません。99までです。',
      wave: '招くのは福です。迷子のページではありません。',
      fetch: '取ってきてあげたいけれど、取ってこられるのはコインだけです。',
      bag: '幸運の袋にも入っていません。',
      again: 'もう一回なでてください。ページは戻りませんが、気持ちいいです。',
      jackpot: 'ジャックポット！なでなでの、ですけど。ページはまだ見つかりません。',
    },
  },

  errors: {
    rejected: 'ウォレットでリクエストをキャンセルしました。',
    taken: 'この番号はこのラウンドですでに誰かが持っています。別の番号を選んでください。',
    funds: 'ウォレットのSOLが足りません。',
    noSol: 'このウォレットにはこのネットワークのSOLがまだありません。SOLを入れてから、もう一度お試しください。',
    wrongCluster:
      'ウォレットが別のネットワークにトランザクションを送信しました。{network}に切り替えてから、もう一度お試しください。',
    notSetUp: 'このゲームはこのネットワークではまだ設定されていません。',
    outdated: 'アプリが古くなっています。ページを再読み込みしてから、もう一度お試しください。',
    expired:
      'トランザクションは確認される前に期限切れになりました。もう一度試す前に、ウォレットの履歴を確認してください。',
    walletFailed:
      'ウォレットが「Unexpected error」を返し、署名しませんでした。ウォレットの画面を閉じ、ロックして再度ロック解除するか拡張機能を再起動してから、もう一度お試しください。',
    walletNetwork:
      'ウォレットが{network}になっているか確認してください（Phantomの場合：Settings → Developer Settings → Testnet Mode）。または別のウォレットをお試しください。',
    rateLimited:
      'RPCエンドポイントがリクエストを制限しています（HTTP 429）。1分ほど待ってから、もう一度お試しください。',
    rpcHttp: 'RPCエンドポイントがHTTPエラー{status}を返しました。',
    unknown: '問題が発生しました。',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'この操作は権限者のみ実行できます。',
      invalidTicketPrice: 'チケット価格は10チップ以上にする必要があります。',
      feeTooHigh: '手数料が上限の20%を超えています。',
      invalidMaxNumber: '最大番号は0より大きくする必要があります。',
      paused: 'チケットの販売は一時停止中です。',
      wrongRound: 'チケットは販売中のラウンドの分しか購入できません。',
      numberOutOfRange: '番号が範囲外です。',
      invalidCountry: '国は大文字のISO 3166-1 alpha-2コードで指定する必要があります。',
      roundNotOpen: 'ラウンドは受付中ではありません。',
      roundNotOver: 'ラウンドはまだ終了していません。',
      roundAlreadyDrawn: 'ラウンドはすでに抽選済みです。',
      drawStillPossible: '固定されたスロットはまだ抽選に使えます。',
      roundNotClosed: 'ラウンドは締め切られていません。',
      targetSlotNotReached: '固定されたスロットにまだ到達していません。',
      randomnessUnavailable:
        '固定されたスロットのハッシュはまだ読み取れません。少し待ってから再試行するか、期限切れになった後にラウンドを再度締め切ってください。',
      roundNotDrawn: 'ラウンドはまだ抽選されていません。',
      notWinningTicket: 'これは当選チケットではありません。',
      roundNotSettled: 'ラウンドはまだ精算されていません。',
      overflow: '算術オーバーフローです。',
      priceChanged: 'チケット価格が、承認した価格より高くなっています。',
      roundFull: 'このラウンドは、保持できる上限までチケットを販売しました。',
      nothingToCheck: '判定する新しい予想はありません。',
      batchSealed: '最新の予想を判定中です。数秒後にもう一度お試しください。',
      invalidGame: '不明なゲームです。',
      ticketsMismatch: '番号ごとにチケットアカウントを1つずつ指定し、番号は少なくとも1つ必要です。',
      wrongTicketAccount: '番号と一致しないチケットアカウントがあります。',
      allTaken: 'どの番号もすでに選ばれていました。ほかの番号を選んでください。',
      notSessionKey: 'このブラウザの鍵ではこのチップでプレイできません。ウォレットで再度承認してください。',
      sessionExpired:
        'このブラウザがあなたのチップでプレイできる許可は終了しました。次にプレイするときに、ウォレットで更新されます。',
      invalidSessionExpiry: 'ブラウザがあなたのチップでプレイできるのは最長30日間です。',
      notPrunable: 'オンチェーンから整理できるのは、ルーレットのラウンドだけです。',
      pruneTooEarly: 'ラウンドは終了後1時間、オンチェーンに残ります。',
      invalidBet: 'ベットには、0から99までの番号と、それぞれの賭け金が必要です。',
      betTooLow: 'ベットがテーブルの最低ベット額を下回っています。',
      notWinningBet: 'これは当たりのベットではありません。',
      betWon: 'このベットは当たりです。クローズではなく、支払いの対象です。',
      stakeTooLow: '賭け金がテーブルの最低額を下回っています。',
      tableNotOpen: 'このテーブルはもうオープンしていません。',
      seatTaken: 'その席はたった今埋まりました。別の席を選んでください。',
      tableStarted: 'テーブルは始まっています。席は締め切られました。',
      alreadySeated: 'すでにこのテーブルに着席しています。',
      tableNotJoined: 'このテーブルはカードの配布待ちではありません。',
      tableNotDealt: 'このテーブルではまだカードが配られていません。',
      ownTable: '自分のテーブルには参加できません。',
      tableChanged: 'テーブルが変わりました。賭け金かサイドが、あなたが承諾したものと違います。',
      tableCloseTooEarly: 'テーブルはカードの配布後1時間、オンチェーンに残ります。',
      invalidMode: 'その参加費または持ち時間は存在しません。',
      matchNotWaiting: 'この対局はもうプレイヤーを待っていません。',
      matchExpired: 'この対局の待機は更新されませんでした。参加費は対局を開いたプレイヤーに戻ります。',
      matchStillWaiting: 'この対局はまだプレイヤーを待っています。',
      matchChanged: '対局の内容が変わりました。参加費、手数料、または持ち時間が、承認したものと異なります。',
      ownMatch: '自分自身とは対局できません。',
      notInvited: 'この対局は別のプレイヤーのために確保されています。',
      matchNotDealing: 'この対局は駒の配布を待っていません。',
      matchNotPlaying: 'この対局は進行中ではありません。',
      notInMatch: 'あなたはこの対局のプレイヤーではありません。',
      notYourTurn: 'あなたの手番ではありません。',
      staleMove: 'この手が届く前に、盤面が先に進みました。',
      illegalMove: 'その手は指せません。',
      outOfTime: '持ち時間が切れました。',
      clockRunning: '持ち時間はまだ切れていません。',
      matchNotOver: 'この対局はまだ終わっていません。',
      matchNotSettled: 'この対局の支払いはまだ済んでいません。',
      matchCloseTooEarly: '対局は終了後1時間、オンチェーンに残ります。',

      notEnoughChips: 'チップが足りません。キャッシャーで追加購入してください。',
      wrongPurse: 'このチップは別のプレイヤーのものです。',
      cashierLow: 'キャッシャーは現在この額を支払えません。少ない額にするか、後でもう一度お試しください。',
      chestNotOnSale: 'その宝箱は現在販売されていません。',
      badPrice: 'これはPythのSOL/USD価格ではありません。',
      priceStale: 'SOLの価格が古すぎます。数秒後にもう一度お試しください。',
      priceUncertain: '現在、SOLの価格の不確実性が高すぎます。少し待ってからもう一度お試しください。',
    },
  },

  legal: {
    kicker: '法的情報',
    updated: '最終更新：{date}',
    onThisPage: 'このページの内容',
    others: 'その他の法的文書',
    translated: 'このページは英語の原文を翻訳したものです。内容に相違がある場合は、英語版が優先されます。',
    readEnglish: '英語で読む',
    repository: 'ソースリポジトリ',

    pages: {
      notice: {
        label: '運営者情報',
        description: 'S☉Luckyの運営者、連絡先、適用される文書。',
      },
      terms: {
        label: '利用規約',
        description: 'サイトの利用とプレイのルール、そしてプログラムが約束すること・しないこと。',
      },
      privacy: {
        label: 'プライバシーポリシー',
        description: 'Solana上で公開される情報、当社のサーバーが見る情報、そして当社が決して収集しない情報。',
      },
      cookies: {
        label: 'Cookieとストレージ',
        description: 'Cookieもトラッカーもありません。アプリがブラウザに保存する設定について。',
      },
      play: {
        label: '責任あるプレイ',
        description: '確率の仕組みと、プレイが楽しくなくなったときに助けを得られる場所。',
      },
    },

    notice: {
      description: 'S☉Luckyの運営者、連絡先、そして利用時に適用される文書。',
      operator: {
        title: 'S☉Luckyの運営者',
        body: 'S☉Luckyは{operator}が開発・運営しています。メール（{email}）でお問い合わせいただけるほか、当社について詳しくは{site}をご覧ください。',
      },
      software: {
        title: 'プログラムとサイト',
        intro: 'S☉Luckyは2つの部分で構成されています：',
        program:
          '{name}は、チケットを販売し、各日のポットを保管し、当選者に支払うSolanaのプログラムです。このサイトは、Solana {cluster}上の{address}にあるプログラムを使用しています。このサイトを使わずに、誰でもプログラムを直接利用できます。',
        programName: 'プログラム',
        site: '{name}は、プログラムの公開データを表示し、あなた自身のウォレットから、またはあなたのチップでプレイするためにウォレットがブラウザへの保存を許可した鍵から、トランザクションを送信するのを手助けします。当社のサーバーがあなたの鍵やSOLを預かることはありません。',
        siteName: 'このサイト',
      },
      documents: {
        title: '文書',
        intro: 'サイトを利用することは、以下の文書に同意することを意味します：',
      },
      security: {
        title: 'セキュリティ問題の報告',
        body: '公開のIssueは作成しないでください。件名を{subject}として{email}までメールで連絡してください。また、ほかのプレイヤーの資金に対しては決してテストを行わず、devnetかローカルのバリデーターを使ってください。報告に含めるべき内容と対象範囲は、{repository}にあるセキュリティポリシー{file}で説明しています。',
      },
      license: {
        title: 'オープンソースライセンス',
        body: 'プログラム、アプリ、運営用スクリプトは、MITライセンスのもとでオープンソースとして公開されています（{repository}の{file}）。© {years} {operator}。ライセンスはコードを対象とし、このサイトの利用には{terms}が適用されます。',
      },
    },

    terms: {
      description: 'S☉Luckyの利用ルールと、そのプログラムが約束すること・しないこと。',
      agreement: {
        title: '本規約について',
        p1: '本規約は、{operator}（以下「当社」）が運営するS☉Luckyのウェブサイトおよびアプリを利用する際に適用されます。利用することで、あなたは本規約に加え、{privacy}および{cookies}のページに同意したものとみなされます。同意しない場合は、サイトを利用しないでください。',
        p2: 'ゲーム自体はSolanaのプログラムです。当社のサーバーではなく、Solanaネットワーク上で動作するオープンソースのソフトウェアです。このサイトはそれを利用する方法の一つであり、誰でもプログラムを直接利用することもできます。',
      },
      eligibility: {
        title: 'プレイできる人',
        age: '18歳以上である必要があります。',
        legal:
          '宝くじや、偶然に左右されるオンラインゲームが、あなたにとって合法である場所でのみプレイできます。その確認はあなたの責任です。当社はあなたの所在地を確認しません。',
        own: '他人のためにプレイしたり、自分のものではないSOLでプレイしたりしないでください。',
      },
      money: {
        title: 'テストSOLと実際のSOL',
        test: 'このサイトは{cluster}で動作しています。チップの代金はテストSOLです。テストSOLはフォーセットから無料で入手でき、価値はありません。実際のお金と交換することはできず、チップやチップで獲得したものも同様に交換できません。',
        real: 'このサイトは{cluster}で動作しています。チップの代金は実際のSOLで、売り戻すと実際のSOLを受け取ります。',
      },
      rounds: {
        title: 'ラウンドの仕組み',
        intro: '以下のルールはプログラムが強制するものであり、サイトはそれを表示するだけです：',
        day: 'S☉Luckyには4つのゲームがあります。ルーレットでは、ラウンドはUTCの1分ごとに行われます。毎日の宝くじでは、UTCの1日ごとに、UTC 00:00から次の午前0時まで行われます。毎時の宝くじでは、UTCの1時間ごとに行われます。「数字当て」では、ラウンドに終了時刻はなく、予想がその番号を見つけるまで続きます。',
        number:
          'チケット1枚は1つの番号で、0からプログラムの設定で定められた最大番号まで、ルーレットでは0から99までです。各番号を持てるのは、1ラウンドにつき1枚のチケットだけです。',
        price:
          'チケット価格と運営手数料はゲームごとに定められています。これらは最大番号とともにラウンドの開始時にコピーされ、そのラウンドの間は固定されます。手数料がポットの20%を超えることは決してありません。購入時に、表示された価格より多く支払うことはありません。',
        pot: 'すべてのチケットの代金はそのラウンドのポットに入り、Solana上のそのラウンド専用のアカウントでチップとして計上されます。宝くじでは、0から最大番号までのランダムな番号が抽選され、それに最も近いチケットが当選します。同じ距離の場合は小さいほうの番号が当選します。ルーレットでは、プレイヤーは運営者のバンクを相手に、0から99までの番号に自分で決めた額を賭けます。0から99までのランダムな番号が抽選され、その番号を含むすべてのベットが、賭け金に100をカバーする番号の数で割った値を掛けた額から、ゲームのアカウントに設定されたハウスエッジを差し引いた額（端数切り捨て）を獲得します。バンクは、負う可能性のある支払い義務がチップの10分の1を超えることになるベットを受けません。すべてのベットの1%がルーレットのジャックポットに入ります。「数字当て」では、新しい予想がバッチごとに判定されます。バッチに番号が含まれる確率は、その予想の数を、まだ試されていない番号の数で割ったものです。これは、ラウンドの開始時に番号が隠されていた場合と同じ確率です。',
        draw: '宝くじのラウンドが終了した後、または新しい予想が判定を待っている時点で、誰でもラウンドを締め切り、抽選し、支払うことができます。当選チケットの所有者はポットの80%を受け取り、運営が手数料を受け取り、残りはそのゲームの次のラウンドで抽選されるようにプログラム内に残ります。ルーレットでは、バンクが勝ったすべてのベットに、その賭け金と同じ割合のボーナスチップを含めて勝ち分を支払い、負けた賭け金を受け取ります。勝ちが出たルーレットの抽選は1,440分の1の確率でジャックポットに当たります。当たった抽選の勝ったベットは、獲得額に比例してジャックポットの90%を分け合い、10%はジャックポットに残ります。',
        rent: 'ゲームのアカウントがクローズされると、そのレントはキャッシャーに戻ります。チケットとベットはそのラウンドの支払いが済んだ後、ルーレットのラウンドは終了から1時間後にクローズされます。宝くじのラウンドのアカウントは、ラウンドの公開記録としてSolana上に永久に残ります。',
        queens:
          'Queensはラウンド制ではなく、2人のプレイヤーの間で対局します。両者はチップで同額の参加費を賭け、参加費はSolana上のその対局専用のアカウントに保管されます。プログラムは、2人目のプレイヤーが参加する時点では誰も知らないブロックハッシュから、各プレイヤーにキング1つ、クイーン1〜3つ、ワイルドカード1つを配り、すべての手と両者の持ち時間を確認し、支払いを行います。勝者は両者の参加費から運営手数料を引いた額を受け取り、引き分けの場合は手数料なしでそれぞれの参加費が戻ります。持ち時間が切れたプレイヤーは負けとなりますが、相手にクイーン、ルーク、ポーンが1つも残っていない場合は引き分けです。誰も参加しなかった対局の参加費は、対局を開いたプレイヤーに戻ります。',
      },
      wallet: {
        title: 'ウォレットとトランザクション',
        own: 'あなたは自分のウォレットでプレイします。当社があなたの鍵を預かることはありません。あなたのチップはプログラムがあなたのウォレットのために保管しており、それを購入・売却できるのはあなたのウォレットだけで、当社が動かすことはできません。',
        sign: 'すべてのトランザクションには、あなた自身が、またはウォレットがブラウザへの保存を許可した鍵で署名し、Solanaのネットワーク手数料もあなたが支払います。承認されたトランザクションは確定的なものであり、当社が取り消し、巻き戻し、返金を行うことはできません。',
        public:
          'チケットの番号、その所有者のアドレス、チケットに選んだ国旗は、Solana上で永久に公開されます。それが何を意味するかは{privacy}で説明しています。',
        keys: 'ウォレットの鍵は安全に保管してください。当社を含め、誰もあなたの代わりに鍵を復元することはできません。',
      },
      operator: {
        title: '運営者にできること・できないこと',
        intro: 'プログラムの設定には権限者がおり、権限者は次のことができます：',
        price:
          '各ゲームのチケット価格（10チップ以上）と運営手数料（20%以下）を変更する。変更は、そのゲームで次に開始するラウンドから有効になります。',
        pause:
          '新しいラウンドと宝箱の販売を一時停止・再開する。一時停止で止まるのは新しいラウンドの開始と宝箱の販売で、販売中のラウンドは終了まで販売を続け、どのラウンドも引き続き抽選と支払いができ、チップも引き続き売り戻せます。',
        other: 'トレジャリー、最大番号、そして権限者自体を変更する。',
        cannot:
          'プログラムのコードは、権限者にもほかの誰にも、ラウンドのポットからチップを取り出したり、勝者、運営手数料、ハウスのバンク、そのゲームの次のラウンドまたはジャックポット以外に計上したりすること、手数料を超える額を取ること、プレイヤーのチップを動かすこと、購入者に表示価格より多く請求することを許しません。',
        upgrade:
          'このプログラムはアップグレード可能です。アップグレード権限を持つ者は別のコードをデプロイできるため、プログラムが変更不可能にされるか、マルチシグに引き渡されるまでは、あなたはその者を信頼していることになります。すべてのバージョンのソースは公開されており、READMEの「Verifiable builds」セクションで説明しているとおり、デプロイされたプログラムをソースと照合できます。',

        cashier:
          '販売する宝箱を選び、キャッシャーからトレジャリーにSOLを移す。これを、流通しているチップに必要のないSOLの範囲に制限する仕組みはオンチェーンにはないため、チップの売り戻しは、運営者がキャッシャーの資金を維持することに依存します。',
      },
      risks: {
        title: 'リスク',
        intro: 'プレイすることで、あなたは次の点を受け入れるものとします：',
        bugs: 'プログラム、アプリ、あなたのウォレットを含め、ソフトウェアにはバグがある可能性があり、バグによってチップやSOLを失うおそれがあります。',
        network:
          'Solanaや、サイトが使用するRPCエンドポイントは、遅延、混雑、停止することがあり、トランザクションが失敗したり、ラウンドの締め切り後に届いたりする可能性があります。',
        draw: '抽選には、ラウンドの締め切りや予想のバッチの確定の時点では誰も知らないSolanaのスロットのハッシュが使われます。プレイヤーはそれを予測できませんが、そのスロットを生成するバリデーターは結果を偏らせることができ、ラウンドを締め切った者は、不利な抽選をそのスロットが読み取れなくなるまで保留できます。これは検証可能な乱数オラクルではありません。',
        site: 'サイトはいつでも利用できなくなる可能性があります。プログラムとあなたのチケットは、サイトがなくても動作し続けます。',
        law: '宝くじや暗号資産に関する法律は国によって異なり、変わることがあります。',
      },
      use: {
        title: 'サイトの公正な利用',
        body: 'サイトやそのサーバーを攻撃したり過負荷をかけたりすること、それらの制限を回避しようとすること、ほかのプレイヤーを妨害すること、サイトを違法行為に利用することはしないでください。そうした行為を行った者からのアクセスを、当社はブロックすることがあります。',
      },
      liability: {
        title: '無保証',
        body: 'サイトとプログラムは「現状のまま」提供され、いかなる保証もありません。法律で認められる範囲において、当社は、チケットの喪失、トランザクションの失敗や遅延、バグ、ネットワークの問題、あなたが不公平だと考える抽選など、それらの利用から生じるいかなる損失についても責任を負いません。本規約のいかなる内容も、法律上当社が制限できない責任を制限するものではありません。',
      },
      openSource: {
        title: 'オープンソース',
        body: 'プログラム、アプリ、運営用スクリプトは、MITライセンスのもとでオープンソースとして公開されています。{repository}をご覧ください。このライセンスはコードを対象とし、本規約はこのサイトの利用を対象とします。',
      },
      changes: {
        title: '変更',
        body: '当社は本規約を更新することがあります。冒頭の日付は最終変更日を示し、ここに表示されている版がその日から適用されます。',
      },
      contact: {
        title: 'お問い合わせ',
        body: '本規約に関するご質問は{email}まで。',
      },

      chips: {
        title: 'チップ',
        value:
          'すべてのゲームはチップでプレイされ、チップはプログラムがあなたのウォレットのために管理するアカウントで計上されます。100チップは1米ドルに相当します。宝箱はドル建てで価格が付けられ、PythのSOL/USD価格をその信頼区間の下限で用いてSOLで支払われます。プログラムは、2分より古い価格や、不確実性が2%を超える価格を拒否します。',
        bonus:
          '大きな宝箱にはボーナスチップが付きます：1,000チップの宝箱は10%、10,000は20%、100,000は30%、1,000,000は40%、10,000,000は50%で、10,000,000の宝箱は運営者が開放したときにのみ販売されます。ボーナスチップは、ルーレットと宝くじではほかのチップより先に使われ、テーブルやQueensでは賭けることができず、売ることもできません。ボーナスチップを含むポットは、勝者に同じ割合でボーナスを支払います（端数は切り上げ）。',
        sell: 'チップは、ゲームが一時停止している間も含めていつでも売り戻すことができます。受け取るSOLは、Pythの価格をその信頼区間の上限で計算し、キャッシャーの10%の手数料を差し引いた額です。ただし、キャッシャーが支払いに十分なSOLを保有している場合に限ります。',
        key: 'あなたのウォレットは、ブラウザに保存された鍵に最長30日間あなたのチップでのプレイを許可でき、これによりプレイのたびにウォレットの確認が不要になります。また、その鍵にネットワーク手数料用の少額のSOLを渡します。この鍵にできるのは、ゲームであなたのチップを賭けることだけです。チップの購入と売却には、常にあなたのウォレットが必要です。',
        rent: '最初の購入では、あなたのチップを保管するアカウントのレントを支払います。ゲームが開くそれ以外のすべてのアカウントのレントは、キャッシャーが支払います。',
      },
    },

    privacy: {
      description: 'Solana上で公開される情報、当社のサーバーが見る情報、そして当社が決して収集しない情報。',
      summary: {
        title: '要点',
        account: 'アカウント、メールアドレス、登録は一切ありません。ウォレットでプレイします。',
        cookies: 'サイトはCookieを設定せず、アクセス解析、広告、トラッカーを一切読み込みません。',
        database:
          '当社が保持するのはこのページに記載されたものだけで、あなたに関するデータを販売したり共有したりしません。',
        public: 'あなたのチケットは、設計上Solana上で公開されます。そのおかげで、誰でもゲームを検証できます。',
        controller: '{operator}がサイトを運営し、サイトが扱うデータについて責任を負います。',
      },
      onChain: {
        title: 'Solana上で公開される情報',
        intro: 'チケットを購入すると、トランザクションとチケットのアカウントに、次の情報が公開記録されます：',
        address: 'あなたのウォレットアドレスと、それが署名するトランザクション',
        number: '選んだ番号、ラウンド、購入時刻',
        flag: 'チケットに選んだ国旗（🏴‍☠️ 海賊旗のままの場合はなし）',
        ledger:
          'ラウンドの抽選が行われると、そのアカウントには当選者のアドレス、当選番号とその国旗、払い出し額も記録されます。あなたのチップは、あなたのウォレットのアドレスから導かれるアドレスのアカウントで計上されるため、あなたが何枚持っているかは誰でも確認できます。Solanaは公開台帳です。誰でもこのデータを読むことができ、多くの人がそのコピーを保持しており、データは永久に残ります。チケットをクローズするとそのアカウントは削除されますが、それを作成したトランザクションとクローズしたトランザクションは台帳に残ります。当社もほかの誰も、それを変更または削除することはできません。',
        link: 'ウォレットアドレスはあなたの名前ではありませんが、たとえば利用した取引所を通じて、あなたと結びつけられることがあります。プレイをほかの活動と切り離しておきたい場合は、別のウォレットを使ってください。',
      },
      servers: {
        title: '当社のサーバーが見る情報',
        visit: 'すべての訪問',
        visitBody:
          'サイトはCloudflare上でホストされています。ほかのウェブサイトと同様に、ページを配信し、サイトを不正利用から守るために、あなたのIPアドレス、ブラウザのユーザーエージェント、リクエストしたページを受け取ります。Cloudflareは、{policy}に基づいて運用ログを一定期間保持します。当社はそれらを、サイトの運営と修正のためにのみ使用します。',
        policy: '同社のプライバシーポリシー',
        live: 'ライブテーブル',
        liveBody:
          'サイトを開いている間、ブラウザは当社のサーバーとの接続を維持し、誰がいて何が起きているかを全員が見られるようにします。サイト上の全員に表示されるのは、その接続専用のランダムなID、あなたが選んだ旗（海賊旗のままなら🏴‍☠️）、あなたが番号を入力中かどうか（番号そのものは決して表示されません）、そしてあなたがあるゲームでチケットを購入したばかりであることです。購入すると、あなたのページはラウンドとあなたの番号も送信します。当社のサーバーはそれらのチケットをSolana上で読み取り、あなたのプロフィールの名前とアイコン（プロフィールがない場合は短縮したウォレットアドレス）を、あなたの番号とポットとともに全員に表示します。当社のサーバーが支払う賞金も同じように表示されます。ログインしている場合は、あなたが来たときにも名前とアイコンが全員に表示されます。接続が閉じた後、接続に関する情報が保存・保持されることはありません。',
        profile: 'あなたのプロフィール',
        profileBody:
          'プロフィールを作成すると、当社のサーバーはそれをあなたのウォレットアドレスに紐づけて保存します：ユーザー名、旗、アイコン（自動生成されたもの、またはアップロードして64ピクセルに縮小したもの）、そして18歳以上であることを確認した日時です。プロフィールは公開されます：誰でもあなたのアドレスから調べることができ、サイト上の全員があなたのベットや当選の横にそれを目にします。ログインの際、ウォレットは、このサイト、あなたのアドレス、18+の確認、30日後の有効期限を記したメッセージに署名します。ブラウザはその署名を保持し、サイトを訪れたときに送信します。当社のサーバーはそれを検証しますが、保存はしません。プロフィールはいつでも変更できます。削除をご希望の場合は、{email}までメールをお送りください。',
        leaderboard: 'ランキング',
        leaderboardBody:
          '当社のサーバーは、Solana上で終了を確認したゲームをウォレットアドレスごとに集計します。勝ち・負け・引き分けの数と各勝利の支払額を累計・今週・ゲーム別に記録し、各ウォレットの直近50ゲームも保持します。宝くじやルーレットのラウンドは勝者だけを、テーブルやQueensの対局はすべてのプレイヤーを数えます。すべてSolanaの公開データに基づくもので、ランキングと各プレイヤーのページで公開されます。成績の削除を希望する場合は {email} までメールしてください。',
        chat: 'チャット',
        chatBody:
          'テーブルのチャットやサイトのチャットに書き込むと、当社のサーバーはその行をウォレットアドレスと時刻とともに、そのチャットの直近50行の中に保持し、サイトの全員があなたのプロフィール名と画像とともに見られます。運営者は行を削除したり、ルールに違反したウォレットを利用停止にしたりできます。利用停止になったウォレットは書き込み、招待、プロフィールの変更ができなくなり、その行はサイトのチャットから消えます。',
        reportBody:
          'チャットの発言を報告すると、当社のサーバーはあなたのウォレットアドレスを、その発言、発言者のアドレス、時刻とともに、直近200件の報告の中に保持し、運営者が確認します。',
        price: 'SOLの価格',
        priceBody:
          'あなたのウォレットのSOLをドルで表示するために、当社のサーバーはCoinbaseから、Coinbaseが応答しない場合はCoinGeckoからSOLの価格を取得し、1分間キャッシュします。これらのリクエストは当社のサーバーから送られ、あなたに関する情報は一切含まれません。キャッシャーの価格はSolana上のPythの価格アカウントから取得され、アプリはゲームと同じようにそれを読み取ります。',
        push: '抽選の通知',
        pushBody:
          'あるゲームの通知をオンにすると、ブラウザは当社のサーバーにプッシュ購読を渡します。これは、ブラウザのプッシュサービス（ブラウザによりGoogle、Mozilla、Apple、Microsoftのいずれかが運営）上のアドレスと、そこへ送るメッセージを暗号化するための鍵です。当社はこれを、あなたの言語と選んだゲームとともに保存し、それ以外は何も保存しません。ウォレットアドレスもIPアドレスも保存しません。それらのゲームのラウンドに当選者が出ると、当社のサーバーは結果を暗号化してそのプッシュサービス経由で送り、サービスが自らのポリシーのもとでブラウザに届けます。通知をオフにすると購読は削除されます。また、プッシュサービスから購読がもう存在しないと知らされたときも削除します。',
        pushTablesBody:
          'テーブルと対局の通知もオンにすると（ログインが必要です）、そのテーブルや対局から届くように、購読をウォレットアドレスにもひも付けて保存します：あなたの番、テーブルの開始、賞金の支払い、招待や挑戦。オフにするとアドレスは削除されます。',
      },
      thirdParties: {
        title: 'ブラウザが利用するサービス',
        rpc: '{name}（{endpoint}）：アプリはここからゲームを読み取り、ここを通じてトランザクションを送信します。そのエンドポイントは、運営者のポリシーのもとで、あなたのIPアドレスと、アプリが参照するアカウント（接続後はあなたのウォレットのアカウントを含む）を受け取ります。',
        rpcName: 'SolanaのRPCエンドポイント',
        rpcHost: 'このサイト上の{host}',
        rpcPublic: '{cluster}向けのSolana公開エンドポイント',
        wallet:
          '{name}（Solflare、Phantom、Backpackなど）：それぞれの開発元が提供するソフトウェアで、独自のポリシーがあります。サイトがウォレットに求めるのは、接続と、あなたが承認したトランザクションへの署名だけです。',
        walletName: 'あなたのウォレット',
        links:
          '{name}：Solana Explorer、Solanaのフォーセット、GitHub、当社のソーシャルアカウントはほかのサイトであり、それぞれ独自のポリシーがあります。',
        linksName: 'あなたが開くリンク',
        own: 'フォント、サウンド、画像は当社のドメインから配信されるため、サイトを読み込んでもほかの誰かに接続することはありません。',
      },
      browser: {
        title: 'ブラウザに残るもの',
        body: 'アプリは、ブラウザのローカルストレージにいくつかの設定を保存します：テーマ、最後に使ったウォレット、ログイン情報、国の選択、サウンド設定、言語、Queensの盤の見た目、キャッシャーのスタイル、ルーレットのルーム、ミュートしたプレイヤーです。その一覧は{cookies}ページにあります。チップを購入すると、アプリは、ウォレットがあなたのチップでのプレイを許可した鍵もブラウザのIndexedDBに保存します。ページはその鍵で署名できますが、鍵を読み取ることはできません。',
        cache:
          '接続がなくても開けるように、アプリは閲覧したページと自身のファイルのコピーもブラウザのキャッシュストレージに保存します。サイトの新しいバージョンが出るたびに置き換えられます。',
      },
      purposes: {
        title: '目的と、当社が決してしないこと',
        body: '当社が上記のデータを扱うのは、サイトを表示し、あなたがプレイを求めたゲームを実行し、サイトの安全を保ち、問題を修正するためだけです。あなたの追跡、広告用プロファイルの作成、広告の表示、データの販売、広告主とのデータ共有は行いません。',
      },
      rights: {
        title: 'あなたの選択と権利',
        flag: '国旗なしでも🏴‍☠️ 海賊旗の下でプレイでき、プロフィールも必要ありません。',
        clear: 'ブラウザの設定はいつでも消去でき、好きなときに新しいウォレットを使えます。',
        law: 'お住まいの地域によっては、あなたに関する個人データへのアクセス、訂正、削除を求める権利や、その利用に異議を申し立てる権利がある場合があります。{email}までメールをお送りいただければ回答します。あなたが作成を選んだプロフィールを除けば、当社があなたについて保持している情報はほとんどなく、Solana上の情報を変更または削除することはできません。',
      },
      children: {
        title: '子ども',
        body: 'S☉Luckyは18歳以上の方を対象としています。当社は、それより若い方のデータを故意に扱うことはありません。',
      },
      changes: {
        title: '変更とお問い合わせ',
        body: 'サイトのデータの扱い方が変わった場合は、このページを更新します。冒頭の日付は最終変更日を示します。ご質問は{email}まで。',
      },
    },

    cookies: {
      description: 'Cookieもトラッカーもありません。アプリがブラウザに保存する設定と、その削除方法。',
      none: {
        title: 'Cookieなし',
        p1: 'S☉LuckyはCookieを設定せず、アクセス解析、広告、トラッキングのスクリプトも一切読み込みません。サイトのセキュリティポリシーは、自身のドメインからのスクリプトのみを許可しています。',
        p2: '当社のホストであるCloudflareは、ボット対策が有効なとき、{cookie}などの厳密に必要なセキュリティCookieを設定することがあります。Cloudflareはそれを人間とボットを見分けるために使用します。詳しくは同社の{list}で説明されています。',
        list: 'Cookie一覧',
      },
      storage: {
        title: 'アプリがブラウザに保存するもの',
        intro:
          'アプリは、次回も残っているように、いくつかの設定をブラウザのローカルストレージに保存します。これらはあなたの端末に留まりますが、例外が二つあります。選んだ旗は購入したチケットに記録され、サイトにいる間はサイト上の全員に表示されます。また、ログイン情報はサイトを訪れたときに当社のサーバーに送信され、サーバーがそれがあなたのものであることを確認します。',
        key: 'キー',
        holds: '内容',
        saved: '保存されるとき',
        wallet: 'ウォレット拡張機能は、開発元のポリシーのもとで独自のデータを保存します。',
        cache:
          '接続がなくても開けるように、アプリは閲覧したページと自身のファイルのコピーもブラウザのキャッシュストレージに保存し、サイトの新しいバージョンが出るたびに置き換えます。抽選の通知をオンにすると、オフにするまでブラウザがプッシュ購読も保持します。チップを購入すると、ウォレットがそのチップでのプレイを許可した鍵もIndexedDBに保存します。このサイトのデータを消去すると、これらはすべて削除されます。',
      },
      keys: {
        theme: {
          holds: 'ライトまたはダークのテーマ。',
          when: 'テーマを切り替えたとき。',
        },
        look: {
          holds: '選んだテーマ（サイトの配色）。',
          when: 'テーマを選んだとき。',
        },
        wallet: {
          holds: 'アプリが再接続できるように、最後に接続したウォレットの名前とそのアドレス。',
          when: 'ウォレットを接続したとき。切断すると削除されます。',
        },
        session: {
          holds:
            'ログイン情報：ウォレットが署名したメッセージと、あなたのアドレスおよびその有効期限。これで30日間ログインしたままでいられます。',
          when: 'ログインしたとき、またはプロフィールを作成したとき。ウォレットを切断すると削除されます。',
        },
        country: {
          holds: 'チケットに選んだ国旗、または🏴‍☠️ 海賊旗。',
          when: '国旗を選んだとき。',
        },
        sound: {
          holds: 'サウンドのオン・オフ。',
          when: 'ミュートまたはミュート解除したとき。',
        },
        lang: {
          holds: '選んだ言語。アプリが別の言語を再び勧めないようにするためです。',
          when: '言語を選んだとき、またはあなたの言語でサイトを読むかどうかの提案に答えたとき。',
        },
        queensLook: {
          holds: 'Queensの3D盤で選んだ駒と盤。',
          when: 'Queensの対局画面で選んだとき。',
        },
        muted: {
          holds: 'ミュートしたプレイヤー：そのチャットの発言と招待はこの端末で非表示になります。',
          when: 'チャットでプレイヤーをミュート、またはミュート解除したとき。',
        },
        cashierLook: {
          holds: 'キャッシャーで最後に選んだスタイル。',
          when: 'キャッシャーでスタイルを選んだとき。',
        },
        room: {
          holds: 'ルーレットのテーブルに選んだルーム。',
          when: 'ルーレットでルームを選んだとき、またはチャイナかベガスのテーマを選んだとき。',
        },
      },
      clear: {
        title: '削除するには',
        disconnect: '{key}と{session}を削除するには、アプリでウォレットを切断してください。',
        site: 'すべてを削除するには、ブラウザの設定でこのサイトのデータを消去してください。',
        private: 'プライベートウィンドウでは、ウィンドウを閉じたときに削除されます。',
        reset: '削除しても、これらの設定がリセットされるだけです。チケットはSolana上にあり、引き続きあなたのものです。',
      },
      banner: {
        title: 'Cookieバナーがない理由',
        body: 'ここにはあなたを追跡するものは何もなく、上記の設定はすべて、あなたが設定したからこそ存在しています。そのため、同意したり拒否したりするものはありません。',
      },
    },

    play: {
      description: '確率の仕組みと、プレイが楽しくなくなったときに助けを得られる場所。',
      basics: {
        title: 'プレイする前に',
        age: 'S☉Luckyは、宝くじが合法な地域の18歳以上の方を対象としています。',
        test: 'このサイトはSolana {cluster}で動作しています。チップの代金は、無料で価値のないテストSOLです。お金を使わずにゲームの仕組みを知るのに適した方法です。',
        real: 'このサイトはSolana Mainnetで動作しています。チップの代金は実際のSOLです。',
        fun: '楽しみのためにプレイし、お金を稼ぐためや、失ったお金を取り戻すためには決してプレイしないでください。',
      },
      odds: {
        title: '確率を知る',
        same: '宝くじでは、ランダムな番号に最も近いチケットが当選します。あなたの確率は、番号の範囲のうち、ほかの誰の番号よりもあなたの番号に近い部分の割合です。ルーレットでは、100個の番号のうちn個を含むベットが勝つ確率は100分のnです。「数字当て」では、各判定で番号が見つかる確率は、新しい予想の数を、まだ試されていない番号の数で割ったものです。',
        label: 'ほかより当たりやすい番号はありません。抽選される番号は、範囲内のどの番号にも等しい確率でなります。',
        fee: '当選者はポットの80%を受け取ります。プログラムが上限を20%に定める運営手数料は残りから差し引かれ、余った分はそのゲームの次のラウンドに回ります。ルーレットでは、ベットには公正な配当からハウスエッジを差し引いた額が支払われ、その1%がジャックポットに入ります。つまり、プレイヤー全体で見ると、チケットとベットはそれに使われたお金から手数料またはエッジを引いた額を払い戻します。平均すると、チケット1枚やベット1つから戻る額は、その代金より少なくなります。',
        nothing: 'サイト上のどんな要素も、この確率を変えることはありません。',
      },
      final: {
        title: 'チケットは取り消せません',
        body: 'チケットやベットは、一度確定するとキャンセルや返金はできません。チップは売り戻せますが、キャッシャーが10%を差し引きます。また、ボーナスチップは売ることができません。',
      },
      habits: {
        title: '楽しく遊ぶために',
        budget: '失ってもよい額を事前に決め、それがなくなったらやめましょう。',
        chase: '負けを取り戻そうとしないでください。借りたお金や必要なお金で決してプレイしないでください。',
        mood: '動揺しているとき、疲れているとき、お酒を飲んだときはプレイしないでください。',
        breaks: '休憩をとり、プレイは生活の数ある要素の一つにとどめましょう。',
      },
      limits: {
        title: '自分で上限を設ける',
        intro:
          'S☉Luckyにはアカウントがないため、上限を設定したり、あなたの利用を制限したりすることはできません。上限は自分で設けることができます：',
        wallet: '使ってもよい額だけを入れた、別のウォレットを用意する。',
        block: 'ウェブサイトブロッカーや端末のペアレンタルコントロールを使って、サイトをブロックする。',
        trust: '信頼できる人に打ち明け、上限を守れるよう手伝ってもらう。',
      },
      help: {
        title: '助けを求める',
        intro:
          'プレイが楽しくなくなった場合や、身近な人があなたのプレイを心配している場合は、以下の独立した団体が無料で秘密厳守の支援を提供しています。当社はこれらの団体と提携していません。',
        worldwide: '世界各国：国別のミーティングと連絡先。',
        us: 'アメリカ合衆国。',
        uk: 'イギリス。',
        emergency: 'あなたやほかの誰かに差し迫った危険がある場合は、地域の緊急通報番号に電話してください。',
      },
    },
  },

  chips: {
    n: '{n}チップ',
    noPrompt: 'チップから支払い：ウォレットの確認は不要です。',
    buyMore: 'チップを購入',
    get: 'チップを入手',
    open: 'あなたのチップ：{chips}。キャッシャーを開く',
  },
  cashier: {
    kicker: 'S☉Luckyチップ',
    title: 'キャッシャー',
    description: 'SOLでチップを購入、または売り戻します。',
    close: 'キャッシャーを閉じる',
    theme: 'キャッシャーのスタイル',
    themes: {
      chinese: 'チャイナ',
      vegas: 'ベガス',
      pirate: '海賊',
      bitcoin: 'ビットコイン',
    },
    yours: 'あなたのチップ',
    chips: 'チップ',
    bonus: 'ボーナス',
    bonusHint: 'ルーレットと宝くじで使えます',
    live: '{date}まで、このブラウザはウォレットの確認なしであなたのチップでプレイします。',
    notLive:
      '次に購入またはプレイすると、このブラウザは30日間、ウォレットの確認なしであなたのチップでプレイできるようになります。',
    connect: 'チップを購入するにはウォレットを接続してください。',
    sell: 'チップを売る',
    sellAmount: '売るチップ',
    sellable: '{n}まで売却できます',
    all: 'すべて',
    sellNote: 'Pythの価格帯の上限でSOLで支払われ、キャッシャーの10%が差し引かれます。ボーナスチップは売れません。',
    sellFor: '{chips}を売る',
    chests: '宝箱',
    price: '1 SOL = {usd}（Pyth）',
    priceIssue:
      'PythのSOL価格が古すぎるか不確実すぎるため、現在は取引できません。少し待ってからもう一度お試しください。',
    closed: 'キャッシャーはまだ開いていません。',
    off: '-{percent}%',
    rare: 'レア',
    mix: '{chips}チップ + {bonus}ボーナス',
    buy: '購入',
    buyChest: '{chips}の宝箱を購入',
    buying: '{chips}を購入中',
    bought: '{chips}を購入しました。',
    selling: '{chips}を売却中',
    sold: '{chips}を売却しました。SOLはウォレットに入っています。',
    notes: {
      value:
        '100チップは{usd}に相当します。宝箱はドル建てで価格が付けられ、PythのSOL/USD価格をその範囲の下限で用いてSOLで支払われます。',
      bonus:
        '宝箱の割引分はボーナスチップとして付与されます。ボーナスはルーレットと宝くじで使え、テーブルでは使えず、売ることもできません。ボーナスを含むポットは、勝者に同じ割合でボーナスを支払います。',
      first: '最初の購入では、あなたのチップを保管するアカウントのレントとして◎{rent}も支払います。',
    },
  },
};

export default ja;
