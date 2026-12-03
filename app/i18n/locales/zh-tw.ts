/** Chinese (Traditional, Taiwan): translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const zhtw: Dict = {
  meta: {
    title: 'S☉Lucky：Solana 上的彩券遊戲',
    description:
      '每分鐘轉動輪盤、在每日或每小時彩券中選一個號碼，或是找出隱藏的號碼。彩券贏家拿走獎池的 80%；輪盤派發每期下注額的一半，並為週獎池注資。每一張彩券、每一筆下注、每一個獎池、每一次開獎都在 Solana 上，任何人都能查證。',
    ogImageAlt: 'S☉Lucky，Solana 上的彩券遊戲',
  },

  nav: {
    play: '遊玩',
    skip: '跳到主要內容',
  },

  lang: {
    label: '語言',
  },

  music: {
    label: '音樂播放器',
    play: '播放',
    pause: '暫停',
    next: '下一首',
    previous: '上一首',
    volume: '音量',
    seek: '播放位置',
    credit: '音樂：{artist}，{license}',
  },
  settings: {
    label: '設定',
    theme: '主題',
    light: '淺色',
    dark: '深色',
    sound: '聲音',
    back: '返回',
  },

  update: {
    title: '新版本已就緒',
    hint: '重新載入即可立即使用。下次切換頁面時也會自動載入。',
    reload: '重新載入',
  },

  install: {
    label: '安裝應用程式',
    ios: '要安裝 S☉Lucky，請開啟瀏覽器的「分享」選單，然後選擇「加入主畫面」。',
  },

  push: {
    on: '這個遊戲每期開出贏家時通知我',
    off: '關閉這個遊戲的通知',
    enabled: '通知已開啟',
    enabledHint: '{game}：每當有一期產生贏家，你都會收到通知。',
    disabled: '通知已關閉',
    blocked: '此網站的通知已被封鎖。請在瀏覽器設定中允許通知，然後再試一次。',
    failed: '無法變更通知，請再試一次。',
    lottery: '{round} 期：開出號碼 {drawn}。最接近的彩券 {winning} 贏得 ◎{prize}。',
    guess: '{round} 期：號碼是 {winning}。找到它的猜測贏得 ◎{prize}。',
  },

  header: {
    beta: '測試版',
    getSol: '取得 SOL',
    faucetTip: '開啟 Solana 水龍頭，已填好你的地址和 ◎{amount}',
  },

  network: {
    label: '網路',
    test: '測試網',
    main: '主網',
    testHere: 'Solana {cluster}：彩券以測試 SOL 支付，沒有實際價值',
    mainHere: 'Solana Mainnet：彩券以真實 SOL 支付',
    goTest: '用免費的測試 SOL 來玩',
    goMain: '在 Solana Mainnet 上用真實 SOL 來玩',
    soon: '即將推出',
  },

  faucet: {
    request: '在水龍頭申請測試 SOL',
    requestHint: '你的地址和 ◎{amount} 已填好：完成驗證，然後按下 Confirm Airdrop。',
    airdropped: '已空投 ◎1',
    airdroppedHint: '測試 SOL 已在 {cluster} 上入帳。現在可以買彩券了。',
    failed: '空投失敗',
    slow: '空投已被接受，但餘額尚未更新。請稍後重新整理。',
  },

  footer: {
    license: 'MIT 授權條款',
    program: '{cluster} 上的程式 {address}。',
    age: '僅限年滿 18 歲者。只為娛樂而玩，而且只在彩券合法的地方玩。',
    legal: '法律資訊',
    languages: '語言',
    source: '原始碼',
    builtOn: '基於 {solana} 打造',
    madeBy: '由 {nexow} 打造',
  },

  home: {
    lead: '每分鐘轉動一次的輪盤，每天開獎一次，每小時開獎一次，還有一個等你找出的隱藏號碼。彩券贏家拿走獎池的 80%，其餘累積到下一期；輪盤派發每期下注額的一半，並為週獎池注資。每一張彩券、每一個 lamport、每一次開獎都在 Solana 上，任何人都能查證。',
    playNow: '立即開玩',
    howItWorks: '運作方式',

    how: {
      tag: '運作方式',
    },

    fairness: {
      tag: '公平性',
      title: '別相信我們，自己查證。',
      description: 'S☉Lucky 是一個 Solana 程式，而不是替你保管資金的伺服器。以下規則由它的程式碼強制執行。',
      rules: {
        locked: {
          title: '獎池鎖在程式裡',
          description:
            '購買彩券的款項和下注的款項直接進入該期的帳戶。程式只會把贏家應得的份額支付給贏家（彩券為 80%，輪盤為 50%），把手續費支付給金庫，並把其餘部分轉入該遊戲的下一期，輪盤則轉入它的週獎池。營運方無法提領。',
        },
        draw: {
          title: '沒有人能預測的開獎',
          description:
            '每一筆購買都會混入該期的熵。一期結束時，它會鎖定一個幾秒後才會出現的插槽；這個插槽的雜湊值在那之前沒有人知道，由它選出用來衡量各張彩券的號碼。',
        },
        anyone: {
          title: '任何人都能執行',
          description: '關閉、開獎和派彩對所有人開放。就算營運方明天消失，任何玩家仍然可以完成每一期。',
        },
        browser: {
          title: '在瀏覽器中就能查證',
          description:
            '每一期的頁面都會用公開資料重新計算開獎：熵、插槽雜湊值、開出的號碼和最接近的彩券。輸入相同，贏家就相同。',
        },
        limits: {
          title: '對平台的硬性限制',
          description:
            '程式一律把彩券獎池的 80% 支付給贏家，或把輪盤一期下注額的 50% 支付給贏家，並將手續費上限設為 20%。票價和手續費的變更只會套用到之後開放的各期，而且買家支付的金額絕不會超過畫面上顯示給他的價格。',
        },
        guessDraw: {
          title: '沒有人能預測的檢查',
          description:
            '每一次猜測都會混入該期的熵。封存新的猜測時，會鎖定一個幾秒後才會出現的插槽；這個插槽的雜湊值在那之前沒有人知道，由它決定其中是否有猜測找到了號碼。',
        },
        guessBrowser: {
          title: '在瀏覽器中就能查證',
          description:
            '每一期的頁面都會用公開資料重新計算結束該期的那次檢查：熵、插槽雜湊值和找到號碼的猜測。輸入相同，贏家就相同。',
        },
        open: {
          title: '開源',
          description: '程式、應用程式和營運腳本全部公開，每條規則都有測試。',
        },
      },
    },

    faq: {
      tag: '常見問題',
      title: '問題',
      description: '還有疑問嗎？程式、應用程式和營運腳本都是開源的。',
      readCode: '閱讀程式碼',
      items: {
        what: {
          q: 'S☉Lucky 是什麼？',
          a: 'S☉Lucky 是 Nexow, Inc. 打造的四款 Solana 彩券遊戲：輪盤、每日彩券、每小時彩券和猜數字。每一張彩券、每一筆下注、每一個獎池、每一次開獎都是一個開源 Solana 程式的帳戶，任何人都能查證。在每日和每小時彩券以及「猜數字」中，贏家拿走獎池的 80%；平台手續費從剩下的部分扣除，其餘累積到該遊戲的下一期。在輪盤中，贏家拿走該期下注額的 50%；平台手續費從另一半扣除，其餘進入它的週獎池。',
        },
        roulette: {
          q: '輪盤怎麼玩？',
          a: '每分鐘（UTC）開始新的一期，使用一個依序排列 0 到 99 的輪盤，99 緊鄰著 0。每個號碼下注多少由你決定；對一個區域或一種顏色下注，會在它涵蓋的每個號碼上放上相同的注額，多位玩家可以對同一個號碼下注。這一分鐘結束幾秒後，會隨機開出一個號碼，沿著輪盤最接近它的有注號碼獲勝；距離相同時，位於開出號碼之前的號碼勝出。在獲勝號碼上，最高注額拿走該期下注額的 50%，相同的最高注額平分。平台手續費從另一半扣除，其餘進入週獎池。在週六和週日（UTC），每次開獎開出週獎池的機會是週末剩餘分鐘數分之一，所以週日的最後一期一定會開出：該期的贏家還會拿走週獎池的 90%，10% 留給下一週。週獎池足夠時，會替開啟這一期的玩家支付該期帳戶的租金；該期結束一小時後，這個帳戶會被關閉，租金回到週獎池。',
        },
        guess: {
          q: '猜數字怎麼玩？',
          a: '玩法就像每一期都藏著一個從 0 到 {max} 的號碼，沒有人知道，營運方也一樣。每次猜測都是一張押在該期還沒有人試過的號碼上的彩券。每隔幾秒，新的猜測會被封存，並用一個事先無人能知的插槽雜湊值來檢查。如果其中一個猜中，持有人贏得獎池的 80%，新的一期隨即開始；否則這些號碼出局，該期繼續進行，沒有截止時間。',
        },
        real: {
          q: '這是真錢嗎？',
          a: '是的。本站運行於 Solana Mainnet：彩券用真實的 SOL 購買，獎金也以真實的 SOL 支付。想先用免費的測試 SOL 試玩，請在設定選單中選擇測試網路。只用你輸得起的錢來玩，而且只在線上彩券對你合法的地方玩。',
          test: '不是。本站運行於 Solana {cluster}，那裡的 SOL 是從水龍頭免費領取的測試幣，沒有任何價值，所以你可以不花一毛錢就學會這些遊戲。同樣的遊戲在 Solana Mainnet 上用真實的 SOL 進行：在設定選單中選擇它即可。',
        },
        price: {
          q: '一張彩券多少錢？',
          a: '每個遊戲的票價設定在鏈上，並顯示在它的遊玩頁面；在輪盤中它是最低下注額，你可以在這之上自行選擇注額。除了票價，彩券帳戶還會占用一小筆租金押金，在該期派彩後關閉彩券即可取回；輪盤下注的押金會在其所屬的一期開獎後退還給你。一期的第一張彩券還要支付該期帳戶的租金，這個帳戶會作為該期的公開紀錄保留在鏈上；在輪盤中，週獎池足夠時會支付這筆租金，而且帳戶會在該期結束一小時後關閉。在每日和每小時彩券中，每張彩券還要為它的號碼在該帳戶中占用的 4 個位元組付費。',
        },
        odds: {
          q: '我的中獎機率怎麼算？',
          a: '在每日和每小時彩券中，最接近開出號碼的彩券中獎，所以你的機率是號碼範圍中離你的號碼比離其他任何人的號碼更近的那部分所占的比例：離其他彩券越遠的號碼，涵蓋的範圍越大。在輪盤中，沿著輪盤最接近開出號碼的有注號碼獲勝（99 緊鄰著 0），而在該號碼上最高注額獲勝：你的機率是輪盤上最接近你注額最高的那些號碼的部分所占的比例。在「猜數字」中，每次檢查找到號碼的機率，等於新猜測數除以尚未嘗試的號碼數。',
        },
        draw: {
          q: '如果沒有人開獎怎麼辦？',
          a: '一個小型機器人（crank）會在每一期彩券結束後幾秒內關閉、開獎並派彩，並每隔幾秒檢查一次新的猜測。任何人也都可以在遊玩頁面做同樣的事。如果鎖定的插槽變得太舊而無法讀取（大約三分鐘），可以再次關閉該期，以鎖定一個新的插槽；程式只有在舊插槽可被證明已無法讀取時，才允許這樣做。',
        },
        country: {
          q: '為什麼要顯示我的國家？',
          a: 'S☉Lucky 一直都會在每張彩券旁顯示一面旗幟：在你於個人檔案中或購買前選擇國家之前，顯示的是 🏴‍☠️ 海盜旗。它會和你的彩券一起儲存在鏈上。',
        },
        validator: {
          q: '驗證者能在開獎時作弊嗎？',
          a: '玩家不能：停止銷售時，中獎雜湊值還不存在。產生鎖定插槽的驗證者可能讓結果產生偏差，方法是選擇該區塊要放入哪些內容，或略過該區塊。開獎目前尚未使用可驗證的隨機數預言機；GitHub 上的 README 說明了這些限制。',
        },
      },
    },

    live: {
      drawIn: '距開獎',
      noDeadline: '沒有截止時間',
    },

    split: {
      title: '的獎池歸贏家',
      rouletteTitle: '的每期下注額歸贏家',
      lead: '一期結算時，程式會把這部分支付給中獎彩券的持有者。平台手續費從剩下的 {rest} 中扣除，其餘累積到該遊戲的下一期。',
      rouletteLead:
        '一期結算時，程式會把這部分支付給獲勝號碼上的最高注額，相同的最高注額平分。平台手續費從另外的 {rest} 中扣除，其餘進入週獎池。',
      winner: '贏家',
      fee: '平台手續費',
      carry: '下一期',
    },

    winners: {
      tag: '中獎者',
      title: '每位中獎者，都在鏈上',
      description: '這個遊戲最近結算的各期，直接讀取自程式的帳戶。每一期都連結到它的頁面，可在那裡重新計算結果。',
      paid: '已支付給中獎者',
      rounds: '已結算期數',
      empty: '尚無已結算的一期。',
      drawn: '開出：{number}',
      found: '號碼已找到',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: 'Solana 上的{game}',
    daily: {
      kicker: '每日彩券 · 每天開獎一次',
      title: '選一個號碼。',
      titleEnd: '午夜贏得獎金。',
      lead: '每天一期，從 UTC 00:00 到 24:00。從 0 到 {max} 中任選一個號碼：午夜一過就會隨機開出一個號碼，最接近它的彩券贏得獎池的 80%。平台手續費從剩下的部分扣除，其餘累積到隔天的那一期。',
      how: {
        title: '四個步驟，每天開獎一次',
        description: '每期依 UTC 日曆進行：新的一期在 UTC 00:00 開放，並在下一個午夜過後立即開獎。',
      },
      steps: {
        wallet: {
          title: '連接錢包',
          description: 'Solflare、Phantom、Backpack，或任何支援 Wallet Standard 的錢包。不需要帳號，也不需要電子郵件。',
          when: '隨時',
        },
        number: {
          title: '選擇你的號碼',
          description: '0 到 {max} 之間的任何號碼。每個號碼每天只能由一張彩券持有，所以動作要快。',
          when: '直到 UTC 午夜',
        },
        pot: {
          title: '看著獎池變大',
          description: '每張彩券都會把票價加進獎池，獎池由該期在 Solana 上的專屬帳戶持有。其他任何人都動不了它。',
          when: '全天',
        },
        win: {
          title: '在 UTC 午夜贏得獎池',
          description:
            '開出一個隨機號碼，最接近它的彩券贏得獎池的 80%。平台手續費從剩下的部分扣除，其餘累積到隔天的那一期。',
          when: 'UTC 午夜過後立即',
        },
      },
      cta: {
        kicker: '每天 UTC 午夜後開獎',
        title: '今天的獎池在等你',
        description: '選一個還沒有人選的號碼。祝你好運！',
      },
    },
    hourly: {
      kicker: '每小時彩券 · 每天開獎 24 次',
      title: '選一個號碼。',
      titleEnd: '整點贏得獎金。',
      lead: '每小時整點（UTC）開始新的一期。從 0 到 {max} 中任選一個號碼：這個小時一結束就會隨機開出一個號碼，最接近它的彩券贏得獎池的 80%。平台手續費從剩下的部分扣除，其餘累積到下一個小時的那一期。',
      how: {
        title: '四個步驟，每小時開獎一次',
        description: '每期依 UTC 時鐘進行：新的一期在每個小時開始時開放，並在這個小時結束後立即開獎。',
      },
      steps: {
        wallet: {
          title: '連接錢包',
          description: 'Solflare、Phantom、Backpack，或任何支援 Wallet Standard 的錢包。不需要帳號，也不需要電子郵件。',
          when: '隨時',
        },
        number: {
          title: '選擇你的號碼',
          description: '0 到 {max} 之間的任何號碼。每個號碼每小時只能由一張彩券持有，所以動作要快。',
          when: '直到這個小時結束',
        },
        pot: {
          title: '看著獎池變大',
          description: '每張彩券都會把票價加進獎池，獎池由該期在 Solana 上的專屬帳戶持有。其他任何人都動不了它。',
          when: '整個小時',
        },
        win: {
          title: '整點贏得獎池',
          description:
            '開出一個隨機號碼，最接近它的彩券贏得獎池的 80%。平台手續費從剩下的部分扣除，其餘累積到下一個小時的那一期。',
          when: '整點過後立即',
        },
      },
      cta: {
        kicker: '每小時整點開獎',
        title: '這個小時的獎池在等你',
        description: '選一個這個小時還沒有人選的號碼。祝你好運！',
      },
    },
    guess: {
      kicker: '猜數字 · 沒有截止時間',
      title: '找出那個號碼。',
      titleEnd: '搶在所有人之前。',
      lead: '玩法就像每一期都藏著一個從 0 到 {max} 的號碼，沒有人知道，營運方也一樣。每次猜測都是一張押在該期還沒有人試過的號碼上的彩券。每隔幾秒，新的猜測就會被檢查一次：找到號碼的那一個贏得獎池的 80%，新的一期隨即開始。',
      how: {
        title: '四個步驟，沒有截止時間',
        description: '一期會一直持續，直到有猜測找到它的號碼。接著下一期開始，又有一個新的號碼等你找出。',
      },
      steps: {
        wallet: {
          title: '連接錢包',
          description: 'Solflare、Phantom、Backpack，或任何支援 Wallet Standard 的錢包。不需要帳號，也不需要電子郵件。',
          when: '隨時',
        },
        guess: {
          title: '猜一個號碼',
          description: '0 到 {max} 之間該期還沒有人試過的任何號碼。每次猜測就是一張彩券，票價會進入獎池。',
          when: '隨時',
        },
        check: {
          title: '幾秒內完成檢查',
          description:
            '每隔幾秒，新的猜測會被封存，並用一個事先無人能知的插槽雜湊值來檢查。沒猜中的猜測，它的號碼就會從該期出局。',
          when: '每隔幾秒',
        },
        win: {
          title: '搶先找到它',
          description: '找到號碼的猜測贏得獎池的 80%。平台手續費從剩下的部分扣除，其餘累積到下一期，新的一期隨即開始。',
          when: '找到的那一刻',
        },
      },
      cta: {
        kicker: '每隔幾秒檢查一次',
        title: '那個號碼還沒被找到',
        description: '試一個還沒有人試過的號碼。祝你好運！',
      },
    },
    roulette: {
      kicker: '輪盤 · 每分鐘轉一次',
      title: '選一個號碼。',
      titleEnd: '每分鐘贏得獎金。',
      lead: '每分鐘（UTC）開始新的一期，使用一個寫有 0 到 99 的輪盤。在號碼、區域或顏色上自由下注：這一分鐘結束幾秒後，會隨機開出一個號碼，沿著輪盤最接近它的號碼上的最高注額贏得該期下注額的 50%。其餘部分扣除平台手續費後進入週獎池，由週末的一次開獎派發。',
      how: {
        title: '四個步驟，每分鐘轉一次',
        description: '每期依 UTC 時鐘進行：新的一期在每分鐘開始時開放，並在這一分鐘結束幾秒後開獎。',
      },
      steps: {
        wallet: {
          title: '連接錢包',
          description: 'Solflare、Phantom、Backpack，或任何支援 Wallet Standard 的錢包。不需要帳號，也不需要電子郵件。',
          when: '隨時',
        },
        number: {
          title: '選擇你的號碼',
          description:
            '選一枚籌碼，然後點按輪盤上 0 到 99 的號碼、區域或顏色。多位玩家可以對同一個號碼下注：該號碼上的最高注額領先。',
          when: '直到這一分鐘結束',
        },
        pot: {
          title: '週獎池不斷成長',
          description:
            '每一筆下注都進入該期的獎池。其中一半歸贏家；另一半扣除平台手續費後進入週獎池。週獎池足夠時，也會替開啟這一期的人支付該期帳戶的租金。',
          when: '這一分鐘內',
        },
        win: {
          title: '輪盤停下時中獎',
          description:
            '開出一個隨機號碼，沿著輪盤最接近它的號碼上的最高注額贏得該期下注額的 50%；相同的最高注額平分。在週六和週日（UTC），一次開獎還可能派發週獎池的 90%。',
          when: '這一分鐘結束幾秒後',
        },
      },
      cta: {
        kicker: '每分鐘轉一次',
        title: '輪盤很快會再次轉動',
        description: '選一個這一分鐘還沒有人選的號碼。祝你好運！',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: '開獎',
    pot: '今日獎池',
    potHour: '這個小時的獎池',
    toDraw: '距離開獎 · {day}',
    potMinute: '這一分鐘的獎池',
    tickets: '今天 {n} 張彩券',
    ticketsHour: '這個小時 {n} 張彩券',
    ticketsMinute: '這一分鐘 {n} 張彩券',
    guesses: '本期 {n} 次猜測',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: '彩券數',
    bets: '下注',
    players: '玩家',
    countries: '國家',
    ticket: '票價',
    yourTickets: '你的彩券',
    yourBets: '你的下注',
    winChance: '中獎機率',
    chance: '機率',
    todaysPot: '獎池',
    waiting: '待檢查',
    numbersLeft: '剩餘號碼',
    winners: '中獎者',
    averagePot: '平均獎池',
    biggestPot: '最大獎池',
  },

  countdown: {
    h: '時',
    m: '分',
    s: '秒',
    left: '剩餘 {time}',
  },

  play: {
    description: '在每日或每小時彩券中選一個號碼，或是找出隱藏的號碼，在 Solana 上即時看著獎池變大。',
    testMoney: '你正在 Solana {cluster} 上遊玩：彩券以測試 SOL 支付，沒有實際價值。',
    localFunds: '將你的錢包指向 {url}，然後用以下指令為它儲值：{command}',
    phantomFunds:
      '在 Phantom 中：Settings → Developer Settings → 開啟 Testnet Mode → 選擇 {cluster}。然後從水龍頭取得免費的測試 SOL。',
    openFaucet: '開啟水龍頭',
    retry: '重試',
    rpcError: '無法連上 Solana RPC 節點（{reason}）',
    fundHow: '領取測試 SOL',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: '選一個',
    title: '號碼',
    win: '贏得',
    taken: '本期已被選走',
    range: '0 到 {max}，每個號碼一張彩券',
    pad: '數字鍵盤',
    reset: '重設',
    delete: '刪除最後一位數字',
    dip: '電腦選號',
    searchCountry: '搜尋國家',
    notSetUp: '這個叢集上還沒有設定這個遊戲。',
    paused: '彩券銷售已暫停。',
    buy: '以 ◎{price} 購買 {number}',
    takenToday: '{number} 已被選走',
    outOfRange: '號碼超出範圍',
    notEnough: 'SOL 不足',
    loading: '正在載入本期…',
    unavailable: '本期暫不可用',
    closing: '本期即將截止',
    over: '本期已結束',
    full: '本期已滿',
    keys: '按 0–9 輸入，⌫ 刪除，Enter 購買。',
    rent: '每張彩券還會占用 ◎{rent} 的帳戶租金，開獎後可以取回。',
    best: '最佳位置',
    bestHint: '選出目前佔開獎份額最大的空閒號碼',
    share: '選 {number} 的中獎機率',
    wins: '開獎號碼落在 {lo} 到 {hi} 之間即中獎。之後有人在附近買號會縮小這個範圍。',
    yourPick: '你選的號碼',
    line: '點按或沿著數線拖曳來選號',
  },

  batch: {
    one: '單一號碼',
    many: '多個號碼',
    from: '從',
    to: '到',
    count: '數量',
    upTo: '最多 {n} 個',
    random: '隨機',
    spread: '平均分散',
    randomHint: '從範圍內隨機抽出空閒號碼。',
    spreadHint: '在範圍內等距選出空閒號碼。最接近開出號碼的彩券中獎，所以把號碼分散開來，能涵蓋數線上更大的範圍。',
    onlyFree: '這個範圍內只有 {n} 個空閒號碼',
    again: '重新選號',
    whole: '整個範圍',
    picked: '已選 {n} 個號碼',
    share: '選這些號碼的中獎機率',
    shareHint: '它們目前在數線上所佔的份額。之後有人在附近買號會縮小這個份額。',
    chance: '其中一個就是答案的機率',
    none: '沒有可購買的空閒號碼',
    buy: '以 ◎{price} 購買 {n} 張彩券',
    viaQuick: '由快速購買支付：不需在錢包中確認。',
    viaWallet: '{n} 筆交易，在錢包中一次確認。',
    total: '含租金和手續費，共約 ◎{sol}。',
    buying: '購買 {n} 張彩券',
    bought: '已購買 {n} 張彩券',
    boughtSome: '已購買 {count} 張中的 {n} 張：其餘號碼已先被別人選走',
    oneApproval: '請在錢包中一次確認 {n} 筆交易。',
  },

  quick: {
    title: '快速購買',
    statusOff: '購買彩券不必每次在錢包中確認',
    statusOn: '已開啟 · 剩餘 ◎{sol} · {when}結束',
    statusLow: '已開啟 · 剩餘 ◎{sol} · 請追加資金以補足網路手續費',
    statusEnded: '已結束 · 尚有 ◎{sol} 可取回',
    statusElsewhere: '已在另一個瀏覽器中開啟 · 剩餘 ◎{sol}',
    setUp: '設定',
    manage: '管理',
    explain:
      '只需確認一次並設定預算。之後這個瀏覽器會保存一把金鑰，用這筆預算為你的錢包購買彩券，不需在錢包中確認。彩券以及任何獎金都歸你所有。',
    safety:
      '程式只允許這把金鑰將預算用於為你的錢包購買彩券。任何使用這個瀏覽器的人都能以這種方式花用預算，所以請把預算設得小一些。關閉快速購買後，剩餘的資金會退回你的錢包。',
    budget: '預算（SOL）',
    tickets: '最多可買 {n} 張彩券',
    lasts: '有效期限',
    days: '{n} 天',
    float: '金鑰還會收到 ◎{sol} 用於支付網路手續費，工作階段也會占用少量租金。關閉後兩者都會退回。',
    turnOn: '存入 ◎{sol} 並開啟',
    useHere: '在這個瀏覽器中使用',
    elsewhereHint: '快速購買已為另一個瀏覽器中的金鑰開啟。在錢包中確認一次即可將它移到這裡，或將它關閉以取回預算。',
    add: '追加預算（SOL）',
    addButton: '追加 ◎{sol}',
    renew: '續期',
    turnOff: '關閉',
    turnOffReturn: '關閉並取回 ◎{sol}',
    returnFloat: '退還這個瀏覽器中的 ◎{sol} 手續費',
    unsupported: '這個瀏覽器無法保存快速購買金鑰。',
    opening: '開啟快速購買',
    funding: '為快速購買追加 ◎{sol}',
    on: '快速購買已開啟',
    closing: '關閉快速購買',
    off: '快速購買已關閉。所有資金都已退回你的錢包。',
    returning: '退還手續費',
    returned: '手續費已退回你的錢包',
    noPrompt: '由快速購買簽署：不需在錢包中確認。',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: '含從上一期累積的 ◎{carry}',
    split: '80% 歸贏家 · {fee} 平台手續費 · 其餘累積到下一期',
    splitRoulette: '50% 歸贏家 · {fee} 平台手續費 · 其餘進入週獎池',
    inPlay: '已選號碼',
    empty: '還沒有彩券',
    beFirst: '成為本期第一個選號的人。',
    search: '搜尋號碼、錢包或國家',
    clearSearch: '清除搜尋',
    noMatch: '沒有與「{query}」相符的結果',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: '遊戲',
    title: '四種玩法',
    description:
      '每日和每小時彩券以及「猜數字」的號碼從 0 到 {max}，輪盤上的號碼從 0 到 99。在每日和每小時彩券以及「猜數字」中，贏家拿走獎池的 80%；平台手續費從剩下的部分扣除，其餘累積到下一期。輪盤把每期下注額的一半派發給贏家，並為週獎池注資。',
    others: '另外三種玩法',
    discover: '了解更多',
    soon: '即將推出',
    lottery: { short: '彩券' },
    poker: {
      name: '撲克',
      short: '撲克',
      description: '撲克即將登陸 S☉Lucky，目前尚未開放。',
    },
    blackjack: {
      name: '二十一點',
      short: '二十一點',
      description: '一對一二十一點：與另一位玩家即時對戰，輪流行動，盡量接近 21。免費遊戲，不押 SOL。',
    },
    baccarat: {
      name: '百家樂',
      short: '百家樂',
      description: '一對一百家樂：用 SOL 押閒家或莊家，由另一人押另一邊，再由一個你們雙方都無法預知的插槽發牌。',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        '用發到的棋子下西洋棋，一對一：每人一個國王、一到三個皇后和一枚百搭棋子，限時對局。贏家拿走雙方的入場費。',
    },
    roulette: {
      name: '輪盤',
      short: '輪盤',
      description:
        '在有 100 個號碼的輪盤上每分鐘開獎一次。自由下注：最接近開出號碼的號碼上的最高注額贏得該期下注額的一半，其餘部分扣除平台手續費後進入週獎池，在週末派發。',
    },
    daily: {
      name: '每日彩券',
      short: '每日',
      description: '每天 UTC 午夜後開獎。最接近開出號碼的彩券中獎。',
    },
    hourly: {
      name: '每小時彩券',
      short: '每小時',
      description: '每小時整點（UTC）開獎。最接近開出號碼的彩券中獎。',
    },
    guess: {
      name: '猜數字',
      short: '猜數字',
      description: '沒有截止時間。新的猜測每隔幾秒檢查一次，直到其中一個找到該期的號碼；接著新的一期就會開始。',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: '直到有人猜中',
    odds: '每次檢查找到號碼的機率，等於新猜測數除以尚未嘗試的 {n} 個號碼。',
    bought: '猜測 {number} 已送出，幾秒後就會檢查。',
    sealing: '封存 {day} 期的最新猜測',
    checkNow: '立即檢查',
    checkHint: '機器人每隔幾秒檢查一次新的猜測。任何人都可以執行檢查，需支付網路手續費。',
    missed: '不是這個號碼：{numbers}',
    left: '答案是尚未嘗試的 {n} 個號碼之一。',
    foundByYou: '你猜中了！號碼就是 {number}',
    foundByOther: '另一位玩家找到了號碼',
    nextRound: '新的一期已開賣，號碼也是新的。',
    perGuess: '每次猜測：下次檢查時的機率為 {n} 分之 1',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips and the weekly pot. */
  roulette: {
    placeBets: '請下注',
    noMoreBets: '停止下注',
    spinning: '轉動中…',
    last: '上次轉動',
    landed: '小球停在 {number}',
    closestWins: '最接近的下注：{number}。{n} 個最高注額各贏得 ◎{prize}',
    weeklyWon: '其中 ◎{amount} 來自週獎池',
    table: '輪盤桌，號碼從 0 到 {max}',
    free: '{number}，無人下注',
    taken: '{number}，最高注額 ◎{stake}，來自 {who}',
    mine: '{number}，你的 ◎{stake} 領先',
    tied: '{number}，你的 ◎{stake} 並列領先',
    outbid: '{number}，你的 ◎{mine} 落後於 ◎{stake}',
    selected: '{number}，你的籌碼中有 ◎{stake}',
    slip: '你的籌碼',
    hint: '選一枚籌碼，然後點按號碼、一個區域或一種顏色：每次點按都會把這枚籌碼加到它涵蓋的每個號碼上。沿輪盤計算，離小球最近的有注號碼獲勝。在該號碼上，最高注額拿走獎金，相同的最高注額平分。',
    place: '下注 ◎{price}',
    minimum: '最低下注額：◎{price}',
    tooMany: '注額種類太多：請少用幾種籌碼面額',
    placing: '正在輪盤下注 ◎{amount}',
    placed: '你的 ◎{amount} 已上桌。',
    clear: '清除',
    undo: '復原',
    chips: '籌碼',
    chip: '◎{amount} 籌碼',
    custom: '其他金額（SOL）',
    onNumbers: '{n} 個號碼共 ◎{total}',
    deposit: '含你這筆下注的 ◎{rent} 押金，開獎後退還。',
    leading: '領先',
    sharing: '並列領先',
    behind: '落後',
    noBets: '這一分鐘還沒有人下注。來當第一個吧。',
    yourNone: '你在本期的注額會依號碼逐一顯示在這裡。',
    numbers: '{n} 個號碼',
    outside: '外圍投注',
    red: '紅',
    black: '黑',
    even: '雙',
    odd: '單',
    everyMinute: '每分鐘',
    /** The weekly pot: it grows all week, and a weekend draw pays 90% of it. */
    weekly: {
      title: '週獎池',
      grows: '每期的一半扣除平台手續費後進入週獎池。週六或週日（UTC）的一次開獎會派發其中的 90%。',
      opens: '距離週末開始還有',
      live: '本期：有 {n} 分之一的機會額外派發 ◎{prize}',
      sure: '週末的最後一期：贏家額外拿走 ◎{prize}',
      split: '90% 歸該期贏家 · 10% 留給下一週',
    },
  },

  cards: {
    card: '{suit}{rank}',
    down: '背面朝上的牌',
    ranks: {
      A: 'A',
      K: 'K',
      Q: 'Q',
      J: 'J',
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
    suits: { s: '黑桃', h: '紅心', d: '方塊', c: '梅花' },
  },

  poker: {
    table: '撲克牌桌，德州撲克',
    you: '你',
    seat: '{n} 號座位',
    dealer: '莊家',
    board: '公共牌',
    pot: '底池',
    fold: '棄牌',
    check: '過牌',
    raise: '加注',
  },

  blackjack: {
    table: '二十一點牌桌，一對一',
    free: '免費遊戲',
    rules:
      '兩位玩家，每手牌使用一副新牌。輪流要牌或停牌：最接近 21 者獲勝，超過 21 立即落敗，黑傑克勝過其他任何 21 點。每步 {s} 秒，逾時自動停牌。',
    you: '你',
    opponent: '對手',
    yourHand: '你的牌',
    theirHand: '對手的牌',
    idle: '與另一位玩家打一手牌',
    connecting: '正在連接牌桌…',
    waiting: '正在等待對手…',
    yourTurn: '輪到你',
    theirTurn: '輪到對手',
    seconds: '{n} 秒',
    win: '你贏了',
    lose: '你輸了',
    push: '平手',
    bust: '爆牌',
    gone: '對手已離開',
    againWait: '正在等待對手回應…',
    againThem: '對手想再來一手',
    score: '比分 {you}–{them}',
    find: '尋找對手',
    cancel: '取消',
    hit: '要牌',
    stand: '停牌',
    again: '再來一手',
    leave: '離開',
  },

  queens: {
    /** The page’s tag. */
    tag: '一對一',
    board: 'Queens 棋盤',
    /** The two sides, by the colour of their pieces. */
    light: '淺色',
    dark: '深色',
    /** A square of the board, for screen readers. */
    squareEmpty: '{square}，空格',
    squarePiece: '{square}，{side}{piece}',
    /** A square the picked piece may go to: `square` is one of the two lines above. */
    squareTarget: '{square}，你的棋子可以走到這裡',
    pieces: {
      king: '國王',
      queen: '皇后',
      rook: '城堡',
      bishop: '主教',
      knight: '騎士',
      pawn: '士兵',
    },
    you: '你',
    winner: '贏家',
    notSetUp: 'Queens 尚未在此網路開放。',
    paused: '已暫停開設新對局。進行中的對局會下到結束。',
    connect: '連接錢包即可遊戲。任何人都可以觀戰。',
    yours: '你的對局',
    modes: '選擇入場費和棋鐘',
    /** A match’s mode: its entry and each player’s time. */
    mode: '◎{amount} · {minutes} 分鐘',
    minutes: '每人 {n} 分鐘',
    someoneWaits: '有玩家正在等待',
    openOne: '開設對局',
    fee: '贏家拿走雙方的入場費，扣除 {percent}% 平台手續費。和棋時各自的入場費退回，不收手續費。',
    live: '進行中',
    noLive: '目前沒有進行中的對局。',
    recent: '最近結束',
    noRecent: '過去一小時內沒有對局結束。',
    howTitle: '玩法',
    how: {
      deal: '每位玩家會發到一個國王、一到三個皇后和一枚百搭棋子：騎士、城堡、主教、士兵，或者沒有。棋子從各自己方兩排的隨機格子出發，開局時沒有任何棋子受到攻擊。',
      moves: '棋子走法與西洋棋相同。沒有王車易位，沒有吃過路兵，士兵也不能一次走兩格。士兵走到對方底線即升變為皇后。',
      first: '誰先走由隨機決定，且對局的第一步不能將軍。',
      win: '將死對方、對方棋鐘走完或對方認輸時，你獲勝。',
      draw: '出現逼和、雙方都沒有皇后、城堡或士兵、雙方同意，或走滿 600 步時，對局為和棋。棋鐘走完時，若對方沒有皇后、城堡或士兵，同樣是和棋。',
      clock:
        '每位玩家整局有一分鐘、三分鐘或五分鐘。輪到你走棋時，你的棋鐘走動。第一只棋鐘在發子十秒後開始，每步棋的前 0.8 秒不計時。',
      pay: '雙方押同樣的入場費。贏家拿走雙方的入場費，扣除平台手續費。和棋時各自的入場費退回，不收手續費。',
      chain:
        'Solana 上的程式根據第二位玩家加入時無人知曉的區塊雜湊發子，檢查每一步棋和雙方的棋鐘，並進行派彩。對局結束後會在鏈上保留一小時。',
    },
    /** A match’s state, in the lists and over its board. */
    invited: '有一場再戰在等你',
    waiting: '正在等待玩家…',
    dealing: '正在發子…',
    inPlay: '第 {n} 步',
    drawn: '和棋',
    wonBy: '{player} 贏得 ◎{amount}',
    reasons: {
      pending: '尚未結束',
      checkmate: '將死',
      stalemate: '逼和',
      material: '雙方都已無法將死',
      agreed: '協議和棋',
      time: '超時',
      resigned: '認輸',
      moveCap: '已達步數上限',
    },
    lobby: '全部對局',
    view3d: '3D 棋盤',
    viewFlat: '平面棋盤',
    gone: '這裡沒有對局。對局在結束一小時後關閉，被取消的對局會立即消失。',
    /** Over the board: each player’s entry and what the match holds. */
    stakes: '各 ◎{amount} · 對局共 ◎{pot}',
    startsIn: '棋鐘將在 {n} 秒後開始',
    yourMove: '輪到你走',
    theirMove: '輪到對方走',
    youWon: '你贏得 ◎{amount}',
    youLost: '你輸掉 ◎{amount}',
    cancel: '取消並取回入場費',
    join: '以 ◎{amount} 加入',
    offerDraw: '提和',
    acceptDraw: '接受和棋',
    drawOffered: '已提和',
    drawOfferedYou: '對方提議和棋。走棋即表示拒絕。',
    resign: '認輸',
    resignSure: '認輸並輸掉對局',
    rematch: '再戰',
    acceptRematch: '接受再戰',
    tx: {
      opening: '開設對局',
      opened: '對局已開設，正在等待玩家。',
      joining: '加入對局',
      joined: '你已加入。幾秒後發子。',
      moving: '走棋',
      offering: '提和',
      resigning: '認輸',
      cancelling: '取消對局',
      /** A step sent without the wallet did not show up on-chain in time. */
      lost: '{label}：未能上鏈，請重試。',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: '一對一',
    table: '百家樂牌桌',
    player: '閒家',
    banker: '莊家',
    /** Beside a hand’s total, for screen readers. */
    total: '{n} 點',
    you: '你',
    /** Over the table: each player’s stake. */
    stakes: '各 ◎{amount}',
    playerWins: '閒家勝',
    bankerWins: '莊家勝',
    tie: '和局',
    youWon: '你贏得 ◎{amount}',
    youLost: '你輸掉 ◎{amount}',
    push: '和局：你的 ◎{amount} 已退回',
    waiting: '正在等待一位玩家押另一邊',
    waitingSlot: '雙方賭注皆已到位。牌將來自插槽 {slot}，幾秒後揭曉。',
    deal: '發牌',
    open: '開桌',
    stake: '賭注（SOL）',
    minStake: '至少 ◎{amount}',
    side: '你押的一邊',
    openFor: '以 ◎{amount} 開桌',
    rules:
      '另一位玩家在另一邊押同樣的金額。贏家拿走雙方賭注，扣除 {fee}% 平台手續費；若莊家獲勝，還需支付賭注 {commission}% 的佣金。和局時雙方賭注退回。',
    lobby: '開放中的牌桌',
    emptyLobby: '沒有開放中的牌桌。開一桌，等待玩家加入。',
    /** A table in the lobby: the side left to take, and who opened it. */
    takeSide: '押{side}，對戰 {who}',
    join: '加入',
    yourTable: '你的牌桌，正在等待玩家',
    cancel: '取消',
    connect: '連接錢包即可遊戲。',
    notSetUp: '百家樂尚未在此網路開放。',
    paused: '已暫停開設新牌桌。',
    tx: {
      opening: '開設牌桌',
      opened: '你的牌桌已開設，正在等待玩家',
      joining: '加入牌桌',
      joined: '你已加入。幾秒後發牌',
      cancelling: '取消牌桌',
      cancelled: '牌桌已取消，賭注已退回',
      dealing: '發牌',
      dealt: '牌已發到桌上',
    },
  },

  player: {
    page: '玩家',
    yourPage: '我的頁面',
    noProfile: '這個錢包還沒有個人資料。',
    wins: '贏得的回合',
    noWins: '還沒有贏過。',
    bets: '最近的下注',
    noBets: '沒有可顯示的下注。',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: '第 {round} 期',
    winnerTakes: '中獎者得 ◎{prize}',
    lastDraw: '上期開獎',
    closesIn: '距截止',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: '本期你還沒有彩券。選一個號碼就能買一張。',
    connect: '連接錢包即可遊戲。你的彩券會顯示在這裡。',
    missed: '未中',
    won: '中獎',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: '第 {round} 期已開獎',
    number: '中獎號碼',
    youWon: '你贏得了 ◎{amount}！',
    winner: '中獎者獲得 ◎{amount}',
    see: '查看開獎',
    close: '關閉',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: '歷史',
    total: '共',
    games: '期',
    waiting: '等待開獎',
    settle: '結算',
    settleDay: '結算 {day}',
    anyone: '任何人都能對已結束的一期執行關閉、開獎和派彩。只需支付網路手續費；獎金一定歸中獎者所有。',
    rent: '{n} 張舊彩券占用了 ◎{sol} 的租金',
    rentHint: '關閉它們即可取回這些 SOL。該期會保留其結果。',
    getBack: '取回',
    winners: '中獎者',
    noWinners: '還沒有中獎者',
    firstDraw: '第一位中獎者會顯示在這裡。',
    chart: '每期獎池',
    chartEmpty: '還沒有已結束的一期。',
    chartLabel: '最近 {n} 期的獎池；下方列表列出了每一個數值。',
  },

  status: {
    open: '開放中',
    toClose: '等待關閉',
    toDraw: '等待開獎',
    checking: '正在檢查猜測',
    unpaid: '已開獎，未派彩',
    paid: '已派彩',
  },

  /** The strip across the top of the play page. */
  live: {
    live: '即時',
    connecting: '連線中',
    offline: '離線',
    atTable: '牌桌上 {n} 人',
    picking: '{n} 人正在選號',
    you: '你',
    joined: '加入',
    now: '剛剛',
    empty: '牌桌已開放。下一張彩券一上鏈，就會立刻顯示在這裡。',
    joinedOne: '一位新玩家加入了牌桌',
    joinedMany: '{n} 位新玩家加入了牌桌',
    hereNow: '目前 {n} 人在場',
    locked: '{who} 選定了 {number}',
    lockedMany: '{who} 選定了 {n} 個號碼',
    potNow: '獎池目前為 ◎{pot}，共 {n} 張彩券',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} 已登入',
    signup: '{who} 剛剛加入了 S☉Lucky',
    won: '{who} 贏得了 ◎{amount}',
    wonWith: '{game}，中獎號碼 {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: '請在錢包中確認…',
    cancel: '取消',
    otherWay: '換一種方式試試',
    abandoned: '頁面已停止等待你的錢包。如果錢包仍顯示該請求，請在錢包中拒絕。',
    done: '{label}：完成',
    cancelled: '{label}：已取消',
    failed: '{label}：失敗',
    view: '查看交易',
    buying: '購買號碼 {number}',
    bought: '號碼 {number} 是你的了。祝你好運！',
    repin: '為 {day} 期重新鎖定開獎插槽',
    closing: '關閉 {day} 期',
    drawing: '{day} 期開獎',
    paying: '派彩給 {day} 期中獎者',
    paid: '已派彩 ◎{amount} 給 {day} 期中獎者',
    settleFailed: '無法結算 {day} 期',
    reclaiming: '退還彩券租金',
    slowSlot: '叢集到達開獎插槽的速度較慢。請一分鐘後再試。',
    noWinner: '找不到中獎彩券。',
  },

  wallet: {
    connect: '連接錢包',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: '推薦',
    title: '連接錢包',
    description: '任何支援 Wallet Standard 的 Solana 錢包都能使用。',
    none: '在這個瀏覽器中找不到 Solana 錢包。請安裝一個，然後重新載入頁面：',
    phone: '手機瀏覽器沒有錢包擴充功能。請在錢包 App 中開啟 S☉Lucky 來連接：',
    openIn: '在 {wallet} 中開啟',
    getApp: '還沒有錢包 App？先安裝一個，然後在其中開啟 S☉Lucky：',
    failed: '無法連接 {wallet}',
    noAccount: '{wallet} 沒有分享任何 Solana 帳戶。請在 {wallet} 中新增或選擇一個 Solana 帳戶，然後重新連接。',
    copied: '已複製地址',
    balance: '餘額',
    ticketsLeft: '還夠買 {n} 張彩券',
    needMore: '需要更多 SOL 才能玩',
    numbers: '你本期的號碼',
    copy: '複製地址',
    explorer: '區塊鏈瀏覽器',
    play: '遊玩',
    disconnect: '中斷連線',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: '請入座',
      signin: '歡迎回來',
      edit: '你的個人檔案',
    },
    body: '選一個名稱、一張大頭貼和一面旗幟。你登入、下注和中獎時，S☉Lucky 上的每個人都會看到它們。',
    signinBody: '用你的錢包簽署一則訊息，即可在這部裝置上以 {name} 的身分登入。',
    name: '使用者名稱',
    namePlaceholder: 'lucky_pirate',
    nameHint: '3 到 15 個字母、數字或 _',
    nameTaken: '這個名稱已經有人使用了。',
    reroll: '換一張大頭貼',
    upload: '上傳',
    badImage: '這張圖片無法使用。請換一張試試。',
    flag: '你的旗幟',
    adult: '我已年滿 18 歲',
    signNote: '你的錢包會請你簽署一則訊息：不是交易，也沒有手續費。它會讓你在這部裝置上保持登入 30 天。',
    join: '簽署並加入',
    signIn: '登入',
    save: '儲存',
    later: '稍後再說',
    minting: '正在鑄造 {name}',
    mintNote: '你的錢包會先核准一筆交易，在 Solana 上把這個使用者名稱鑄造給它：帳戶租金和網路手續費由你支付。',
    failed: '你的個人檔案未能儲存',
    /** In the wallet menu. */
    edit: '編輯個人檔案',
    create: '建立個人檔案',
  },

  round: {
    title: '{day} 期',
    back: '返回遊戲',
    notDate:
      '這不是本遊戲的一期。每日彩券的各期以 YYYY-MM-DD 命名，每小時彩券的各期以 YYYY-MM-DDTHH 命名，輪盤的各期以 YYYY-MM-DDTHH:MM 命名，「猜數字」的各期則以編號命名。',
    pruned: '這一期已不在鏈上',
    prunedHint:
      '輪盤一期的帳戶會在該期結束一小時後關閉，租金進入週獎池；沒有人玩的一期從來就沒有帳戶。它的開獎仍保留在程式的交易紀錄中。',
    kicker: '期別',
    nobody: '這一期沒有人玩',
    beFirst: '成為本期第一個買彩券的人。',
    onlyExists: '一期只有在第一張彩券售出後才會存在。',
    pot: '獎池',
    usd: '以今日價格計為 {usd}',
    winner: '中獎者',
    won: '贏得 ◎{payout} · 手續費 ◎{fee}',
    unpaid: '尚未派彩',
    anyone: '任何人都能完成這一期。只需支付網路手續費。',
    settle: '結算這一期',
    sold: '已售出彩券',
    price: '票價',
    minBet: '最低下注額',
    fee: '平台手續費',
    slot: '鎖定的插槽',
    check: '查證開獎',
    formula: '隨機數 = sha256(熵 ‖ 插槽雜湊值 ‖ 開獎插槽 ‖ 該期地址)',
    recompute: '在我的瀏覽器中重新計算',
    entropy: '熵（每一筆購買，依序雜湊）',
    slotHash: '插槽 {slot} 的雜湊值（由程式從 SlotHashes 系統變數讀取）',
    randomness: '隨機數',
    winning: '中獎彩券',
    winningFormula: '前 8 個位元組作為 u64 mod {count} = {drawn}；最接近的彩券持有 {number}',
    winningFormulaRoulette: '前 8 個位元組作為 u64 mod {count} = {drawn}；最接近的有注號碼是 {number}',
    guessFormula:
      '前 8 個位元組作為 u64 mod {left}（尚未嘗試的號碼數）= {r}，小於 {batch}（本次檢查的猜測數）：購買 #{index} 找到了號碼',
    ok: '開獎結果查證無誤。',
    mismatch: '不符：儲存的結果與輸入不一致。',
    got: '你的瀏覽器算出了 {hash}… 和號碼 {number}。',
    tickets: '彩券',
    ticketsHint: '派彩後被持有者關閉的彩券不會再顯示在這裡；該期仍保留總數。',
    noTickets: '這一期已沒有未關閉的彩券。',
    account: '該期帳戶 {address} · {day}',
  },

  country: {
    private: '海盜',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: '錯誤 {code}',
    title: '這裡沒有好運',
    body: '我們的招財貓招了又招，可是這個頁面始終沒有出現。',
    brokenTitle: '出了點問題',
    brokenBody: '招財貓把桌上的東西碰掉了。請稍後再試。',
    home: '帶我回首頁',
    retry: '重試',
    pet: '摸摸招財貓',
    quips: {
      look: '喵？每枚硬幣底下我都找過了。什麼都沒有。',
      wheel: '{code} 根本不在輪盤上。輪盤只到 99。',
      wave: '我招的是財，不是遺失的頁面。',
      fetch: '我倒想幫你叼回來，可是我只會叼硬幣。',
      bag: '我的福袋裡也沒有。',
      again: '再摸摸我吧。頁面不會回來，但很舒服。',
      jackpot: '大獎！可惜只是摸摸大獎。頁面還是不見了。',
    },
  },

  errors: {
    rejected: '你在錢包中取消了請求。',
    taken: '本期已有人持有這個號碼。請另選一個。',
    funds: '錢包中的 SOL 不足。',
    noSol: '此錢包在這個網路上還沒有 SOL。請儲值一些後再試一次。',
    wrongCluster: '你的錢包把交易送到了另一個網路。請切換到 {network}，然後再試一次。',
    notSetUp: '這個遊戲在此網路上尚未設定。',
    outdated: '應用程式已過期。請重新整理頁面，然後再試一次。',
    expired: '交易在確認前已過期。再試之前，請先查看錢包的活動紀錄。',
    walletFailed:
      '你的錢包回報了「Unexpected error」，沒有簽署。請關閉錢包視窗，鎖定後再解鎖，或重新啟動擴充功能，然後再試一次。',
    walletNetwork:
      '請確認你的錢包在 {network} 上（Phantom 中：Settings → Developer Settings → Testnet Mode），或換一個錢包試試。',
    rateLimited: 'RPC 節點正在限制請求（HTTP 429）。請等一分鐘後再試。',
    rpcHttp: 'RPC 節點回傳了 HTTP 錯誤 {status}。',
    unknown: '發生錯誤。',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: '只有管理員才能執行此操作。',
      invalidTicketPrice: '票價至少必須為 0.002 SOL。',
      feeTooHigh: '手續費超過 20% 的上限。',
      invalidMaxNumber: '最大號碼必須大於零。',
      paused: '彩券銷售已暫停。',
      wrongRound: '只能購買正在銷售的這一期的彩券。',
      numberOutOfRange: '號碼超出範圍。',
      invalidCountry: '國家必須是大寫的 ISO 3166-1 alpha-2 代碼。',
      roundNotOpen: '該期未開放。',
      roundNotOver: '該期尚未結束。',
      roundAlreadyDrawn: '該期已經開過獎。',
      drawStillPossible: '鎖定的插槽仍可用於開獎。',
      roundNotClosed: '該期尚未關閉。',
      targetSlotNotReached: '尚未到達鎖定的插槽。',
      randomnessUnavailable: '鎖定插槽的雜湊值目前還無法讀取；請稍後再試，或在它過期後再次關閉該期。',
      roundNotDrawn: '該期尚未開獎。',
      notWinningTicket: '這不是中獎彩券。',
      roundNotSettled: '該期尚未結算。',
      overflow: '算術溢位。',
      priceChanged: '票價高於你接受的價格。',
      feeAlreadyCollected: '該期的手續費已經收取。',
      roundFull: '這一期能容納的彩券已全部售出。',
      nothingToCheck: '沒有需要檢查的新猜測。',
      batchSealed: '最新的猜測正在檢查中；請幾秒後再試。',
      invalidGame: '未知的遊戲。',
      ticketsMismatch: '每個號碼需對應一個彩券帳戶，且至少要有一個號碼。',
      wrongTicketAccount: '有一個彩券帳戶與其號碼不符。',
      allTaken: '所有號碼都已被選走。請另選其他號碼。',
      notSessionKey: '這把金鑰無法動用這個快速購買工作階段中的資金。',
      sessionExpired: '快速購買已結束。請續期或將其關閉。',
      sessionBudgetLow: '快速購買的剩餘金額不足以購買這些彩券。請追加資金，或用你的錢包購買。',
      invalidSessionExpiry: '快速購買的結束時間必須晚於現在，且在 30 天以內。',
      notPrunable: '只有輪盤的各期可以清除。',
      feeNotCollected: '該期的手續費尚未收取。',
      pruneTooEarly: '一期結束後會在鏈上保留一小時。',
      invalidBet: '下注需要 0 到 99 的號碼，而且每個號碼都要有注額。',
      betTooLow: '下注額低於該桌的最低金額。',
      notWinningBet: '這不是中獎的下注。',
      betWon: '這筆下注中獎了：它會獲得派彩，而不是被關閉。',
      stakeTooLow: '賭注低於該牌桌的最低金額。',
      tableNotOpen: '該牌桌已不再開放。',
      tableNotJoined: '該牌桌不在等待發牌。',
      tableNotDealt: '該牌桌尚未發牌。',
      ownTable: '你不能加入自己的牌桌。',
      tableChanged: '牌桌已變更：其賭注或押注方與你接受的不一致。',
      tableCloseTooEarly: '牌桌發牌後會在鏈上保留一小時。',
      invalidMode: '該入場費或棋鐘不存在。',
      matchNotWaiting: '該對局已不再等待玩家。',
      matchExpired: '該對局的等待無人續期。入場費將退還給開設對局的玩家。',
      matchStillWaiting: '該對局仍在等待玩家。',
      matchChanged: '對局已變更：它的入場費、手續費或棋鐘與你接受的不一致。',
      ownMatch: '你不能和自己對局。',
      notInvited: '該對局是為另一位玩家保留的。',
      matchNotDealing: '該對局並未在等待發子。',
      matchNotPlaying: '該對局不在進行中。',
      notInMatch: '你不是該對局的玩家。',
      notYourTurn: '還沒輪到你走棋。',
      staleMove: '這步棋送達之前，棋局已經向前推進。',
      illegalMove: '這步棋不允許。',
      outOfTime: '你的棋鐘已走完。',
      clockRunning: '棋鐘尚未走完。',
      matchNotOver: '該對局尚未結束。',
      matchNotSettled: '該對局尚未派彩。',
      matchCloseTooEarly: '對局結束後會在鏈上保留一小時。',
    },
  },

  legal: {
    kicker: '法律資訊',
    updated: '最後更新：{date}',
    onThisPage: '本頁內容',
    others: '其他法律文件',
    translated: '本頁為英文原文的翻譯。如兩者有所出入，以英文版本為準。',
    readEnglish: '閱讀英文版',
    repository: '原始碼儲存庫',

    pages: {
      notice: {
        label: '法律聲明',
        description: '誰在經營 S☉Lucky、如何聯絡我們，以及適用的文件。',
      },
      terms: {
        label: '服務條款',
        description: '使用本網站和遊玩的規則，以及程式承諾什麼、不承諾什麼。',
      },
      privacy: {
        label: '隱私權政策',
        description: '哪些資訊在 Solana 上公開、我們的伺服器會看到什麼，以及我們絕不蒐集什麼。',
      },
      cookies: {
        label: 'Cookie 與儲存',
        description: '沒有 Cookie，沒有追蹤器：應用程式在你的瀏覽器中保存的六項設定。',
      },
      play: {
        label: '理性遊玩',
        description: '中獎機率如何運作，以及當遊玩不再有趣時，可以去哪裡尋求協助。',
      },
    },

    notice: {
      description: '誰在經營 S☉Lucky、如何聯絡我們，以及你使用時適用的文件。',
      operator: {
        title: '誰在經營 S☉Lucky',
        body: 'S☉Lucky 由 {operator} 打造並經營。你可以寫信至 {email} 與我們聯絡，並在 {site} 進一步認識我們。',
      },
      software: {
        title: '程式與網站',
        intro: 'S☉Lucky 由兩個部分組成：',
        program:
          '{name}：一個 Solana 程式，負責銷售彩券、持有每天的獎池並支付給中獎者。本網站使用 Solana {cluster} 上位於 {address} 的程式。任何人都可以不透過本網站直接使用它。',
        programName: '程式',
        site: '{name}：顯示程式的公開資料，並協助你從自己的錢包送出交易。它從不持有你的私鑰或你的 SOL。',
        siteName: '本網站',
      },
      documents: {
        title: '文件',
        intro: '使用本網站即表示接受以下文件：',
      },
      security: {
        title: '回報安全性問題',
        body: '請不要開公開的 issue。請寄信至 {email}，主旨為 {subject}，並且絕對不要拿其他玩家的資金做測試：請使用 devnet 或本機驗證者。安全性政策（{repository}中的 {file}）說明了回報應包含哪些內容，以及哪些問題屬於範圍內。',
      },
      license: {
        title: '開源授權條款',
        body: '程式、應用程式和營運腳本皆依 MIT 授權條款開源（見{repository}中的 {file}），© {years} {operator}。授權條款涵蓋程式碼；{terms}涵蓋本網站的使用。',
      },
    },

    terms: {
      description: '使用 S☉Lucky 的規則，以及其程式承諾什麼、不承諾什麼。',
      agreement: {
        title: '本條款',
        p1: '當你使用由 {operator}（「我們」）經營的 S☉Lucky 網站和應用程式時，適用本條款。使用即表示你接受本條款，以及{privacy}和 {cookies}頁面。如果你不接受，請不要使用本網站。',
        p2: '遊戲本身是一個 Solana 程式：在 Solana 網路上執行的開源軟體，而不是在我們的伺服器上執行。本網站是使用它的一種方式；任何人也都可以直接使用該程式。',
      },
      eligibility: {
        title: '誰可以遊玩',
        age: '你必須年滿 18 歲。',
        legal: '你只能在彩券和線上博弈遊戲對你而言合法的地方遊玩。確認這一點是你的責任；我們不會確認你身在何處。',
        own: '不要代替他人遊玩，也不要使用不屬於你的 SOL 遊玩。',
      },
      money: {
        title: '測試 SOL 與真實 SOL',
        test: '本網站在 {cluster} 上運作。彩券以測試 SOL 支付，測試 SOL 可從水龍頭免費取得，沒有任何價值：它不能兌換成真錢，你用它贏得的任何東西也不能。',
        real: '本網站在 {cluster} 上運作。彩券以真實 SOL 支付，獎池也以真實 SOL 派彩。',
      },
      rounds: {
        title: '一期如何進行',
        intro: '以下規則由程式強制執行；本網站只是顯示它們：',
        day: 'S☉Lucky 有四個遊戲。在輪盤中，每個 UTC 分鐘進行一期；在每日彩券中，每個 UTC 日進行一期，從 UTC 00:00 到下一個午夜；在每小時彩券中，每個 UTC 小時進行一期。在「猜數字」中，一期沒有結束時間：它會一直進行，直到有一個猜測找到它的號碼。',
        number:
          '一張彩券就是一個號碼，範圍從 0 到程式設定中的最大號碼，在輪盤中則是從 0 到 99。每個號碼在每一期只能由一張彩券持有。',
        price:
          '每個遊戲都有自己的票價和平台手續費。它們會在一期開放時連同最大號碼一起被複製，並在該期內保持不變。手續費絕不能超過獎池的 20%。購買時，你支付的金額絕不會超過畫面上顯示給你的價格。',
        pot: '每張彩券的票價都會進入該期的獎池，由該期在 Solana 上的專屬帳戶持有。在每日和每小時彩券中，會從 0 到最大號碼之間開出一個隨機號碼，最接近它的彩券中獎；距離相同時，較小的號碼勝出。在輪盤中，玩家在 0 到 99 的號碼上按自己選擇的金額下注，多位玩家可以對同一個號碼下注；會從 0 到 99 之間開出一個隨機號碼，沿著輪盤最接近它的有注號碼獲勝，99 緊鄰著 0；距離相同時，位於開出號碼之前的號碼勝出。在獲勝號碼上，最高注額獲勝，相同的最高注額平分獎金。在「猜數字」中，新的猜測會分批檢查：一批猜測包含該號碼的機率，等於這批猜測的數量除以尚未嘗試的號碼數，與在該期開放時就藏好一個號碼的機率相同。',
        draw: '一期彩券結束後，或是一有新的猜測等待檢查，任何人都可以關閉該期、開獎並派彩。中獎彩券的持有者會獲得獎池的 80%，平台手續費進入金庫，其餘部分留在程式中，供該遊戲的下一期開獎。在輪盤中，贏家會獲得該期下注額的 50%，平台手續費進入金庫，其餘部分進入由程式持有的輪盤週獎池。在週六和週日（UTC），輪盤每次開獎開出週獎池的機會是週末剩餘分鐘數（含該期所在的這一分鐘）分之一；開出週獎池的那一期的贏家還會獲得週獎池的 90%，10% 留在其中。',
        rent: '彩券帳戶還會占用一小筆租金押金，在其所屬的一期派彩後關閉彩券即可取回。一期的第一張彩券還要支付該期帳戶的租金，這個帳戶會作為該期的公開紀錄保留在 Solana 上。在輪盤中，玩家的下注帳戶會占用一筆租金押金，在該期開獎後退還給玩家；週獎池足夠時會支付該期帳戶的租金（否則由該期的第一位玩家支付，而且不會退還）；該期派彩後，它的帳戶可在該期結束一小時後關閉，租金進入週獎池。在每日和每小時彩券中，每張彩券還要支付它的號碼在該帳戶中占用的 4 個位元組的租金，這部分不會退還給購買者。',
        queens:
          'Queens 在兩位玩家之間進行，不分期。雙方押同樣的入場費，由該對局在 Solana 上的專屬帳戶保管。程式根據第二位玩家加入時無人知曉的區塊雜湊，發給每位玩家一個國王、一到三個皇后和一枚百搭棋子，檢查每一步棋和雙方的棋鐘，並進行派彩：贏家獲得雙方的入場費，扣除平台手續費；和棋時各自的入場費退回，不收手續費。棋鐘走完的玩家判負，除非對方已沒有皇后、城堡或士兵，此時為和棋。無人加入的對局，其入場費退還給開設對局的玩家。',
      },
      wallet: {
        title: '你的錢包與交易',
        own: '你用自己的錢包遊玩。我們從不持有你的私鑰、你的 SOL 或你的彩券，也無法移動它們。',
        sign: '每筆交易都由你親自簽署，並由你支付 Solana 的網路手續費。已確認的交易即為最終結果：我們無法取消、撤銷或退款。',
        public: '彩券的號碼、持有者的地址，以及你為它選擇的國旗，都會永久公開在 Solana 上。{privacy}說明了這代表什麼。',
        keys: '請妥善保管你錢包的私鑰。包括我們在內，沒有人能幫你找回。',
      },
      operator: {
        title: '營運方能做什麼、不能做什麼',
        intro: '程式的設定有一位管理員，可以：',
        price: '變更每個遊戲的票價（至少 ◎0.002）和平台手續費（最多 20%），自該遊戲下一個開放的期起生效；',
        pause:
          '暫停和恢復新的一期。暫停只會阻止新的一期開始：正在銷售的一期會持續銷售到結束，任何一期都仍然可以開獎和派彩；',
        other: '變更金庫、最大號碼，以及管理員本身。',
        cannot:
          '程式的程式碼不允許管理員或其他任何人拿走一期的獎池，或將它送到中獎彩券持有者、金庫的手續費和該遊戲的下一期以外的任何地方，不允許收取超過手續費的金額，也不允許向買家收取超過畫面上顯示給他們的價格。',
        upgrade:
          '本程式可以升級：持有其升級權限的人可以部署不同的程式碼，因此在程式被設為不可變更或移交給多重簽名帳戶之前，你等於是在信任他們。每個版本的原始碼都是公開的，已部署的程式可以依照 README 中「Verifiable builds」一節的說明與原始碼進行比對。',
      },
      risks: {
        title: '風險',
        intro: '遊玩即表示你接受：',
        bugs: '軟體可能有程式錯誤，包括程式、應用程式和你的錢包，而程式錯誤可能讓你損失彩券或 SOL；',
        network: 'Solana 或本網站使用的 RPC 節點可能緩慢、壅塞或當機，交易可能失敗，或在一期關閉後才送達；',
        draw: '開獎使用的是一個在一期關閉或一批猜測被封存時沒有人知道的 Solana 插槽的雜湊值。玩家無法預測它，但產生該插槽的驗證者可能讓結果產生偏差，而關閉一期的人可能會壓著一次不利的開獎不執行，直到該插槽再也無法讀取。它不是可驗證的隨機數預言機；',
        site: '本網站可能隨時無法使用。程式和你的彩券在沒有它的情況下仍會繼續運作；',
        law: '各國關於彩券和加密資產的法律各不相同，而且可能改變。',
      },
      use: {
        title: '公平使用本網站',
        body: '請勿攻擊本網站或其伺服器、使其超載、試圖規避其限制、干擾其他玩家，或利用本網站從事違法行為。我們可能會封鎖任何這樣做的人的存取。',
      },
      liability: {
        title: '不提供保證',
        body: '本網站和程式按「現狀」提供，不附帶任何保證。在法律允許的範圍內，對於因使用它們而產生的任何損失，我們概不負責，包括遺失的彩券、失敗或延遲的交易、程式錯誤、網路問題，或你認為不公平的開獎。本條款中的任何內容均不限制法律不允許我們限制的責任。',
      },
      openSource: {
        title: '開源',
        body: '程式、應用程式和營運腳本皆依 MIT 授權條款開源：請見{repository}。該授權條款涵蓋程式碼；本條款涵蓋本網站的使用。',
      },
      changes: {
        title: '變更',
        body: '我們可能會更新本條款。頁面頂端的日期顯示最後一次變更，此處顯示的版本自該日期起適用。',
      },
      contact: {
        title: '聯絡方式',
        body: '關於本條款的問題：{email}。',
      },
    },

    privacy: {
      description: '哪些資訊在 Solana 上公開、我們的伺服器會看到什麼，以及我們絕不蒐集什麼。',
      summary: {
        title: '簡而言之',
        account: '沒有帳號、電子郵件或註冊。你用錢包遊玩。',
        cookies: '本網站不設定 Cookie，也不載入任何分析工具、廣告或追蹤器。',
        database: '我們不保存玩家資料庫，也不販售或分享關於你的資料。',
        public: '你的彩券在 Solana 上是公開的，這是刻意的設計：正因如此，任何人都能查證這個遊戲。',
        controller: '{operator} 經營本網站，並對其處理的資料負責。',
      },
      onChain: {
        title: '哪些資訊在 Solana 上公開',
        intro: '當你購買彩券時，交易和彩券的帳戶會公開記錄：',
        address: '你的錢包地址，以及它簽署的交易；',
        number: '你選的號碼、所屬的期和購買時間；',
        flag: '你為彩券選擇的國旗；如果你保留 🏴‍☠️ 海盜旗，則沒有。',
        ledger:
          '一期開獎後，其帳戶還會記錄中獎者的地址、中獎號碼及其國旗，以及派彩金額。Solana 是公開帳本：任何人都能讀取這些資料，許多人保存著它的副本，而且它會永久留存。關閉彩券會刪除它的帳戶並退還租金，但建立和關閉它的交易仍會保留在帳本中。我們和其他任何人都無法變更或刪除它。',
        link: '錢包地址不是你的姓名，但可能和你產生關聯，例如透過你使用過的交易所。如果你想讓遊玩與你的其他活動分開，請使用另一個錢包。',
      },
      servers: {
        title: '我們的伺服器會看到什麼',
        visit: '每次造訪',
        visitBody:
          '本網站由 Cloudflare 代管。和任何網站一樣，它會收到你的 IP 位址、瀏覽器的使用者代理程式，以及你請求的頁面，用來傳送這些頁面並保護網站免受濫用。Cloudflare 會依照其{policy}，在有限期間內保留營運日誌。我們只將這些日誌用於維持和修復網站。',
        policy: '自身的隱私權政策',
        live: '即時牌桌',
        liveBody:
          '網站開啟時，你的瀏覽器會與我們的伺服器保持連線，讓每個人都能看到誰在場、發生了什麼事。網站上的每個人都會看到：一個只用於這次連線的隨機 ID、你選擇的旗幟（如果你保留海盜旗則為 🏴‍☠️）、你是否正在輸入號碼（但絕不包括號碼本身），以及你剛在某個遊戲中購買了彩券。當你購買時，你的頁面也會傳送該期和你的號碼：我們的伺服器會在 Solana 上讀取這些彩券，並向所有人顯示你的個人檔案名稱和大頭貼（沒有個人檔案時則顯示你縮短後的錢包地址），以及你的號碼和獎池。我們的伺服器派發的獎金也會以同樣的方式顯示。如果你已登入，你到場時每個人也會看到你的名稱和大頭貼。關於這次連線的任何資訊都不會被儲存，也不會在連線關閉後保留。',
        profile: '你的個人檔案',
        profileBody:
          '如果你建立個人檔案，我們的伺服器會以你的錢包地址保存它：你的使用者名稱、你的旗幟、你的大頭貼（自動產生的，或你上傳並縮小為 64 像素的圖片），以及你確認已年滿 18 歲的時間。它是公開的：任何人都可以用你的地址查到它，網站上的每個人都會在你的下注和中獎旁看到它。登入時，你的錢包會簽署一則訊息，其中寫明本網站、你的地址、你的 18+ 確認以及 30 天後的到期時間。你的瀏覽器會保存該簽章，並在你造訪時傳送；我們的伺服器會驗證它，但不會保存它。你可以隨時變更你的個人檔案；如需刪除，請寄信至 {email}。',
        price: 'SOL 價格',
        priceBody:
          '為了以美元顯示獎池，我們的伺服器會從 Coinbase 取得 SOL 價格，如果 Coinbase 沒有回應則改從 CoinGecko 取得，並快取一分鐘。這些請求由我們的伺服器發出，不帶有任何關於你的資訊。',
        push: '開獎通知',
        pushBody:
          '如果你為某個遊戲開啟通知，你的瀏覽器會提供我們的伺服器一個推播訂閱：你瀏覽器的推播服務（依瀏覽器不同，由 Google、Mozilla、Apple 或 Microsoft 營運）上的一個位址，以及用來為其加密訊息的金鑰。我們會將它與你的語言和你選擇的遊戲一起保存，除此之外什麼都不保存：沒有錢包位址，也沒有 IP 位址。當這些遊戲中有一期產生贏家時，我們的伺服器會透過該推播服務傳送加密後的結果，由它依照自己的政策送達你的瀏覽器。關閉通知會刪除該訂閱；當推播服務告訴我們訂閱已不存在時，我們也會將其刪除。',
      },
      thirdParties: {
        title: '你的瀏覽器使用的服務',
        rpc: '{name}：應用程式從這裡讀取遊戲資料，並透過它送出你的交易：{endpoint}。它會收到你的 IP 位址和應用程式查詢的帳戶（連接錢包後也包括你的錢包帳戶），並適用其營運者的政策。',
        rpcName: '一個 Solana RPC 節點',
        rpcHost: '本網站上的 {host}',
        rpcPublic: 'Solana 為 {cluster} 提供的公開節點',
        wallet:
          '{name}：例如 Solflare、Phantom 或 Backpack，是由其開發商提供的軟體，有自己的政策。本網站只會請它連接，以及簽署你核准的交易。',
        walletName: '你的錢包',
        links: '{name}：Solana Explorer、Solana 水龍頭、GitHub 和我們的社群帳號都是其他網站，有各自的政策。',
        linksName: '你開啟的連結',
        own: '字型、音效和圖片都來自我們自己的網域，所以載入本網站不會連線到任何其他人。',
      },
      browser: {
        title: '保存在你瀏覽器中的內容',
        body: '應用程式會在你瀏覽器的本機儲存空間中保存六項設定：你的主題、你上次使用的錢包、你的登入資訊、你選擇的國家、音效設定和你的語言。{cookies}頁面列出了這些設定。',
        cache:
          '為了在沒有網路時也能開啟，應用程式還會在你瀏覽器的快取儲存空間中保存你造訪過的頁面及其本身檔案的副本。網站的每個新版本都會取代它們。',
      },
      purposes: {
        title: '目的，以及我們絕不做的事',
        body: '我們處理上述資料，只為了顯示本網站、執行你要求遊玩的遊戲、確保網站安全以及修正問題。我們不追蹤你、不為廣告建立個人檔案、不顯示廣告、不販售資料，也不與廣告商分享資料。',
      },
      rights: {
        title: '你的選擇與權利',
        flag: '你可以不帶國旗、在 🏴‍☠️ 海盜旗下遊玩，也可以不建立個人檔案。',
        clear: '你可以隨時清除瀏覽器中的設定，也可以隨時使用新的錢包。',
        law: '視你居住的地區而定，你可能有權存取、更正或刪除與你相關的個人資料，或反對其使用方式。請寄信至 {email}，我們會回覆。除了你可能選擇建立的個人檔案，我們幾乎不持有任何關於你的資料，也無法變更或刪除 Solana 上的內容。',
      },
      children: {
        title: '兒童',
        body: 'S☉Lucky 適用於 18 歲以上的人士。我們不會在知情的情況下處理任何未滿此年齡者的資料。',
      },
      changes: {
        title: '變更與聯絡方式',
        body: '當本網站處理資料的方式改變時，我們會更新本頁；頁面頂端的日期顯示最後一次變更。如有問題：{email}。',
      },
    },

    cookies: {
      description: '沒有 Cookie，沒有追蹤器：應用程式在你的瀏覽器中保存的六項設定，以及如何移除它們。',
      none: {
        title: '沒有 Cookie',
        p1: 'S☉Lucky 不設定 Cookie，也不載入任何分析、廣告或追蹤腳本。本網站的安全性政策只允許來自自身網域的腳本。',
        p2: '我們的主機服務商 Cloudflare 在開啟其機器人防護時，可能會設定絕對必要的安全性 Cookie，例如 {cookie}。Cloudflare 用它們來分辨真人和機器人，詳見其 {list}。',
        list: 'Cookie 清單',
      },
      storage: {
        title: '應用程式在你的瀏覽器中保存了什麼',
        intro:
          '應用程式會在你瀏覽器的本機儲存空間中保存幾項設定，讓它們下次仍然存在。它們會留在你的裝置上，但有兩個例外：你選擇的旗幟會出現在你購買的彩券上，並在你停留於網站期間向網站上的每個人顯示；你的登入資訊會在你造訪時傳送到我們的伺服器，由伺服器確認它確實屬於你。',
        key: '鍵名',
        holds: '保存內容',
        saved: '保存時機',
        wallet: '你的錢包擴充功能會依照其開發商的政策保存自己的資料。',
        cache:
          '為了在沒有網路時也能開啟，應用程式還會在你瀏覽器的快取儲存空間中保存你造訪過的頁面及其本身檔案的副本，網站的每個新版本都會取代它們。如果你開啟開獎通知，你的瀏覽器還會保存推播訂閱，直到你關閉通知。清除此網站的資料會將這些全部刪除。',
      },
      keys: {
        theme: {
          holds: '你的淺色或深色主題。',
          when: '當你切換主題時。',
        },
        wallet: {
          holds: '你上次連接的錢包名稱及其地址，讓應用程式可以重新連接。',
          when: '當你連接錢包時；中斷連線時會移除。',
        },
        session: {
          holds: '你的登入資訊：你的錢包簽署的訊息，附上你的地址及其到期時間，讓你保持登入 30 天。',
          when: '當你登入或建立個人檔案時；中斷錢包連線時會移除。',
        },
        country: {
          holds: '你為彩券選擇的國旗，或 🏴‍☠️ 海盜旗。',
          when: '當你選擇國旗時。',
        },
        sound: {
          holds: '音效是開啟還是關閉。',
          when: '當你開啟或關閉音效時。',
        },
        lang: {
          holds: '你選擇的語言，讓應用程式不會再向你推薦其他語言。',
          when: '當你選擇語言，或回應以你的語言閱讀本網站的提示時。',
        },
      },
      clear: {
        title: '移除方式',
        disconnect: '在應用程式中中斷錢包連線，即可移除 {key} 和 {session}。',
        site: '在瀏覽器設定中清除本網站的資料，即可全部移除。',
        private: '在無痕視窗中，關閉視窗時它們就會被刪除。',
        reset: '移除它們只會重設這些設定；你的彩券在 Solana 上，仍然屬於你。',
      },
      banner: {
        title: '為什麼沒有 Cookie 橫幅',
        body: '這裡沒有任何東西會追蹤你，上面的每一項設定都是因為你自己設定才存在。所以沒有什麼需要接受或拒絕。',
      },
    },

    play: {
      description: '中獎機率如何運作，以及當遊玩不再有趣時，可以去哪裡尋求協助。',
      basics: {
        title: '遊玩之前',
        age: 'S☉Lucky 適用於 18 歲以上、且所在地彩券合法的人士。',
        test: '本網站在 Solana {cluster} 上運作：彩券以測試 SOL 支付，測試 SOL 免費且沒有價值。這是不花任何錢就能了解遊戲運作方式的好方法。',
        real: '本網站在 Solana Mainnet 上運作：彩券以真實 SOL 支付。',
        fun: '只為娛樂而玩，絕不是為了賺錢或贏回輸掉的錢。',
      },
      odds: {
        title: '了解中獎機率',
        same: '在每日和每小時彩券中，最接近隨機號碼的彩券中獎：你的機率是號碼範圍中離你的號碼比離其他任何人的號碼更近的那部分所占的比例。在輪盤中，最接近隨機號碼的號碼上的最高注額獲勝：你的機率是輪盤上最接近你注額最高的那些號碼的部分所占的比例，而其他玩家更高的注額會從你手中奪走一個號碼。在「猜數字」中，每次檢查找到號碼的機率，等於新猜測數除以尚未嘗試的號碼數。',
        label: '沒有哪個號碼比其他號碼更幸運：開出的號碼是範圍內任何一個號碼的機率都相同。',
        fee: '中獎者會獲得獎池的 80%。平台手續費（程式將其上限設為 20%）從剩下的部分扣除，其餘則轉入該遊戲的下一期。在輪盤中，贏家會獲得一期下注額的 50%，另一半扣除手續費後剩下的進入週獎池，派發給週末某一期的贏家。因此，就所有玩家整體來看，彩券和下注退還的是花在它們上面的錢減去這筆手續費：平均而言，一張彩券或一筆下注的回報低於它的成本。',
        nothing: '本網站上沒有任何東西會改變這些機率。',
      },
      final: {
        title: '彩券一經購買即為最終',
        body: '彩券一經購買，便無法取消或退款。你唯一能取回的是它的小額租金押金，方法是在其所屬的一期派彩後關閉彩券。',
      },
      habits: {
        title: '保持樂趣',
        budget: '事先決定你準備輸掉多少，輸完就停。',
        chase: '絕不追逐損失，也絕不用借來的錢或你需要的錢遊玩。',
        mood: '心情不好、疲倦或喝了酒時，不要遊玩。',
        breaks: '適時休息，讓遊玩只是你生活眾多部分中的一部分。',
      },
      limits: {
        title: '設定你自己的限制',
        intro: 'S☉Lucky 沒有帳號，因此無法為你設定限制或將你排除。你可以自己設定：',
        wallet: '使用另一個錢包，只存放你準備花掉的金額。',
        block: '使用網站封鎖工具或裝置的家長監護功能來封鎖本網站。',
        trust: '告訴一位你信任的人，並請對方幫助你遵守自己的限制。',
      },
      help: {
        title: '尋求協助',
        intro:
          '如果遊玩已經不再有趣，或你身邊的人對此感到擔心，以下獨立機構提供免費且保密的協助。我們與它們沒有隸屬關係。',
        worldwide: '全球：依國家列出的聚會與聯絡方式。',
        us: '美國。',
        uk: '英國。',
        emergency: '如果你或他人正處於立即的危險中，請撥打當地的緊急電話。',
      },
    },
  },
};

export default zhtw;
