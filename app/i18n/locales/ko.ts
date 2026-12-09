/** Korean: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const ko: Dict = {
  meta: {
    title: 'S☉Lucky: Solana의 복권 게임',
    description:
      '매분 룰렛을 돌리거나, 매일 또는 매시간 추첨하는 복권에서 번호를 고르거나, 숨겨진 번호를 찾아내세요. 복권 당첨자는 상금의 80%를 가져가고, 룰렛은 하우스 뱅크에서 고정 배당을 지급하며 잭팟을 키워요. 모든 티켓, 베팅, 상금, 추첨은 Solana에 기록되고 누구나 확인할 수 있어요.',
    ogImageAlt: 'S☉Lucky, Solana의 복권 게임',
  },

  nav: {
    play: '플레이',
    skip: '본문으로 건너뛰기',
    collapse: '메뉴 접기',
    expand: '메뉴 펼치기',
  },

  lang: {
    label: '언어',
  },

  music: {
    label: '음악 플레이어',
    play: '재생',
    pause: '일시정지',
    next: '다음 곡',
    previous: '이전 곡',
    volume: '음량',
    seek: '재생 위치',
    credit: '음악: {artist}, {license}',
  },
  settings: {
    label: '설정',
    theme: '테마',
    light: '라이트',
    dark: '다크',
    mode: '모드',
    themes: {
      classic: '클래식',
      neon: '네온',
      jade: '비취',
      sakura: '벚꽃',
      aurora: '오로라',
      chinese: '차이나',
      vegas: '베가스',
      pirate: '해적',
      bitcoin: '비트코인',
    },
    sound: '소리',
    back: '뒤로',
  },

  update: {
    title: '새 버전이 준비되었습니다',
    hint: '지금 바로 쓰려면 새로고침하세요. 다음에 페이지를 이동할 때도 자동으로 불러와요.',
    reload: '새로고침',
  },

  install: {
    label: '앱 설치',
    ios: 'S☉Lucky를 설치하려면 브라우저의 공유 메뉴를 열고 ‘홈 화면에 추가’를 선택하세요.',
  },

  push: {
    on: '이 게임의 라운드에 당첨자가 나오면 알려 주기',
    off: '이 게임의 알림 끄기',
    enabled: '알림을 켰어요',
    enabledHint: '{game}: 라운드에 당첨자가 나올 때마다 알림을 받아요.',
    disabled: '알림을 껐어요',
    blocked: '이 사이트의 알림이 차단되어 있어요. 브라우저 설정에서 허용한 뒤 다시 시도하세요.',
    failed: '알림을 바꾸지 못했어요. 다시 시도하세요.',
    lottery: '{round} 라운드: {drawn}번이 추첨됐어요. 가장 가까운 티켓 {winning}번이 {prize}칩을 받아요.',
    guess: '{round} 라운드: 정답은 {winning}번이었어요. 정답을 찾은 추측이 {prize}칩을 받아요.',
    tablesSignIn: '먼저 지갑으로 로그인하세요. 그래야 어떤 테이블이 내 테이블인지 알 수 있어요.',
    turn: '내 차례예요.',
    start: '내 테이블이 시작돼요. 첫 핸드를 돌리고 있어요.',
    won: '테이블이 끝났어요. {prize}칩을 땄어요.',
    tablesOn: '내 테이블과 대국 알림 받기',
    tablesOff: '내 테이블과 대국 알림 끄기',
    tablesEnabledHint: '내 차례가 되었을 때, 테이블이 시작될 때, 이겼을 때, 누군가 초대하거나 도전할 때 알려 드려요.',
    invite: '{name} 님이 테이블에 초대했어요.',
    challenge: '{name} 님이 대국을 신청했어요.',
  },

  header: {
    beta: '베타',
    getSol: 'SOL 받기',
    faucetTip: '주소와 ◎{amount}이 입력된 상태로 Solana 포셋을 열어요',
  },

  network: {
    label: '네트워크',
    test: '테스트넷',
    main: '메인넷',
    testHere: 'Solana {cluster}: 칩은 실제 가치가 없는 테스트 SOL로 사요',
    mainHere: 'Solana Mainnet: 칩은 실제 SOL로 사요',
    goTest: '무료 테스트 SOL로 플레이하기',
    goMain: 'Solana Mainnet에서 실제 SOL로 플레이하기',
    soon: '출시 예정',
  },

  faucet: {
    request: '포셋에서 테스트 SOL 요청하기',
    requestHint: '주소와 ◎{amount}이 이미 입력돼 있어요. 확인 절차를 마친 다음 Confirm Airdrop을 누르세요.',
    airdropped: '◎1 에어드롭 완료',
    airdroppedHint: '테스트 SOL이 {cluster}에 도착했어요. 이제 티켓을 살 수 있어요.',
    failed: '에어드롭 실패',
    slow: '에어드롭 요청은 받아들여졌지만 잔액이 아직 업데이트되지 않았어요. 잠시 후 새로고침하세요.',
  },

  footer: {
    license: 'MIT 라이선스',
    program: '{cluster}의 프로그램 {address}.',
    age: '18세 이상만 이용할 수 있어요. 재미로, 복권이 합법인 곳에서만 플레이하세요.',
    legal: '법률 정보',
    languages: '언어',
    source: '소스 코드',
    builtOn: '{solana} 기반',
    madeBy: '{nexow} 제작',
  },

  home: {
    lead: '매분 돌아가는 룰렛, 매일 추첨, 매시간 추첨, 그리고 찾아내야 할 숨겨진 번호. 복권 당첨자는 상금의 80%를 가져가고, 나머지는 다음 라운드로 이월돼요. 룰렛은 하우스 뱅크에서 고정 배당을 지급하며 잭팟을 키워요. 모든 칩, 모든 티켓, 모든 추첨이 Solana에 기록되어 누구나 확인할 수 있어요.',
    playNow: '지금 플레이',
    howItWorks: '작동 방식',

    how: {
      tag: '작동 방식',
    },

    fairness: {
      tag: '공정성',
      title: '믿지 마세요. 확인하세요.',
      description:
        'S☉Lucky는 돈을 맡아 두는 서버가 아니라 Solana 프로그램이에요. 아래 규칙은 프로그램 코드가 강제해요.',
      rules: {
        locked: {
          title: '상금은 프로그램에 잠겨 있어요',
          description:
            '베팅된 칩은 라운드 상금으로 들어가고, 라운드 전용 계정에 기록돼요. 프로그램은 그중 당첨자 몫(복권은 80%)을 당첨자에게 지급하고, 운영 수수료를 떼고, 나머지를 그 게임의 다음 라운드에 넣을 뿐이에요. 룰렛에서는 하우스 뱅크가 베팅을 받고 이긴 베팅마다 배당을 지급하며, 모든 베팅의 1%는 잭팟으로 가요. 누구도 상금에서 칩을 꺼낼 수 없어요.',
        },
        draw: {
          title: '아무도 예측할 수 없는 추첨',
          description:
            '모든 구매가 라운드의 엔트로피에 섞여요. 라운드가 끝나면 몇 초 뒤의 슬롯을 고정하고, 그때까지 아무도 모르는 그 슬롯의 해시가 티켓들과 견줄 번호를 정해요.',
        },
        anyone: {
          title: '누구나 실행할 수 있어요',
          description:
            '마감, 추첨, 지급은 누구나 할 수 있어요. 내일 운영자가 사라지더라도 어떤 플레이어든 모든 라운드를 끝까지 진행할 수 있어요.',
        },
        browser: {
          title: '브라우저에서 확인 가능',
          description:
            '각 라운드 페이지는 엔트로피, 슬롯 해시, 추첨된 번호, 가장 가까운 티켓 같은 공개 데이터로 추첨을 다시 계산해요. 입력이 같으면 당첨자도 같아요.',
        },
        limits: {
          title: '운영 측에 대한 엄격한 제한',
          description:
            '프로그램은 항상 복권 상금의 80%를 당첨자에게 지급하고, 이긴 룰렛 베팅마다 배당을 지급하며, 수수료 상한을 20%로 정해 둬요. 가격과 수수료 변경은 그 뒤에 열리는 라운드부터만 적용되고, 구매자는 안내받은 가격보다 더 내는 일이 없어요.',
        },
        guessDraw: {
          title: '아무도 예측할 수 없는 확인',
          description:
            '모든 추측이 라운드의 엔트로피에 섞여요. 새 추측들을 봉인하면 몇 초 뒤의 슬롯이 고정되고, 그때까지 아무도 모르는 그 슬롯의 해시가 그중 하나가 번호를 찾았는지를 정해요.',
        },
        guessBrowser: {
          title: '브라우저에서 확인 가능',
          description:
            '각 라운드 페이지는 엔트로피, 슬롯 해시, 번호를 찾은 추측 같은 공개 데이터로 그 라운드를 끝낸 확인을 다시 계산해요. 입력이 같으면 당첨자도 같아요.',
        },
        open: {
          title: '오픈 소스',
          description: '프로그램, 앱, 운영 스크립트가 모두 공개되어 있고, 규칙마다 테스트가 있어요.',
        },
      },
    },

    faq: {
      tag: '자주 묻는 질문',
      title: '질문과 답변',
      description: '아직 확신이 서지 않나요? 프로그램, 앱, 운영 스크립트는 오픈 소스예요.',
      readCode: '코드 읽기',
      items: {
        what: {
          q: 'S☉Lucky는 무엇인가요?',
          a: 'S☉Lucky는 Nexow, Inc.가 만든 Solana 복권 게임 네 가지예요. 룰렛, 매일 복권, 매시간 복권, 그리고 숫자 맞히기. 모든 티켓, 모든 베팅, 모든 상금, 모든 추첨은 오픈소스 Solana 프로그램의 계정이라 누구나 확인할 수 있어요. 복권과 숫자 맞히기에서는 당첨자가 상금의 80%를 가져가고, 운영 수수료는 나머지에서 빠지며, 남은 금액은 그 게임의 다음 라운드로 이월돼요. 룰렛에서는 하우스를 상대로 베팅해요. 하우스 뱅크가 이긴 모든 베팅에 작은 엣지를 뺀 고정 배당을 지급하고, 모든 베팅의 일부가 잭팟을 키워요.',
        },
        roulette: {
          q: '룰렛은 어떻게 진행되나요?',
          a: '매분(UTC) 새 라운드가 열려요. 0부터 99까지의 숫자가 순서대로 놓인 휠에서 진행되며, 99 옆은 0이에요. 하우스를 상대로 번호, 구역, 색에 원하는 만큼 걸어요. 1분이 끝나고 몇 초 뒤 공이 무작위 번호에 멈추고, 그 번호를 포함하는 모든 베팅은 베팅액에 100을 베팅이 포함하는 번호 수로 나눈 값을 곱한 금액에서 하우스 엣지 2%를 뺀 만큼을 받아요. 번호 하나에 걸면 베팅액의 98배예요. 당첨금은 하우스 뱅크가 지급하고, 뱅크는 지급할 수 없는 베팅은 받지 않아요. 모든 베팅의 1%는 잭팟에 쌓여요. 이긴 베팅이 있는 스핀은 1,440분의 1 확률로 잭팟이 터지고, 그러면 그 스핀의 이긴 베팅들이 획득액에 비례해 잭팟의 90%를 나눠 가져요. 라운드가 끝나고 한 시간이 지나면 그 계정은 닫혀요.',
        },
        guess: {
          q: '숫자 맞히기는 어떻게 진행되나요?',
          a: '각 라운드가 운영자를 포함해 아무도 모르는 0부터 {max}까지의 번호 하나를 숨기고 있는 것처럼 진행돼요. 추측 하나하나는 그 라운드에서 아직 아무도 시도하지 않은 번호에 건 티켓이에요. 몇 초마다 새 추측들이 봉인되고, 아무도 미리 알 수 없었던 슬롯의 해시로 확인돼요. 그중 하나가 맞으면 주인이 상금의 80%를 받고 곧바로 새 라운드가 시작돼요. 아니면 그 번호들은 탈락하고, 라운드는 마감 없이 계속돼요.',
        },
        real: {
          q: '진짜 돈인가요?',
          a: '네. 이 사이트는 Solana Mainnet에서 운영돼요. 칩은 실제 SOL로 사고, 되팔면 실제 SOL로 받아요. 먼저 무료 테스트 SOL로 게임을 해 보려면 설정 메뉴에서 테스트 네트워크를 고르세요. 잃어도 괜찮은 돈으로만, 그리고 온라인 복권이 합법인 곳에서만 플레이하세요.',
          test: '아니요. 이 사이트는 Solana {cluster}에서 운영돼요. 여기서 SOL은 포셋에서 무료로 받는, 가치가 없는 테스트용 돈이라 돈을 쓰지 않고 게임을 익힐 수 있어요. 같은 게임을 Solana Mainnet에서 실제 SOL로 할 수 있어요. 설정 메뉴에서 고르세요.',
        },
        price: {
          q: '티켓은 얼마인가요?',
          a: '각 게임의 가격은 온체인에서 칩으로 정해지고 해당 게임의 플레이 페이지에 표시돼요. 룰렛에서는 이 가격이 최소 베팅액이고, 그 이상으로 베팅액을 직접 정해요. 칩은 캐셔에서 SOL로 사요. Pyth의 SOL/USD 가격 기준으로 100칩의 가치는 미화 1달러이고, 큰 보물상자에는 보너스 칩이 더해져요. 보너스 칩은 룰렛과 복권에서 쓸 수 있지만 팔 수는 없어요. 칩을 되팔면 10%가 들어요. 게임이 여는 계정의 렌트는 캐셔가 내고, 첫 구매 때는 내 칩을 보관하는 계정의 렌트를 내요.',
        },
        odds: {
          q: '당첨 확률은 어떻게 계산되나요?',
          a: '복권에서는 추첨된 번호에 가장 가까운 티켓이 당첨되므로, 내 확률은 번호 범위 중에서 다른 누구의 번호보다 내 번호에 더 가까운 부분의 비율이에요. 다른 티켓들과 멀리 떨어진 번호일수록 그 범위를 더 넓게 차지해요. 룰렛에서는 공이 100개 번호 중 하나에 똑같은 확률로 멈춰요. n개 번호를 포함하는 베팅은 100번 중 n번 이기고, 베팅액의 100/n배에서 하우스 엣지를 뺀 금액을 지급해요. 숫자 맞히기에서는 확인할 때마다 새 추측 수를 아직 시도되지 않은 번호 수로 나눈 확률로 번호를 찾아요.',
        },
        draw: {
          q: '아무도 라운드를 추첨하지 않으면요?',
          a: '작은 봇(크랭크)이 모든 복권 라운드를 끝나고 몇 초 안에 마감하고, 추첨하고, 지급하며, 몇 초마다 새 추측을 확인해요. 누구나 플레이 페이지에서 같은 일을 할 수 있어요. 고정된 슬롯이 너무 오래되어 읽을 수 없게 되면(약 3분), 라운드를 다시 마감해서 새 슬롯을 고정할 수 있어요. 프로그램은 이전 슬롯에 더는 접근할 수 없다는 게 증명될 때만 이를 허용해요.',
        },
        country: {
          q: '왜 내 국가를 보여 주나요?',
          a: 'S☉Lucky는 처음부터 티켓마다 옆에 깃발을 보여 줬어요. 프로필에서 또는 구매 전에 국가를 고르기 전까지는 🏴‍☠️ 해적 깃발이에요. 깃발은 티켓과 함께 온체인에 저장돼요.',
        },
        validator: {
          q: '밸리데이터가 추첨을 조작할 수 있나요?',
          a: '플레이어는 할 수 없어요. 판매가 마감될 때는 당첨 해시가 아직 존재하지 않으니까요. 고정된 슬롯을 생성하는 밸리데이터는 그 블록에 무엇을 넣을지 고르거나 블록을 건너뛰어서 결과를 치우치게 할 수 있어요. 추첨에는 아직 검증 가능한 난수 오라클을 쓰지 않아요. 이런 한계는 GitHub의 README에서 설명해요.',
        },
      },
    },

    live: {
      drawIn: '추첨까지',
      noDeadline: '마감 없음',
    },

    split: {
      title: '모든 상금에서 당첨자 몫',
      rouletteTitle: '평균적으로 모든 베팅에서 당첨금으로 돌아오는 몫',
      lead: '라운드가 정산되면 프로그램이 당첨 티켓 주인에게 이 금액을 칩으로 넣어 줘요. 운영 수수료는 나머지 {rest}에서 빠지고, 남은 금액은 그 게임의 다음 라운드로 이월돼요.',
      rouletteLead:
        '모든 베팅은 공정 배당, 곧 100을 베팅이 포함하는 번호 수로 나눈 값에서 하우스 엣지 {rest}를 뺀 금액을 라운드가 추첨되는 즉시 하우스 뱅크에서 지급받아요. 여기에 더해 모든 베팅의 1%는 잭팟에 쌓여요.',
      back: '돌려받는 몫',
      edge: '하우스 엣지',
      winner: '당첨자',
      fee: '운영 수수료',
      carry: '다음 라운드',
    },

    winners: {
      tag: '당첨자',
      title: '모든 당첨자는 온체인에',
      description:
        '이 게임에서 가장 최근에 정산된 라운드를 프로그램 계정에서 바로 읽어 와요. 각 라운드 페이지에서 결과를 다시 계산할 수 있어요.',
      paid: '당첨자에게 지급',
      rounds: '정산된 라운드',
      empty: '아직 정산된 라운드가 없어요.',
      drawn: '추첨: {number}',
      found: '번호를 찾았어요',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: 'Solana의 {game}',
    daily: {
      kicker: '매일 복권 · 하루 한 번 추첨',
      title: '번호를 고르세요.',
      titleEnd: '자정에 당첨되세요.',
      lead: '라운드는 하루 한 번, UTC 00:00부터 24:00까지예요. 0부터 {max}까지 아무 번호나 고르세요. 자정 직후 무작위 번호를 추첨하고, 그 번호에 가장 가까운 티켓이 상금의 80%를 가져가요. 운영 수수료는 나머지에서 빠지고, 남은 금액은 다음 날로 이월돼요.',
      how: {
        title: '네 단계, 하루 한 번 추첨',
        description: '라운드는 UTC 달력을 따라요. 새 라운드는 UTC 00:00에 열리고, 다음 자정 직후에 추첨해요.',
      },
      steps: {
        wallet: {
          title: '지갑 연결하기',
          description:
            'Solflare, Phantom, Backpack 또는 Wallet Standard를 지원하는 지갑이면 무엇이든 돼요. 계정도 이메일도 필요 없어요.',
          when: '언제든',
        },
        number: {
          title: '번호 고르기',
          description:
            '0부터 {max}까지 아무 번호나 고를 수 있어요. 번호 하나는 하루에 티켓 한 장만 가질 수 있으니 서두르세요.',
          when: 'UTC 자정까지',
        },
        pot: {
          title: '상금이 커지는 걸 지켜보기',
          description:
            '티켓이 팔릴 때마다 그 가격이 상금에 더해져요. 상금은 Solana에 있는 라운드 전용 계정이 보관하며, 다른 누구도 옮길 수 없어요.',
          when: '하루 종일',
        },
        win: {
          title: 'UTC 자정에 당첨',
          description:
            '무작위 번호를 추첨하고, 그 번호에 가장 가까운 티켓이 상금의 80%를 가져가요. 운영 수수료는 나머지에서 빠지고, 남은 금액은 다음 날로 이월돼요.',
          when: 'UTC 자정 직후',
        },
      },
      cta: {
        kicker: '매일 UTC 자정 이후 추첨',
        title: '오늘의 상금이 기다리고 있어요',
        description: '아직 아무도 고르지 않은 번호를 고르세요. 행운을 빌어요!',
      },
    },
    hourly: {
      kicker: '매시간 복권 · 하루 24번 추첨',
      title: '번호를 고르세요.',
      titleEnd: '정각에 당첨되세요.',
      lead: '매시간 정각(UTC)에 새 라운드가 열려요. 0부터 {max}까지 아무 번호나 고르세요. 그 시간이 끝난 직후 무작위 번호를 추첨하고, 그 번호에 가장 가까운 티켓이 상금의 80%를 가져가요. 운영 수수료는 나머지에서 빠지고, 남은 금액은 다음 시간으로 이월돼요.',
      how: {
        title: '네 단계, 한 시간에 한 번 추첨',
        description:
          '라운드는 UTC 시계를 따라요. 새 라운드는 매시간이 시작될 때 열리고, 그 시간이 끝난 직후에 추첨해요.',
      },
      steps: {
        wallet: {
          title: '지갑 연결하기',
          description:
            'Solflare, Phantom, Backpack 또는 Wallet Standard를 지원하는 지갑이면 무엇이든 돼요. 계정도 이메일도 필요 없어요.',
          when: '언제든',
        },
        number: {
          title: '번호 고르기',
          description:
            '0부터 {max}까지 아무 번호나 고를 수 있어요. 번호 하나는 한 시간에 티켓 한 장만 가질 수 있으니 서두르세요.',
          when: '그 시간이 끝날 때까지',
        },
        pot: {
          title: '상금이 커지는 걸 지켜보기',
          description:
            '티켓이 팔릴 때마다 그 가격이 상금에 더해져요. 상금은 Solana에 있는 라운드 전용 계정이 보관하며, 다른 누구도 옮길 수 없어요.',
          when: '한 시간 내내',
        },
        win: {
          title: '정각에 당첨',
          description:
            '무작위 번호를 추첨하고, 그 번호에 가장 가까운 티켓이 상금의 80%를 가져가요. 운영 수수료는 나머지에서 빠지고, 남은 금액은 다음 시간으로 이월돼요.',
          when: '정각 직후',
        },
      },
      cta: {
        kicker: '매시간 정각에 추첨',
        title: '이번 시간의 상금이 기다리고 있어요',
        description: '이번 시간에 아직 아무도 고르지 않은 번호를 고르세요. 행운을 빌어요!',
      },
    },
    guess: {
      kicker: '숫자 맞히기 · 마감 없음',
      title: '번호를 찾으세요.',
      titleEnd: '누구보다 먼저.',
      lead: '각 라운드는 운영자를 포함해 아무도 모르는 0부터 {max}까지의 번호 하나를 숨기고 있는 것처럼 진행돼요. 추측 하나하나는 그 라운드에서 아직 아무도 시도하지 않은 번호에 건 티켓이에요. 몇 초마다 새 추측을 확인하고, 번호를 찾은 추측이 상금의 80%를 가져가며, 곧바로 새 라운드가 시작돼요.',
      how: {
        title: '네 단계, 마감 없음',
        description:
          '라운드는 추측이 그 번호를 찾을 때까지 계속돼요. 그러면 찾아야 할 새 번호와 함께 다음 라운드가 열려요.',
      },
      steps: {
        wallet: {
          title: '지갑 연결하기',
          description:
            'Solflare, Phantom, Backpack 또는 Wallet Standard를 지원하는 지갑이면 무엇이든 돼요. 계정도 이메일도 필요 없어요.',
          when: '언제든',
        },
        guess: {
          title: '추측하기',
          description:
            '0부터 {max}까지, 그 라운드에서 아직 아무도 시도하지 않은 번호라면 무엇이든 돼요. 추측 하나가 티켓 한 장이고, 그 가격은 상금에 더해져요.',
          when: '언제든',
        },
        check: {
          title: '몇 초 만에 확인',
          description:
            '몇 초마다 새 추측들이 봉인되고, 아무도 미리 알 수 없었던 슬롯의 해시로 확인돼요. 빗나간 추측의 번호는 그 라운드에서 탈락해요.',
          when: '몇 초마다',
        },
        win: {
          title: '먼저 찾기',
          description:
            '번호를 찾은 추측이 상금의 80%를 가져가요. 운영 수수료는 나머지에서 빠지고, 남은 금액은 이월되며, 곧바로 새 라운드가 시작돼요.',
          when: '찾는 순간',
        },
      },
      cta: {
        kicker: '몇 초마다 확인',
        title: '아직 아무도 번호를 찾지 못했어요',
        description: '아직 아무도 시도하지 않은 번호를 시도해 보세요. 행운을 빌어요!',
      },
    },
    roulette: {
      kicker: '룰렛 · 매분 한 번 회전',
      title: '번호를 고르세요.',
      titleEnd: '매분 당첨되세요.',
      lead: '매분(UTC) 0부터 99까지의 숫자가 놓인 휠에서 새 라운드가 열려요. 하우스를 상대로 번호, 구역, 색에 거세요. 1분이 끝나고 몇 초 뒤 공이 무작위 번호에 멈추고, 하우스 뱅크가 그 번호를 포함하는 모든 베팅에 배당을 지급해요. 번호 하나에 걸면 최대 베팅액의 98배예요. 모든 베팅의 1%는 이긴 베팅이 있는 스핀에서 터질 수 있는 잭팟을 키워요.',
      how: {
        title: '네 단계, 1분에 한 번 회전',
        description:
          '라운드는 UTC 시계를 따라요. 새 라운드는 매분이 시작될 때 열리고, 그 1분이 끝나고 몇 초 뒤에 추첨해요.',
      },
      steps: {
        wallet: {
          title: '지갑 연결하기',
          description:
            'Solflare, Phantom, Backpack 또는 Wallet Standard를 지원하는 지갑이면 무엇이든 돼요. 계정도 이메일도 필요 없어요.',
          when: '언제든',
        },
        number: {
          title: '번호 고르기',
          description: '칩을 고르고 휠의 0부터 99까지 번호, 구역, 색을 탭하세요. 각 베팅의 배당은 테이블에 표시돼요.',
          when: '1분이 끝날 때까지',
        },
        pot: {
          title: '잭팟 적립',
          description:
            '하우스 뱅크가 모든 베팅을 받고, 지급할 수도 있는 금액을 확보해 둬요. 모든 베팅의 1%는 잭팟에 쌓여요.',
          when: '1분 내내',
        },
        win: {
          title: '휠이 멈추면 당첨',
          description:
            '공이 무작위 번호에 멈추고, 그 번호를 포함하는 모든 베팅에 배당이 지급돼요. 이긴 베팅이 있는 스핀은 1,440분의 1 확률로 잭팟이 터지고, 그 스핀의 이긴 베팅들이 잭팟의 90%를 나눠 가져요.',
          when: '1분이 끝나고 몇 초 뒤',
        },
      },
      cta: {
        kicker: '매분 회전',
        title: '휠이 곧 다시 돌아가요',
        description: '1분이 끝나기 전에 베팅하세요. 행운을 빌어요!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: '추첨',
    pot: '오늘의 상금',
    potHour: '이번 시간의 상금',
    toDraw: '추첨까지 · {day}',
    potMinute: '이번 1분의 상금',
    tickets: '오늘 티켓 {n}장',
    ticketsHour: '이번 시간 티켓 {n}장',
    ticketsMinute: '이번 1분 티켓 {n}장',
    guesses: '이번 라운드 추측 {n}개',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: '티켓',
    bets: '베팅',
    players: '플레이어',
    countries: '국가',
    ticket: '티켓',
    yourTickets: '내 티켓',
    yourBets: '내 베팅',
    winChance: '당첨 확률',
    chance: '확률',
    todaysPot: '상금',
    waiting: '대기 중',
    numbersLeft: '남은 번호',
    winners: '당첨자',
    averagePot: '평균 상금',
    biggestPot: '최대 상금',
  },

  countdown: {
    h: '시',
    m: '분',
    s: '초',
    left: '{time} 남음',
  },

  play: {
    description:
      '매일 또는 매시간 추첨하는 복권에서 번호를 고르거나 숨겨진 번호를 찾아내고, Solana에서 상금이 커지는 모습을 실시간으로 지켜보세요.',
    testMoney: 'Solana {cluster}에서 플레이하고 있어요. 칩은 실제 가치가 없는 테스트 SOL로 사요.',
    localFunds: '지갑의 연결 주소를 {url}에 맞춘 뒤, 다음 명령으로 충전하세요: {command}',
    phantomFunds:
      'Phantom에서: Settings → Developer Settings → Testnet Mode 켜기 → {cluster} 선택. 그다음 포셋에서 무료 테스트 SOL을 받으세요.',
    openFaucet: '포셋 열기',
    retry: '다시 시도',
    rpcError: 'Solana RPC 엔드포인트에 연결할 수 없어요({reason})',
    fundHow: '테스트 SOL 받기',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: '원하는',
    title: '번호',
    win: '상금',
    taken: '이번 라운드에서 이미 선택된 번호',
    range: '0부터 {max}까지, 번호당 티켓 한 장',
    pad: '숫자 패드',
    reset: '초기화',
    delete: '마지막 숫자 지우기',
    dip: '자동 선택',
    searchCountry: '국가 검색',
    notSetUp: '이 네트워크에는 아직 이 게임이 설정되지 않았어요.',
    paused: '티켓 판매가 일시 중지됐어요.',
    buy: '{number}번을 {price}에 구매',
    takenToday: '{number}번은 이미 선택됐어요',
    outOfRange: '범위를 벗어난 번호',
    loading: '라운드 불러오는 중…',
    unavailable: '라운드를 불러올 수 없어요',
    closing: '이번 라운드가 곧 마감돼요',
    over: '이번 라운드가 끝났어요',
    full: '이번 라운드가 가득 찼어요',
    keys: '0–9 키로 입력, ⌫로 삭제, Enter로 구매.',
    best: '최적 위치',
    bestHint: '지금 추첨에서 가장 큰 몫을 차지하는 빈 번호를 골라요',
    share: '{number}번의 당첨 확률',
    wins: '추첨 결과가 {lo}~{hi} 사이면 당첨이에요. 나중에 근처 번호가 팔리면 범위가 줄어요.',
    yourPick: '내 번호',
    line: '선을 탭하거나 드래그해서 번호를 고르세요',
  },

  batch: {
    one: '번호 하나',
    many: '번호 여러 개',
    from: '시작',
    to: '끝',
    count: '개수',
    upTo: '최대 {n}개',
    random: '무작위',
    spread: '고르게 분산',
    randomHint: '범위에서 빈 번호를 무작위로 골라요.',
    spreadHint:
      '범위 전체에 고른 간격으로 빈 번호를 골라요. 가장 가까운 티켓이 당첨되므로, 간격을 벌리면 선을 더 넓게 덮을 수 있어요.',
    onlyFree: '이 범위에는 빈 번호가 {n}개뿐이에요',
    again: '다시 고르기',
    whole: '전체 범위',
    picked: '번호 {n}개 선택됨',
    share: '이 번호들의 당첨 확률',
    shareHint: '지금 선에서 이 번호들이 차지하는 몫이에요. 나중에 근처 번호가 팔리면 줄어들어요.',
    chance: '이 중 하나가 정답일 확률',
    none: '살 수 있는 빈 번호가 없어요',
    buy: '티켓 {n}장을 {price}에 구매',
    viaWallet: '트랜잭션 {n}건을 지갑에서 한 번에 승인해요.',
    buying: '티켓 {n}장 구매',
    bought: '티켓 {n}장을 구매했어요',
    boughtSome: '티켓 {count}장 중 {n}장을 구매했어요: 나머지 번호는 다른 사람이 먼저 가져갔어요',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: '지난 라운드에서 이월된 {carry} 포함',
    split: '80%는 당첨자에게 · 운영 수수료 {fee} · 나머지는 다음 라운드로',
    inPlay: '참여 중인 번호',
    empty: '아직 티켓이 없어요',
    beFirst: '이번 라운드에서 첫 번째로 번호를 골라 보세요.',
    search: '번호, 지갑 또는 국가 검색',
    clearSearch: '검색 지우기',
    noMatch: '“{query}”와 일치하는 항목이 없어요',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: '게임',
    title: '네 가지 플레이 방법',
    description:
      '복권과 숫자 맞히기의 번호는 0부터 {max}까지, 룰렛 휠의 번호는 0부터 99까지예요. 복권과 숫자 맞히기에서는 당첨자가 상금의 80%를 가져가고, 운영 수수료는 나머지에서 빠지며, 남은 금액은 다음 라운드로 이월돼요. 룰렛은 하우스 뱅크에서 고정 배당을 지급하며 잭팟을 키워요.',
    others: '다른 플레이 방법 세 가지',
    discover: '자세히 보기',
    lottery: { short: '복권' },
    poker: {
      name: '포커',
      short: '포커',
      description:
        'Solana의 텍사스 홀덤 토너먼트 테이블이에요. 바이인, 블라인드, 상금을 직접 정해 테이블을 열거나 자리에 앉으세요. 승자에게는 상금이 칩으로 지급돼요.',
    },
    blackjack: {
      name: '블랙잭',
      short: '블랙잭',
      description:
        '1~3명씩 두 편이 실시간으로 겨루는 블랙잭: 테이블을 열거나 칩으로 참가비를 내고 좌석에 앉으세요. 핸드를 따낸 편이 팟을 가져갑니다. 관전은 누구나 할 수 있어요.',
    },
    baccarat: {
      name: '바카라',
      short: '바카라',
      description:
        '한쪽에 1~4좌석인 라이브 테이블의 바카라: 테이블의 참가비를 칩으로 내고 플레이어나 뱅커 쪽에 앉으세요. 누구도 미리 알 수 없는 슬롯이 카드를 나눠 주고, 이긴 쪽이 팟을 나눠 갖습니다. 관전은 누구나 할 수 있어요.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        '나눠 받은 기물로 겨루는 1대1 체스예요. 각자 킹 하나, 퀸 한 개에서 세 개, 와일드카드 하나를 받고 제한 시간 안에 둬요. 이긴 사람이 두 참가비를 모두 가져가요.',
    },
    roulette: {
      name: '룰렛',
      short: '룰렛',
      description:
        '숫자 100개가 놓인 휠이 매분 돌아가요. 하우스를 상대로 거세요. 번호 하나는 베팅액의 98배를 지급하고, 모든 베팅의 1%가 잭팟을 키워요.',
    },
    daily: {
      name: '매일 복권',
      short: '매일',
      description: '매일 UTC 자정이 지나면 추첨해요. 추첨된 번호에 가장 가까운 티켓이 당첨돼요.',
    },
    hourly: {
      name: '매시간 복권',
      short: '매시간',
      description: '매시간 정각(UTC)에 추첨해요. 추첨된 번호에 가장 가까운 티켓이 당첨돼요.',
    },
    guess: {
      name: '숫자 맞히기',
      short: '맞히기',
      description:
        '마감이 없어요. 새 추측은 몇 초마다 확인되며, 그중 하나가 라운드의 번호를 찾을 때까지 계속돼요. 그러면 새 라운드가 시작돼요.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: '누군가 찾을 때까지',
    odds: '확인할 때마다 새 추측 수를 아직 시도되지 않은 번호 {n}개로 나눈 확률로 번호를 찾아요.',
    bought: '{number}번 추측이 접수됐어요. 몇 초 뒤에 확인돼요.',
    sealing: '{day} 라운드의 최신 추측 확정',
    checkNow: '지금 확인하기',
    checkHint: '봇이 몇 초마다 새 추측을 확인해요. 확인은 누구나 실행할 수 있으며, 네트워크 수수료가 들어요.',
    missed: '정답이 아니에요: {numbers}',
    left: '정답은 아직 시도되지 않은 번호 {n}개 중 하나예요.',
    foundByYou: '찾았어요! 정답은 {number}번이었어요',
    foundByOther: '다른 플레이어가 번호를 찾았어요',
    nextRound: '새 번호로 새 라운드를 판매 중이에요.',
    perGuess: '추측마다: 다음 확인에서 {n}분의 1',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: '베팅하세요',
    noMoreBets: '베팅 마감',
    lastBets: '마지막 베팅',
    spinning: '돌아가는 중…',
    landed: '공이 {number}에서 멈췄어요',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: '내 칩에 더해졌어요.',
    paying: '라운드가 정산되면 내 칩에 더해져요.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: '하우스가 이긴 베팅에 {amount}을 지급했어요.',
    nobody: '이번 스핀에서 이긴 베팅이 없어요.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: '이번에는 아니에요.',
    table: '룰렛 테이블, 0부터 {max}까지의 번호',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, 배당 {odds}',
    area: '{label}, 배당 {odds}',
    selected: '베팅할 {stake}',
    yourWin: '{amount} 획득',
    /** Over the felt: what a single number pays. */
    straight: '번호 하나 배당',
    tapHint: '칩을 고른 뒤 테이블을 탭하세요.',
    hint: '칩을 고른 다음 번호, 구역, 색을 탭하세요. 탭할 때마다 거기에 속한 모든 번호에 칩 하나가 한 번 걸려요. 공이 그중 한 번호에 멈추면, 하우스가 베팅액에 100을 포함된 번호 수로 나눈 값을 곱한 금액에서 엣지 {edge}를 뺀 만큼을 지급해요.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '베팅할 {amount}',
    upTo: '최대 획득',
    fine: '베팅은 공정 배당에서 하우스 엣지 {edge}를 뺀 금액을 지급하고, 베팅의 {jackpot}는 잭팟에 쌓여요. 보너스 칩으로 이기면 보너스 칩을 받아요.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: '여기에 {stake}를 걸면 {amount} 획득',
    place: '{price} 걸기',
    minimum: '최소 베팅액: {price}',
    tooMany: '서로 다른 베팅액이 너무 많아요. 칩 종류를 줄여 주세요',
    placing: '룰렛에 {amount} 거는 중',
    placed: '{amount}을 걸었어요.',
    clear: '지우기',
    undo: '되돌리기',
    repeat: '지난 베팅 반복',
    double: '두 배로',
    neighbours: '이웃',
    neighboursHint:
      '이웃: 누르는 숫자마다 휠에서 양쪽으로 두 칸씩 이웃한 숫자에도 칩을 놓아요. 모두 다섯 개의 칩이에요.',
    chips: '칩',
    chip: '{amount} 칩',
    custom: '다른 금액(칩)',
    customShort: '금액',
    noBets: '이번 1분에는 아직 베팅이 없어요. 첫 번째가 되어 보세요.',
    connect: '지갑을 연결하면 플레이할 수 있어요. 내 베팅이 여기에 나타나요.',
    yourNone: '이번 라운드의 내 베팅액이 번호별로 여기에 표시돼요.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: '획득',
    numbers: '번호 {n}개',
    outside: '아웃사이드 베팅',
    red: '레드',
    black: '블랙',
    green: '그린',
    even: '짝수',
    odd: '홀수',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: '최근 스핀',
    hot: '핫',
    cold: '최근 {spins}회 스핀에서 나오지 않은 번호 {n}개',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: '매분',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: '숫자로 보는 스핀',
      from: '최근 {n}회 스핀 기준',
      empty: '공이 몇 번 멈추고 나면 여기에 숫자가 나타나요.',
      hot: '가장 자주 멈춘 번호',
      hotNone: '아직 두 번 나온 번호가 없어요.',
      biggest: '최고 당첨금',
      at: '{round}, {number}번',
      fair: '스핀은 매번 따로 추첨돼요. 이전 결과는 다음 스핀에 영향을 주지 않아요.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: '룸',
      classic: '클래식',
      vegas: '라스베이거스',
      macau: '마카오',
      velvet: '벨벳 클럽',
    },
    jackpot: {
      title: '잭팟',
      rules:
        '모든 베팅의 {feed}가 여기에 쌓여요. 이긴 베팅이 있는 스핀은 {odds}분의 1 확률로 잭팟이 터지고, 그 스핀의 이긴 베팅들이 획득액에 비례해 잭팟의 {share}를 나눠 가져요. 나머지는 잭팟에 남아요.',
      odds: '이긴 베팅이 있는 스핀마다 {odds}분의 1 확률로 {prize} 지급',
      won: '잭팟 {amount} 포함',
      hit: '잭팟! 이긴 베팅들이 {amount}을 나눠 가졌어요.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: '하우스 뱅크',
      rules:
        '하우스는 온체인에 기록되는 뱅크에서 이긴 모든 베팅에 지급해요. 한 번에 지급해야 할 금액이 보유 칩의 10분의 1을 넘는 일은 없고, 그 한도를 넘게 하는 베팅은 거절돼요.',
      room: '아직 {amount}까지 받을 수 있어요',
      closed: '뱅크가 아직 열리지 않았어요',
      bets: '이번 1분: {amount} 베팅됨',
      short: '뱅크가 이 베팅을 감당할 수 없어요. 더 적게 거세요',
      upTo: '뱅크는 이 베팅에 {amount}까지 감당할 수 있어요',
      none: '이번 분에는 뱅크가 이 베팅을 더 감당할 수 없어요',
      straight: '한 숫자에는 너무 커요. 뱅크가 감당할 수 없어요',
    },
  },

  cards: {
    card: '{suit} {rank}',
    down: '뒤집힌 카드',
    ranks: {
      A: '에이스',
      K: '킹',
      Q: '퀸',
      J: '잭',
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
    suits: { s: '스페이드', h: '하트', d: '다이아몬드', c: '클럽' },
  },

  poker: {
    table: '포커 테이블, 텍사스 홀덤',
    house: '하우스',
    playHouse: '하우스와 대결하기',
    houseHint:
      'S☉Lucky의 하우스는 이 테이블에서 다른 플레이어와 똑같이 플레이해요. 자신의 카드 두 장과 보드만 보고 결정하고, 다른 사람의 카드는 절대 보지 않아요.',
    tag: '텍사스 홀덤 · 토너먼트 테이블',
    intro:
      '내가 정한 조건으로 테이블을 열거나, 열려 있는 테이블에 앉으세요. 바이인이 곧 상금이며, 테이블이 끝나면 승자에게 칩으로 지급돼요.',
    you: '나',
    dealer: '딜러',
    board: '보드',
    pot: '팟',
    fold: '폴드',
    check: '체크',
    call: '콜 {chips}',
    raise: '레이즈',
    raiseTo: '{chips}까지 레이즈',
    betOf: '베팅 {chips}',
    allIn: '올인',
    allInFor: '올인, {chips}',
    min: '최소',
    halfPot: '½ 팟',
    fullPot: '팟',
    amount: '금액(칩)',
    sit: '앉기',
    sitAt: '{n}번 좌석에 앉기',
    empty: '빈 좌석',
    folded: '폴드',
    away: '자리 비움',
    out: '탈락',
    yourTurn: '내 차례',
    theirTurn: '{name} 님 차례',
    hand: '핸드 {n}',
    blinds: '블라인드 {sb}/{bb}',
    blindsUp: '{time} 뒤 블라인드 2배',
    lateEntry: '늦은 참가: {time} 남음',
    lateClosed: '늦은 참가 마감',
    waiting: '플레이어를 기다리는 중: 두 명이 앉으면 첫 핸드를 돌려요.',
    starting: '{n}초 뒤 첫 핸드',
    nextHand: '곧 다음 핸드…',
    wins: '{name} 님이 {chips} 획득',
    winsWith: '{name} 님이 {hand}로 {chips} 획득',
    hands: {
      high: '하이 카드',
      pair: '원 페어',
      twoPair: '투 페어',
      trips: '트리플',
      straight: '스트레이트',
      flush: '플러시',
      fullHouse: '풀 하우스',
      quads: '포카드',
      straightFlush: '스트레이트 플러시',
    },
    over: '테이블이 끝났어요',
    place: '{n}위 {name}',
    paying: '상금이 승자들에게 가는 중이에요…',
    back: '모든 테이블',
    gone: '이 테이블은 닫혔거나 열린 적이 없어요.',
    loading: '테이블을 읽는 중…',
    offline: '테이블에 연결하는 중…',
    signIn: '로그인하고 플레이',
    signInHint: '지갑으로 로그인하면 이 좌석이 내 자리라는 것을 테이블이 알 수 있어요.',
    leave: '바이인 돌려받고 나가기',
    cancel: '테이블 닫기',
    moreChips: '칩 더 사기',
    rules:
      '사이트의 서버가 카드를 섞고 돌려요. 어떤 카드도 온체인에 올라가지 않아요. 테이블의 계정이 모든 바이인을 보관하고, 서버가 보고한 순위대로 지급해요. 시작한 지 하루가 지나도록 정산되지 않은 테이블은 모든 바이인을 전액 환불해요.',
    connect: '지갑을 연결하면 플레이할 수 있어요. 관전은 누구나 할 수 있어요.',
    notSetUp: '이 네트워크에서는 아직 포커가 열리지 않았어요.',
    paused: '새 테이블 개설과 바이인이 일시 중지됐어요.',
    lobby: {
      title: '테이블',
      empty: '아직 테이블이 없어요. 첫 테이블을 열어 보세요.',
      open: '테이블 열기',
      players: '플레이어 {n}/{seats}',
      buyIn: '{min}~{max}',
      buyInOne: '{min}',
      prize: '상금 {pot}',
      by: '{name} 님 개설',
      statusOpen: '열림',
      statusLate: '늦은 참가',
      statusPlaying: '진행 중',
      statusOver: '종료',
    },
    terms: {
      title: '테이블 열기',
      hint: '테이블이 열리면 조건은 바꿀 수 없어요.',
      seats: '좌석 수',
      minBuy: '최저 바이인 (칩)',
      maxBuy: '최고 바이인 (칩)',
      buyHint: '최소 {min}.',
      smallBlind: '스몰 블라인드 (칩)',
      smallBlindHint: '빅 블라인드는 그 두 배인 {bb}칩이에요.',
      level: '블라인드가 2배가 되는 간격 (분)',
      levelHint: '0이면 블라인드가 그대로 유지돼요.',
      late: '늦은 참가 (분)',
      lateHint:
        '첫 핸드 이후에도 이 시간 동안은 자리에 앉거나 칩을 더 살 수 있어요. 그 뒤로는 칩이 떨어진 플레이어는 탈락이에요.',
      royalty: '내 로열티',
      royaltyHint: '테이블 상금이 지급될 때 판매된 칩의 {percent}%가 나에게 들어와요. 최대 30%.',
      winners: '입상 인원',
      share: '{n}위 (%)',
      sum: '배분의 합은 100%여야 하고, 1위가 가장 높아야 해요.',
      blindTooBig: '빅 블라인드는 최저 바이인보다 클 수 없어요.',
      split: '판매된 칩 중: 운영 {fee}%, 나 {royalty}%, 상금 {prize}%.',
      submit: '테이블 열기',
    },
    buy: {
      title: '칩 사기',
      amount: '바이인 (칩)',
      range: '{min}에서 {max} 사이.',
      split: '판매된 칩이 곧 상금이에요: {places}. 운영이 {fee}%, 테이블 개설자가 {royalty}%를 가져가요.',
      placeShare: '{n}위 {percent}%',
      submit: '{amount}로 바이인',
      closed: '이 테이블은 더 이상 칩을 팔지 않아요.',
    },
    chat: {
      title: '채팅',
      viewers: '관전자',
      players: '플레이어',
      placeholder: '메시지를 입력하세요…',
      send: '보내기',
      empty: '아직 아무 말도 없어요.',
      signIn: '글을 쓰려면 로그인하세요.',
      playersOnly: '여기에는 테이블의 플레이어만 글을 쓸 수 있어요.',
      page: '플레이어 페이지',
      mute: '음소거',
      unmute: '음소거 해제',
      report: '이 줄 신고하기',
      reported: '운영자에게 신고를 보냈어요.',
      reportFailed: '신고를 보내지 못했어요.',
      muted: '음소거됨',
    },
    history: {
      title: '핸드 기록',
      empty: '아직 끝난 핸드가 없어요.',
    },
    news: {
      sat: '{name} 님이 앉았어요',
      left: '{name} 님이 테이블을 떠났어요',
      bust: '{name} 님이 탈락했어요',
      blinds: '블라인드가 이제 {sb}/{bb}예요',
      over: '테이블이 끝났어요',
      paid: '{name} 님이 {amount} 획득',
      youPaid: '{amount}을 땄어요',
      yourTurn: '포커 테이블에서 내 차례예요',
    },
    tx: {
      opening: '테이블 여는 중',
      opened: '내 테이블이 열렸어요',
      buying: '칩 사는 중',
      bought: '칩을 샀어요',
      leaving: '테이블 떠나는 중',
      left: '테이블을 떠났어요. 바이인을 돌려받았어요',
      cancelling: '테이블 닫는 중',
      cancelled: '테이블을 닫았어요',
    },
  },

  blackjack: {
    table: '블랙잭 테이블',
    tag: '라이브 테이블',
    intro:
      '누구나 관전할 수 있는 테이블이에요. 테이블 참가비를 내고 빈 좌석에 앉거나, 룸에 있는 플레이어에게 도전하거나, 내 테이블을 열어 보세요.',
    rules:
      '사이트의 서버가 카드를 섞고 돌려요. 어떤 카드도 온체인에 올라가지 않아요. 1~3명씩 두 편이 겨루며 딜러는 없고, 매 핸드마다 새 덱을 씁니다. 번갈아 히트하거나 스탠드하세요. 21에 가장 가까운 패를 든 편이 그 핸드를 가져가고, 21을 넘기면 탈락하며, 블랙잭은 다른 모든 21을 이기고, 동점인 핸드는 다시 합니다. 한 수에 {s}초, 시간이 지나면 스탠드합니다. 테이블의 목표 핸드 수를 먼저 따낸 편이 팟을 가져갑니다.',
    split:
      '팟의 {winners}%는 이긴 편이 똑같이 나눠 갖고, {creator}%는 테이블 개설자, {house}%는 운영이 가져가요. 한 시간 안에 지급되지 않은 테이블은 참가비를 모두 돌려줍니다.',
    you: '나',
    sideA: 'A편',
    sideB: 'B편',
    versus: '{a} 대 {b}',
    hand: '{n}번째 핸드',
    firstTo: '{n}핸드 선승',
    pot: '팟 {sol}',
    entry: '참가비 {sol}',
    stood: '스탠드',
    bust: '버스트',
    empty: '빈 좌석',
    sit: '앉기',
    sitAt: '{sol} 내고 {n}번 좌석에 앉기',
    waiting: '플레이어를 기다리는 중: {n}/{seats}',
    starting: '모든 좌석이 찼어요: 카드를 돌리는 중…',
    yourTurn: '내 차례',
    theirTurn: '{name} 님 차례',
    handWon: '{side} 핸드 승리',
    push: '무승부: 이 핸드는 다시 합니다',
    over: '{side} 테이블 승리',
    paying: '승자에게 지급하는 중…',
    paid: '승자 한 명당 {sol}',
    hit: '히트',
    stand: '스탠드',
    rematch: '재대결',
    back: '모든 테이블',
    gone: '이 테이블은 사라졌어요',
    loading: '테이블을 읽는 중…',
    offline: '룸에 연결하는 중…',
    signIn: '로그인하고 플레이',
    signInHint: '지갑으로 서명하면 이 좌석이 내 자리라는 것을 테이블이 알 수 있어요. 비용은 들지 않아요.',
    connect: '지갑을 연결하고 테이블에 앉으세요',
    pickSeat: '빈 좌석을 골라 플레이하세요',
    watching: '이 테이블을 관전하고 있어요',
    leave: '참가비 돌려받고 나가기',
    cancel: '테이블 닫기',
    notSetUp: '이 네트워크에서는 아직 블랙잭이 열리지 않았어요.',
    paused: '게임이 일시 중지됐어요: 지금은 테이블을 열거나 채울 수 없어요',
    lobby: {
      title: '테이블',
      empty: '열린 테이블이 없어요. 첫 테이블을 열어 보세요.',
      open: '테이블 열기',
      players: '{n}/{seats}',
      by: '{name} 님 개설',
      statusOpen: '모집 중',
      statusPlaying: '진행 중',
      statusOver: '종료',
    },
    floor: {
      title: '플로어',
      watch: '{name} 님의 테이블',
    },
    people: {
      title: '룸에 있는 사람',
      empty: '아직 여기 로그인한 사람이 없어요',
      signIn: '로그인하면 여기에 표시돼요',
      challenge: '도전',
      invite: '초대',
    },
    open: {
      title: '테이블 열기',
      challenge: '{name} 님에게 도전',
      hint: '첫 좌석에 앉으면서 참가비를 내요. 첫 핸드가 시작되기 전까지는 참가비를 돌려받고 나갈 수 있어요.',
      entry: '참가비 (칩)',
      entryHint: '최소 {min}. 모든 좌석이 같은 금액을 내요.',
      format: '플레이어 수',
      target: '승리에 필요한 핸드 수',
      split:
        '모든 좌석이 차면 팟은 {pot}이에요: 내 편이 이기면 승자 한 명당 {each}, 상대 편이 이기면 {other}, 테이블 개설자인 나에게 {creator}, 운영에 {house}.',
      submit: '{sol} 내고 열어서 앉기',
    },
    invite: {
      toast: '{name} 님이 테이블에 초대했어요: {format}, 참가비 {sol}',
      join: '테이블 보기',
      sent: '{name} 님에게 초대를 보냈어요',
    },
    news: {
      sat: '{name} 님이 앉았어요',
      left: '{name} 님이 테이블을 떠났어요',
      youWon: '{sol}을 땄어요',
      yourTurn: '블랙잭 테이블에서 내 차례예요',
    },
    tx: {
      opening: '테이블 여는 중',
      opened: '테이블이 열렸고, 자리에 앉았어요',
      joining: '좌석에 앉는 중',
      joined: '자리에 앉았어요',
      leaving: '테이블에서 나가는 중',
      left: '나갔어요. 참가비를 돌려받았어요',
      cancelling: '테이블 닫는 중',
      cancelled: '테이블을 닫았어요',
    },
  },

  queens: {
    challenge: 'Queens 도전하기',
    challenging: '{player} 님에게 도전해요: 참가비와 시간을 고르세요. 대국은 그 플레이어만 기다려요.',
    anyone: '아무하고나 두기',
    /** The page’s tag. */
    tag: '1대1',
    board: 'Queens 체스판',
    /** The two sides, by the colour of their pieces. */
    light: '밝은색',
    dark: '어두운색',
    /** A square of the board, for screen readers. */
    squareEmpty: '{square}, 빈 칸',
    squarePiece: '{square}: {side} {piece}',
    /** A square the picked piece may go to: `square` is one of the two lines above. */
    squareTarget: '{square}, 내 기물이 여기로 갈 수 있어요',
    pieces: {
      king: '킹',
      queen: '퀸',
      rook: '룩',
      bishop: '비숍',
      knight: '나이트',
      pawn: '폰',
    },
    you: '나',
    winner: '승자',
    notSetUp: '이 네트워크에서는 아직 Queens가 열리지 않았어요.',
    paused: '새 대국 개설이 일시 중지됐어요. 진행 중인 대국은 끝까지 이어져요.',
    connect: '지갑을 연결하면 플레이할 수 있어요. 관전은 누구나 할 수 있어요.',
    yours: '내 대국',
    modes: '참가비와 제한 시간 고르기',
    /** A match’s mode: its entry and each player’s time. */
    mode: '{amount} · {minutes}분',
    minutes: '각자 {n}분',
    someoneWaits: '플레이어가 기다리고 있어요',
    openOne: '대국 열기',
    fee: '이긴 사람은 두 참가비에서 운영 수수료 {percent}%를 뺀 금액을 가져가요. 무승부면 수수료 없이 각자 참가비를 돌려받아요.',
    live: '진행 중',
    noLive: '지금 진행 중인 대국이 없어요.',
    recent: '최근 종료',
    noRecent: '지난 한 시간 동안 끝난 대국이 없어요.',
    howTitle: '플레이 방법',
    how: {
      deal: '각 플레이어는 킹 하나, 퀸 한 개에서 세 개, 그리고 와일드카드를 받아요. 와일드카드는 나이트, 룩, 비숍, 폰 또는 없음이에요. 기물은 각자 자기 진영 두 줄의 무작위 칸에서 시작하고, 처음에는 어떤 기물도 공격받지 않아요.',
      moves:
        '기물은 체스와 똑같이 움직여요. 캐슬링, 앙파상, 폰의 두 칸 전진은 없어요. 맨 끝 줄에 도달한 폰은 퀸이 돼요.',
      first: '누가 먼저 둘지는 무작위로 정해지고, 대국의 첫 수로는 체크를 걸 수 없어요.',
      win: '체크메이트를 하거나, 상대의 시계가 다 되거나, 상대가 기권하면 이겨요.',
      draw: '스테일메이트가 되거나, 두 플레이어 모두 퀸, 룩, 폰이 남아 있지 않거나, 두 플레이어가 합의하거나, 600수가 지나면 무승부예요. 퀸, 룩, 폰이 하나도 없는 플레이어를 상대로 시계가 다 된 경우에도 무승부예요.',
      clock:
        '각 플레이어는 대국 전체에 1분, 3분 또는 5분을 써요. 내 차례인 동안 내 시계가 가요. 첫 시계는 기물을 나눠 준 지 10초 뒤에 시작하고, 매 수의 처음 0.8초는 세지 않아요.',
      pay: '두 플레이어는 같은 참가비를 걸어요. 이긴 사람은 두 참가비에서 운영 수수료를 뺀 금액을 가져가요. 무승부면 수수료 없이 각자 참가비를 돌려받아요.',
      chain:
        'Solana의 프로그램이 두 번째 플레이어가 참가하는 시점에는 아무도 모르는 블록 해시로 기물을 나눠 주고, 모든 수와 두 시계를 확인한 뒤 지급해요. 대국은 끝난 뒤 한 시간 동안 온체인에 남아요.',
    },
    /** A match’s state, in the lists and over its board. */
    invited: '도전이 기다리고 있어요',
    waiting: '플레이어를 기다리는 중…',
    dealing: '기물을 나눠 주는 중…',
    inPlay: '{n}번째 수',
    drawn: '무승부',
    wonBy: '{player} 님이 {amount}를 땄어요',
    reasons: {
      pending: '진행 중',
      checkmate: '체크메이트',
      stalemate: '스테일메이트',
      material: '더는 아무도 메이트할 수 없음',
      agreed: '합의 무승부',
      time: '시간 초과',
      resigned: '기권',
      moveCap: '수 제한 도달',
    },
    lobby: '모든 대국',
    view3d: '3D 체스판',
    viewFlat: '평면 체스판',
    gone: '여기에는 대국이 없어요. 대국은 끝난 지 한 시간 뒤에 닫히고, 취소된 대국은 바로 사라져요.',
    /** Over the board: each player’s entry and what the match holds. */
    stakes: '각자 {amount} · 대국에 {pot}',
    startsIn: '시계가 {n}초 뒤에 시작해요',
    yourMove: '내 차례',
    theirMove: '상대 차례',
    check: '체크',
    sending: '내 수를 보내는 중…',
    styles: {
      label: '말과 보드',
      pieces: '말',
      board: '보드',
      marble: '대리석',
      casino: '카지노',
      simple: '심플',
      wood: '나무',
      felt: '펠트',
    },
    youWon: '{amount}를 땄어요',
    youLost: '{amount}를 잃었어요',
    cancel: '취소하고 참가비 돌려받기',
    join: '{amount} 걸고 참가',
    offerDraw: '무승부 제안',
    acceptDraw: '무승부 수락',
    drawOffered: '무승부 제안됨',
    drawOfferedYou: '상대가 무승부를 제안했어요. 수를 두면 거절하게 돼요.',
    resign: '기권',
    resignSure: '기권하고 대국 패배',
    rematch: '재대국',
    acceptRematch: '재대국 수락',
    tx: {
      opening: '대국 개설',
      opened: '대국이 열렸어요. 플레이어를 기다리는 중이에요.',
      joining: '대국 참가',
      joined: '참가했어요. 몇 초 뒤에 기물을 나눠 줘요.',
      moving: '수 두기',
      offering: '무승부 제안',
      resigning: '기권',
      cancelling: '대국 취소',
      /** A step sent without the wallet did not show up on-chain in time. */
      lost: '{label}: 반영되지 않았어요. 다시 시도해 주세요.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: '라이브 테이블',
    table: '바카라 테이블',
    player: '플레이어',
    banker: '뱅커',
    /** Beside a hand’s total, for screen readers. */
    total: '합계 {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: '내추럴',
    you: '나',
    /** What a seat costs each hand. */
    entry: '좌석당 {amount}',
    pot: '팟 {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: '핸드 {n}/{of}',
    roundOpen: '핸드 {n}',
    /** A table’s creator. */
    by: '{name} 님의 테이블',
    back: '모든 테이블',
    playerWins: '플레이어 승',
    bankerWins: '뱅커 승',
    tie: '무승부',
    youWon: '{amount}를 땄어요',
    youLost: '{amount}를 잃었어요',
    push: '무승부: {amount}을 돌려받았어요',
    waiting: '플레이어를 기다리는 중',
    dealing: '좌석 결제가 끝났어요. 몇 초 뒤에 카드가 나와요.',
    deal: '카드 돌리기',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: '내 카드를 눌러 뒤집으세요',
    /** A free seat’s button: the side and the entry. */
    joinSide: '{amount} 내고 {side} 쪽에 앉기',
    freeSeat: '빈 좌석',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: '지금 돌리기',
    startHint: '양쪽에 플레이어가 한 명씩 있으면 카드를 돌릴 수 있어요.',
    leave: '테이블 나가기',
    cancel: '테이블 끝내기',
    nextHand: '좌석에 앉으면 다음 핸드가 열려요.',
    over: '이 테이블은 핸드를 모두 마쳤어요.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      '이긴 쪽이 팟의 {prize}%를 나눠 갖고, 테이블을 만든 사람이 {royalty}%, 운영 측이 {fee}%를 가져가요. 무승부면 참가비를 모두 돌려받아요.',
    rules:
      '각 핸드는 프로그램이 직접 돌려요. 배분이 정해졌을 때 아직 오지 않은 Solana 슬롯의 해시로 돌리므로 어떤 서버도 카드를 먼저 보지 못해요. 푼토 반코의 일반적인 드로우 규칙을 따르고, 9에 더 가까운 패가 이겨요.',
    loading: '테이블을 찾는 중…',
    offline: '연결되지 않았어요. 연결되면 테이블이 다시 나타나요.',
    gone: '이 테이블은 닫혔어요.',
    connect: '지갑을 연결하면 플레이할 수 있어요.',
    notSetUp: '이 네트워크에서는 아직 바카라가 열리지 않았어요.',
    paused: '새 테이블과 좌석이 일시 중지됐어요.',
    /** The room’s tables, seen from above. */
    floor: {
      title: '테이블',
      empty: '열린 테이블이 없어요. 첫 테이블을 열어 보세요.',
      openOne: '테이블 열기',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: '대',
      open: '좌석 판매 중',
      dealing: '카드 돌리는 중',
      over: '종료',
    },
    /** The form of a new table. */
    terms: {
      title: '테이블 열기',
      entry: '좌석 참가비 (칩)',
      minEntry: '최소 {amount}',
      format: '좌석: 플레이어 대 뱅커',
      playerSeats: '플레이어 좌석',
      bankerSeats: '뱅커 좌석',
      rounds: '핸드 수',
      one: '한 핸드',
      many: '여러 핸드',
      noLimit: '제한 없음',
      seat: '내 좌석',
      hostOnly: '호스트만',
      submit: '테이블 열기',
      submitFor: '{amount} 내고 열고 앉기',
    },
    /** The signed-in players in the room. */
    people: {
      title: '룸에 있는 사람',
      empty: '아직 로그인한 사람이 없어요.',
      invite: '초대',
      invited: '초대함',
      signIn: '로그인하면 여기에 표시돼요.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} 님이 테이블에 초대했어요',
      terms: '{player} 대 {banker}, 좌석당 {amount}',
      go: '테이블 보기',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: '지난 핸드',
      empty: '아직 핸드가 없어요.',
    },
    phase: {
      seats: '좌석',
      deal: '딜',
      reveal: '공개',
      result: '결과',
    },
    tx: {
      opening: '테이블 개설',
      opened: '테이블이 열렸어요',
      joining: '좌석에 앉는 중',
      joined: '좌석에 앉았어요',
      leaving: '테이블 나가는 중',
      left: '참가비를 돌려받았어요',
      starting: '핸드 시작',
      started: '몇 초 뒤에 카드가 나와요',
      cancelling: '테이블 끝내는 중',
      cancelled: '테이블이 끝났어요. 참가비를 돌려받았어요',
      dealing: '카드 돌리기',
      dealt: '카드가 테이블에 놓였어요',
    },
  },

  player: {
    page: '플레이어',
    yourPage: '내 페이지',
    noProfile: '이 지갑에는 아직 프로필이 없습니다.',
    wins: '이긴 라운드',
    noWins: '아직 당첨이 없습니다.',
    bets: '최근 베팅',
    noBets: '표시할 베팅이 없습니다.',
    record: '전적',
    latest: '최근 게임',
    outcome: { w: '승', l: '패', d: '무' },
  },

  share: {
    label: '공유',
    copied: '링크를 복사했어요',
  },

  leaderboard: {
    title: '리더보드',
    description: 'S☉Lucky에서 가장 많이 받은 플레이어, 이번 주와 전체 기간.',
    week: '이번 주',
    all: '전체 기간',
    game: '게임',
    allGames: '모든 게임',
    record: '승 {w} · 패 {l} · 무 {d}',
    empty: '아직 집계된 게임이 없어요.',
    failed: '리더보드를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
    counts:
      '사이트가 Solana에서 끝난 것을 확인한 게임을 집계해요. 복권이나 룰렛 라운드는 당첨자를, 테이블이나 Queens 대국은 모든 플레이어를 집계해요. 한 주는 월요일 00:00 UTC에 시작해요.',
  },

  siteChat: {
    title: '채팅',
    description: '사이트의 모두가 읽을 수 있고, 프로필이 있는 플레이어가 글을 써요.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: '{round} 라운드',
    winnerTakes: '당첨자 상금 {prize}',
    lastDraw: '지난 추첨',
    closesIn: '마감까지',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: '이번 라운드에 아직 티켓이 없어요. 번호를 골라 티켓을 받으세요.',
    connect: '지갑을 연결하면 플레이할 수 있어요. 내 티켓은 여기에 표시돼요.',
    missed: '꽝',
    won: '당첨',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: '{round} 라운드 추첨 완료',
    number: '당첨 번호',
    youWon: '{amount}에 당첨됐어요!',
    winner: '당첨자 상금 {amount}',
    see: '추첨 보기',
    close: '닫기',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: '기록',
    total: '총',
    games: '회',
    spins: '회',
    waiting: '추첨 대기 중',
    settle: '정산',
    settleDay: '{day} 정산',
    anyone:
      '끝난 라운드는 누구나 마감하고, 추첨하고, 지급할 수 있어요. 네트워크 수수료만 들고, 상금은 언제나 당첨자에게 가요.',
    winners: '당첨자',
    noWinners: '아직 당첨자가 없어요',
    firstDraw: '첫 당첨자가 여기에 표시돼요.',
    chart: '라운드별 상금',
    chartEmpty: '아직 끝난 라운드가 없어요.',
    chartLabel: '최근 {n}개 라운드의 상금. 모든 값은 아래 목록에 있어요.',
  },

  status: {
    open: '진행 중',
    toClose: '마감 대기',
    toDraw: '추첨 대기',
    checking: '추측 확인 중',
    unpaid: '추첨됨, 미지급',
    paid: '지급 완료',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} 님이 Queens 대국을 신청했어요',
    seeChallenge: '대국 보기',
    live: '라이브',
    connecting: '연결 중',
    offline: '오프라인',
    atTable: '테이블에 {n}명',
    picking: '{n}명 고르는 중',
    you: '나',
    joined: '참가',
    now: '방금',
    empty: '테이블이 열려 있어요. 다음 티켓이 확정되는 순간 여기에 나타나요.',
    emptyBets: '베팅을 받고 있어요. 다음 베팅이 확정되는 순간 여기에 나타나요.',
    joinedOne: '새 플레이어가 테이블에 참가했어요',
    joinedMany: '새 플레이어 {n}명이 테이블에 참가했어요',
    hereNow: '지금 {n}명 접속 중',
    locked: '{who}: {number}번 확정',
    lockedMany: '{who}: 번호 {n}개 확정',
    potNow: '이제 상금은 {pot}, 티켓은 {n}장이에요',
    potBets: '이제 상금은 {pot}, 베팅은 {n}건이에요',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} 님이 로그인했어요',
    signup: '{who} 님이 방금 S☉Lucky에 가입했어요',
    won: '{who} 님이 {amount} 획득',
    wonWith: '{game}, {number}번으로 당첨',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: '지갑에서 승인하세요…',
    cancel: '취소',
    otherWay: '다른 방법으로 시도',
    abandoned: '페이지가 더 이상 지갑의 응답을 기다리지 않아요. 지갑에 요청이 아직 보이면 지갑에서 거절하세요.',
    done: '{label}: 완료',
    cancelled: '{label}: 취소됨',
    failed: '{label} 실패',
    view: '트랜잭션 보기',
    buying: '{number}번 구매',
    bought: '{number}번이 내 번호가 됐어요. 행운을 빌어요!',
    repin: '{day} 추첨 슬롯 다시 고정',
    closing: '{day} 마감',
    drawing: '{day} 추첨',
    paying: '{day} 당첨자에게 지급',
    paid: '{day} 당첨자에게 {amount} 지급 완료',
    settleFailed: '{day} 라운드를 정산하지 못했어요',
    slowSlot: '클러스터가 추첨 슬롯에 도달하는 데 시간이 걸리고 있어요. 1분 뒤에 다시 시도하세요.',
    noWinner: '당첨 티켓을 찾을 수 없었어요.',
  },

  wallet: {
    connect: '지갑 연결',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: '추천',
    title: '지갑 연결하기',
    description: 'Wallet Standard를 지원하는 Solana 지갑이면 무엇이든 쓸 수 있어요.',
    none: '이 브라우저에서 Solana 지갑을 찾지 못했어요. 지갑을 설치한 뒤 페이지를 새로고침하세요:',
    phone: '휴대폰 브라우저에는 지갑 확장 프로그램이 없어요. 지갑 앱에서 S☉Lucky를 열어 연결하세요:',
    openIn: '{wallet}에서 열기',
    getApp: '아직 지갑 앱이 없나요? 하나 설치한 뒤 그 앱에서 S☉Lucky를 여세요:',
    failed: '{wallet}에 연결하지 못했어요',
    noAccount:
      '{wallet}에서 공유된 Solana 계정이 없어요. {wallet}에서 Solana 계정을 추가하거나 선택한 뒤 다시 연결하세요.',
    copied: '주소 복사됨',
    balance: '잔액',
    ticketsLeft: '티켓 {n}장 분량 남음',
    needMore: '플레이하려면 SOL이 더 필요해요',
    numbers: '이번 라운드 내 번호',
    copy: '주소 복사',
    explorer: '익스플로러',
    play: '플레이',
    disconnect: '연결 해제',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: '자리에 앉으세요',
      signin: '다시 오신 걸 환영해요',
      edit: '내 프로필',
    },
    body: '이름, 아바타, 깃발을 고르세요. 로그인하고, 베팅하고, 당첨될 때 S☉Lucky의 모든 사람이 볼 수 있어요.',
    signinBody: '지갑으로 메시지에 서명하고 이 기기에서 {name} 님으로 로그인하세요.',
    name: '사용자 이름',
    namePlaceholder: 'lucky_pirate',
    nameHint: '영문, 숫자, _ 3~15자',
    nameTaken: '이미 누군가 쓰고 있는 이름이에요.',
    reroll: '다른 아바타',
    upload: '업로드',
    badImage: '이 사진은 쓸 수 없어요. 다른 사진으로 해 보세요.',
    flag: '내 깃발',
    adult: '18세 이상이에요',
    signNote:
      '지갑이 메시지 서명을 요청해요. 트랜잭션도, 수수료도 없어요. 이 기기에서 30일 동안 로그인 상태가 유지돼요.',
    join: '서명하고 참가',
    signIn: '로그인',
    save: '저장',
    later: '나중에',
    minting: '{name} 민팅 중',
    mintNote:
      '먼저 지갑이 이 사용자 이름을 Solana에서 지갑 앞으로 민팅하는 트랜잭션을 승인해요. 계정 렌트와 네트워크 수수료는 직접 내요.',
    failed: '프로필을 저장하지 못했어요',
    /** In the wallet menu. */
    edit: '프로필 편집',
    create: '프로필 만들기',
  },

  round: {
    title: '{day} 라운드',
    back: '게임으로 돌아가기',
    notDate:
      '이 게임의 라운드가 아니에요. 매일 복권 라운드의 이름은 YYYY-MM-DD, 매시간 복권 라운드는 YYYY-MM-DDTHH, 룰렛 라운드는 YYYY-MM-DDTHH:MM 형식이고, 숫자 맞히기 라운드는 회차 번호로 불러요.',
    pruned: '이 라운드는 더 이상 온체인에 없어요',
    prunedHint:
      '룰렛 라운드의 계정은 라운드가 끝나고 한 시간 뒤에 닫히고, 그 렌트는 캐셔로 돌아가요. 아무도 플레이하지 않은 라운드에는 처음부터 계정이 없었어요. 그 추첨은 프로그램의 트랜잭션 기록에 남아 있어요.',
    kicker: '라운드',
    nobody: '이 라운드에는 아무도 플레이하지 않았어요',
    beFirst: '이번 라운드에서 첫 번째 티켓을 사 보세요.',
    onlyExists: '라운드는 첫 티켓이 팔린 뒤에야 생겨요.',
    pot: '상금',
    usd: '오늘 시세로 {usd}',
    winner: '당첨자',
    won: '{payout} 획득 · 수수료 {fee}',
    unpaid: '아직 지급되지 않음',
    anyone: '이 라운드는 누구나 마무리할 수 있어요. 네트워크 수수료만 들어요.',
    settle: '이 라운드 정산하기',
    sold: '판매된 티켓',
    price: '티켓 가격',
    minBet: '최소 베팅액',
    fee: '운영 수수료',
    slot: '고정된 슬롯',
    check: '추첨 확인하기',
    formula: '난수 = sha256(엔트로피 ‖ 슬롯 해시 ‖ 추첨 슬롯 ‖ 라운드 주소)',
    recompute: '내 브라우저에서 다시 계산',
    entropy: '엔트로피(모든 구매를 순서대로 해시한 값)',
    slotHash: '슬롯 {slot}의 슬롯 해시(프로그램이 SlotHashes sysvar에서 읽은 값)',
    randomness: '난수',
    winning: '당첨 티켓',
    winningFormula: '앞 8바이트를 u64로 mod {count} = {drawn}, 가장 가까운 티켓의 번호는 {number}',
    winningFormulaRoulette: '앞 8바이트를 u64로 mod {count} = {drawn}, 공이 멈춘 번호는 {number}',
    ball: '공이 멈춘 번호',
    guessFormula:
      '앞 8바이트를 u64로 mod {left}(아직 시도되지 않은 번호 수) = {r}, {batch}(이번 확인의 추측 수)보다 작음: 구매 #{index}가 번호를 찾음',
    ok: '추첨 결과가 맞아요.',
    mismatch: '불일치: 저장된 결과가 입력값과 맞지 않아요.',
    got: '내 브라우저의 결과: {hash}…, {number}번.',
    tickets: '티켓',
    ticketsHint: '지급 후 소유자가 닫은 티켓은 여기에 더 이상 표시되지 않아요. 합계는 라운드에 남아 있어요.',
    noTickets: '이 라운드에 남아 있는 열린 티켓이 없어요.',
    account: '라운드 계정 {address} · {day}',
  },

  country: {
    private: '해적',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: '오류 {code}',
    title: '여기엔 행운이 없어요',
    body: '행운의 고양이가 손짓하고 또 손짓했지만, 이 페이지는 끝내 나타나지 않았어요.',
    brokenTitle: '뭔가 고장 났어요',
    brokenBody: '행운의 고양이가 탁자에서 뭔가를 떨어뜨렸어요. 잠시 후 다시 시도해 주세요.',
    home: '홈으로 가기',
    retry: '다시 시도',
    pet: '행운의 고양이 쓰다듬기',
    quips: {
      look: '야옹? 동전 밑을 전부 찾아봤어요. 아무것도 없어요.',
      wheel: '{code}번은 룰렛에 있지도 않아요. 99번까지만 있거든요.',
      wave: '저는 행운을 부르려고 손짓하지, 잃어버린 페이지를 부르는 게 아니에요.',
      fetch: '가져다 드리고 싶지만, 저는 동전만 물어 와요.',
      bag: '제 행운 주머니에도 없어요.',
      again: '한 번 더 쓰다듬어 주세요. 페이지는 돌아오지 않지만 기분은 좋아요.',
      jackpot: '잭팟! 아쉽게도 쓰다듬기 잭팟이에요. 페이지는 여전히 없어요.',
    },
  },

  errors: {
    rejected: '지갑에서 요청을 취소했어요.',
    taken: '이번 라운드에서 이미 누군가 이 번호를 가지고 있어요. 다른 번호를 고르세요.',
    funds: '지갑에 SOL이 부족해요.',
    noSol: '이 지갑에는 아직 이 네트워크의 SOL이 없어요. SOL을 넣은 뒤 다시 시도하세요.',
    wrongCluster: '지갑이 다른 네트워크로 트랜잭션을 보냈어요. {network}(으)로 바꾼 뒤 다시 시도하세요.',
    notSetUp: '이 게임은 아직 이 네트워크에 설정되지 않았어요.',
    outdated: '앱이 오래된 버전이에요. 페이지를 새로고침한 뒤 다시 시도하세요.',
    expired: '트랜잭션이 확인되기 전에 만료됐어요. 다시 시도하기 전에 지갑 활동을 확인하세요.',
    walletFailed:
      '지갑이 “Unexpected error”를 보고하고 서명하지 않았어요. 지갑 창을 닫고, 지갑을 잠갔다가 다시 열거나 확장 프로그램을 다시 시작한 뒤 다시 시도하세요.',
    walletNetwork:
      '지갑이 {network}에 있는지 확인하세요(Phantom: Settings → Developer Settings → Testnet Mode). 아니면 다른 지갑을 사용해 보세요.',
    rateLimited: 'RPC 엔드포인트가 요청을 제한하고 있어요(HTTP 429). 1분 정도 기다린 뒤 다시 시도하세요.',
    rpcHttp: 'RPC 엔드포인트가 HTTP 오류 {status}로 응답했어요.',
    unknown: '문제가 발생했어요.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: '권한자만 할 수 있는 작업이에요.',
      invalidTicketPrice: '티켓 가격은 10칩 이상이어야 해요.',
      feeTooHigh: '수수료가 상한인 20%를 넘어요.',
      invalidMaxNumber: '최대 번호는 0보다 커야 해요.',
      paused: '티켓 판매가 일시 중지됐어요.',
      wrongRound: '티켓은 판매 중인 라운드 것만 살 수 있어요.',
      numberOutOfRange: '번호가 범위를 벗어났어요.',
      invalidCountry: '국가는 대문자 ISO 3166-1 alpha-2 코드여야 해요.',
      roundNotOpen: '라운드가 열려 있지 않아요.',
      roundNotOver: '라운드가 아직 끝나지 않았어요.',
      roundAlreadyDrawn: '이미 추첨된 라운드예요.',
      drawStillPossible: '고정된 슬롯으로 아직 추첨할 수 있어요.',
      roundNotClosed: '라운드가 마감되지 않았어요.',
      targetSlotNotReached: '아직 고정된 슬롯에 도달하지 않았어요.',
      randomnessUnavailable:
        '고정된 슬롯의 해시를 아직 읽을 수 없어요. 잠시 후 다시 시도하거나, 슬롯이 만료된 뒤 라운드를 다시 마감하세요.',
      roundNotDrawn: '라운드가 아직 추첨되지 않았어요.',
      notWinningTicket: '당첨 티켓이 아니에요.',
      roundNotSettled: '라운드가 아직 정산되지 않았어요.',
      overflow: '산술 오버플로가 발생했어요.',
      priceChanged: '티켓 가격이 동의한 가격보다 높아요.',
      roundFull: '이 라운드는 담을 수 있는 티켓을 모두 팔았어요.',
      nothingToCheck: '확인할 새 추측이 없어요.',
      batchSealed: '최신 추측을 확인하는 중이에요. 몇 초 뒤에 다시 시도하세요.',
      invalidGame: '알 수 없는 게임이에요.',
      ticketsMismatch: '번호마다 티켓 계정을 하나씩 지정하고, 번호는 하나 이상이어야 해요.',
      wrongTicketAccount: '번호와 맞지 않는 티켓 계정이 있어요.',
      allTaken: '모든 번호가 이미 선택됐어요. 다른 번호를 고르세요.',
      notSessionKey: '이 브라우저의 키로는 이 칩으로 플레이할 수 없어요. 지갑으로 다시 승인하세요.',
      sessionExpired: '이 브라우저가 내 칩으로 플레이할 수 있는 권한이 끝났어요. 다음에 플레이할 때 지갑으로 갱신돼요.',
      invalidSessionExpiry: '브라우저가 내 칩으로 플레이할 수 있는 기간은 최대 30일이에요.',
      notPrunable: '정리할 수 있는 건 룰렛 라운드뿐이에요.',
      pruneTooEarly: '라운드는 끝난 뒤 한 시간 동안 온체인에 남아요.',
      invalidBet: '베팅에는 0부터 99까지의 번호와 번호별 베팅액이 필요해요.',
      betTooLow: '베팅이 테이블 최소 베팅액보다 적어요.',
      notWinningBet: '당첨된 베팅이 아니에요.',
      betWon: '이 베팅은 당첨됐어요. 닫는 것이 아니라 지급받아요.',
      stakeTooLow: '베팅액이 테이블 최소 금액보다 적어요.',
      tableNotOpen: '이 테이블은 더 이상 열려 있지 않아요.',
      seatTaken: '그 자리는 방금 찼습니다. 다른 자리를 고르세요.',
      tableStarted: '테이블이 시작되었습니다: 자리가 닫혔습니다.',
      alreadySeated: '이미 이 테이블에 앉아 있습니다.',
      tableNotJoined: '이 테이블은 카드 돌리기를 기다리는 상태가 아니에요.',
      tableNotDealt: '이 테이블은 아직 카드를 돌리지 않았어요.',
      ownTable: '내 테이블에는 참가할 수 없어요.',
      tableChanged: '테이블이 바뀌었어요. 베팅액이나 쪽이 수락한 것과 달라요.',
      tableCloseTooEarly: '테이블은 카드를 돌린 뒤 한 시간 동안 온체인에 남아요.',
      invalidMode: '그런 참가비나 제한 시간은 없어요.',
      matchNotWaiting: '이 대국은 더 이상 플레이어를 기다리지 않아요.',
      matchExpired: '이 대국의 대기가 갱신되지 않았어요. 참가비는 대국을 연 플레이어에게 돌아가요.',
      matchStillWaiting: '이 대국은 아직 플레이어를 기다리고 있어요.',
      matchChanged: '대국이 바뀌었어요. 참가비, 수수료 또는 제한 시간이 수락한 것과 달라요.',
      ownMatch: '자기 자신과는 대국할 수 없어요.',
      notInvited: '이 대국은 다른 플레이어를 위해 잡아 둔 자리예요.',
      matchNotDealing: '이 대국은 기물 배분을 기다리는 중이 아니에요.',
      matchNotPlaying: '이 대국은 진행 중이 아니에요.',
      notInMatch: '이 대국의 플레이어가 아니에요.',
      notYourTurn: '내 차례가 아니에요.',
      staleMove: '이 수가 도착하기 전에 판이 먼저 진행됐어요.',
      illegalMove: '그 수는 둘 수 없어요.',
      outOfTime: '내 시계가 다 됐어요.',
      clockRunning: '시계가 아직 다 되지 않았어요.',
      matchNotOver: '이 대국은 아직 끝나지 않았어요.',
      matchNotSettled: '이 대국은 아직 지급되지 않았어요.',
      matchCloseTooEarly: '대국은 끝난 뒤 한 시간 동안 온체인에 남아요.',

      notEnoughChips: '칩이 부족해요. 캐셔에서 더 사세요.',
      wrongPurse: '이 칩은 다른 플레이어의 것이에요.',
      cashierLow: '지금은 캐셔가 이 금액을 지급할 수 없어요. 더 적은 금액으로 하거나 나중에 다시 시도하세요.',
      chestNotOnSale: '그 보물상자는 지금 판매하지 않아요.',
      badPrice: 'Pyth의 SOL/USD 가격이 아니에요.',
      priceStale: 'SOL 가격이 너무 오래됐어요. 몇 초 뒤에 다시 시도하세요.',
      priceUncertain: '지금은 SOL 가격의 불확실성이 너무 커요. 잠시 뒤에 다시 시도하세요.',
    },
  },

  legal: {
    kicker: '법률 정보',
    updated: '최종 업데이트: {date}',
    onThisPage: '이 페이지의 내용',
    others: '다른 법률 문서',
    translated: '이 페이지는 영어 원문을 번역한 것이에요. 내용이 다르면 영어판이 적용돼요.',
    readEnglish: '영어로 읽기',
    repository: '소스 저장소',

    pages: {
      notice: {
        label: '법적 고지',
        description: 'S☉Lucky를 누가 운영하는지, 연락 방법, 그리고 적용되는 문서.',
      },
      terms: {
        label: '이용약관',
        description: '사이트 이용과 플레이에 관한 규칙, 그리고 프로그램이 약속하는 것과 약속하지 않는 것.',
      },
      privacy: {
        label: '개인정보 처리방침',
        description: 'Solana에 공개되는 정보, 저희 서버가 보는 정보, 그리고 저희가 절대 수집하지 않는 정보.',
      },
      cookies: {
        label: '쿠키 및 저장소',
        description: '쿠키도 추적기도 없어요. 앱이 브라우저에 저장하는 설정.',
      },
      play: {
        label: '책임감 있는 플레이',
        description: '확률이 어떻게 작동하는지, 그리고 플레이가 더 이상 즐겁지 않을 때 도움을 받을 수 있는 곳.',
      },
    },

    notice: {
      description: 'S☉Lucky를 누가 운영하는지, 연락 방법, 그리고 이용할 때 적용되는 문서.',
      operator: {
        title: 'S☉Lucky 운영자',
        body: 'S☉Lucky는 {operator}에서 만들고 운영해요. 이메일({email})로 연락하실 수 있고, {site}에서 저희에 대해 더 알아볼 수 있어요.',
      },
      software: {
        title: '프로그램과 사이트',
        intro: 'S☉Lucky는 두 부분으로 이뤄져 있어요:',
        program:
          '{name}: 티켓을 판매하고, 날마다의 상금을 보관하고, 당첨자에게 지급하는 Solana 프로그램이에요. 이 사이트는 Solana {cluster}의 {address}에 있는 프로그램을 사용해요. 누구나 이 사이트 없이 프로그램을 직접 사용할 수 있어요.',
        programName: '프로그램',
        site: '{name}: 프로그램의 공개 데이터를 보여 주고, 내 지갑에서, 또는 내 칩으로 플레이하도록 내 지갑이 브라우저에 보관을 허락한 키에서 트랜잭션을 보내도록 도와요. 저희 서버는 내 키나 SOL을 절대 보관하지 않아요.',
        siteName: '이 사이트',
      },
      documents: {
        title: '문서',
        intro: '사이트를 이용하면 다음 문서에 동의하는 것이에요:',
      },
      security: {
        title: '보안 문제 신고',
        body: '공개 이슈는 열지 마세요. {email}에 이메일(제목: {subject})을 보내 주시고, 다른 플레이어의 자금을 대상으로는 절대 테스트하지 마세요. devnet이나 로컬 밸리데이터를 사용하세요. 무엇을 포함해야 하는지와 신고 범위는 {repository}의 보안 정책 {file}에 설명되어 있어요.',
      },
      license: {
        title: '오픈 소스 라이선스',
        body: '프로그램, 앱, 운영 스크립트는 MIT 라이선스로 공개된 오픈 소스예요({repository}의 {file}). © {years} {operator}. 라이선스는 코드에 적용되고, 이 사이트의 이용은 {terms}에서 다뤄요.',
      },
    },

    terms: {
      description: 'S☉Lucky 이용 규칙, 그리고 프로그램이 약속하는 것과 약속하지 않는 것.',
      agreement: {
        title: '이 약관',
        p1: '이 약관은 {operator}(이하 “저희”)가 운영하는 S☉Lucky 웹사이트와 앱을 이용할 때 적용돼요. 사이트를 이용하면 이 약관과 함께 {privacy} 및 {cookies} 페이지에 동의하는 것이에요. 동의하지 않는다면 사이트를 이용하지 마세요.',
        p2: '게임 자체는 Solana 프로그램이에요. 저희 서버가 아니라 Solana 네트워크에서 실행되는 오픈 소스 소프트웨어예요. 이 사이트는 프로그램을 이용하는 한 가지 방법일 뿐이고, 누구나 프로그램을 직접 이용할 수도 있어요.',
      },
      eligibility: {
        title: '플레이할 수 있는 사람',
        age: '18세 이상이어야 해요.',
        legal:
          '복권과 운에 좌우되는 온라인 게임이 나에게 합법인 곳에서만 플레이할 수 있어요. 이를 확인하는 것은 본인의 책임이며, 저희는 이용자의 위치를 확인하지 않아요.',
        own: '다른 사람을 대신해서, 또는 내 것이 아닌 SOL로 플레이하지 마세요.',
      },
      money: {
        title: '테스트 SOL과 실제 SOL',
        test: '이 사이트는 {cluster}에서 운영돼요. 칩은 테스트 SOL로 사는데, 테스트 SOL은 포셋에서 무료로 받을 수 있고 가치가 없어요. 실제 돈으로 바꿀 수 없으며, 칩과 칩으로 얻은 것도 마찬가지예요.',
        real: '이 사이트는 {cluster}에서 운영돼요. 칩은 실제 SOL로 사고, 되팔면 실제 SOL로 받아요.',
      },
      rounds: {
        title: '라운드 진행 방식',
        intro: '다음 규칙은 프로그램이 강제하며, 사이트는 보여 줄 뿐이에요:',
        day: 'S☉Lucky에는 게임이 네 가지 있어요. 룰렛에서는 UTC 기준 1분에 한 라운드가 진행되고, 매일 복권에서는 UTC 기준 하루에 한 라운드가 UTC 00:00부터 다음 자정까지 진행되며, 매시간 복권에서는 UTC 기준 한 시간에 한 라운드가 진행돼요. 숫자 맞히기의 라운드에는 종료 시각이 없어요. 추측 하나가 번호를 찾을 때까지 진행돼요.',
        number:
          '티켓 한 장은 번호 하나이며, 번호는 0부터 프로그램 설정에 정해진 최대 번호까지, 룰렛에서는 0부터 99까지예요. 번호 하나는 라운드당 티켓 한 장만 가질 수 있어요.',
        price:
          '게임마다 티켓 가격과 운영 수수료가 따로 있어요. 이 값들은 라운드가 열릴 때 최대 번호와 함께 복사되어, 그 라운드 동안 고정돼요. 수수료는 절대 상금의 20%를 넘을 수 없어요. 구매할 때 안내받은 가격보다 더 내는 일은 없어요.',
        pot: '모든 티켓 가격은 라운드의 상금으로 들어가고, Solana에 있는 라운드 전용 계정에 칩으로 기록돼요. 복권에서는 0부터 최대 번호까지의 무작위 번호를 추첨하고, 그 번호에 가장 가까운 티켓이 당첨돼요. 거리가 같으면 더 작은 번호가 이겨요. 룰렛에서는 플레이어가 운영자의 뱅크를 상대로 0부터 99까지의 번호에 원하는 금액을 걸어요. 0부터 99까지의 무작위 번호를 추첨하고, 그 번호를 포함하는 모든 베팅은 베팅액에 100을 포함된 번호 수로 나눈 값을 곱한 금액에서 게임 계정에 설정된 하우스 엣지를 빼고 소수점 이하를 버린 금액을 받아요. 뱅크는 지급해야 할 수도 있는 금액이 보유 칩의 10분의 1을 넘게 되는 베팅은 받지 않아요. 모든 베팅의 1%는 룰렛의 잭팟으로 가요. 숫자 맞히기에서는 새 추측을 묶음으로 확인해요. 한 묶음에 번호가 있을 확률은 그 묶음의 추측 수를 아직 시도되지 않은 번호 수로 나눈 값으로, 라운드가 열릴 때 숨겨 둔 번호일 때와 같은 확률이에요.',
        draw: '복권 라운드가 끝나면, 또는 새 추측이 확인을 기다리는 즉시, 누구나 라운드를 마감하고, 추첨하고, 지급할 수 있어요. 당첨 티켓의 소유자는 상금의 80%를 받고, 운영이 수수료를 가져가며, 나머지는 그 게임의 다음 라운드 추첨을 위해 프로그램에 남아요. 룰렛에서는 뱅크가 이긴 모든 베팅에 당첨금을 지급하는데, 보너스 칩의 비율은 그 베팅액과 같고, 진 베팅액은 뱅크가 가져가요. 이긴 베팅이 있는 룰렛 추첨은 1,440분의 1 확률로 잭팟이 터지고, 잭팟이 터진 추첨의 이긴 베팅들은 획득액에 비례해 잭팟의 90%를 나눠 가지며, 10%는 잭팟에 남아요.',
        rent: '게임 계정이 닫히면 그 렌트는 캐셔로 돌아가요. 티켓과 베팅은 해당 라운드의 지급이 끝난 뒤, 룰렛 라운드는 끝나고 한 시간 뒤에 닫혀요. 복권 라운드의 계정은 라운드의 공개 기록으로 Solana에 영구히 남아요.',
        queens:
          'Queens는 라운드가 아니라 두 플레이어 사이에서 진행돼요. 두 사람은 칩으로 같은 참가비를 걸고, 참가비는 Solana에 있는 그 대국 전용 계정에 보관돼요. 프로그램은 두 번째 플레이어가 참가하는 시점에는 아무도 모르는 블록 해시로 각 플레이어에게 킹 하나, 퀸 한 개에서 세 개, 와일드카드 하나를 나눠 주고, 모든 수와 두 사람의 시계를 확인한 뒤 지급해요. 이긴 사람은 두 참가비에서 운영 수수료를 뺀 금액을 받고, 무승부면 수수료 없이 각자 참가비를 돌려받아요. 시계가 다 된 플레이어는 지지만, 상대에게 퀸, 룩, 폰이 하나도 남아 있지 않으면 무승부예요. 아무도 참가하지 않은 대국의 참가비는 대국을 연 플레이어에게 돌아가요.',
      },
      wallet: {
        title: '내 지갑과 트랜잭션',
        own: '플레이는 내 지갑으로 해요. 저희는 내 키를 절대 보관하지 않아요. 내 칩은 프로그램이 내 지갑을 위해 보관하며, 내 지갑만 칩을 사거나 팔 수 있고, 저희는 옮길 수 없어요.',
        sign: '모든 트랜잭션은 직접 서명하거나, 내 지갑이 브라우저에 보관을 허락한 키로 서명하며, Solana 네트워크 수수료도 직접 내요. 확정된 트랜잭션은 최종적이에요. 저희는 취소, 되돌리기, 환불을 할 수 없어요.',
        public:
          '티켓의 번호, 소유자의 주소, 티켓에 고른 국기는 Solana에 영구적으로 공개돼요. 이것이 무엇을 의미하는지는 {privacy}에서 설명해요.',
        keys: '지갑 키를 안전하게 보관하세요. 저희를 포함해 누구도 대신 복구해 줄 수 없어요.',
      },
      operator: {
        title: '운영자가 할 수 있는 일과 할 수 없는 일',
        intro: '프로그램 설정에는 권한자가 있으며, 권한자는 다음을 할 수 있어요:',
        price:
          '각 게임의 티켓 가격(최소 10칩)과 운영 수수료(최대 20%) 변경. 그 게임에서 다음에 열리는 라운드부터 적용돼요.',
        pause:
          '새 라운드와 보물상자 판매의 일시 중지와 재개. 일시 중지는 새 라운드가 열리는 것과 보물상자 판매를 막으며, 이미 판매 중인 라운드는 끝날 때까지 계속 판매하고, 모든 라운드는 계속 추첨하고 지급할 수 있으며, 칩도 계속 되팔 수 있어요.',
        other: '트레저리, 최대 번호, 그리고 권한자 자체 변경.',
        cannot:
          '프로그램 코드는 권한자든 다른 누구든 라운드의 상금에서 칩을 꺼내거나 그 당첨자, 운영 수수료, 하우스 뱅크, 그 게임의 다음 라운드나 잭팟이 아닌 곳에 넣는 것, 수수료보다 많이 가져가는 것, 플레이어의 칩을 옮기는 것, 구매자에게 안내된 가격보다 많이 청구하는 것을 허용하지 않아요.',
        upgrade:
          '이 프로그램은 업그레이드할 수 있어요. 업그레이드 권한을 가진 사람이 다른 코드를 배포할 수 있으므로, 프로그램이 변경 불가능하게 되거나 멀티시그로 넘어가기 전까지는 그 사람을 신뢰하는 셈이에요. 모든 버전의 소스는 공개되어 있으며, 배포된 프로그램은 README의 “Verifiable builds” 섹션에 설명된 대로 소스와 대조해 확인할 수 있어요.',

        cashier:
          '판매할 보물상자 선택, 그리고 캐셔에서 트레저리로 SOL 이동. 이를 플레이 중인 칩에 필요하지 않은 SOL로 제한하는 장치가 온체인에는 없으므로, 칩을 되팔 수 있는지는 운영자가 캐셔에 자금을 유지하는 데 달려 있어요.',
      },
      risks: {
        title: '위험',
        intro: '플레이하면 다음 사항을 받아들이는 거예요:',
        bugs: '프로그램, 앱, 내 지갑을 포함한 소프트웨어에는 버그가 있을 수 있고, 버그 때문에 칩이나 SOL을 잃을 수 있어요.',
        network:
          'Solana나 사이트가 사용하는 RPC 엔드포인트는 느려지거나, 혼잡하거나, 중단될 수 있고, 트랜잭션이 실패하거나 라운드가 마감된 뒤에 도착할 수 있어요.',
        draw: '추첨에는 라운드가 마감되거나 추측 묶음이 확정되는 시점에 아무도 모르는 Solana 슬롯의 해시를 사용해요. 플레이어는 이를 예측할 수 없지만, 그 슬롯을 생성하는 밸리데이터는 결과를 치우치게 할 수 있고, 라운드를 마감한 사람은 결과가 불리한 추첨을 그 슬롯을 더 이상 읽을 수 없을 때까지 보류할 수 있어요. 검증 가능한 난수 오라클이 아니에요.',
        site: '사이트는 언제든 이용할 수 없게 될 수 있어요. 프로그램과 내 티켓은 사이트 없이도 계속 작동해요.',
        law: '복권과 가상자산에 관한 법률은 나라마다 다르고 바뀔 수 있어요.',
      },
      use: {
        title: '사이트를 공정하게 이용하기',
        body: '사이트나 서버를 공격하거나 과부하를 일으키거나, 제한을 우회하려 하거나, 다른 플레이어를 방해하거나, 사이트를 불법 행위에 이용하지 마세요. 이런 행위를 하는 사람은 접속을 차단할 수 있어요.',
      },
      liability: {
        title: '보증 없음',
        body: '사이트와 프로그램은 어떠한 보증도 없이 “있는 그대로” 제공돼요. 법이 허용하는 범위에서, 저희는 티켓 손실, 실패하거나 지연된 트랜잭션, 버그, 네트워크 문제, 불공정하다고 생각하는 추첨 등 이를 이용하면서 생기는 어떤 손실에도 책임지지 않아요. 이 약관의 어떤 내용도 법이 저희에게 제한을 허용하지 않는 책임을 제한하지 않아요.',
      },
      openSource: {
        title: '오픈 소스',
        body: '프로그램, 앱, 운영 스크립트는 MIT 라이선스로 공개된 오픈 소스예요. 자세한 내용은 {repository}에서 확인하세요. 이 라이선스는 코드에 적용되고, 이 약관은 이 사이트의 이용에 적용돼요.',
      },
      changes: {
        title: '변경',
        body: '저희는 이 약관을 업데이트할 수 있어요. 맨 위의 날짜는 마지막 변경일을 나타내며, 여기 표시된 버전이 그날부터 적용돼요.',
      },
      contact: {
        title: '문의',
        body: '이 약관에 관한 문의: {email}.',
      },

      chips: {
        title: '칩',
        value:
          '모든 게임은 칩으로 플레이하며, 칩은 프로그램이 내 지갑을 위해 관리하는 계정에 기록돼요. 100칩의 가치는 미화 1달러예요. 보물상자는 달러로 가격이 매겨지고, Pyth의 SOL/USD 가격을 신뢰 구간의 하단으로 적용해 SOL로 결제돼요. 프로그램은 2분보다 오래된 가격이나 불확실성이 2%를 넘는 가격을 거부해요.',
        bonus:
          '큰 보물상자에는 보너스 칩이 붙어요. 1,000칩 보물상자는 10%, 10,000칩은 20%, 100,000칩은 30%, 1,000,000칩은 40%, 10,000,000칩은 50%이며, 10,000,000칩 보물상자는 운영자가 열 때만 판매돼요. 보너스 칩은 룰렛과 복권에서 다른 칩보다 먼저 쓰이고, 테이블이나 Queens에서는 걸 수 없으며, 팔 수도 없어요. 보너스 칩이 들어 있는 상금은 당첨자에게 같은 비율로 보너스를 지급하며, 끝수는 올림해요.',
        sell: '게임이 일시 중지된 동안에도 언제든 칩을 되팔 수 있어요. 받는 SOL은 Pyth의 가격을 신뢰 구간의 상단으로 적용해 계산하고, 캐셔의 10% 수수료를 뺀 금액이에요. 단, 캐셔가 지급할 SOL을 충분히 갖고 있을 때만 가능해요.',
        key: '내 지갑은 브라우저에 보관된 키가 최대 30일 동안 내 칩으로 플레이하도록 허락할 수 있어서, 플레이할 때 지갑 확인이 필요 없어요. 또한 그 키에 네트워크 수수료용으로 약간의 SOL을 줘요. 이 키는 게임에서 내 칩을 거는 것만 할 수 있어요. 칩을 사고파는 데는 항상 내 지갑이 필요해요.',
        rent: '첫 구매 때 내 칩을 보관하는 계정의 렌트를 내요. 게임이 여는 다른 모든 계정의 렌트는 캐셔가 내요.',
      },
    },

    privacy: {
      description: 'Solana에 공개되는 정보, 저희 서버가 보는 정보, 그리고 저희가 절대 수집하지 않는 정보.',
      summary: {
        title: '요약',
        account: '계정, 이메일, 가입이 없어요. 지갑으로 플레이해요.',
        cookies: '사이트는 쿠키를 설정하지 않고, 분석 도구, 광고, 추적기를 불러오지 않아요.',
        database: '이 페이지에 적힌 것만 보관하며, 이용자에 관한 데이터를 판매하거나 공유하지 않아요.',
        public: '내 티켓은 설계상 Solana에 공개돼요. 그래서 누구나 게임을 검증할 수 있어요.',
        controller: '{operator}에서 사이트를 운영하며, 사이트가 처리하는 데이터에 대한 책임을 져요.',
      },
      onChain: {
        title: 'Solana에 공개되는 정보',
        intro: '티켓을 사면 트랜잭션과 티켓 계정에 다음 정보가 공개적으로 기록돼요:',
        address: '내 지갑 주소와 그 지갑이 서명하는 트랜잭션',
        number: '고른 번호, 라운드, 구매 시각',
        flag: '티켓에 고른 국기(🏴‍☠️ 해적 깃발을 유지하면 없음)',
        ledger:
          '라운드가 추첨되면 라운드 계정에는 당첨자의 주소, 당첨 번호와 국기, 지급액도 기록돼요. 내 칩은 내 지갑 주소에서 파생된 주소의 계정에 기록되므로, 누구나 내가 칩을 얼마나 가졌는지 볼 수 있어요. Solana는 공개 원장이에요. 누구나 이 데이터를 읽을 수 있고, 많은 사람이 사본을 보관하며, 데이터는 영구적으로 남아요. 티켓을 닫으면 티켓 계정이 삭제되지만, 계정을 만들고 닫은 트랜잭션은 원장에 남아요. 저희를 포함해 누구도 이를 변경하거나 삭제할 수 없어요.',
        link: '지갑 주소는 내 이름이 아니지만, 예를 들어 이용한 거래소를 통해 나와 연결될 수 있어요. 플레이를 다른 활동과 분리하고 싶다면 별도의 지갑을 사용하세요.',
      },
      servers: {
        title: '저희 서버가 보는 정보',
        visit: '모든 방문',
        visitBody:
          '사이트는 Cloudflare에서 호스팅돼요. 여느 웹사이트처럼 페이지를 전달하고 사이트를 악용으로부터 보호하기 위해 IP 주소, 브라우저의 사용자 에이전트, 요청한 페이지를 받아요. Cloudflare는 {policy}에 따라 운영 로그를 일정 기간 보관해요. 저희는 이 로그를 사이트 운영과 문제 해결에만 사용해요.',
        policy: '자체 개인정보 처리방침',
        live: '라이브 테이블',
        liveBody:
          '사이트가 열려 있는 동안 브라우저는 저희 서버와 연결을 유지해서, 모두가 누가 있고 무슨 일이 일어나는지 볼 수 있게 해요. 사이트의 모든 사람이 보는 것은 그 연결에만 쓰이는 무작위 ID, 내가 고른 깃발(해적 깃발을 유지하면 🏴‍☠️), 번호를 입력하고 있는지 여부(번호 자체는 절대 아니에요), 그리고 내가 어떤 게임에서 방금 티켓을 샀다는 사실이에요. 구매하면 내 페이지는 라운드와 내 번호도 보내요. 저희 서버는 Solana에서 그 티켓을 읽고, 내 프로필 이름과 아바타(프로필이 없으면 줄인 지갑 주소)를 내 번호, 상금과 함께 모두에게 보여 줘요. 저희 서버가 지급하는 상금도 같은 방식으로 표시돼요. 로그인했다면 내가 들어올 때도 모두가 내 이름과 아바타를 봐요. 연결에 관한 어떤 정보도 저장되지 않으며, 연결이 끊긴 뒤에는 남지 않아요.',
        profile: '내 프로필',
        profileBody:
          '프로필을 만들면 저희 서버가 내 지갑 주소에 연결해 저장해요. 사용자 이름, 깃발, 아바타(자동 생성된 것 또는 업로드해서 64픽셀로 줄인 것), 그리고 18세 이상임을 확인한 시점이에요. 프로필은 공개돼요. 누구나 내 주소로 찾아볼 수 있고, 사이트의 모든 사람이 내 베팅과 당첨 옆에서 보게 돼요. 로그인할 때 지갑은 이 사이트, 내 주소, 18+ 확인, 30일 뒤의 만료 시점이 적힌 메시지에 서명해요. 브라우저는 그 서명을 보관했다가 방문할 때 보내고, 저희 서버는 이를 확인하지만 저장하지 않아요. 프로필은 언제든 바꿀 수 있어요. 삭제를 원하면 {email}로 이메일을 보내 주세요.',
        leaderboard: '리더보드',
        leaderboardBody:
          '저희 서버는 Solana에서 끝난 것을 확인한 게임을 지갑 주소별로 집계해요. 승, 패, 무와 각 승리로 받은 금액을 전체, 이번 주, 게임별로 기록하고, 지갑마다 최근 게임 50개도 보관해요. 복권이나 룰렛 라운드는 당첨자만, 테이블이나 Queens 대국은 모든 플레이어를 집계해요. 모두 Solana의 공개 데이터에서 나온 것이며 리더보드와 각 플레이어 페이지에 공개돼요. 전적 삭제를 원하면 {email}로 이메일을 보내 주세요.',
        chat: '채팅',
        chatBody:
          '테이블 채팅이나 사이트 채팅에 글을 쓰면, 저희 서버는 그 줄을 지갑 주소와 시간과 함께 해당 채팅의 최근 50줄 안에 보관하고, 사이트의 모두가 프로필 이름과 사진과 함께 볼 수 있어요. 운영자는 줄을 삭제하고 규칙을 어긴 지갑을 차단할 수 있어요. 차단된 지갑은 더 이상 글을 쓰거나 누구를 초대하거나 프로필을 바꿀 수 없고, 그 줄은 사이트 채팅에서 사라져요.',
        reportBody:
          '채팅 줄을 신고하면, 저희 서버는 운영자가 읽을 수 있도록 지갑 주소를 그 줄, 작성자의 주소, 시간과 함께 최근 신고 200건 안에 보관해요.',
        price: 'SOL 가격',
        priceBody:
          '내 지갑의 SOL을 달러로 보여 주기 위해 저희 서버는 Coinbase에서, Coinbase가 응답하지 않으면 CoinGecko에서 SOL 가격을 가져와 1분 동안 캐시해요. 이 요청은 저희 서버에서 보내며 이용자에 관한 정보는 전혀 담기지 않아요. 캐셔의 가격은 Solana에 있는 Pyth의 가격 계정에서 오며, 앱은 게임과 마찬가지로 이를 읽어요.',
        push: '추첨 알림',
        pushBody:
          '게임 알림을 켜면 브라우저가 저희 서버에 푸시 구독을 전달해요. 푸시 구독은 브라우저 푸시 서비스(브라우저에 따라 Google, Mozilla, Apple 또는 Microsoft가 운영)의 주소와, 그 주소로 보낼 메시지를 암호화하는 키예요. 저희는 이를 이용자의 언어, 선택한 게임과 함께 보관하고 그 밖에는 아무것도 보관하지 않아요. 지갑 주소도 IP 주소도 보관하지 않아요. 그 게임 중 하나의 라운드에 당첨자가 나오면 저희 서버가 결과를 암호화해 그 푸시 서비스로 보내고, 푸시 서비스는 자체 정책에 따라 브라우저에 전달해요. 알림을 끄면 구독이 삭제되고, 푸시 서비스가 구독이 더 이상 없다고 알려 줄 때도 저희가 삭제해요.',
        pushTablesBody:
          '테이블과 대국 알림도 켜면(로그인이 필요해요), 테이블과 대국 소식이 전해지도록 구독을 지갑 주소와도 함께 보관해요: 내 차례, 테이블 시작, 상금 지급, 초대나 도전. 알림을 끄면 주소를 삭제해요.',
      },
      thirdParties: {
        title: '브라우저가 이용하는 서비스',
        rpc: '{name}({endpoint}): 앱이 게임 데이터를 읽고 트랜잭션을 보내는 곳이에요. 이 엔드포인트는 운영자의 정책에 따라 IP 주소와 앱이 조회하는 계정(지갑을 연결하면 내 지갑 계정 포함)을 받아요.',
        rpcName: 'Solana RPC 엔드포인트',
        rpcHost: '이 사이트의 {host}',
        rpcPublic: '{cluster}용 Solana 공개 엔드포인트',
        wallet:
          '{name}: Solflare, Phantom, Backpack 등 각 제작사가 만든 소프트웨어로, 자체 정책이 있어요. 사이트는 지갑에 연결과, 내가 승인한 트랜잭션의 서명만 요청해요.',
        walletName: '내 지갑',
        links: '{name}: Solana Explorer, Solana 포셋, GitHub, 저희 소셜 계정은 각자의 정책이 있는 다른 사이트예요.',
        linksName: '내가 여는 링크',
        own: '글꼴, 사운드, 이미지는 저희 도메인에서 제공되므로, 사이트를 불러와도 다른 누구에게도 연결되지 않아요.',
      },
      browser: {
        title: '내 브라우저에 남는 것',
        body: '앱은 브라우저의 로컬 저장소에 몇 가지 설정을 저장해요. 테마, 마지막으로 쓴 지갑, 로그인 정보, 국가 선택, 소리 설정, 언어, Queens 보드의 모양, 캐셔 스타일, 룰렛 룸, 음소거한 플레이어예요. 목록은 {cookies} 페이지에 있어요. 칩을 사면, 앱은 내 지갑이 내 칩으로 플레이하도록 허락한 키도 브라우저의 IndexedDB에 보관해요. 페이지는 그 키로 서명할 수는 있지만, 키를 읽을 수는 없어요.',
        cache:
          '연결 없이도 열 수 있도록, 앱은 방문한 페이지와 앱 자체 파일의 사본도 브라우저의 캐시 저장소에 보관해요. 사이트의 새 버전이 나올 때마다 교체돼요.',
      },
      purposes: {
        title: '목적, 그리고 저희가 절대 하지 않는 일',
        body: '저희는 위의 데이터를 사이트를 보여 주고, 요청한 게임을 실행하고, 사이트를 안전하게 유지하고, 문제를 해결하는 데만 처리해요. 나를 추적하거나, 광고용 프로필을 만들거나, 광고를 보여 주거나, 데이터를 판매하거나 광고주와 공유하지 않아요.',
      },
      rights: {
        title: '내 선택과 권리',
        flag: '국기 없이 🏴‍☠️ 해적 깃발로, 그리고 프로필 없이도 플레이할 수 있어요.',
        clear: '브라우저의 설정은 언제든 지울 수 있고, 원할 때마다 새 지갑을 사용할 수 있어요.',
        law: '사는 곳에 따라 나에 관한 개인 데이터에 접근하거나, 정정하거나, 삭제할 권리, 또는 그 이용 방식에 이의를 제기할 권리가 있을 수 있어요. {email}에 이메일을 보내 주시면 답변해 드릴게요. 직접 만들기로 한 프로필 말고는 저희가 가진 이용자 정보는 거의 없으며, Solana에 있는 정보는 변경하거나 삭제할 수 없어요.',
      },
      children: {
        title: '아동',
        body: 'S☉Lucky는 18세 이상을 위한 서비스예요. 저희는 그보다 어린 사람의 데이터를 알면서 처리하지 않아요.',
      },
      changes: {
        title: '변경 및 문의',
        body: '사이트의 데이터 처리 방식이 바뀌면 이 페이지를 업데이트할게요. 맨 위의 날짜는 마지막 변경일을 나타내요. 문의: {email}.',
      },
    },

    cookies: {
      description: '쿠키도 추적기도 없어요. 앱이 브라우저에 저장하는 설정와 삭제 방법.',
      none: {
        title: '쿠키 없음',
        p1: 'S☉Lucky는 쿠키를 설정하지 않으며, 분석, 광고, 추적 스크립트를 불러오지 않아요. 사이트의 보안 정책은 자체 도메인의 스크립트만 허용해요.',
        p2: '저희 호스트인 Cloudflare는 봇 차단 기능이 켜져 있을 때 {cookie} 같은 꼭 필요한 보안 쿠키를 설정할 수 있어요. Cloudflare는 이 쿠키로 사람과 봇을 구별하며, 자세한 내용은 Cloudflare의 {list}에서 설명해요.',
        list: '쿠키 목록',
      },
      storage: {
        title: '앱이 브라우저에 저장하는 것',
        intro:
          '앱은 다음에도 남아 있도록 몇 가지 설정을 브라우저의 로컬 저장소에 저장해요. 이 설정은 내 기기에만 남아 있지만, 예외가 두 가지 있어요. 고른 깃발은 구매한 티켓에 기록되고, 사이트에 있는 동안 사이트의 모든 사람에게 표시돼요. 그리고 로그인 정보는 방문할 때 저희 서버로 보내지고, 서버는 그것이 내 것인지 확인해요.',
        key: '키',
        holds: '저장 내용',
        saved: '저장 시점',
        wallet: '지갑 확장 프로그램은 제작사의 정책에 따라 자체 데이터를 보관해요.',
        cache:
          '연결 없이도 열 수 있도록, 앱은 방문한 페이지와 앱 자체 파일의 사본도 브라우저의 캐시 저장소에 보관하고, 사이트의 새 버전이 나올 때마다 교체해요. 추첨 알림을 켜면 끌 때까지 브라우저가 푸시 구독도 보관해요. 칩을 사면 내 지갑이 그 칩으로 플레이하도록 허락한 키도 IndexedDB에 보관해요. 이 사이트의 데이터를 지우면 이 모두가 삭제돼요.',
      },
      keys: {
        theme: {
          holds: '라이트 또는 다크 테마.',
          when: '테마를 바꿀 때.',
        },
        look: {
          holds: '선택한 테마(사이트의 색상).',
          when: '테마를 고를 때.',
        },
        wallet: {
          holds: '앱이 다시 연결할 수 있도록, 마지막으로 연결한 지갑의 이름과 주소.',
          when: '지갑을 연결할 때. 연결을 해제하면 삭제돼요.',
        },
        session: {
          holds: '로그인 정보. 지갑이 서명한 메시지와 내 주소, 만료 시점으로, 30일 동안 로그인 상태를 유지해 줘요.',
          when: '로그인하거나 프로필을 만들 때. 지갑 연결을 해제하면 삭제돼요.',
        },
        country: {
          holds: '티켓에 고른 국기, 또는 🏴‍☠️ 해적 깃발.',
          when: '국기를 고를 때.',
        },
        sound: {
          holds: '소리가 켜져 있는지 꺼져 있는지.',
          when: '소리를 끄거나 켤 때.',
        },
        lang: {
          holds: '고른 언어. 앱이 다른 언어를 다시 권하지 않도록 저장해요.',
          when: '언어를 고르거나, 내 언어로 사이트를 읽겠냐는 제안에 답할 때.',
        },
        queensLook: {
          holds: 'Queens 3D 보드에 고른 말과 보드.',
          when: 'Queens 대국 위에서 고를 때.',
        },
        muted: {
          holds: '음소거한 플레이어: 그 플레이어의 채팅 줄과 초대가 이 기기에서 숨겨져요.',
          when: '채팅에서 플레이어를 음소거하거나 음소거를 해제할 때.',
        },
        cashierLook: {
          holds: '캐셔에서 마지막으로 고른 스타일.',
          when: '캐셔에서 스타일을 고를 때.',
        },
        room: {
          holds: '룰렛 테이블에 고른 룸.',
          when: '룰렛에서 룸을 고르거나, 차이나 또는 베가스 테마를 고를 때.',
        },
      },
      clear: {
        title: '삭제하기',
        disconnect: '{key} 및 {session} 항목을 삭제하려면 앱에서 지갑 연결을 해제하세요.',
        site: '모두 삭제하려면 브라우저 설정에서 이 사이트의 데이터를 지우세요.',
        private: '시크릿 창에서는 창을 닫을 때 삭제돼요.',
        reset: '삭제해도 이 설정들만 초기화될 뿐이에요. 티켓은 Solana에 있고 계속 내 것이에요.',
      },
      banner: {
        title: '쿠키 배너가 없는 이유',
        body: '여기에는 나를 추적하는 것이 없고, 위의 모든 설정은 내가 직접 정했기 때문에 존재해요. 그래서 동의하거나 거부할 것이 없어요.',
      },
    },

    play: {
      description: '확률이 어떻게 작동하는지, 그리고 플레이가 더 이상 즐겁지 않을 때 도움을 받을 수 있는 곳.',
      basics: {
        title: '플레이하기 전에',
        age: 'S☉Lucky는 복권이 합법인 곳에 있는 18세 이상을 위한 서비스예요.',
        test: '이 사이트는 Solana {cluster}에서 운영돼요. 칩은 무료이며 가치가 없는 테스트 SOL로 사요. 돈을 쓰지 않고 게임이 어떻게 작동하는지 알아보기 좋은 방법이에요.',
        real: '이 사이트는 Solana Mainnet에서 운영돼요. 칩은 실제 SOL로 사요.',
        fun: '재미로만 플레이하고, 돈을 벌거나 잃은 돈을 되찾으려고 플레이하지 마세요.',
      },
      odds: {
        title: '확률을 알아 두세요',
        same: '복권에서는 무작위 번호에 가장 가까운 티켓이 당첨돼요. 내 확률은 번호 범위 중에서 다른 누구의 번호보다 내 번호에 더 가까운 부분의 비율이에요. 룰렛에서는 100개 번호 중 n개를 포함하는 베팅이 100분의 n 확률로 이겨요. 숫자 맞히기에서는 확인할 때마다 새 추측 수를 아직 시도되지 않은 번호 수로 나눈 확률로 번호를 찾아요.',
        label: '다른 번호보다 운 좋은 번호는 없어요. 추첨되는 번호는 범위 안의 어떤 번호든 될 확률이 같아요.',
        fee: '당첨자는 상금의 80%를 받아요. 프로그램이 최대 20%로 제한하는 운영 수수료는 나머지에서 빠지고, 남은 금액은 그 게임의 다음 라운드로 가요. 룰렛에서는 베팅이 공정 배당에서 하우스 엣지를 뺀 금액을 지급하고, 베팅의 1%는 잭팟에 쌓여요. 따라서 전체 플레이어를 놓고 보면, 티켓과 베팅은 거기에 쓴 돈에서 그 수수료나 엣지를 뺀 만큼을 돌려줘요. 평균적으로 티켓 한 장이나 베팅 하나가 돌려주는 금액은 그 비용보다 적어요.',
        nothing: '사이트의 어떤 것도 이 확률을 바꾸지 않아요.',
      },
      final: {
        title: '티켓은 취소할 수 없어요',
        body: '티켓이나 베팅은 한 번 하면 취소하거나 환불할 수 없어요. 칩은 되팔 수 있지만 캐셔가 10%를 가져가며, 보너스 칩은 팔 수 없어요.',
      },
      habits: {
        title: '즐겁게 플레이하기',
        budget: '잃어도 괜찮은 금액을 미리 정하고, 그 돈이 다 떨어지면 멈추세요.',
        chase: '잃은 돈을 쫓지 말고, 빌린 돈이나 꼭 필요한 돈으로 절대 플레이하지 마세요.',
        mood: '화가 났거나, 피곤하거나, 술을 마셨을 때는 플레이하지 마세요.',
        breaks: '휴식을 취하고, 플레이는 삶의 여러 부분 중 하나로만 두세요.',
      },
      limits: {
        title: '스스로 한도 정하기',
        intro: 'S☉Lucky에는 계정이 없어서 한도를 정하거나 이용을 막을 수 없어요. 대신 스스로 한도를 정할 수 있어요:',
        wallet: '쓸 준비가 된 금액만 담은 별도의 지갑을 쓰세요.',
        block: '웹사이트 차단 프로그램이나 기기의 자녀 보호 기능으로 사이트를 차단하세요.',
        trust: '믿을 수 있는 사람에게 털어놓고, 한도를 지킬 수 있도록 도와 달라고 부탁하세요.',
      },
      help: {
        title: '도움 받기',
        intro:
          '플레이가 더 이상 즐겁지 않거나 가까운 사람이 걱정한다면, 다음 독립 단체에서 무료로 비밀이 보장되는 도움을 받을 수 있어요. 저희는 이 단체들과 제휴 관계가 아니에요.',
        worldwide: '전 세계: 국가별 모임과 연락처.',
        us: '미국.',
        uk: '영국.',
        emergency: '나 또는 다른 사람이 즉각적인 위험에 처해 있다면 지역 긴급 전화번호로 연락하세요.',
      },
    },
  },

  chips: {
    n: '{n}칩',
    noPrompt: '내 칩에서 내요. 지갑 확인은 필요 없어요.',
    buyMore: '칩 사기',
    get: '칩 얻기',
    open: '내 칩: {chips}. 캐셔 열기',
  },
  cashier: {
    kicker: 'S☉Lucky 칩',
    title: '캐셔',
    description: 'SOL로 칩을 사거나 되팔아요.',
    close: '캐셔 닫기',
    theme: '캐셔 스타일',
    themes: {
      chinese: '차이나',
      vegas: '베가스',
      pirate: '해적',
      bitcoin: '비트코인',
    },
    yours: '내 칩',
    chips: '칩',
    bonus: '보너스',
    bonusHint: '룰렛과 복권에서 사용 가능',
    live: '{date}까지 이 브라우저는 지갑 확인 없이 내 칩으로 플레이해요.',
    notLive: '다음에 구매하거나 플레이하면, 이 브라우저가 30일 동안 지갑 확인 없이 내 칩으로 플레이할 수 있어요.',
    connect: '칩을 사려면 지갑을 연결하세요.',
    sell: '칩 팔기',
    sellAmount: '팔 칩',
    sellable: '{n}까지 팔 수 있어요',
    all: '전부',
    sellNote: 'Pyth 가격 범위의 상단으로 계산해 SOL로 지급하며, 캐셔의 10%를 빼요. 보너스 칩은 팔 수 없어요.',
    sellFor: '{chips} 팔기',
    chests: '보물상자',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'Pyth의 SOL 가격이 너무 오래됐거나 불확실해서 지금은 거래할 수 없어요. 잠시 뒤에 다시 시도하세요.',
    closed: '캐셔가 아직 열리지 않았어요.',
    off: '-{percent}%',
    rare: '희귀',
    mix: '{chips}칩 + 보너스 {bonus}',
    buy: '구매',
    buyChest: '{chips} 보물상자 사기',
    buying: '{chips} 사는 중',
    bought: '{chips}을 샀어요.',
    selling: '{chips} 파는 중',
    sold: '{chips}을 팔았어요. SOL이 내 지갑에 들어왔어요.',
    notes: {
      value:
        '100칩의 가치는 {usd}예요. 보물상자는 달러로 가격이 매겨지고, Pyth의 SOL/USD 가격을 범위의 하단으로 적용해 SOL로 결제돼요.',
      bonus:
        '보물상자의 할인은 보너스 칩으로 받아요. 보너스는 룰렛과 복권에서 쓸 수 있고, 테이블에서는 절대 쓸 수 없으며, 팔 수도 없어요. 보너스가 들어 있는 상금은 당첨자에게 같은 비율로 보너스를 지급해요.',
      first: '첫 구매 때는 내 칩을 보관하는 계정의 렌트로 ◎{rent}도 내요.',
    },
  },
};

export default ko;
