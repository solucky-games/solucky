/** Vietnamese: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const vi: Dict = {
  meta: {
    title: 'S☉Lucky: các trò chơi xổ số trên Solana',
    description:
      'Quay roulette mỗi phút, chọn một con số trong xổ số hằng ngày hoặc hằng giờ, hoặc truy tìm con số ẩn. Người thắng xổ số nhận 80% quỹ thưởng; roulette trả một nửa tiền cược của mỗi vòng và góp vào quỹ thưởng tuần. Mọi vé, cược, quỹ thưởng và lượt quay số đều nằm trên Solana và ai cũng có thể kiểm tra.',
    ogImageAlt: 'S☉Lucky, các trò chơi xổ số trên Solana',
  },

  nav: {
    play: 'Chơi',
    skip: 'Chuyển đến nội dung',
  },

  lang: {
    label: 'Ngôn ngữ',
  },

  music: {
    label: 'Trình phát nhạc',
    play: 'Phát',
    pause: 'Tạm dừng',
    next: 'Bài tiếp theo',
    previous: 'Bài trước',
    volume: 'Âm lượng',
    seek: 'Vị trí trong bài',
    credit: 'Nhạc của {artist}, {license}',
  },
  settings: {
    label: 'Cài đặt',
    theme: 'Giao diện',
    light: 'Sáng',
    dark: 'Tối',
    sound: 'Âm thanh',
    back: 'Quay lại',
  },

  update: {
    title: 'Đã có phiên bản mới',
    hint: 'Tải lại để dùng ngay. Phiên bản mới cũng tự tải khi bạn chuyển sang trang khác.',
    reload: 'Tải lại',
  },

  install: {
    label: 'Cài đặt ứng dụng',
    ios: 'Để cài S☉Lucky, mở menu Chia sẻ của trình duyệt và chọn Thêm vào MH chính.',
  },

  push: {
    on: 'Báo cho tôi khi có người thắng một vòng của trò chơi này',
    off: 'Tắt thông báo của trò chơi này',
    enabled: 'Đã bật thông báo',
    enabledHint: '{game}: bạn sẽ nhận thông báo mỗi khi có người thắng một vòng.',
    disabled: 'Đã tắt thông báo',
    blocked: 'Thông báo đang bị chặn trên trang này. Hãy cho phép trong cài đặt trình duyệt rồi thử lại.',
    failed: 'Không thể thay đổi thông báo. Hãy thử lại.',
    lottery: 'Vòng {round}: số {drawn} được quay ra. Vé gần nhất, {winning}, thắng ◎{prize}.',
    guess: 'Vòng {round}: con số là {winning}. Lượt đoán tìm ra nó thắng ◎{prize}.',
    tablesSignIn: 'Hãy đăng nhập bằng ví trước, để chúng tôi biết bàn nào là của bạn.',
    turn: 'Đến lượt bạn.',
    start: 'Bàn của bạn đang bắt đầu: ván đầu tiên đang được chia.',
    won: 'Bàn đã kết thúc: ◎{prize} đã vào ví của bạn.',
    tablesOn: 'Báo cho tôi về các bàn và ván đấu của tôi',
    tablesOff: 'Tắt thông báo về bàn và ván đấu của tôi',
    tablesEnabledHint:
      'Bạn sẽ được báo khi đến lượt mình, khi bàn của bạn bắt đầu, khi bạn thắng và khi có người mời hoặc thách đấu bạn.',
    invite: '{name} mời bạn vào bàn.',
    challenge: '{name} thách đấu bạn một ván.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Nhận SOL',
    faucetTip: 'Mở faucet của Solana với địa chỉ của bạn và ◎{amount} đã điền sẵn',
  },

  network: {
    label: 'Mạng',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: vé được trả bằng SOL thử nghiệm, không có giá trị thật',
    mainHere: 'Solana Mainnet: vé được trả bằng SOL thật',
    goTest: 'Chơi bằng SOL thử nghiệm miễn phí',
    goMain: 'Chơi bằng SOL thật trên Solana Mainnet',
    soon: 'Sắp ra mắt',
  },

  faucet: {
    request: 'Yêu cầu SOL thử nghiệm trên faucet',
    requestHint: 'Địa chỉ của bạn và ◎{amount} đã được điền sẵn: hoàn tất bước xác minh, rồi bấm Confirm Airdrop.',
    airdropped: 'Đã airdrop ◎1',
    airdroppedHint: 'SOL thử nghiệm đã về ví trên {cluster}. Giờ bạn có thể mua vé.',
    failed: 'Airdrop thất bại',
    slow: 'Airdrop đã được chấp nhận nhưng số dư chưa cập nhật. Hãy làm mới sau giây lát.',
  },

  footer: {
    license: 'Giấy phép MIT',
    program: 'Chương trình {address} trên {cluster}.',
    age: 'Chỉ dành cho người từ 18 tuổi trở lên. Chơi để giải trí, và chỉ ở nơi xổ số là hợp pháp.',
    legal: 'Pháp lý',
    languages: 'Ngôn ngữ',
    source: 'Mã nguồn',
    builtOn: 'Xây dựng trên {solana}',
    madeBy: 'Được tạo bởi {nexow}',
  },

  home: {
    lead: 'Roulette quay mỗi phút, mỗi ngày một lượt quay số, mỗi giờ một lượt quay số, và một con số ẩn để truy tìm. Người thắng xổ số nhận 80% quỹ thưởng, phần còn lại được chuyển sang vòng tiếp theo; roulette trả một nửa tiền cược của mỗi vòng và góp vào quỹ thưởng tuần. Mọi vé, mọi lamport và mọi lượt quay số đều nằm trên Solana, nơi ai cũng có thể kiểm tra.',
    playNow: 'Chơi ngay',
    howItWorks: 'Cách hoạt động',

    how: {
      tag: 'Cách hoạt động',
    },

    fairness: {
      tag: 'Công bằng',
      title: 'Đừng tin chúng tôi. Hãy kiểm tra.',
      description:
        'S☉Lucky là một chương trình Solana, không phải một máy chủ giữ tiền của bạn. Các quy tắc này được mã của nó thực thi.',
      rules: {
        locked: {
          title: 'Quỹ thưởng bị khóa trong chương trình',
          description:
            'Tiền mua vé và tiền cược đi thẳng vào tài khoản của vòng. Chương trình chỉ trả cho người thắng phần của họ trong số tiền đó (80% trong các trò xổ số, 50% với roulette), trả phí cho kho bạc, và chuyển phần còn lại sang vòng tiếp theo của trò chơi hoặc, với roulette, vào quỹ thưởng tuần của nó. Bên vận hành không thể rút số tiền đó.',
        },
        draw: {
          title: 'Lượt quay số không ai đoán trước được',
          description:
            'Mỗi lượt mua được trộn vào entropy của vòng. Khi một vòng kết thúc, nó ghim một slot vài giây trong tương lai; hash của slot đó, điều không ai biết cho đến lúc ấy, sẽ chọn ra con số dùng để đo khoảng cách của các vé.',
        },
        anyone: {
          title: 'Ai cũng có thể thực hiện',
          description:
            'Việc đóng vòng, quay số và trả thưởng mở cho tất cả mọi người. Nếu ngày mai bên vận hành biến mất, bất kỳ người chơi nào vẫn có thể hoàn tất mọi vòng.',
        },
        browser: {
          title: 'Kiểm tra được ngay trong trình duyệt',
          description:
            'Trang của mỗi vòng tính lại kết quả quay số từ dữ liệu công khai: entropy, hash của slot, số được quay ra và vé gần nhất. Cùng đầu vào, cùng người thắng.',
        },
        limits: {
          title: 'Giới hạn cứng đối với nhà cái',
          description:
            'Chương trình luôn trả cho người thắng 80% quỹ thưởng của xổ số, hoặc trả cho những người thắng 50% tiền cược của một vòng roulette, và giới hạn phí ở mức tối đa 20%. Thay đổi về giá và phí chỉ áp dụng cho các vòng mở sau đó, và người mua không bao giờ trả nhiều hơn mức giá đã được hiển thị cho họ.',
        },
        guessDraw: {
          title: 'Lượt kiểm tra không ai đoán trước được',
          description:
            'Mỗi lượt đoán được trộn vào entropy của vòng. Việc niêm phong các lượt đoán mới sẽ ghim một slot vài giây trong tương lai; hash của slot đó, điều không ai biết cho đến lúc ấy, quyết định liệu một trong số chúng có tìm ra con số hay không.',
        },
        guessBrowser: {
          title: 'Kiểm tra được ngay trong trình duyệt',
          description:
            'Trang của mỗi vòng tính lại lượt kiểm tra đã kết thúc vòng đó từ dữ liệu công khai: entropy, hash của slot và lượt đoán đã tìm ra con số. Cùng đầu vào, cùng người thắng.',
        },
        open: {
          title: 'Mã nguồn mở',
          description: 'Chương trình, ứng dụng và các script vận hành đều công khai, với kiểm thử cho mọi quy tắc.',
        },
      },
    },

    faq: {
      tag: 'Hỏi đáp',
      title: 'Câu hỏi',
      description: 'Vẫn còn băn khoăn? Chương trình, ứng dụng và các script vận hành đều là mã nguồn mở.',
      readCode: 'Đọc mã nguồn',
      items: {
        what: {
          q: 'S☉Lucky là gì?',
          a: 'S☉Lucky là bộ bốn trò chơi xổ số trên Solana do Nexow, Inc. tạo ra: roulette, xổ số hằng ngày, xổ số hằng giờ và Đoán số. Mọi vé, mọi cược, mọi quỹ thưởng và mọi lượt quay số đều là một tài khoản của một chương trình Solana mã nguồn mở, nên ai cũng có thể kiểm tra. Trong các trò xổ số và Đoán số, người thắng nhận 80% quỹ thưởng; phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang vòng tiếp theo của trò chơi. Với roulette, những người thắng nhận 50% tiền cược của vòng; phí nhà cái được trừ từ nửa còn lại, và phần dư được đưa vào quỹ thưởng tuần của nó.',
        },
        roulette: {
          q: 'Roulette hoạt động thế nào?',
          a: 'Mỗi phút (UTC) một vòng mới mở ra, trên một bánh xe có các số từ 0 đến 99 theo thứ tự, trong đó 99 nằm cạnh 0. Bạn tự chọn đặt bao nhiêu vào mỗi số; một cược vào một khu vực hoặc một màu sẽ đặt cùng mức cược vào mọi số mà nó bao phủ, và nhiều người chơi có thể cược vào cùng một số. Vài giây sau khi phút đó kết thúc, một số ngẫu nhiên được quay ra, và số có cược gần nó nhất tính quanh bánh xe sẽ thắng; nếu hòa, số nằm trước số được quay ra thắng. Trên số thắng, mức cược cao nhất nhận 50% tiền cược của vòng, và các mức cược cao nhất bằng nhau thì chia đều. Phí nhà cái được trừ từ nửa còn lại, và phần dư được đưa vào quỹ thưởng tuần. Vào thứ Bảy và Chủ nhật (UTC), mỗi lượt quay số có một cơ hội trên số phút còn lại của cuối tuần để trúng quỹ thưởng tuần, nên vòng cuối cùng của Chủ nhật luôn trúng: những người thắng vòng đó còn nhận 90% quỹ thưởng tuần, và 10% ở lại cho tuần sau. Khi quỹ thưởng tuần có đủ tiền, nó trả tiền thuê tài khoản của vòng thay cho người chơi mở vòng; một giờ sau khi vòng kết thúc, tài khoản đó được đóng và tiền thuê của nó quay về quỹ thưởng tuần.',
        },
        guess: {
          q: 'Đoán số hoạt động thế nào?',
          a: 'Trò chơi diễn ra như thể mỗi vòng giấu một con số từ 0 đến {max} mà không ai biết, kể cả nhà vận hành. Mỗi lượt đoán là một vé trên một con số chưa ai thử trong vòng. Cứ vài giây, các lượt đoán mới được niêm phong và kiểm tra với hash của một slot mà không ai có thể biết trước. Nếu một lượt trúng, chủ của nó nhận 80% quỹ thưởng và một vòng mới bắt đầu ngay; nếu không, những con số đó bị loại và vòng tiếp tục, không có hạn chót.',
        },
        real: {
          q: 'Đây có phải tiền thật không?',
          a: 'Có. Trang này chạy trên Solana Mainnet: vé có giá bằng SOL thật, và giải thưởng được trả bằng SOL thật. Để chơi thử trước với SOL thử nghiệm miễn phí, hãy chọn mạng thử nghiệm trong menu cài đặt. Chỉ chơi bằng số tiền bạn có thể chấp nhận mất, và chỉ ở nơi xổ số trực tuyến là hợp pháp với bạn.',
          test: 'Không. Trang này chạy trên Solana {cluster}, nơi SOL là tiền thử nghiệm miễn phí từ faucet và không có giá trị, nên bạn có thể tìm hiểu các trò chơi mà không tốn gì. Các trò chơi tương tự chạy bằng SOL thật trên Solana Mainnet: hãy chọn mạng đó trong menu cài đặt.',
        },
        price: {
          q: 'Một vé giá bao nhiêu?',
          a: 'Giá vé của mỗi trò chơi được đặt trên chuỗi và hiển thị trên trang Chơi của trò chơi đó; với roulette, đó là mức cược tối thiểu, và bạn tự chọn mức cược của mình từ mức đó trở lên. Ngoài giá vé, tài khoản vé còn giữ một khoản đặt cọc tiền thuê nhỏ, bạn sẽ nhận lại khi đóng vé sau khi vòng đã được trả thưởng; khoản đặt cọc của một cược roulette được trả lại cho bạn sau khi vòng của nó được quay số. Vé đầu tiên của một vòng còn trả tiền thuê cho tài khoản của vòng, tài khoản này ở lại trên chuỗi làm hồ sơ công khai của vòng; với roulette, quỹ thưởng tuần trả khoản tiền thuê đó khi có đủ tiền, và tài khoản được đóng một giờ sau khi vòng kết thúc. Trong các trò xổ số, mỗi vé còn trả cho 4 byte mà con số của nó chiếm trong đó.',
        },
        odds: {
          q: 'Tỉ lệ thắng của tôi được tính thế nào?',
          a: 'Trong các trò xổ số, vé gần số được quay ra nhất sẽ thắng, nên cơ hội của bạn là phần của dải số nằm gần các số của bạn hơn số của bất kỳ ai khác: một số nằm xa các vé khác sẽ chiếm phần lớn hơn. Với roulette, số có cược gần số được quay ra nhất sẽ thắng, tính quanh một bánh xe nơi 99 nằm cạnh 0, và trên số đó mức cược cao nhất thắng: cơ hội của bạn là phần bánh xe nằm gần nhất với những số mà mức cược của bạn là cao nhất. Trong Đoán số, mỗi lần kiểm tra tìm ra con số với tỉ lệ bằng số lượt đoán mới chia cho số con số chưa được thử.',
        },
        draw: {
          q: 'Nếu không ai quay số cho vòng thì sao?',
          a: 'Một bot nhỏ (crank) đóng, quay số và trả thưởng mọi vòng xổ số chỉ vài giây sau khi vòng kết thúc, và kiểm tra các lượt đoán mới sau mỗi vài giây. Ai cũng có thể làm điều tương tự từ trang Chơi. Nếu slot đã ghim trở nên quá cũ để đọc (khoảng ba phút), vòng có thể được đóng lại lần nữa để ghim một slot mới; chương trình chỉ cho phép điều đó khi có thể chứng minh slot cũ không còn đọc được nữa.',
        },
        country: {
          q: 'Vì sao lại hiển thị quốc gia của tôi?',
          a: 'S☉Lucky luôn hiển thị một lá cờ bên cạnh mỗi vé: cờ Cướp biển 🏴‍☠️ cho đến khi bạn chọn một quốc gia, trong hồ sơ hoặc trước khi mua. Lá cờ được lưu trên chuỗi cùng với vé của bạn.',
        },
        validator: {
          q: 'Validator có thể gian lận khi quay số không?',
          a: 'Người chơi thì không: hash thắng chưa tồn tại khi việc bán vé kết thúc. Validator tạo ra slot đã ghim có thể làm lệch kết quả, bằng cách chọn những gì đưa vào khối đó hoặc bỏ qua khối đó. Việc quay số chưa dùng oracle ngẫu nhiên có thể kiểm chứng; README trên GitHub giải thích các giới hạn này.',
        },
      },
    },

    live: {
      drawIn: 'Quay số sau',
      noDeadline: 'Không có hạn chót',
    },

    split: {
      title: 'của mỗi quỹ thưởng thuộc về người thắng',
      rouletteTitle: 'tiền cược của mỗi vòng thuộc về những người thắng',
      lead: 'Chương trình trả phần này cho chủ vé thắng khi vòng được tất toán. Phí nhà cái được trừ từ {rest} còn lại, và phần dư được chuyển sang vòng tiếp theo của trò chơi.',
      rouletteLead:
        'Chương trình trả phần này cho mức cược cao nhất trên số thắng, chia đều giữa các mức cược cao nhất bằng nhau, khi vòng được tất toán. Phí nhà cái được trừ từ {rest} còn lại, và phần dư được đưa vào quỹ thưởng tuần.',
      winner: 'Người thắng',
      fee: 'Phí nhà cái',
      carry: 'Vòng tiếp theo',
    },

    winners: {
      tag: 'Người thắng',
      title: 'Mọi người thắng, trên chuỗi',
      description:
        'Các vòng đã tất toán gần nhất của trò chơi này, đọc từ các tài khoản của chương trình. Mỗi vòng dẫn đến trang của nó, nơi có thể tính lại kết quả.',
      paid: 'Đã trả cho người thắng',
      rounds: 'Vòng đã tất toán',
      empty: 'Chưa có vòng nào được tất toán.',
      drawn: 'Quay ra: {number}',
      found: 'Đã tìm thấy số',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} trên Solana',
    daily: {
      kicker: 'Xổ số hằng ngày · mỗi ngày một lượt quay số',
      title: 'Chọn một con số.',
      titleEnd: 'Thắng lúc nửa đêm.',
      lead: 'Mỗi ngày một vòng, từ 00:00 đến 24:00 UTC. Chọn bất kỳ số nào từ 0 đến {max}: ngay sau nửa đêm, một số ngẫu nhiên được quay ra, và vé gần nó nhất giành 80% quỹ thưởng. Phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang ngày hôm sau.',
      how: {
        title: 'Bốn bước, mỗi ngày một lượt quay số',
        description: 'Các vòng theo lịch UTC: vòng mới mở lúc 00:00 UTC và được quay số ngay sau nửa đêm tiếp theo.',
      },
      steps: {
        wallet: {
          title: 'Kết nối ví',
          description:
            'Solflare, Phantom, Backpack hoặc bất kỳ ví nào hỗ trợ Wallet Standard. Không cần tài khoản, không cần email.',
          when: 'Bất cứ lúc nào',
        },
        number: {
          title: 'Chọn con số của bạn',
          description: 'Bất kỳ số nào từ 0 đến {max}. Mỗi ngày, mỗi số chỉ thuộc về một vé, nên hãy nhanh tay.',
          when: 'Đến nửa đêm UTC',
        },
        pot: {
          title: 'Xem quỹ thưởng tăng lên',
          description:
            'Mỗi vé cộng giá của nó vào quỹ thưởng, do chính tài khoản của vòng trên Solana nắm giữ. Không ai khác có thể di chuyển số tiền đó.',
          when: 'Cả ngày',
        },
        win: {
          title: 'Thắng lúc nửa đêm UTC',
          description:
            'Một số ngẫu nhiên được quay ra, và vé gần nó nhất giành 80% quỹ thưởng. Phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang ngày hôm sau.',
          when: 'Ngay sau nửa đêm UTC',
        },
      },
      cta: {
        kicker: 'Quay số mỗi ngày sau nửa đêm UTC',
        title: 'Quỹ thưởng hôm nay đang chờ',
        description: 'Chọn một con số chưa ai lấy. Chúc may mắn!',
      },
    },
    hourly: {
      kicker: 'Xổ số hằng giờ · 24 lượt quay số mỗi ngày',
      title: 'Chọn một con số.',
      titleEnd: 'Thắng đúng đầu giờ.',
      lead: 'Mỗi giờ một vòng mới, đúng đầu giờ (UTC). Chọn bất kỳ số nào từ 0 đến {max}: ngay sau khi giờ đó kết thúc, một số ngẫu nhiên được quay ra, và vé gần nó nhất giành 80% quỹ thưởng. Phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang giờ tiếp theo.',
      how: {
        title: 'Bốn bước, mỗi giờ một lượt quay số',
        description:
          'Các vòng theo đồng hồ UTC: vòng mới mở vào đầu mỗi giờ và được quay số ngay sau khi giờ đó kết thúc.',
      },
      steps: {
        wallet: {
          title: 'Kết nối ví',
          description:
            'Solflare, Phantom, Backpack hoặc bất kỳ ví nào hỗ trợ Wallet Standard. Không cần tài khoản, không cần email.',
          when: 'Bất cứ lúc nào',
        },
        number: {
          title: 'Chọn con số của bạn',
          description: 'Bất kỳ số nào từ 0 đến {max}. Mỗi giờ, mỗi số chỉ thuộc về một vé, nên hãy nhanh tay.',
          when: 'Đến hết giờ',
        },
        pot: {
          title: 'Xem quỹ thưởng tăng lên',
          description:
            'Mỗi vé cộng giá của nó vào quỹ thưởng, do chính tài khoản của vòng trên Solana nắm giữ. Không ai khác có thể di chuyển số tiền đó.',
          when: 'Suốt cả giờ',
        },
        win: {
          title: 'Thắng đúng đầu giờ',
          description:
            'Một số ngẫu nhiên được quay ra, và vé gần nó nhất giành 80% quỹ thưởng. Phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang giờ tiếp theo.',
          when: 'Ngay sau khi hết giờ',
        },
      },
      cta: {
        kicker: 'Quay số mỗi giờ, đúng đầu giờ',
        title: 'Quỹ thưởng giờ này đang chờ',
        description: 'Chọn một con số chưa ai lấy trong giờ này. Chúc may mắn!',
      },
    },
    guess: {
      kicker: 'Đoán số · không có hạn chót',
      title: 'Tìm ra con số.',
      titleEnd: 'Trước bất kỳ ai.',
      lead: 'Mỗi vòng diễn ra như thể nó giấu một con số từ 0 đến {max} mà không ai biết, kể cả bên vận hành. Mỗi lượt đoán là một vé trên một con số chưa ai thử trong vòng. Cứ vài giây, các lượt đoán mới được kiểm tra: lượt tìm ra con số giành 80% quỹ thưởng, và một vòng mới bắt đầu ngay.',
      how: {
        title: 'Bốn bước, không có hạn chót',
        description:
          'Một vòng kéo dài cho đến khi một lượt đoán tìm ra con số của nó. Sau đó vòng tiếp theo mở ra, với một con số mới cần tìm.',
      },
      steps: {
        wallet: {
          title: 'Kết nối ví',
          description:
            'Solflare, Phantom, Backpack hoặc bất kỳ ví nào hỗ trợ Wallet Standard. Không cần tài khoản, không cần email.',
          when: 'Bất cứ lúc nào',
        },
        guess: {
          title: 'Đưa ra lượt đoán',
          description:
            'Bất kỳ số nào từ 0 đến {max} mà chưa ai thử trong vòng. Mỗi lượt đoán là một vé, và giá của nó được cộng vào quỹ thưởng.',
          when: 'Bất cứ lúc nào',
        },
        check: {
          title: 'Kiểm tra trong vài giây',
          description:
            'Cứ vài giây, các lượt đoán mới được niêm phong và kiểm tra với hash của một slot mà không ai có thể biết trước. Lượt đoán trượt sẽ loại con số của nó khỏi vòng.',
          when: 'Cứ vài giây',
        },
        win: {
          title: 'Tìm ra đầu tiên',
          description:
            'Lượt đoán tìm ra con số giành 80% quỹ thưởng. Phí nhà cái được trừ từ phần còn lại, phần dư được chuyển tiếp, và một vòng mới bắt đầu ngay.',
          when: 'Ngay khi con số được tìm ra',
        },
      },
      cta: {
        kicker: 'Kiểm tra sau mỗi vài giây',
        title: 'Con số vẫn đang chờ được tìm ra',
        description: 'Hãy thử một con số chưa ai thử. Chúc may mắn!',
      },
    },
    roulette: {
      kicker: 'Roulette · mỗi phút một lượt quay',
      title: 'Chọn một con số.',
      titleEnd: 'Thắng mỗi phút.',
      lead: 'Mỗi phút một vòng mới (UTC), trên một bánh xe có các số từ 0 đến 99. Đặt mức cược tùy ý vào các số, khu vực hoặc màu: vài giây sau khi phút đó kết thúc, một số ngẫu nhiên được quay ra, và mức cược cao nhất trên số gần nó nhất quanh bánh xe giành 50% tiền cược của vòng. Phần còn lại, sau khi trừ phí nhà cái, góp vào quỹ thưởng tuần, do một lượt quay số cuối tuần trả ra.',
      how: {
        title: 'Bốn bước, mỗi phút một lượt quay',
        description:
          'Các vòng theo đồng hồ UTC: vòng mới mở vào đầu mỗi phút và được quay số vài giây sau khi phút đó kết thúc.',
      },
      steps: {
        wallet: {
          title: 'Kết nối ví',
          description:
            'Solflare, Phantom, Backpack hoặc bất kỳ ví nào hỗ trợ Wallet Standard. Không cần tài khoản, không cần email.',
          when: 'Bất cứ lúc nào',
        },
        number: {
          title: 'Chọn các con số của bạn',
          description:
            'Chọn một chip rồi chạm vào các số, khu vực hoặc màu của bánh xe, từ 0 đến 99. Nhiều người chơi có thể cược vào cùng một số: mức cược cao nhất trên số đó dẫn đầu.',
          when: 'Đến hết phút',
        },
        pot: {
          title: 'Quỹ thưởng tuần lớn dần',
          description:
            'Mọi mức cược đều vào quỹ thưởng của vòng. Một nửa dành cho những người thắng; nửa còn lại, sau khi trừ phí nhà cái, được đưa vào quỹ thưởng tuần. Khi quỹ đó có đủ tiền, nó còn trả tiền thuê tài khoản của vòng thay cho người mở vòng.',
          when: 'Suốt cả phút',
        },
        win: {
          title: 'Thắng khi bánh xe dừng',
          description:
            'Một số ngẫu nhiên được quay ra, và mức cược cao nhất trên số gần nó nhất quanh bánh xe giành 50% tiền cược của vòng; các mức cược cao nhất bằng nhau thì chia đều. Vào thứ Bảy và Chủ nhật (UTC), một lượt quay số còn có thể trả 90% quỹ thưởng tuần.',
          when: 'Vài giây sau khi hết phút',
        },
      },
      cta: {
        kicker: 'Quay mỗi phút',
        title: 'Bánh xe sắp quay lần nữa',
        description: 'Chọn một con số chưa ai lấy trong phút này. Chúc may mắn!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Quay số',
    pot: 'Quỹ thưởng hôm nay',
    potHour: 'Quỹ thưởng giờ này',
    toDraw: 'đến giờ quay số · {day}',
    potMinute: 'Quỹ thưởng phút này',
    tickets: '{n} vé hôm nay',
    ticketsHour: '{n} vé trong giờ này',
    ticketsMinute: '{n} vé trong phút này',
    guesses: '{n} lượt đoán trong vòng này',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Vé',
    bets: 'Cược',
    players: 'Người chơi',
    countries: 'Quốc gia',
    ticket: 'Giá vé',
    yourTickets: 'Vé của bạn',
    yourBets: 'Cược của bạn',
    winChance: 'Cơ hội thắng',
    chance: 'Cơ hội',
    todaysPot: 'Quỹ thưởng',
    waiting: 'Đang chờ',
    numbersLeft: 'Số còn lại',
    winners: 'Người thắng',
    averagePot: 'Quỹ thưởng trung bình',
    biggestPot: 'Quỹ thưởng lớn nhất',
  },

  countdown: {
    h: 'g',
    m: 'p',
    s: 's',
    left: 'còn {time}',
  },

  play: {
    description:
      'Chọn một con số trong xổ số hằng ngày hoặc hằng giờ, hoặc truy tìm con số ẩn, và xem quỹ thưởng tăng lên trực tiếp trên Solana.',
    testMoney: 'Bạn đang chơi trên Solana {cluster}: vé được trả bằng SOL thử nghiệm, không có giá trị thật.',
    localFunds: 'Trỏ ví của bạn đến {url}, rồi nạp tiền vào ví bằng lệnh: {command}',
    phantomFunds:
      'Trong Phantom: Settings → Developer Settings → bật Testnet Mode → chọn {cluster}. Sau đó nhận SOL thử nghiệm miễn phí từ faucet.',
    openFaucet: 'Mở faucet',
    retry: 'Thử lại',
    rpcError: 'Không thể kết nối đến endpoint RPC của Solana ({reason})',
    fundHow: 'Nhận SOL thử nghiệm',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Chọn một',
    title: 'Con số',
    win: 'Thắng',
    taken: 'Đã có người chọn trong vòng này',
    range: '0 đến {max}, mỗi số một vé',
    pad: 'Bàn phím số',
    reset: 'Đặt lại',
    delete: 'Xóa chữ số cuối',
    dip: 'Chọn ngẫu nhiên',
    searchCountry: 'Tìm quốc gia',
    notSetUp: 'Trò chơi này chưa được thiết lập trên mạng này.',
    paused: 'Việc bán vé đang tạm dừng.',
    buy: 'Mua số {number} với giá ◎{price}',
    takenToday: 'Số {number} đã có người chọn',
    outOfRange: 'Số nằm ngoài phạm vi',
    notEnough: 'Không đủ SOL',
    loading: 'Đang tải vòng…',
    unavailable: 'Vòng không khả dụng',
    closing: 'Vòng này sắp đóng',
    over: 'Vòng này đã kết thúc',
    full: 'Vòng này đã đầy',
    keys: 'Phím 0–9 để nhập, ⌫ để xóa, Enter để mua.',
    rent: 'Mỗi vé còn giữ ◎{rent} tiền thuê tài khoản, bạn sẽ nhận lại sau khi quay số.',
    best: 'Vị trí tốt nhất',
    bestHint: 'Chọn số còn trống đang chiếm phần lớn nhất của lần quay lúc này',
    share: 'Cơ hội thắng với số {number}',
    wins: 'Thắng nếu kết quả rơi vào khoảng {lo} đến {hi}. Vé mua sau ở gần đó sẽ thu hẹp khoảng này.',
    yourPick: 'Số của bạn',
    line: 'Chạm hoặc kéo dọc đường kẻ để chọn số',
  },

  batch: {
    one: 'Một số',
    many: 'Nhiều số',
    from: 'Từ',
    to: 'Đến',
    count: 'Số lượng',
    upTo: 'Tối đa {n}',
    random: 'Ngẫu nhiên',
    spread: 'Dàn đều',
    randomHint: 'Các số còn trống được chọn ngẫu nhiên trong khoảng.',
    spreadHint:
      'Các số còn trống cách đều nhau trên cả khoảng. Vé gần nhất sẽ thắng, nên dàn đều các số giúp phủ được nhiều phần của đường kẻ hơn.',
    onlyFree: 'Khoảng này chỉ còn {n} số trống',
    again: 'Chọn lại',
    whole: 'Cả khoảng',
    picked: 'Đã chọn {n} số',
    share: 'Cơ hội thắng với các số này',
    shareHint: 'Phần của chúng trên đường kẻ lúc này. Vé mua sau ở gần đó sẽ thu hẹp phần này.',
    chance: 'Khả năng một trong các số này là con số ẩn',
    none: 'Không còn số trống để mua',
    buy: 'Mua {n} vé với giá ◎{price}',
    viaQuick: 'Mua nhanh sẽ trả: không cần xác nhận trong ví.',
    viaWallet: '{n} giao dịch, phê duyệt một lần trong ví của bạn.',
    total: 'Tổng cộng khoảng ◎{sol}, đã gồm tiền thuê và phí.',
    buying: 'Mua {n} vé',
    bought: 'Đã mua {n} vé',
    boughtSome: 'Đã mua {n} trên {count} vé: người khác đã lấy các số còn lại trước',
    oneApproval: 'Phê duyệt {n} giao dịch trong ví của bạn, tất cả cùng một lúc.',
  },

  quick: {
    title: 'Mua nhanh',
    statusOff: 'mua vé mà không cần xác nhận trong ví mỗi lần',
    statusOn: 'đang bật · còn ◎{sol} · kết thúc {when}',
    statusLow: 'đang bật · còn ◎{sol} · hãy nạp thêm tiền để bù phí mạng cho khóa',
    statusEnded: 'đã kết thúc · còn ◎{sol} để lấy lại',
    statusElsewhere: 'đang bật ở trình duyệt khác · còn ◎{sol}',
    setUp: 'Thiết lập',
    manage: 'Quản lý',
    explain:
      'Phê duyệt một lần và đặt ngân sách. Sau đó trình duyệt này giữ một khóa dùng ngân sách đó để mua vé cho ví của bạn, không cần xác nhận trong ví. Vé và mọi giải thưởng đều là của bạn.',
    safety:
      'Chương trình chỉ cho phép khóa dùng ngân sách để mua vé cho ví của bạn. Bất kỳ ai dùng trình duyệt này đều có thể dùng nó theo cách đó, nên hãy để ngân sách nhỏ. Tắt mua nhanh sẽ gửi phần còn lại về ví của bạn.',
    budget: 'Ngân sách (SOL)',
    tickets: 'Đủ mua tối đa {n} vé',
    lasts: 'Kết thúc sau',
    days: '{n} ngày',
    float:
      'Khóa cũng nhận ◎{sol} để trả phí mạng, và phiên giữ một ít tiền thuê. Cả hai sẽ được trả lại khi bạn tắt mua nhanh.',
    turnOn: 'Bật với ◎{sol}',
    useHere: 'Dùng trong trình duyệt này',
    elsewhereHint:
      'Mua nhanh đang bật cho một khóa ở trình duyệt khác. Hãy chuyển nó sang đây bằng một lần phê duyệt trong ví, hoặc tắt nó để lấy lại ngân sách.',
    add: 'Thêm vào ngân sách (SOL)',
    addButton: 'Thêm ◎{sol}',
    renew: 'Gia hạn',
    turnOff: 'Tắt',
    turnOffReturn: 'Tắt và lấy lại ◎{sol}',
    returnFloat: 'Trả lại ◎{sol} phí từ trình duyệt này',
    unsupported: 'Trình duyệt này không thể giữ khóa mua nhanh.',
    opening: 'Bật mua nhanh',
    funding: 'Thêm ◎{sol} vào mua nhanh',
    on: 'Mua nhanh đã bật',
    closing: 'Tắt mua nhanh',
    off: 'Mua nhanh đã tắt. Mọi thứ đã về lại ví của bạn.',
    returning: 'Hoàn trả phí',
    returned: 'Phí đã về lại ví của bạn',
    noPrompt: 'Mua nhanh ký giao dịch: không cần xác nhận trong ví.',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Bao gồm ◎{carry} chuyển sang từ vòng trước',
    split: '80% cho người thắng · {fee} phí nhà cái · phần còn lại cho vòng tiếp theo',
    splitRoulette: '50% cho những người thắng · {fee} phí nhà cái · phần còn lại vào quỹ thưởng tuần',
    inPlay: 'Các số đang chơi',
    empty: 'Chưa có vé nào',
    beFirst: 'Hãy là người đầu tiên chọn số trong vòng này.',
    search: 'Tìm số, ví hoặc quốc gia',
    clearSearch: 'Xóa tìm kiếm',
    noMatch: 'Không có gì khớp với “{query}”',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Trò chơi',
    title: 'Bốn cách để chơi',
    description:
      'Các số từ 0 đến {max} trong các trò xổ số và Đoán số, và từ 0 đến 99 trên bánh xe roulette. Trong các trò xổ số và Đoán số, người thắng nhận 80% quỹ thưởng; phí nhà cái được trừ từ phần còn lại, và phần dư được chuyển sang vòng tiếp theo. Roulette trả cho những người thắng một nửa tiền cược của mỗi vòng và góp vào quỹ thưởng tuần.',
    /** On a game's page, over the cards of the three others. */
    others: 'Thêm ba cách để chơi',
    discover: 'Khám phá',
    lottery: { short: 'Xổ số' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Các bàn giải đấu Texas Hold’em trên Solana: mở một bàn với mức buy-in, blind và giải thưởng của riêng bạn, hoặc ngồi vào một ghế. Người thắng được trả thưởng về ví.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack trực tiếp giữa hai phe, mỗi phe 1 đến 3 người chơi: mở bàn hoặc ngồi vào ghế với phí vào bàn bằng SOL, và phe thắng đủ số ván sẽ nhận pot. Ai cũng có thể xem.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat tại các bàn trực tiếp, mỗi cửa từ 1 đến 4 ghế: trả phí vào bàn bằng SOL để ngồi cửa Con hoặc cửa Cái, một slot mà không ai biết trước được sẽ chia bài, và cửa thắng chia nhau quỹ thưởng. Ai cũng có thể xem.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Cờ vua với đội quân được chia, một người chơi đấu với một người chơi: mỗi bên một vua, một đến ba hậu và một quân phụ ngẫu nhiên, có đồng hồ. Người thắng nhận cả hai khoản tiền tham gia.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'Mỗi phút một lượt quay số trên bánh xe 100 số. Đặt mức cược tùy ý: mức cược cao nhất trên số gần số được quay ra nhất giành một nửa tiền cược của vòng, và phần còn lại, sau khi trừ phí nhà cái, góp vào quỹ thưởng tuần được trả vào cuối tuần.',
    },
    daily: {
      name: 'Xổ số hằng ngày',
      short: 'Hằng ngày',
      description: 'Mỗi ngày một lượt quay số sau nửa đêm UTC. Vé gần số được quay ra nhất sẽ thắng.',
    },
    hourly: {
      name: 'Xổ số hằng giờ',
      short: 'Hằng giờ',
      description: 'Mỗi giờ một lượt quay số, đúng đầu giờ (UTC). Vé gần số được quay ra nhất sẽ thắng.',
    },
    guess: {
      name: 'Đoán số',
      short: 'Đoán số',
      description:
        'Không có hạn chót. Các lượt đoán mới được kiểm tra sau mỗi vài giây cho đến khi một lượt tìm ra con số của vòng; sau đó một vòng mới bắt đầu.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Cho đến khi có người tìm ra',
    odds: 'Mỗi lần kiểm tra tìm ra con số với tỉ lệ bằng số lượt đoán mới chia cho {n} con số chưa được thử.',
    bought: 'Đã ghi nhận lượt đoán {number}. Nó sẽ được kiểm tra sau vài giây.',
    sealing: 'Đang niêm phong các lượt đoán mới nhất của vòng {day}',
    checkNow: 'Kiểm tra ngay',
    checkHint:
      'Một bot kiểm tra các lượt đoán mới sau mỗi vài giây. Ai cũng có thể chạy việc kiểm tra; việc này tốn phí mạng.',
    missed: 'Không phải con số: {numbers}',
    left: 'Con số là một trong {n} con số chưa được thử.',
    foundByYou: 'Bạn đã tìm ra! Con số là {number}',
    foundByOther: 'Một người chơi khác đã tìm ra con số',
    nextRound: 'Một vòng mới với con số mới đang mở bán.',
    perGuess: 'Mỗi lượt đoán: 1 trên {n} ở lần kiểm tra tới',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips and the weekly pot. */
  roulette: {
    placeBets: 'Mời đặt cược',
    noMoreBets: 'Ngừng đặt cược',
    spinning: 'Đang quay…',
    last: 'Lượt quay gần nhất',
    landed: 'Viên bi dừng ở số {number}',
    closestWins: 'Cược gần nhất: số {number}. Số cược cao nhất: {n}, mỗi cược nhận ◎{prize}',
    weeklyWon: 'Bao gồm ◎{amount} từ quỹ thưởng tuần',
    paid: 'Đã trả vào ví của bạn.',
    paying: 'Sẽ trả vào ví của bạn khi vòng được tất toán.',
    table: 'Bàn roulette, các số từ 0 đến {max}',
    free: 'Số {number}, chưa có cược',
    taken: 'Số {number}, mức cược cao nhất ◎{stake} của {who}',
    mine: 'Số {number}, ◎{stake} của bạn đang dẫn đầu',
    tied: 'Số {number}, ◎{stake} của bạn đang đồng dẫn đầu',
    outbid: 'Số {number}, ◎{mine} của bạn đang xếp sau ◎{stake}',
    selected: 'Số {number}, ◎{stake} trong chip của bạn',
    tapHint: 'Chọn một chip, rồi chạm vào bàn.',
    hint: 'Chọn một chip, rồi chạm vào các số, một khu vực hoặc một màu: mỗi lần chạm thêm chip đó vào mọi số được bao phủ. Số có cược gần viên bi nhất, tính quanh bánh xe, sẽ thắng. Trên số đó, mức cược cao nhất nhận giải thưởng, và các mức cược cao nhất bằng nhau thì chia đều.',
    place: 'Đặt ◎{price}',
    minimum: 'Cược tối thiểu: ◎{price}',
    tooMany: 'Quá nhiều mức cược khác nhau: hãy dùng ít cỡ chip hơn',
    placing: 'Đang đặt ◎{amount} vào roulette',
    placed: '◎{amount} của bạn đã ở trên bàn.',
    clear: 'Xóa',
    undo: 'Hoàn tác',
    lost: 'Cược gần nhất: số {number}, không phải của bạn. Cơ hội của bạn là {chance}.',
    takes: 'Cược gần nhất: số {number}. {who} nhận ◎{prize}',
    repeat: 'Lặp lại cược trước',
    double: 'Gấp đôi',
    best: 'Vị trí tốt nhất',
    bestHint:
      'Đặt chip của bạn vào nơi nó thắng phần lớn nhất của bánh xe lúc này; các cược đến sau có thể thay đổi điều đó.',
    preview: 'Số {number}: cơ hội {chance}',
    territory:
      'Mỗi số được tô màu theo cược thắng nếu bóng dừng ở đó: vàng nếu là của bạn, ngà nếu là của người chơi khác.',
    watch: 'Xem vòng quay',
    chips: 'Chip',
    chip: 'Chip ◎{amount}',
    custom: 'Số tiền khác (SOL)',
    deposit: 'Bao gồm khoản đặt cọc ◎{rent} cho cược của bạn, được trả lại sau lượt quay số.',
    leading: 'Đang dẫn đầu',
    sharing: 'Đồng dẫn đầu',
    behind: 'Xếp sau',
    noBets: 'Phút này chưa có cược nào. Hãy là người đầu tiên.',
    connect: 'Kết nối ví để chơi. Các cược của bạn sẽ hiện ở đây.',
    yourNone: 'Các mức cược của bạn trong vòng này hiện ở đây, theo từng số.',
    numbers: '{n} số',
    outside: 'Cược ngoài',
    red: 'Đỏ',
    black: 'Đen',
    even: 'Chẵn',
    odd: 'Lẻ',
    recent: 'Các lượt quay gần đây',
    everyMinute: 'Mỗi phút',
    /** The weekly pot: it grows all week, and a weekend draw pays 90% of it. */
    stats: {
      tab: 'Vòng quay',
      title: 'Các lượt quay qua con số',
      from: 'Từ {n} lượt quay gần nhất',
      empty: 'Các con số sẽ hiện ở đây sau khi viên bi dừng vài lần.',
      hot: 'Số bi dừng nhiều nhất',
      hotNone: 'Chưa có số nào ra hai lần.',
      biggest: 'Thắng lớn nhất',
      at: '{round}, số {number}',
      fair: 'Mỗi lượt quay được rút riêng: các lượt trước không thay đổi lượt tiếp theo.',
    },
    weekly: {
      title: 'Quỹ thưởng tuần',
      grows:
        'Một nửa của mỗi vòng, sau khi trừ phí nhà cái, được đưa vào đây. Một lượt quay số vào thứ Bảy hoặc Chủ nhật (UTC) trả 90% quỹ.',
      opens: 'Cuối tuần bắt đầu sau',
      live: 'Vòng này: 1 trên {n} cơ hội trả thêm ◎{prize}',
      sure: 'Vòng cuối cùng của cuối tuần: những người thắng nhận thêm ◎{prize}',
      split: '90% cho những người thắng vòng đó · 10% ở lại cho tuần sau',
    },
  },

  cards: {
    card: '{rank} {suit}',
    down: 'Lá bài úp',
    ranks: {
      A: 'Át',
      K: 'Già',
      Q: 'Đầm',
      J: 'Bồi',
      T: 'Mười',
      '9': 'Chín',
      '8': 'Tám',
      '7': 'Bảy',
      '6': 'Sáu',
      '5': 'Năm',
      '4': 'Bốn',
      '3': 'Ba',
      '2': 'Hai',
    },
    suits: { s: 'bích', h: 'cơ', d: 'rô', c: 'chuồn' },
  },

  poker: {
    table: 'Bàn poker, Texas Hold’em',
    tag: 'Texas Hold’em · bàn giải đấu',
    intro:
      'Mở một bàn với điều kiện của riêng bạn, hoặc ngồi vào một bàn. Chip được mua bằng SOL; số chip bán ra chính là giải thưởng, được trả về ví của người thắng khi bàn kết thúc.',
    you: 'Bạn',
    dealer: 'Dealer',
    board: 'Bài chung',
    pot: 'Pot',
    fold: 'Bỏ bài',
    check: 'Xem bài',
    call: 'Theo {chips}',
    raise: 'Tố',
    raiseTo: 'Tố lên {chips}',
    betOf: 'Cược {chips}',
    allIn: 'Tất tay',
    allInFor: 'Tất tay, {chips}',
    min: 'Tối thiểu',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Số chip',
    sit: 'Ngồi',
    sitAt: 'Ngồi vào ghế {n}',
    empty: 'Ghế trống',
    folded: 'Đã bỏ bài',
    away: 'Vắng mặt',
    out: 'Bị loại',
    yourTurn: 'Lượt của bạn',
    theirTurn: 'Lượt của {name}',
    hand: 'Ván {n}',
    blinds: 'Blind {sb}/{bb}',
    blindsUp: 'Blind tăng gấp đôi sau {time}',
    lateEntry: 'Vào muộn: còn {time}',
    lateClosed: 'Đã hết thời gian vào muộn',
    waiting: 'Đang chờ người chơi: ván đầu tiên được chia khi có hai người ngồi.',
    starting: 'Ván đầu tiên sau {n} giây',
    nextHand: 'Ván tiếp theo sắp bắt đầu…',
    wins: '{name} thắng {chips}',
    winsWith: '{name} thắng {chips} với {hand}',
    hands: {
      high: 'mậu thầu',
      pair: 'một đôi',
      twoPair: 'hai đôi',
      trips: 'sám cô',
      straight: 'sảnh',
      flush: 'thùng',
      fullHouse: 'cù lũ',
      quads: 'tứ quý',
      straightFlush: 'thùng phá sảnh',
    },
    over: 'Bàn đã kết thúc',
    place: '{n}. {name}',
    paying: 'Giải thưởng đang được chuyển về ví của người thắng…',
    back: 'Tất cả các bàn',
    gone: 'Bàn này đã đóng, hoặc chưa từng được mở.',
    loading: 'Đang đọc bàn…',
    offline: 'Đang kết nối với bàn…',
    signIn: 'Đăng nhập để chơi',
    signInHint: 'Đăng nhập bằng ví để bàn biết ghế này là của bạn.',
    leave: 'Rời bàn và lấy lại buy-in',
    cancel: 'Đóng bàn',
    moreChips: 'Mua thêm chip',
    rules:
      'Máy chủ của trang xào bài và chia bài: không lá bài nào nằm trên chuỗi. Tài khoản của bàn giữ mọi khoản buy-in và trả thưởng cho các thứ hạng mà máy chủ báo cáo; một bàn chưa được tất toán sau một ngày kể từ khi bắt đầu sẽ hoàn lại toàn bộ mọi khoản buy-in.',
    connect: 'Kết nối ví để chơi. Ai cũng có thể xem.',
    notSetUp: 'Poker chưa mở trên mạng này.',
    paused: 'Việc mở bàn mới và buy-in đang tạm dừng.',
    lobby: {
      title: 'Các bàn',
      empty: 'Chưa có bàn nào. Hãy mở bàn đầu tiên.',
      open: 'Mở bàn',
      players: '{n}/{seats} người chơi',
      buyIn: '◎{min} – ◎{max}',
      buyInOne: '◎{min}',
      prize: 'Chip đã bán: ◎{pot}',
      by: 'do {name} mở',
      statusOpen: 'Đang mở',
      statusLate: 'Vào muộn',
      statusPlaying: 'Đang chơi',
      statusOver: 'Đã kết thúc',
    },
    terms: {
      title: 'Mở bàn',
      hint: 'Điều kiện của bạn được cố định khi bàn mở. Bạn trả tiền thuê tài khoản của bàn, và nhận lại khi bàn đóng.',
      seats: 'Số ghế',
      minBuy: 'Buy-in thấp nhất (SOL)',
      maxBuy: 'Buy-in cao nhất (SOL)',
      buyHint: 'Tối thiểu ◎{min}. Một chip là ◎0.0001.',
      smallBlind: 'Small blind (chip)',
      smallBlindHint: 'Big blind gấp đôi mức đó: {bb} chip.',
      level: 'Blind tăng gấp đôi sau mỗi (phút)',
      levelHint: '0 thì blind giữ nguyên.',
      late: 'Vào muộn (phút)',
      lateHint:
        'Sau ván đầu tiên, người chơi vẫn có thể ngồi vào hoặc mua thêm chip trong khoảng thời gian này. Sau đó, người chơi hết chip sẽ bị loại.',
      royalty: 'Hoa hồng của bạn',
      royaltyHint: '{percent}% số chip bán ra sẽ về ví của bạn khi bàn được trả thưởng. Tối đa 30%.',
      winners: 'Số thứ hạng được trả thưởng',
      share: 'Hạng {n} (%)',
      sum: 'Các phần phải có tổng bằng 100%, hạng nhất cao nhất.',
      tooSmall:
        'Với hai người chơi ở mức buy-in thấp nhất, giải cuối cùng sẽ quá nhỏ để trả. Hãy tăng buy-in hoặc trả thưởng cho ít hạng hơn.',
      blindTooBig: 'Big blind không được lớn hơn buy-in thấp nhất.',
      split: 'Trong số chip bán ra: {fee}% nhà cái, {royalty}% bạn, {prize}% giải thưởng.',
      submit: 'Mở bàn',
    },
    buy: {
      title: 'Mua chip',
      amount: 'Buy-in (SOL)',
      range: 'Từ ◎{min} đến ◎{max}.',
      gets: 'Bạn nhận {chips} chip.',
      split: 'Số chip bán ra chính là giải thưởng: {places}. Nhà cái giữ {fee}%, người tạo bàn {royalty}%.',
      placeShare: 'hạng {n} {percent}%',
      submit: 'Buy-in ◎{amount}',
      closed: 'Bàn này không còn bán chip nữa.',
    },
    chat: {
      title: 'Trò chuyện',
      viewers: 'Người xem',
      players: 'Người chơi',
      placeholder: 'Nói gì đó…',
      send: 'Gửi',
      empty: 'Chưa ai nói gì.',
      signIn: 'Đăng nhập để viết.',
      playersOnly: 'Chỉ người chơi tại bàn mới được viết ở đây.',
      page: 'Trang người chơi',
      mute: 'Tắt tiếng',
      unmute: 'Bật tiếng',
      report: 'Báo cáo dòng này',
      reported: 'Đã gửi báo cáo đến nhà vận hành.',
      reportFailed: 'Không gửi được báo cáo.',
      muted: 'Đã tắt tiếng',
    },
    history: {
      title: 'Các ván đã chơi',
      empty: 'Chưa có ván nào kết thúc.',
    },
    news: {
      sat: '{name} đã ngồi vào bàn',
      left: '{name} đã rời bàn',
      bust: '{name} bị loại',
      blinds: 'Blind hiện là {sb}/{bb}',
      over: 'Bàn đã kết thúc',
      paid: '{name} thắng ◎{amount}',
      youPaid: 'Bạn thắng ◎{amount}: tiền đã vào ví của bạn',
      yourTurn: 'Đến lượt bạn tại bàn poker',
    },
    tx: {
      opening: 'Đang mở bàn',
      opened: 'Bàn của bạn đã mở',
      buying: 'Đang mua chip',
      bought: 'Đã mua chip',
      leaving: 'Đang rời bàn',
      left: 'Bạn đã rời bàn, buy-in đã được trả lại',
      cancelling: 'Đang đóng bàn',
      cancelled: 'Đã đóng bàn, tiền thuê đã được trả lại',
    },
  },

  blackjack: {
    table: 'Bàn blackjack',
    tag: 'Bàn trực tiếp',
    intro:
      'Những bàn ai cũng có thể xem. Ngồi vào ghế trống với phí vào bàn, thách đấu một người chơi trong phòng, hoặc mở bàn của riêng bạn.',
    rules:
      'Máy chủ của trang xào bài và chia bài: không lá bài nào nằm trên chuỗi. Hai phe, mỗi phe 1 đến 3 người chơi, không có người chia bài, một bộ bài mới cho mỗi ván. Lần lượt rút bài hoặc dừng: phe có bài gần 21 nhất thắng ván đó, vượt quá 21 là bị loại, blackjack thắng mọi tổng 21 khác, và bài bằng điểm thì chơi lại. {s} giây cho mỗi lượt, hết giờ thì bạn dừng. Phe đầu tiên thắng đủ số ván của bàn sẽ nhận pot.',
    split:
      '{winners}% pot thuộc về phe thắng, chia đều, {creator}% cho người mở bàn và {house}% cho nhà cái. Bàn không được trả thưởng trong vòng một giờ sẽ hoàn lại mọi phí vào bàn.',
    you: 'Bạn',
    sideA: 'Phe A',
    sideB: 'Phe B',
    versus: '{a} đấu {b}',
    hand: 'Ván {n}',
    firstTo: 'Thắng {n} ván trước',
    pot: 'Pot ◎{sol}',
    entry: 'Phí vào ◎{sol}',
    stood: 'Đã dừng',
    bust: 'Quá 21',
    empty: 'Ghế trống',
    sit: 'Ngồi',
    sitAt: 'Ngồi vào ghế {n} với ◎{sol}',
    waiting: 'Đang chờ người chơi: {n} trên {seats}',
    starting: 'Đã đủ ghế: đang chia bài…',
    yourTurn: 'Lượt của bạn',
    theirTurn: 'Lượt của {name}',
    handWon: '{side} thắng ván này',
    push: 'Hòa: ván này được chơi lại',
    over: '{side} thắng bàn này',
    paying: 'Đang trả thưởng cho người thắng…',
    paid: '◎{sol} cho mỗi người thắng',
    hit: 'Rút bài',
    stand: 'Dừng',
    rematch: 'Tái đấu',
    back: 'Tất cả các bàn',
    gone: 'Bàn này không còn nữa',
    loading: 'Đang tải bàn…',
    offline: 'Đang kết nối với phòng…',
    signIn: 'Đăng nhập để chơi',
    signInHint: 'Ký bằng ví để bàn biết ghế này là của bạn. Không tốn gì cả.',
    connect: 'Kết nối ví để ngồi vào bàn',
    pickSeat: 'Chọn một ghế trống để chơi',
    watching: 'Bạn đang xem bàn này',
    leave: 'Rời bàn và lấy lại phí vào',
    cancel: 'Đóng bàn',
    notSetUp: 'Blackjack chưa mở trên mạng này.',
    paused: 'Các trò chơi đang tạm dừng: lúc này không thể mở bàn hay ngồi thêm vào bàn',
    lobby: {
      title: 'Các bàn',
      empty: 'Chưa có bàn nào mở. Hãy mở bàn đầu tiên.',
      open: 'Mở bàn',
      players: '{n}/{seats}',
      by: 'bởi {name}',
      statusOpen: 'Đang mở',
      statusPlaying: 'Đang chơi',
      statusOver: 'Đã xong',
    },
    floor: {
      title: 'Sảnh chơi',
      watch: 'Bàn của {name}',
    },
    people: {
      title: 'Trong phòng',
      empty: 'Chưa ai đăng nhập ở đây',
      signIn: 'Đăng nhập để được thấy ở đây',
      challenge: 'Thách đấu',
      invite: 'Mời',
    },
    open: {
      title: 'Mở bàn',
      challenge: 'Thách đấu {name}',
      hint: 'Bạn ngồi ghế đầu tiên và trả phí vào bàn cùng lúc. Trước ván đầu tiên, bạn có thể rời bàn và lấy lại.',
      entry: 'Phí vào bàn (SOL)',
      entryHint: 'Ít nhất ◎{min}. Ghế nào cũng trả mức này.',
      format: 'Người chơi',
      target: 'Số ván cần thắng',
      split:
        'Khi đủ ghế, pot là ◎{pot}: ◎{each} cho mỗi người thắng ở phe bạn, ◎{other} ở phe kia, ◎{creator} cho bạn vì mở bàn và ◎{house} cho nhà cái.',
      submit: 'Mở và ngồi với ◎{sol}',
    },
    invite: {
      toast: '{name} mời bạn vào một bàn: {format}, phí vào ◎{sol}',
      join: 'Xem bàn',
      sent: 'Đã gửi lời mời tới {name}',
    },
    news: {
      sat: '{name} đã ngồi vào bàn',
      left: '{name} đã rời bàn',
      youWon: 'Bạn thắng ◎{sol}',
      yourTurn: 'Đến lượt bạn ở bàn blackjack',
    },
    tx: {
      opening: 'Đang mở bàn',
      opened: 'Bàn đã mở, bạn đã ngồi',
      joining: 'Đang ngồi vào ghế',
      joined: 'Bạn đã ngồi vào bàn',
      leaving: 'Đang rời bàn',
      left: 'Bạn đã rời bàn, phí vào đã được hoàn lại',
      cancelling: 'Đang đóng bàn',
      cancelled: 'Bàn đã đóng, tiền thuê đã được hoàn lại',
    },
  },

  queens: {
    challenge: 'Thách đấu Queens',
    challenging: 'Thách đấu {player}: chọn mức cược và thời gian. Ván đấu chỉ chờ người này.',
    anyone: 'Chơi với bất kỳ ai',
    tag: 'Một chọi một',
    board: 'Bàn cờ Queens',
    light: 'sáng',
    dark: 'tối',
    squareEmpty: '{square}, trống',
    squarePiece: '{square}, {piece} bên {side}',
    squareTarget: '{square}, quân của bạn có thể đi tới đây',
    pieces: {
      king: 'vua',
      queen: 'hậu',
      rook: 'xe',
      bishop: 'tượng',
      knight: 'mã',
      pawn: 'tốt',
    },
    you: 'Bạn',
    winner: 'Người thắng',
    notSetUp: 'Queens chưa mở trên mạng này.',
    paused: 'Việc mở ván mới đang tạm dừng. Các ván đang chơi vẫn tiếp tục đến hết.',
    connect: 'Kết nối ví để chơi. Ai cũng có thể xem.',
    yours: 'Các ván của bạn',
    modes: 'Chọn tiền tham gia và đồng hồ',
    mode: '◎{amount} · {minutes} phút',
    minutes: 'Mỗi người {n} phút',
    someoneWaits: 'Có người chơi đang chờ',
    openOne: 'Mở một ván',
    fee: 'Người thắng nhận cả hai khoản tiền tham gia trừ {percent}% phí nhà cái. Hòa thì mỗi người được trả lại tiền tham gia, không mất phí.',
    live: 'Đang chơi',
    noLive: 'Hiện không có ván nào đang chơi.',
    recent: 'Vừa kết thúc',
    noRecent: 'Không có ván nào kết thúc trong một giờ qua.',
    howTitle: 'Cách chơi',
    how: {
      deal: 'Mỗi người chơi được chia một vua, một đến ba hậu và một quân phụ ngẫu nhiên: một mã, một xe, một tượng, một tốt hoặc không có gì. Các quân bắt đầu ở những ô ngẫu nhiên trên hai hàng của riêng mỗi người chơi, không quân nào bị tấn công.',
      moves:
        'Các quân đi như trong cờ vua. Không có nhập thành, không có bắt tốt qua đường và tốt không được đi hai ô. Tốt đến hàng cuối cùng sẽ thành hậu.',
      first: 'Ai đi trước được chọn ngẫu nhiên, và nước đi đầu tiên của ván không được chiếu.',
      win: 'Bạn thắng bằng chiếu hết, khi đồng hồ của người chơi kia hết giờ, hoặc khi họ xin thua.',
      draw: 'Ván hòa khi hết nước đi (hòa pat), khi không người chơi nào còn hậu, xe hay tốt, khi cả hai người chơi đồng ý, hoặc sau 600 nước đi. Đồng hồ hết giờ trước một người chơi không còn hậu, xe hay tốt cũng là hòa.',
      clock:
        'Mỗi người chơi có một, ba hoặc năm phút cho cả ván. Đồng hồ của bạn chạy khi đến lượt bạn. Đồng hồ đầu tiên bắt đầu chạy mười giây sau khi chia quân, và 0.8 giây đầu của mỗi nước đi không được tính.',
      pay: 'Cả hai người chơi đặt cùng một khoản tiền tham gia. Người thắng nhận cả hai khoản trừ phí nhà cái. Hòa thì mỗi người được trả lại tiền tham gia, không mất phí.',
      chain:
        'Chương trình trên Solana chia quân từ hash của một khối mà không ai biết khi người chơi thứ hai tham gia, kiểm tra từng nước đi và cả hai đồng hồ, rồi trả thưởng. Một ván ở lại trên chuỗi trong một giờ sau khi kết thúc.',
    },
    invited: 'Có lời thách đấu đang chờ bạn',
    waiting: 'Đang chờ người chơi…',
    dealing: 'Đang chia quân…',
    inPlay: 'Nước {n}',
    drawn: 'Hòa',
    wonBy: '{player} thắng ◎{amount}',
    reasons: {
      pending: 'Chưa kết thúc',
      checkmate: 'Chiếu hết',
      stalemate: 'Hết nước đi',
      material: 'Không ai còn chiếu hết được',
      agreed: 'Đồng ý hòa',
      time: 'Hết giờ',
      resigned: 'Xin thua',
      moveCap: 'Đã đạt giới hạn nước đi',
    },
    lobby: 'Tất cả các ván',
    view3d: 'Bàn cờ 3D',
    viewFlat: 'Bàn cờ phẳng',
    gone: 'Không có ván nào ở đây. Một ván đóng lại một giờ sau khi kết thúc, và ván bị hủy thì biến mất ngay.',
    stakes: 'Mỗi người ◎{amount} · ◎{pot} trong ván',
    startsIn: 'Đồng hồ chạy sau {n} giây',
    yourMove: 'Lượt của bạn',
    theirMove: 'Lượt của đối thủ',
    check: 'Chiếu',
    sending: 'Đang gửi nước đi của bạn…',
    styles: {
      label: 'Quân và bàn cờ',
      pieces: 'Quân cờ',
      board: 'Bàn cờ',
      marble: 'Đá cẩm thạch',
      casino: 'Sòng bài',
      simple: 'Đơn giản',
      wood: 'Gỗ',
      felt: 'Nỉ',
    },
    youWon: 'Bạn thắng ◎{amount}',
    youLost: 'Bạn thua ◎{amount}',
    cancel: 'Hủy và lấy lại tiền tham gia',
    join: 'Tham gia với ◎{amount}',
    offerDraw: 'Đề nghị hòa',
    acceptDraw: 'Chấp nhận hòa',
    drawOffered: 'Đã đề nghị hòa',
    drawOfferedYou: 'Người chơi kia đề nghị hòa. Đi một nước là từ chối.',
    resign: 'Xin thua',
    resignSure: 'Xin thua và thua ván này',
    rematch: 'Tái đấu',
    acceptRematch: 'Chấp nhận tái đấu',
    tx: {
      opening: 'Mở ván',
      opened: 'Ván đã mở. Đang chờ người chơi.',
      joining: 'Vào ván',
      joined: 'Bạn đã vào ván. Quân sẽ được chia trong vài giây.',
      moving: 'Nước đi',
      offering: 'Đề nghị hòa',
      resigning: 'Xin thua',
      cancelling: 'Hủy ván',
      lost: '{label}: chưa lên chuỗi. Hãy thử lại.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Bàn trực tiếp',
    table: 'Bàn baccarat',
    player: 'Con',
    banker: 'Cái',
    /** Beside a hand’s total, for screen readers. */
    total: 'Tổng {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Bài tự nhiên',
    you: 'Bạn',
    /** What a seat costs each hand. */
    entry: '◎{amount} mỗi ghế',
    pot: 'Quỹ thưởng ◎{amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Ván {n}/{of}',
    roundOpen: 'Ván {n}',
    /** A table’s creator. */
    by: 'Bàn của {name}',
    back: 'Tất cả các bàn',
    playerWins: 'Con thắng',
    bankerWins: 'Cái thắng',
    tie: 'Hòa',
    youWon: 'Bạn thắng ◎{amount}',
    youLost: 'Bạn thua ◎{amount}',
    push: 'Hòa: ◎{amount} của bạn đã được trả lại',
    waiting: 'Đang chờ người chơi',
    dealing: 'Các ghế đã trả tiền. Bài sẽ đến trong vài giây.',
    deal: 'Chia bài',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Chạm vào lá bài của bạn để lật',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Ngồi cửa {side} với ◎{amount}',
    freeSeat: 'Ghế trống',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Chia ngay',
    startHint: 'Bạn có thể chia bài khi mỗi cửa có một người chơi.',
    leave: 'Rời bàn',
    cancel: 'Kết thúc bàn',
    nextHand: 'Ngồi vào một ghế để mở ván tiếp theo.',
    over: 'Bàn này đã chơi hết các ván.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Cửa thắng chia nhau {prize}% quỹ thưởng, người tạo bàn nhận {royalty}% và nhà cái {fee}%. Hòa thì mọi phí vào bàn được trả lại.',
    rules:
      'Chính chương trình chia mỗi ván, từ hash của một slot Solana chưa đến khi việc chia bài được ấn định: không máy chủ nào thấy bài trước. Áp dụng luật rút bài thông thường của punto banco, và tay bài gần 9 hơn thắng.',
    loading: 'Đang tìm bàn…',
    offline: 'Chưa kết nối. Bàn sẽ trở lại khi có kết nối.',
    gone: 'Bàn này đã đóng.',
    connect: 'Kết nối ví để chơi.',
    notSetUp: 'Baccarat chưa mở trên mạng này.',
    paused: 'Việc mở bàn mới và nhận ghế đang tạm dừng.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Các bàn',
      empty: 'Chưa có bàn nào mở. Hãy mở bàn đầu tiên.',
      openOne: 'Mở bàn',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'đấu',
      open: 'Đang bán ghế',
      dealing: 'Đang chia bài',
      over: 'Đã chơi xong',
    },
    /** The form of a new table. */
    terms: {
      title: 'Mở bàn',
      entry: 'Phí vào bàn mỗi ghế (SOL)',
      minEntry: 'Tối thiểu ◎{amount}',
      format: 'Ghế: Con đấu Cái',
      playerSeats: 'Số ghế cửa Con',
      bankerSeats: 'Số ghế cửa Cái',
      rounds: 'Số ván',
      one: 'Một ván',
      many: 'Nhiều ván',
      noLimit: 'Không giới hạn',
      seat: 'Ghế của bạn',
      hostOnly: 'Chỉ làm chủ bàn',
      submit: 'Mở bàn',
      submitFor: 'Mở và ngồi với ◎{amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Trong phòng',
      empty: 'Chưa có ai đăng nhập.',
      invite: 'Mời',
      invited: 'Đã mời',
      signIn: 'Đăng nhập để mọi người thấy bạn ở đây.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} mời bạn vào một bàn',
      terms: '{player} đấu {banker}, ◎{amount} mỗi ghế',
      go: 'Xem bàn',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Các ván đã chơi',
      empty: 'Chưa có ván nào.',
    },
    phase: {
      seats: 'Ghế',
      deal: 'Chia bài',
      reveal: 'Lật bài',
      result: 'Kết quả',
    },
    tx: {
      opening: 'Mở bàn',
      opened: 'Bàn của bạn đã mở',
      joining: 'Nhận ghế',
      joined: 'Bạn đã ngồi vào bàn',
      leaving: 'Rời bàn',
      left: 'Phí vào bàn của bạn đã được trả lại',
      starting: 'Bắt đầu ván',
      started: 'Bài sẽ đến trong vài giây',
      cancelling: 'Kết thúc bàn',
      cancelled: 'Bàn đã kết thúc, phí vào bàn đã được trả lại',
      dealing: 'Chia bài',
      dealt: 'Bài đã lên bàn',
    },
  },

  player: {
    page: 'Người chơi',
    yourPage: 'Trang của bạn',
    noProfile: 'Ví này chưa có hồ sơ.',
    wins: 'Các vòng đã thắng',
    noWins: 'Chưa có lần thắng nào.',
    bets: 'Cược gần đây',
    noBets: 'Không có cược nào để hiển thị.',
    record: 'Thành tích',
    latest: 'Ván gần đây',
    outcome: { w: 'Thắng', l: 'Thua', d: 'Hòa' },
  },

  share: {
    label: 'Chia sẻ',
    copied: 'Đã sao chép liên kết',
  },

  leaderboard: {
    title: 'Bảng xếp hạng',
    description: 'Những người chơi thắng nhiều nhất trên S☉Lucky, tuần này và mọi thời điểm.',
    week: 'Tuần này',
    all: 'Mọi thời điểm',
    game: 'Trò chơi',
    allGames: 'Tất cả trò chơi',
    record: 'Thắng {w} · Thua {l} · Hòa {d}',
    empty: 'Chưa có ván nào được tính.',
    failed: 'Không tải được bảng xếp hạng. Hãy thử lại sau giây lát.',
    counts:
      'Tính các ván mà trang thấy kết thúc trên Solana: một vòng xổ số hoặc roulette tính người thắng, một bàn hoặc một trận Queens tính mọi người chơi. Tuần bắt đầu lúc 00:00 UTC thứ Hai.',
  },

  siteChat: {
    title: 'Trò chuyện',
    description: 'Mọi người trên trang đều đọc được; người chơi có hồ sơ có thể viết.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Vòng {round}',
    winnerTakes: 'Người thắng nhận ◎{prize}',
    lastDraw: 'Lần quay gần nhất',
    closesIn: 'Đóng sau',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Bạn chưa có vé trong vòng này. Chọn một số để có vé.',
    connect: 'Kết nối ví để chơi. Vé của bạn hiện ở đây.',
    missed: 'Trượt',
    won: 'Thắng',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Vòng {round} đã quay số',
    number: 'Số trúng thưởng',
    youWon: 'Bạn đã thắng ◎{amount}!',
    winner: 'Người thắng nhận ◎{amount}',
    see: 'Xem lần quay',
    close: 'Đóng',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Lịch sử',
    total: 'Tổng',
    games: 'vòng',
    spins: 'lượt quay',
    waiting: 'Đang chờ quay số',
    settle: 'Tất toán',
    settleDay: 'Tất toán {day}',
    anyone:
      'Ai cũng có thể đóng, quay số và trả thưởng một vòng đã kết thúc. Chỉ tốn phí mạng; giải thưởng luôn thuộc về người thắng.',
    rent: '{n} vé cũ đang giữ ◎{sol} tiền thuê',
    rentBets: '{n} cược cũ đang giữ ◎{sol} tiền thuê',
    rentHint: 'Đóng chúng để lấy lại số SOL đó. Vòng vẫn giữ kết quả của nó.',
    getBack: 'Lấy lại',
    winners: 'Người thắng',
    noWinners: 'Chưa có người thắng',
    firstDraw: 'Người thắng đầu tiên sẽ xuất hiện ở đây.',
    chart: 'Quỹ thưởng theo vòng',
    chartEmpty: 'Chưa có vòng nào kết thúc.',
    chartLabel: 'Quỹ thưởng của {n} vòng gần nhất; danh sách bên dưới có mọi giá trị.',
  },

  status: {
    open: 'Đang mở',
    toClose: 'Chờ đóng',
    toDraw: 'Chờ quay số',
    checking: 'Đang kiểm tra lượt đoán',
    unpaid: 'Đã quay, chưa trả',
    paid: 'Đã trả thưởng',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} thách đấu bạn chơi Queens',
    seeChallenge: 'Xem ván đấu',
    live: 'Trực tiếp',
    connecting: 'Đang kết nối',
    offline: 'Ngoại tuyến',
    atTable: '{n} người tại bàn',
    picking: '{n} người đang chọn',
    you: 'bạn',
    joined: 'đã vào',
    now: 'vừa xong',
    empty: 'Bàn đang mở. Vé tiếp theo sẽ hiện ở đây ngay khi nó lên chuỗi.',
    emptyBets: 'Đang nhận cược. Cược tiếp theo sẽ hiện ở đây ngay khi nó lên chuỗi.',
    joinedOne: 'Một người chơi mới đã vào bàn',
    joinedMany: '{n} người chơi mới đã vào bàn',
    hereNow: '{n} người đang ở đây',
    locked: '{who} đã chốt số {number}',
    lockedMany: '{who} đã chốt {n} số',
    potNow: 'Quỹ thưởng hiện là ◎{pot} với {n} vé',
    potBets: 'Quỹ thưởng hiện là ◎{pot} với {n} lượt cược',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} đã đăng nhập',
    signup: '{who} vừa tham gia S☉Lucky',
    won: '{who} đã thắng ◎{amount}',
    wonWith: '{game}, với số {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Xác nhận trong ví của bạn…',
    cancel: 'Hủy',
    otherWay: 'Thử cách khác',
    abandoned: 'Trang đã ngừng chờ ví của bạn. Nếu ví vẫn hiển thị yêu cầu, hãy từ chối trong ví.',
    done: '{label}: xong',
    cancelled: '{label}: đã hủy',
    failed: '{label} thất bại',
    view: 'Xem giao dịch',
    buying: 'Mua số {number}',
    bought: 'Số {number} là của bạn. Chúc may mắn!',
    repin: 'Ghim lại slot quay số cho {day}',
    closing: 'Đóng vòng {day}',
    drawing: 'Quay số vòng {day}',
    paying: 'Trả thưởng cho người thắng vòng {day}',
    paid: 'Đã trả ◎{amount} cho người thắng vòng {day}',
    settleFailed: 'Không thể tất toán vòng {day}',
    reclaiming: 'Hoàn trả tiền thuê vé',
    slowSlot: 'Cụm đang chậm đạt tới slot quay số. Hãy thử lại sau một phút.',
    noWinner: 'Không tìm thấy vé thắng.',
  },

  wallet: {
    connect: 'Kết nối ví',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Đề xuất',
    title: 'Kết nối ví',
    description: 'Mọi ví Solana hỗ trợ Wallet Standard đều dùng được.',
    none: 'Không tìm thấy ví Solana nào trong trình duyệt này. Hãy cài một ví, rồi tải lại trang:',
    phone: 'Trình duyệt trên điện thoại không có tiện ích ví. Hãy mở S☉Lucky trong ứng dụng ví của bạn để kết nối:',
    openIn: 'Mở trong {wallet}',
    getApp: 'Chưa có ứng dụng ví? Hãy cài một ứng dụng, rồi mở S☉Lucky trong đó:',
    failed: 'Không thể kết nối {wallet}',
    noAccount:
      '{wallet} không chia sẻ tài khoản Solana nào. Hãy thêm hoặc chọn một tài khoản Solana trong {wallet}, rồi kết nối lại.',
    copied: 'Đã sao chép địa chỉ',
    balance: 'Số dư',
    ticketsLeft: 'Còn đủ mua {n} vé',
    needMore: 'cần thêm SOL để chơi',
    numbers: 'Số của bạn trong vòng này',
    copy: 'Sao chép địa chỉ',
    explorer: 'Explorer',
    play: 'Chơi',
    disconnect: 'Ngắt kết nối',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Mời vào bàn',
      signin: 'Chào mừng bạn trở lại',
      edit: 'Hồ sơ của bạn',
    },
    body: 'Chọn một cái tên, một khuôn mặt và một lá cờ. Mọi người trên S☉Lucky sẽ thấy chúng khi bạn đăng nhập, đặt cược và thắng.',
    signinBody: 'Ký một tin nhắn bằng ví của bạn để đăng nhập với tên {name} trên thiết bị này.',
    name: 'Tên người dùng',
    namePlaceholder: 'lucky_pirate',
    nameHint: '3 đến 15 chữ cái, chữ số hoặc _',
    nameTaken: 'Đã có người dùng tên này.',
    reroll: 'Khuôn mặt mới',
    upload: 'Tải lên',
    badImage: 'Không dùng được ảnh này. Hãy thử ảnh khác.',
    flag: 'Lá cờ của bạn',
    adult: 'Tôi từ 18 tuổi trở lên',
    signNote:
      'Ví của bạn sẽ yêu cầu ký một tin nhắn: không có giao dịch, không mất phí. Nó giữ bạn đăng nhập trên thiết bị này trong 30 ngày.',
    join: 'Ký và tham gia',
    signIn: 'Đăng nhập',
    save: 'Lưu',
    later: 'Để sau',
    minting: 'Đang mint {name}',
    mintNote:
      'Trước tiên ví của bạn duyệt một giao dịch mint tên người dùng này cho ví trên Solana: bạn trả tiền thuê tài khoản và phí mạng.',
    failed: 'Chưa lưu được hồ sơ của bạn',
    /** In the wallet menu. */
    edit: 'Sửa hồ sơ',
    create: 'Tạo hồ sơ',
  },

  round: {
    title: 'Vòng {day}',
    back: 'Quay lại trò chơi',
    notDate:
      'Đây không phải là một vòng của trò chơi này. Vòng hằng ngày được đặt tên theo dạng YYYY-MM-DD, vòng hằng giờ theo dạng YYYY-MM-DDTHH, vòng roulette theo dạng YYYY-MM-DDTHH:MM, và vòng Đoán số theo số thứ tự của chúng.',
    pruned: 'Vòng này không còn trên chuỗi',
    prunedHint:
      'Tài khoản của một vòng roulette được đóng một giờ sau khi vòng kết thúc, và tiền thuê của nó được đưa vào quỹ thưởng tuần; một vòng không ai chơi thì chưa từng có tài khoản. Kết quả quay số của vòng vẫn còn trong lịch sử giao dịch của chương trình.',
    kicker: 'Vòng',
    nobody: 'Không ai chơi trong vòng này',
    beFirst: 'Hãy là người đầu tiên mua vé trong vòng này.',
    onlyExists: 'Một vòng chỉ tồn tại khi vé đầu tiên của nó được bán.',
    pot: 'Quỹ thưởng',
    usd: '{usd} theo giá hôm nay',
    winner: 'Người thắng',
    won: 'Thắng ◎{payout} · phí ◎{fee}',
    unpaid: 'Chưa trả thưởng',
    anyone: 'Ai cũng có thể hoàn tất vòng này. Chỉ tốn phí mạng.',
    settle: 'Tất toán vòng này',
    sold: 'Vé đã bán',
    price: 'Giá vé',
    minBet: 'Cược tối thiểu',
    fee: 'Phí nhà cái',
    slot: 'Slot đã ghim',
    check: 'Kiểm tra lượt quay số',
    formula: 'giá trị ngẫu nhiên = sha256(entropy ‖ hash của slot ‖ slot quay số ‖ địa chỉ vòng)',
    recompute: 'Tính lại trong trình duyệt của tôi',
    entropy: 'Entropy (mọi lượt mua, được băm theo thứ tự)',
    slotHash: 'Hash của slot {slot} (chương trình đọc từ sysvar SlotHashes)',
    randomness: 'Giá trị ngẫu nhiên',
    winning: 'Vé thắng',
    winningFormula: '8 byte đầu dưới dạng u64 mod {count} = {drawn}; vé gần nhất giữ số {number}',
    winningFormulaRoulette: '8 byte đầu dưới dạng u64 mod {count} = {drawn}; số có cược gần nhất là {number}',
    guessFormula:
      '8 byte đầu dưới dạng u64 mod {left} (số con số chưa được thử) = {r}, nhỏ hơn {batch} (số lượt đoán trong lần kiểm tra): lượt mua #{index} đã tìm ra con số',
    ok: 'Kết quả quay số khớp.',
    mismatch: 'Không khớp: kết quả đã lưu không khớp với đầu vào.',
    got: 'Trình duyệt của bạn tính ra {hash}… và số {number}.',
    tickets: 'Vé',
    ticketsHint: 'Vé đã được chủ sở hữu đóng sau khi trả thưởng sẽ không còn hiển thị ở đây; vòng vẫn giữ các số tổng.',
    noTickets: 'Vòng này không còn vé nào đang mở.',
    account: 'Tài khoản vòng {address} · {day}',
  },

  country: {
    private: 'Cướp biển',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Lỗi {code}',
    title: 'Ở đây không có may mắn',
    body: 'Mèo thần tài của chúng tôi vẫy mãi vẫy mãi, nhưng trang này chẳng bao giờ xuất hiện.',
    brokenTitle: 'Có gì đó bị hỏng',
    brokenBody: 'Mèo thần tài vừa làm rơi thứ gì đó khỏi bàn. Hãy thử lại sau giây lát.',
    home: 'Đưa tôi về trang chủ',
    retry: 'Thử lại',
    pet: 'Vuốt ve mèo thần tài',
    quips: {
      look: 'Meo? Tôi đã tìm dưới từng đồng xu. Chẳng có gì.',
      wheel: 'Số {code} còn chẳng có trên vòng quay. Nó chỉ đến 99.',
      wave: 'Tôi vẫy để gọi may mắn, không phải để tìm trang thất lạc.',
      fetch: 'Tôi sẽ tha nó về cho bạn, nhưng tôi chỉ tha xu thôi.',
      bag: 'Trong túi may mắn của tôi cũng không có.',
      again: 'Vuốt ve tôi lần nữa đi. Trang sẽ không quay lại, nhưng dễ chịu lắm.',
      jackpot: 'Trúng độc đắc! Tiếc là độc đắc vuốt ve. Trang vẫn biến mất.',
    },
  },

  errors: {
    rejected: 'Bạn đã hủy yêu cầu trong ví.',
    taken: 'Đã có người giữ số này trong vòng này. Hãy chọn số khác.',
    funds: 'Ví không đủ SOL.',
    noSol: 'Ví này chưa có SOL trên mạng này. Hãy nạp thêm rồi thử lại.',
    wrongCluster: 'Ví của bạn đã gửi giao dịch sang mạng khác. Hãy chuyển ví sang {network} rồi thử lại.',
    notSetUp: 'Trò chơi này chưa được thiết lập trên mạng này.',
    outdated: 'Ứng dụng đã cũ. Hãy tải lại trang rồi thử lại.',
    expired: 'Giao dịch đã hết hạn trước khi được xác nhận. Hãy kiểm tra hoạt động của ví trước khi thử lại.',
    walletFailed:
      'Ví của bạn báo “Unexpected error” và không ký. Hãy đóng cửa sổ ví, khóa rồi mở khóa ví hoặc khởi động lại tiện ích, rồi thử lại.',
    walletNetwork:
      'Hãy chắc chắn ví của bạn đang ở {network} (trong Phantom: Settings → Developer Settings → Testnet Mode), hoặc thử ví khác.',
    rateLimited: 'Endpoint RPC đang giới hạn số yêu cầu (HTTP 429). Hãy đợi một phút rồi thử lại.',
    rpcHttp: 'Endpoint RPC trả về lỗi HTTP {status}.',
    unknown: 'Đã xảy ra lỗi.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Chỉ quản trị viên mới có thể làm việc này.',
      invalidTicketPrice: 'Giá vé phải ít nhất là 0.002 SOL.',
      feeTooHigh: 'Phí vượt quá mức trần 20%.',
      invalidMaxNumber: 'Số lớn nhất phải lớn hơn không.',
      paused: 'Việc bán vé đang tạm dừng.',
      wrongRound: 'Chỉ có thể mua vé cho vòng đang mở bán.',
      numberOutOfRange: 'Số nằm ngoài phạm vi.',
      invalidCountry: 'Quốc gia phải là mã ISO 3166-1 alpha-2 viết hoa.',
      roundNotOpen: 'Vòng hiện không mở.',
      roundNotOver: 'Vòng chưa kết thúc.',
      roundAlreadyDrawn: 'Vòng đã được quay số.',
      drawStillPossible: 'Vẫn có thể quay số với slot đã ghim.',
      roundNotClosed: 'Vòng chưa được đóng.',
      targetSlotNotReached: 'Chưa đạt tới slot đã ghim.',
      randomnessUnavailable:
        'Chưa đọc được hash của slot đã ghim; hãy thử lại sau ít phút, hoặc đóng lại vòng khi slot đó đã hết hạn.',
      roundNotDrawn: 'Vòng chưa được quay số.',
      notWinningTicket: 'Đây không phải vé thắng.',
      roundNotSettled: 'Vòng chưa được tất toán.',
      overflow: 'Tràn số học.',
      priceChanged: 'Giá vé cao hơn mức giá bạn đã chấp nhận.',
      feeAlreadyCollected: 'Phí của vòng này đã được thu.',
      roundFull: 'Vòng này đã bán hết số vé mà nó có thể chứa.',
      nothingToCheck: 'Không có lượt đoán mới nào để kiểm tra.',
      batchSealed: 'Các lượt đoán mới nhất đang được kiểm tra; hãy thử lại sau vài giây.',
      invalidGame: 'Trò chơi không xác định.',
      ticketsMismatch: 'Cần một tài khoản vé cho mỗi số, và ít nhất một số.',
      wrongTicketAccount: 'Một tài khoản vé không khớp với số của nó.',
      allTaken: 'Mọi số đều đã có người chọn. Hãy chọn số khác.',
      notSessionKey: 'Khóa này không thể chi tiêu từ phiên mua nhanh này.',
      sessionExpired: 'Mua nhanh đã kết thúc. Hãy gia hạn hoặc tắt nó.',
      sessionBudgetLow: 'Mua nhanh không còn đủ tiền cho các vé này. Hãy nạp thêm, hoặc mua bằng ví của bạn.',
      invalidSessionExpiry: 'Mua nhanh phải kết thúc trong tương lai, trong vòng 30 ngày.',
      notPrunable: 'Chỉ có thể xóa các vòng roulette.',
      feeNotCollected: 'Phí của vòng này chưa được thu.',
      pruneTooEarly: 'Một vòng ở lại trên chuỗi trong một giờ sau khi kết thúc.',
      invalidBet: 'Một cược cần các số từ 0 đến 99 và một mức cược cho mỗi số.',
      betTooLow: 'Mức cược thấp hơn mức tối thiểu của bàn.',
      notWinningBet: 'Đây không phải là cược thắng.',
      betWon: 'Cược này đã thắng: nó được trả thưởng, không bị đóng.',
      stakeTooLow: 'Tiền cược thấp hơn mức tối thiểu của bàn.',
      tableNotOpen: 'Bàn này không còn mở.',
      seatTaken: 'Ghế này vừa có người ngồi. Hãy chọn ghế khác.',
      tableStarted: 'Bàn đã bắt đầu: các ghế đã đóng.',
      alreadySeated: 'Bạn đã ngồi ở bàn này rồi.',
      tableNotJoined: 'Bàn này không ở trạng thái chờ chia bài.',
      tableNotDealt: 'Bàn này chưa được chia bài.',
      ownTable: 'Bạn không thể tham gia bàn của chính mình.',
      tableChanged: 'Bàn đã thay đổi: tiền cược hoặc cửa không còn như bạn đã chấp nhận.',
      tableCloseTooEarly: 'Một bàn ở lại trên chuỗi trong một giờ sau khi chia bài.',
      invalidMode: 'Mức tiền tham gia hoặc đồng hồ đó không tồn tại.',
      matchNotWaiting: 'Ván này không còn chờ người chơi nữa.',
      matchExpired: 'Không ai giữ cho ván này tiếp tục chờ. Tiền tham gia được trả lại cho người chơi đã mở ván.',
      matchStillWaiting: 'Ván này vẫn đang chờ người chơi.',
      matchChanged: 'Ván đã thay đổi: tiền tham gia, phí hoặc đồng hồ không còn như bạn đã chấp nhận.',
      ownMatch: 'Bạn không thể chơi với chính mình.',
      notInvited: 'Ván này được giữ cho một người chơi khác.',
      matchNotDealing: 'Ván này không ở trạng thái chờ chia quân.',
      matchNotPlaying: 'Ván này không ở trạng thái đang chơi.',
      notInMatch: 'Bạn không chơi trong ván này.',
      notYourTurn: 'Chưa đến lượt bạn.',
      staleMove: 'Bàn cờ đã thay đổi trước khi nước đi này đến nơi.',
      illegalMove: 'Nước đi đó không hợp lệ.',
      outOfTime: 'Đồng hồ của bạn đã hết giờ.',
      clockRunning: 'Đồng hồ chưa hết giờ.',
      matchNotOver: 'Ván này chưa kết thúc.',
      matchNotSettled: 'Ván này chưa được trả thưởng.',
      matchCloseTooEarly: 'Một ván ở lại trên chuỗi trong một giờ sau khi kết thúc.',
    },
  },

  legal: {
    kicker: 'Pháp lý',
    updated: 'Cập nhật lần cuối: {date}',
    onThisPage: 'Trên trang này',
    others: 'Các văn bản pháp lý khác',
    translated: 'Trang này là bản dịch từ bản gốc tiếng Anh. Nếu có khác biệt, bản tiếng Anh được áp dụng.',
    readEnglish: 'Đọc bằng tiếng Anh',
    repository: 'kho mã nguồn',

    pages: {
      notice: {
        label: 'Thông tin pháp lý',
        description: 'Ai vận hành S☉Lucky, cách liên hệ với chúng tôi và các văn bản được áp dụng.',
      },
      terms: {
        label: 'Điều khoản dịch vụ',
        description: 'Các quy tắc khi sử dụng trang web và chơi, cùng những gì chương trình cam kết và không cam kết.',
      },
      privacy: {
        label: 'Chính sách quyền riêng tư',
        description:
          'Những gì công khai trên Solana, những gì máy chủ của chúng tôi thấy, và những gì chúng tôi không bao giờ thu thập.',
      },
      cookies: {
        label: 'Cookie và lưu trữ',
        description: 'Không cookie, không trình theo dõi: các thiết lập mà ứng dụng lưu trong trình duyệt của bạn.',
      },
      play: {
        label: 'Chơi có trách nhiệm',
        description: 'Tỉ lệ thắng hoạt động thế nào, và nơi tìm trợ giúp nếu việc chơi không còn vui.',
      },
    },

    notice: {
      description: 'Ai vận hành S☉Lucky, cách liên hệ với chúng tôi và các văn bản được áp dụng khi bạn sử dụng nó.',
      operator: {
        title: 'Ai vận hành S☉Lucky',
        body: 'S☉Lucky do {operator} phát triển và vận hành. Bạn có thể liên hệ với chúng tôi qua email {email} và tìm hiểu thêm về chúng tôi tại {site}.',
      },
      software: {
        title: 'Chương trình và trang web',
        intro: 'S☉Lucky gồm hai phần:',
        program:
          '{name}, một chương trình Solana bán vé, giữ quỹ thưởng của mỗi ngày và trả thưởng cho người thắng. Trang web này sử dụng chương trình tại {address} trên Solana {cluster}. Bất kỳ ai cũng có thể dùng trực tiếp chương trình mà không cần trang web này.',
        programName: 'Chương trình',
        site: '{name}, nơi hiển thị dữ liệu công khai của chương trình và giúp bạn gửi giao dịch từ chính ví của mình. Trang web không bao giờ giữ khóa hay SOL của bạn.',
        siteName: 'Trang web này',
      },
      documents: {
        title: 'Văn bản',
        intro: 'Sử dụng trang web nghĩa là chấp nhận các văn bản sau:',
      },
      security: {
        title: 'Báo cáo sự cố bảo mật',
        body: 'Vui lòng không mở issue công khai. Hãy gửi email đến {email} với tiêu đề {subject}, và không bao giờ thử nghiệm trên tiền của người chơi khác: hãy dùng devnet hoặc một validator cục bộ. Chính sách bảo mật, tệp {file} trong {repository}, giải thích những gì cần đưa vào báo cáo và những gì thuộc phạm vi.',
      },
      license: {
        title: 'Giấy phép mã nguồn mở',
        body: 'Chương trình, ứng dụng và các script vận hành là mã nguồn mở theo Giấy phép MIT ({file} trong {repository}), © {years} {operator}. Giấy phép áp dụng cho mã nguồn; {terms} áp dụng cho việc sử dụng trang web này.',
      },
    },

    terms: {
      description: 'Các quy tắc khi sử dụng S☉Lucky, cùng những gì chương trình của nó cam kết và không cam kết.',
      agreement: {
        title: 'Các điều khoản này',
        p1: 'Các điều khoản này áp dụng khi bạn sử dụng trang web và ứng dụng S☉Lucky do {operator} (“chúng tôi”) vận hành. Khi sử dụng, bạn chấp nhận các điều khoản này, cùng với {privacy} và trang {cookies}. Nếu bạn không chấp nhận, đừng sử dụng trang web.',
        p2: 'Bản thân trò chơi là một chương trình Solana: phần mềm mã nguồn mở chạy trên mạng Solana, không phải trên máy chủ của chúng tôi. Trang web là một cách để sử dụng nó; bất kỳ ai cũng có thể dùng trực tiếp chương trình.',
      },
      eligibility: {
        title: 'Ai có thể chơi',
        age: 'Bạn phải từ 18 tuổi trở lên.',
        legal:
          'Bạn chỉ được chơi ở nơi xổ số và trò chơi may rủi trực tuyến là hợp pháp đối với bạn. Việc kiểm tra điều đó là trách nhiệm của bạn; chúng tôi không kiểm tra bạn đang ở đâu.',
        own: 'Không chơi thay cho người khác, hoặc bằng SOL không phải của bạn.',
      },
      money: {
        title: 'SOL thử nghiệm và SOL thật',
        test: 'Trang web này chạy trên {cluster}. Vé được trả bằng SOL thử nghiệm, nhận miễn phí từ faucet và không có giá trị: không thể đổi thành tiền thật, và mọi thứ bạn thắng được bằng nó cũng vậy.',
        real: 'Trang web này chạy trên {cluster}. Vé được trả bằng SOL thật, và quỹ thưởng được trả bằng SOL thật.',
      },
      rounds: {
        title: 'Một vòng diễn ra thế nào',
        intro: 'Chương trình thực thi các quy tắc này; trang web chỉ hiển thị chúng:',
        day: 'S☉Lucky có bốn trò chơi. Trong roulette, mỗi phút UTC có một vòng; trong xổ số hằng ngày, mỗi ngày UTC có một vòng, từ 00:00 UTC đến nửa đêm tiếp theo; trong xổ số hằng giờ, mỗi giờ UTC có một vòng. Trong Đoán số, một vòng không có thời điểm kết thúc: nó kéo dài cho đến khi một lượt đoán tìm ra con số của vòng.',
        number:
          'Một vé là một con số, từ 0 đến số lớn nhất được đặt trong cấu hình của chương trình, hoặc từ 0 đến 99 trong roulette. Mỗi số chỉ thuộc về một vé trong mỗi vòng.',
        price:
          'Mỗi trò chơi có giá vé và phí nhà cái riêng. Chúng được sao chép, cùng với số lớn nhất, khi một vòng mở, và giữ nguyên trong suốt vòng đó. Phí không bao giờ được vượt quá 20% quỹ thưởng. Khi mua, bạn không bao giờ trả nhiều hơn mức giá đã được hiển thị cho bạn.',
        pot: 'Giá của mỗi vé được đưa vào quỹ thưởng của vòng, do chính tài khoản của vòng trên Solana nắm giữ. Trong các trò xổ số, một số ngẫu nhiên từ 0 đến số lớn nhất được quay ra và vé gần nó nhất sẽ thắng; nếu hòa, số nhỏ hơn thắng. Với roulette, người chơi đặt số tiền tùy chọn vào các số từ 0 đến 99, và nhiều người chơi có thể cược vào cùng một số; một số ngẫu nhiên từ 0 đến 99 được quay ra và số có cược gần nó nhất quanh bánh xe sẽ thắng, trên bánh xe đó 99 nằm cạnh 0; nếu hòa, số nằm trước số được quay ra thắng. Trên số thắng, mức cược cao nhất thắng, và các mức cược cao nhất bằng nhau chia đều giải thưởng. Trong Đoán số, các lượt đoán mới được kiểm tra theo từng lô: một lô chứa con số với tỉ lệ bằng số lượt đoán trong lô chia cho số con số chưa được thử, đúng bằng tỉ lệ đối với một con số được giấu từ khi vòng mở.',
        draw: 'Khi một vòng xổ số đã kết thúc, hoặc ngay khi có lượt đoán mới đang chờ kiểm tra, bất kỳ ai cũng có thể đóng vòng, quay số và trả thưởng. Chủ sở hữu vé thắng nhận 80% quỹ thưởng, phí nhà cái được chuyển vào kho bạc, và phần còn lại ở lại trong chương trình cho vòng tiếp theo của trò chơi được quay số. Với roulette, những người thắng nhận 50% tiền cược của vòng, phí nhà cái được chuyển vào kho bạc, và phần còn lại được đưa vào quỹ thưởng tuần của roulette, do chương trình nắm giữ. Vào các ngày thứ Bảy và Chủ nhật (UTC), mỗi lượt quay số roulette trúng quỹ thưởng tuần với một cơ hội trên số phút còn lại của cuối tuần, tính cả phút của vòng đó; những người thắng của vòng trúng quỹ còn nhận 90% quỹ thưởng tuần, và 10% ở lại trong quỹ.',
        rent: 'Tài khoản vé còn giữ một khoản đặt cọc tiền thuê nhỏ, bạn sẽ nhận lại khi đóng vé sau khi vòng của nó đã được trả thưởng. Vé đầu tiên của một vòng còn trả tiền thuê cho tài khoản của vòng, tài khoản này ở lại trên Solana làm hồ sơ công khai của vòng. Với roulette, tài khoản cược của người chơi giữ một khoản đặt cọc tiền thuê, được trả lại cho người chơi sau khi vòng được quay số; quỹ thưởng tuần trả tiền thuê tài khoản của vòng khi có đủ tiền (nếu không, người chơi đầu tiên của vòng trả khoản đó và không được hoàn lại), và khi vòng đã được trả thưởng, tài khoản của nó có thể được đóng một giờ sau khi vòng kết thúc, với tiền thuê được đưa vào quỹ thưởng tuần. Trong các trò xổ số, mỗi vé còn trả tiền thuê cho 4 byte mà con số của nó chiếm trong tài khoản đó, khoản này không được hoàn lại cho người mua.',
        queens:
          'Queens được chơi giữa hai người chơi, không theo vòng. Cả hai đặt cùng một khoản tiền tham gia, do tài khoản riêng của ván đấu trên Solana giữ. Chương trình chia cho mỗi người chơi một vua, một đến ba hậu và một quân phụ ngẫu nhiên từ hash của một khối mà không ai biết khi người chơi thứ hai tham gia, kiểm tra từng nước đi và cả hai đồng hồ, rồi trả thưởng: người thắng nhận cả hai khoản tiền tham gia trừ phí nhà cái, còn hòa thì mỗi người được trả lại tiền tham gia, không mất phí. Người chơi có đồng hồ hết giờ sẽ thua, trừ khi người chơi kia không còn hậu, xe hay tốt, khi đó là hòa. Ván không ai tham gia sẽ trả lại tiền tham gia cho người chơi đã mở ván.',
      },
      wallet: {
        title: 'Ví và giao dịch của bạn',
        own: 'Bạn chơi bằng ví của chính mình. Chúng tôi không bao giờ giữ khóa, SOL hay vé của bạn, và chúng tôi không thể di chuyển chúng.',
        sign: 'Bạn tự ký mọi giao dịch và tự trả phí mạng của Solana. Giao dịch đã được xác nhận là chung cuộc: chúng tôi không thể hủy, đảo ngược hay hoàn tiền.',
        public:
          'Con số của vé, địa chỉ của chủ sở hữu và lá cờ quốc gia bạn chọn cho vé sẽ công khai vĩnh viễn trên Solana. {privacy} giải thích điều đó có nghĩa là gì.',
        keys: 'Hãy giữ an toàn khóa ví của bạn. Không ai, kể cả chúng tôi, có thể khôi phục chúng cho bạn.',
      },
      operator: {
        title: 'Những gì bên vận hành có thể và không thể làm',
        intro: 'Cấu hình của chương trình có một quản trị viên, có thể:',
        price:
          'thay đổi giá vé (ít nhất ◎0.002) và phí nhà cái (tối đa 20%) của từng trò chơi, có hiệu lực từ vòng tiếp theo được mở của trò chơi đó;',
        pause:
          'tạm dừng và tiếp tục mở vòng mới. Việc tạm dừng chỉ ngăn mở vòng mới: một vòng đang bán vẫn tiếp tục bán đến khi kết thúc, và mọi vòng vẫn có thể được quay số và trả thưởng;',
        other: 'thay đổi kho bạc, số lớn nhất, và chính quản trị viên.',
        cannot:
          'Mã của chương trình không cho phép quản trị viên, hay bất kỳ ai khác, lấy quỹ thưởng của một vòng hoặc gửi nó đến bất kỳ đâu ngoài chủ sở hữu vé thắng, khoản phí của kho bạc và vòng tiếp theo của trò chơi, lấy nhiều hơn khoản phí, hoặc thu của người mua nhiều hơn mức giá đã được hiển thị cho họ.',
        upgrade:
          'Chương trình có thể nâng cấp: người nắm giữ quyền nâng cấp của nó có thể triển khai mã khác, vì vậy bạn đang tin tưởng họ cho đến khi chương trình được đặt thành bất biến hoặc được chuyển giao cho một ví đa chữ ký. Mã nguồn của mọi phiên bản đều công khai, và một chương trình đã triển khai có thể được đối chiếu với mã nguồn như mục “Verifiable builds” trong README giải thích.',
      },
      risks: {
        title: 'Rủi ro',
        intro: 'Khi chơi, bạn chấp nhận rằng:',
        bugs: 'phần mềm có thể có lỗi, kể cả chương trình, ứng dụng và ví của bạn, và một lỗi có thể khiến bạn mất vé hoặc SOL;',
        network:
          'Solana hoặc endpoint RPC mà trang web sử dụng có thể chậm, tắc nghẽn hoặc ngừng hoạt động, và một giao dịch có thể thất bại hoặc đến sau khi vòng đã đóng;',
        draw: 'việc quay số dùng hash của một slot Solana mà không ai biết khi một vòng đóng hoặc khi một lô lượt đoán được niêm phong. Người chơi không thể đoán trước nó, nhưng validator tạo ra slot đó có thể làm lệch kết quả, và người đóng một vòng có thể trì hoãn một lượt quay số bất lợi cho đến khi slot đó không còn đọc được. Đây không phải một oracle ngẫu nhiên có thể kiểm chứng;',
        site: 'trang web có thể không truy cập được vào bất cứ lúc nào. Chương trình, và vé của bạn, vẫn tiếp tục hoạt động mà không cần nó;',
        law: 'luật về xổ số và tài sản mã hóa khác nhau giữa các quốc gia và có thể thay đổi.',
      },
      use: {
        title: 'Sử dụng trang web một cách công bằng',
        body: 'Không tấn công hoặc làm quá tải trang web hay máy chủ của nó, cố lách các giới hạn của chúng, gây cản trở người chơi khác, hoặc dùng trang web để vi phạm pháp luật. Chúng tôi có thể chặn quyền truy cập của bất kỳ ai làm vậy.',
      },
      liability: {
        title: 'Không bảo đảm',
        body: 'Trang web và chương trình được cung cấp “nguyên trạng”, không có bất kỳ bảo đảm nào. Trong phạm vi pháp luật cho phép, chúng tôi không chịu trách nhiệm cho bất kỳ tổn thất nào phát sinh từ việc sử dụng chúng, bao gồm mất vé, giao dịch thất bại hoặc chậm trễ, lỗi phần mềm, sự cố mạng, hoặc một lượt quay số mà bạn cho là không công bằng. Không điều gì trong các điều khoản này giới hạn một trách nhiệm mà pháp luật không cho phép chúng tôi giới hạn.',
      },
      openSource: {
        title: 'Mã nguồn mở',
        body: 'Chương trình, ứng dụng và các script vận hành là mã nguồn mở theo Giấy phép MIT: xem {repository}. Giấy phép đó áp dụng cho mã nguồn; các điều khoản này áp dụng cho việc sử dụng trang web này.',
      },
      changes: {
        title: 'Thay đổi',
        body: 'Chúng tôi có thể cập nhật các điều khoản này. Ngày ở đầu trang cho biết lần thay đổi gần nhất, và phiên bản hiển thị ở đây được áp dụng từ ngày đó.',
      },
      contact: {
        title: 'Liên hệ',
        body: 'Câu hỏi về các điều khoản này: {email}.',
      },
    },

    privacy: {
      description:
        'Những gì công khai trên Solana, những gì máy chủ của chúng tôi thấy, và những gì chúng tôi không bao giờ thu thập.',
      summary: {
        title: 'Tóm tắt',
        account: 'Không có tài khoản, email hay đăng ký. Bạn chơi bằng một ví.',
        cookies: 'Trang web không đặt cookie và không tải công cụ phân tích, quảng cáo hay trình theo dõi nào.',
        database: 'Chúng tôi chỉ lưu những gì trang này liệt kê, và không bán hay chia sẻ dữ liệu về bạn.',
        public: 'Vé của bạn công khai trên Solana, theo thiết kế: đó là điều cho phép bất kỳ ai kiểm tra trò chơi.',
        controller: '{operator} vận hành trang web và chịu trách nhiệm về dữ liệu mà trang web xử lý.',
      },
      onChain: {
        title: 'Những gì công khai trên Solana',
        intro: 'Khi bạn mua vé, giao dịch và tài khoản của vé ghi lại công khai:',
        address: 'địa chỉ ví của bạn, và các giao dịch mà ví đó ký;',
        number: 'con số bạn chọn, vòng và thời điểm mua;',
        flag: 'lá cờ quốc gia bạn chọn cho vé, hoặc không có cờ nếu bạn giữ cờ Cướp biển 🏴‍☠️.',
        ledger:
          'Khi một vòng được quay số, tài khoản của vòng còn ghi lại địa chỉ người thắng, con số thắng và lá cờ của nó, cùng số tiền thưởng. Solana là một sổ cái công khai: ai cũng có thể đọc dữ liệu này, nhiều người lưu bản sao của nó, và nó ở đó vĩnh viễn. Đóng một vé sẽ xóa tài khoản của vé và hoàn lại tiền thuê, nhưng các giao dịch đã tạo và đóng vé vẫn còn trong sổ cái. Cả chúng tôi lẫn bất kỳ ai khác đều không thể thay đổi hay xóa nó.',
        link: 'Địa chỉ ví không phải là tên của bạn, nhưng có thể được liên kết với bạn, chẳng hạn qua một sàn giao dịch bạn đã dùng. Hãy dùng một ví riêng nếu bạn muốn tách việc chơi khỏi các hoạt động khác của mình.',
      },
      servers: {
        title: 'Những gì máy chủ của chúng tôi thấy',
        visit: 'Mỗi lượt truy cập',
        visitBody:
          'Trang web được lưu trữ trên Cloudflare. Như mọi trang web, nó nhận địa chỉ IP, user agent của trình duyệt và các trang bạn yêu cầu, để phân phối các trang đó và bảo vệ trang web khỏi bị lạm dụng. Cloudflare lưu nhật ký vận hành trong một thời gian giới hạn theo {policy}. Chúng tôi chỉ dùng chúng để vận hành và sửa lỗi trang web.',
        policy: 'chính sách quyền riêng tư của chính họ',
        live: 'Bàn trực tiếp',
        liveBody:
          'Khi trang web đang mở, trình duyệt của bạn giữ một kết nối tới máy chủ của chúng tôi để mọi người thấy ai đang ở đó và chuyện gì đang diễn ra. Mọi người trên trang thấy một id ngẫu nhiên chỉ dành cho kết nối đó, lá cờ bạn chọn (🏴‍☠️ nếu bạn giữ cờ Cướp biển), việc bạn có đang nhập một con số hay không, không bao giờ là chính con số đó, và việc bạn vừa mua vé trong một trò chơi. Khi bạn mua, trang của bạn cũng gửi vòng và các số của bạn: máy chủ của chúng tôi đọc những vé đó trên Solana và cho mọi người thấy tên và ảnh hồ sơ của bạn, hoặc địa chỉ ví rút gọn nếu bạn không có hồ sơ, cùng các số của bạn và quỹ thưởng. Các giải thưởng do máy chủ của chúng tôi trả cũng được hiển thị theo cách đó. Nếu bạn đã đăng nhập, mọi người cũng thấy tên và ảnh của bạn khi bạn vào. Không có gì về kết nối được lưu trữ hay giữ lại sau khi nó đóng.',
        profile: 'Hồ sơ của bạn',
        profileBody:
          'Nếu bạn tạo hồ sơ, máy chủ của chúng tôi lưu nó theo địa chỉ ví của bạn: tên người dùng, lá cờ, ảnh của bạn (ảnh được tạo tự động, hoặc ảnh bạn tải lên, thu nhỏ còn 64 pixel), và thời điểm bạn xác nhận mình từ 18 tuổi trở lên. Hồ sơ là công khai: ai cũng có thể tra cứu nó theo địa chỉ của bạn, và mọi người trên trang đều thấy nó bên cạnh các lượt cược và chiến thắng của bạn. Để đăng nhập, ví của bạn ký một tin nhắn ghi tên trang web này, địa chỉ của bạn, xác nhận 18+ của bạn và thời hạn hết hiệu lực sau 30 ngày. Trình duyệt của bạn giữ chữ ký đó và gửi nó khi bạn truy cập; máy chủ của chúng tôi kiểm tra nó và không lưu lại. Bạn có thể thay đổi hồ sơ bất cứ lúc nào; để yêu cầu xóa, hãy gửi email đến {email}.',
        leaderboard: 'Bảng xếp hạng',
        leaderboardBody:
          'Máy chủ của chúng tôi đếm, theo địa chỉ ví, các ván mà nó thấy kết thúc trên Solana: số lần thắng, thua, hòa và số tiền mỗi lần thắng được trả, tính tổng, trong tuần này và theo từng trò chơi, cùng 50 ván gần nhất của mỗi ví. Một vòng xổ số hoặc roulette chỉ tính người thắng; một bàn hoặc một trận Queens tính mọi người chơi. Tất cả đến từ dữ liệu công khai của Solana và cũng công khai, trên bảng xếp hạng và trang của từng người chơi. Để xóa thành tích của bạn, hãy gửi email tới {email}.',
        chat: 'Trò chuyện',
        chatBody:
          'Nếu bạn viết trong khung trò chuyện của một bàn hoặc của trang, máy chủ của chúng tôi lưu dòng đó cùng địa chỉ ví và thời gian, trong 50 dòng gần nhất của khung đó, và mọi người trên trang đều thấy nó cùng tên hồ sơ và ảnh của bạn. Nhà vận hành có thể xóa dòng và cấm một ví vi phạm quy định: ví bị cấm không thể viết, mời ai hay đổi hồ sơ nữa, và các dòng của ví đó bị gỡ khỏi khung trò chuyện của trang.',
        reportBody:
          'Nếu bạn báo cáo một dòng trò chuyện, máy chủ của chúng tôi lưu địa chỉ ví của bạn cùng dòng đó, địa chỉ người viết và thời gian, trong 200 báo cáo gần nhất, để nhà vận hành đọc.',
        price: 'Giá SOL',
        priceBody:
          'Để hiển thị quỹ thưởng bằng đô la, máy chủ của chúng tôi lấy giá SOL từ Coinbase, hoặc từ CoinGecko nếu Coinbase không phản hồi, và lưu vào bộ nhớ đệm trong một phút. Các yêu cầu này xuất phát từ máy chủ của chúng tôi và không mang thông tin gì về bạn.',
        push: 'Thông báo kết quả quay số',
        pushBody:
          'Nếu bạn bật thông báo cho một trò chơi, trình duyệt sẽ đưa cho máy chủ của chúng tôi một đăng ký push: một địa chỉ tại dịch vụ push của trình duyệt (do Google, Mozilla, Apple hoặc Microsoft vận hành, tùy trình duyệt) và các khóa để mã hóa tin nhắn gửi đến đó. Chúng tôi lưu nó cùng ngôn ngữ của bạn và các trò chơi bạn chọn, ngoài ra không gì khác: không địa chỉ ví, không địa chỉ IP. Khi có người thắng một vòng của một trong các trò chơi đó, máy chủ của chúng tôi gửi kết quả, đã mã hóa, qua dịch vụ push ấy, và dịch vụ sẽ chuyển nó đến trình duyệt của bạn theo chính sách riêng của mình. Tắt thông báo sẽ xóa đăng ký, và chúng tôi cũng xóa nó khi dịch vụ push cho biết đăng ký không còn tồn tại.',
        pushTablesBody:
          'Nếu bạn bật thêm thông báo về bàn và ván đấu của mình, việc này cần đăng nhập, chúng tôi cũng lưu đăng ký đó theo địa chỉ ví của bạn để bàn và ván đấu có thể báo cho bạn: lượt của bạn, bàn bắt đầu, giải thưởng đã trả, lời mời hoặc lời thách đấu. Tắt đi thì địa chỉ bị xóa.',
      },
      thirdParties: {
        title: 'Các dịch vụ trình duyệt của bạn sử dụng',
        rpc: '{name}, nơi ứng dụng đọc dữ liệu trò chơi và gửi giao dịch của bạn qua đó: {endpoint}. Nó nhận địa chỉ IP của bạn và các tài khoản mà ứng dụng tra cứu, bao gồm tài khoản ví của bạn khi bạn đã kết nối, theo chính sách của bên vận hành nó.',
        rpcName: 'Một endpoint RPC của Solana',
        rpcHost: '{host} trên trang web này',
        rpcPublic: 'endpoint công khai của Solana cho {cluster}',
        wallet:
          '{name}, chẳng hạn Solflare, Phantom hoặc Backpack, là phần mềm của nhà phát triển riêng, với chính sách riêng. Trang web chỉ yêu cầu ví kết nối và ký các giao dịch bạn chấp thuận.',
        walletName: 'Ví của bạn',
        links:
          '{name}: Solana Explorer, faucet của Solana, GitHub và các tài khoản mạng xã hội của chúng tôi là những trang web khác, với chính sách riêng.',
        linksName: 'Các liên kết bạn mở',
        own: 'Phông chữ, âm thanh và hình ảnh đến từ chính tên miền của chúng tôi, nên việc tải trang web không liên hệ với bất kỳ ai khác.',
      },
      browser: {
        title: 'Những gì lưu lại trong trình duyệt của bạn',
        body: 'Ứng dụng lưu một vài thiết lập trong bộ nhớ cục bộ của trình duyệt: giao diện, ví dùng gần nhất, phiên đăng nhập, lựa chọn quốc gia, thiết lập âm thanh, ngôn ngữ của bạn, giao diện bàn cờ Queens và những người chơi bạn đã tắt tiếng. Trang {cookies} liệt kê chúng.',
        cache:
          'Để mở được khi không có kết nối, ứng dụng còn lưu bản sao của các trang bạn truy cập và các tệp của chính nó trong bộ nhớ đệm của trình duyệt. Mỗi phiên bản mới của trang sẽ thay thế chúng.',
      },
      purposes: {
        title: 'Vì sao, và những gì chúng tôi không bao giờ làm',
        body: 'Chúng tôi chỉ xử lý dữ liệu nêu trên để hiển thị trang web, vận hành trò chơi mà bạn yêu cầu chơi, giữ an toàn cho trang web và khắc phục sự cố. Chúng tôi không theo dõi bạn, không lập hồ sơ quảng cáo, không hiển thị quảng cáo, không bán dữ liệu hay chia sẻ dữ liệu với nhà quảng cáo.',
      },
      rights: {
        title: 'Lựa chọn và quyền của bạn',
        flag: 'Bạn có thể chơi mà không có cờ quốc gia, dưới cờ Cướp biển 🏴‍☠️, và không cần hồ sơ.',
        clear: 'Bạn có thể xóa các thiết lập trong trình duyệt bất cứ lúc nào, và dùng ví mới bất cứ khi nào bạn muốn.',
        law: 'Tùy theo nơi bạn sống, bạn có thể có quyền truy cập, chỉnh sửa hoặc xóa dữ liệu cá nhân về bạn, hoặc phản đối cách dữ liệu đó được sử dụng. Hãy gửi email đến {email} và chúng tôi sẽ trả lời. Ngoài hồ sơ mà bạn có thể chọn tạo, chúng tôi gần như không nắm giữ gì về bạn, và chúng tôi không thể thay đổi hay xóa những gì nằm trên Solana.',
      },
      children: {
        title: 'Trẻ em',
        body: 'S☉Lucky dành cho người từ 18 tuổi trở lên. Chúng tôi không cố ý xử lý dữ liệu của bất kỳ ai nhỏ tuổi hơn.',
      },
      changes: {
        title: 'Thay đổi và liên hệ',
        body: 'Chúng tôi sẽ cập nhật trang này khi trang web thay đổi cách xử lý dữ liệu; ngày ở đầu trang cho biết lần thay đổi gần nhất. Câu hỏi: {email}.',
      },
    },

    cookies: {
      description:
        'Không cookie, không trình theo dõi: các thiết lập mà ứng dụng lưu trong trình duyệt của bạn, và cách xóa chúng.',
      none: {
        title: 'Không cookie',
        p1: 'S☉Lucky không đặt cookie, và không tải bất kỳ script phân tích, quảng cáo hay theo dõi nào. Chính sách bảo mật của trang web chỉ cho phép script từ chính tên miền của nó.',
        p2: 'Nhà cung cấp dịch vụ lưu trữ của chúng tôi, Cloudflare, có thể đặt các cookie bảo mật thực sự cần thiết, chẳng hạn {cookie}, khi tính năng chống bot của họ được bật. Cloudflare dùng chúng để phân biệt người với bot, như {list} của họ giải thích.',
        list: 'danh sách cookie',
      },
      storage: {
        title: 'Những gì ứng dụng lưu trong trình duyệt của bạn',
        intro:
          'Ứng dụng lưu một vài thiết lập trong bộ nhớ cục bộ của trình duyệt, để lần sau chúng vẫn còn đó. Chúng ở lại trên thiết bị của bạn, với hai ngoại lệ: lá cờ bạn chọn sẽ xuất hiện trên vé bạn mua và được hiển thị cho mọi người trên trang khi bạn ở đó, và phiên đăng nhập của bạn được gửi đến máy chủ của chúng tôi khi bạn truy cập, để máy chủ kiểm tra rằng nó là của bạn.',
        key: 'Khóa',
        holds: 'Nội dung lưu',
        saved: 'Thời điểm lưu',
        wallet: 'Tiện ích ví của bạn lưu dữ liệu riêng của nó, theo chính sách của nhà phát triển.',
        cache:
          'Để mở được khi không có kết nối, ứng dụng còn lưu bản sao của các trang bạn truy cập và các tệp của chính nó trong bộ nhớ đệm của trình duyệt; mỗi phiên bản mới của trang sẽ thay thế chúng. Nếu bạn bật thông báo kết quả quay số, trình duyệt cũng giữ đăng ký push cho đến khi bạn tắt. Xóa dữ liệu của trang này sẽ gỡ bỏ tất cả.',
      },
      keys: {
        theme: {
          holds: 'Giao diện sáng hoặc tối của bạn.',
          when: 'Khi bạn đổi giao diện.',
        },
        wallet: {
          holds: 'Tên của ví bạn kết nối gần nhất và địa chỉ của nó, để ứng dụng có thể kết nối lại.',
          when: 'Khi bạn kết nối ví; bị xóa khi bạn ngắt kết nối.',
        },
        session: {
          holds:
            'Phiên đăng nhập của bạn: tin nhắn mà ví của bạn đã ký, cùng địa chỉ của bạn và thời hạn của nó, để bạn được giữ đăng nhập trong 30 ngày.',
          when: 'Khi bạn đăng nhập hoặc tạo hồ sơ; bị xóa khi bạn ngắt kết nối ví.',
        },
        country: {
          holds: 'Lá cờ quốc gia bạn chọn cho vé, hoặc cờ Cướp biển 🏴‍☠️.',
          when: 'Khi bạn chọn một lá cờ.',
        },
        sound: {
          holds: 'Âm thanh đang bật hay tắt.',
          when: 'Khi bạn tắt hoặc bật âm thanh.',
        },
        lang: {
          holds: 'Ngôn ngữ bạn đã chọn, để ứng dụng không gợi ý ngôn ngữ khác cho bạn nữa.',
          when: 'Khi bạn chọn một ngôn ngữ, hoặc trả lời gợi ý đọc trang web bằng ngôn ngữ của bạn.',
        },
        queensLook: {
          holds: 'Bộ quân và bàn cờ bạn chọn cho bàn cờ 3D của Queens.',
          when: 'Khi bạn chọn chúng phía trên một ván Queens.',
        },
        muted: {
          holds: 'Những người chơi bạn đã tắt tiếng: các dòng trò chuyện và lời mời của họ bị ẩn trên thiết bị này.',
          when: 'Khi bạn tắt hoặc bật tiếng một người chơi trong khung trò chuyện.',
        },
      },
      clear: {
        title: 'Cách xóa',
        disconnect: 'Ngắt kết nối ví trong ứng dụng để xóa {key} và {session}.',
        site: 'Xóa dữ liệu của trang web này trong phần cài đặt trình duyệt để xóa tất cả.',
        private: 'Trong cửa sổ ẩn danh, chúng bị xóa khi bạn đóng cửa sổ.',
        reset: 'Xóa chúng chỉ đặt lại các thiết lập này; vé của bạn nằm trên Solana và vẫn là của bạn.',
      },
      banner: {
        title: 'Vì sao không có banner cookie',
        body: 'Không có gì ở đây theo dõi bạn, và mọi thiết lập ở trên chỉ tồn tại vì bạn đã đặt nó. Vì vậy không có gì để chấp nhận hay từ chối.',
      },
    },

    play: {
      description: 'Tỉ lệ thắng hoạt động thế nào, và nơi tìm trợ giúp nếu việc chơi không còn vui.',
      basics: {
        title: 'Trước khi chơi',
        age: 'S☉Lucky dành cho người từ 18 tuổi trở lên, ở nơi xổ số là hợp pháp.',
        test: 'Trang web này chạy trên Solana {cluster}: vé được trả bằng SOL thử nghiệm, miễn phí và không có giá trị. Đây là một cách tốt để xem trò chơi hoạt động thế nào mà không tốn gì.',
        real: 'Trang web này chạy trên Solana Mainnet: vé được trả bằng SOL thật.',
        fun: 'Chơi để giải trí, không bao giờ để kiếm tiền hay gỡ lại số tiền đã thua.',
      },
      odds: {
        title: 'Hiểu rõ tỉ lệ thắng',
        same: 'Trong các trò xổ số, vé gần một số ngẫu nhiên nhất sẽ thắng: cơ hội của bạn là phần của dải số nằm gần các số của bạn hơn số của bất kỳ ai khác. Với roulette, mức cược cao nhất trên số gần một số ngẫu nhiên nhất sẽ thắng: cơ hội của bạn là phần bánh xe gần nhất với những số mà mức cược của bạn là cao nhất, và một mức cược cao hơn của người chơi khác sẽ lấy mất số đó của bạn. Trong Đoán số, mỗi lần kiểm tra tìm ra con số với tỉ lệ bằng số lượt đoán mới chia cho số con số chưa được thử.',
        label: 'Không có số nào may mắn hơn số nào: số được quay ra có khả năng như nhau là bất kỳ số nào trong dải.',
        fee: 'Người thắng nhận 80% quỹ thưởng. Phí nhà cái, khoản phí mà chương trình giới hạn ở mức 20%, được trừ từ phần còn lại, và phần dư được chuyển sang vòng tiếp theo của trò chơi. Với roulette, những người thắng nhận 50% tiền cược của một vòng, và phần mà phí để lại từ nửa kia được đưa vào quỹ thưởng tuần, quỹ này được trả cho những người thắng của một vòng cuối tuần. Vì vậy, tính trên tất cả người chơi, vé và cược trả lại số tiền đã bỏ ra cho chúng trừ đi khoản phí đó: tính trung bình, một vé hoặc một cược mang lại ít hơn giá của nó.',
        nothing: 'Không có gì trên trang web thay đổi được tỉ lệ này.',
      },
      final: {
        title: 'Vé đã mua là không thể hủy',
        body: 'Vé không thể bị hủy hay hoàn tiền sau khi đã mua. Thứ duy nhất bạn nhận lại là khoản đặt cọc tiền thuê nhỏ của nó, bằng cách đóng vé sau khi vòng của nó đã được trả thưởng.',
      },
      habits: {
        title: 'Hãy giữ cho nó vui',
        budget: 'Quyết định trước bạn sẵn sàng thua bao nhiêu, và dừng lại khi đã hết.',
        chase: 'Đừng bao giờ cố gỡ lại khoản đã thua, và đừng bao giờ chơi bằng tiền đi vay hay tiền bạn cần dùng.',
        mood: 'Đừng chơi khi bạn đang buồn bực, mệt mỏi hoặc đã uống rượu bia.',
        breaks: 'Hãy nghỉ giải lao, và để việc chơi chỉ là một phần trong nhiều phần của cuộc sống.',
      },
      limits: {
        title: 'Tự đặt giới hạn cho mình',
        intro: 'S☉Lucky không có tài khoản, nên không thể đặt giới hạn hay loại trừ bạn. Bạn có thể tự đặt giới hạn:',
        wallet: 'Dùng một ví riêng chỉ chứa số tiền bạn sẵn sàng chi.',
        block:
          'Dùng công cụ chặn trang web hoặc tính năng kiểm soát của phụ huynh trên thiết bị để chặn trang web này.',
        trust: 'Nói với một người bạn tin tưởng, và nhờ họ giúp bạn giữ đúng giới hạn của mình.',
      },
      help: {
        title: 'Tìm trợ giúp',
        intro:
          'Nếu việc chơi không còn vui nữa, hoặc một người thân thiết với bạn lo lắng về điều đó, các tổ chức độc lập sau cung cấp trợ giúp miễn phí và bảo mật. Chúng tôi không liên kết với họ.',
        worldwide: 'Toàn cầu: các buổi gặp mặt và đầu mối liên hệ theo quốc gia.',
        us: 'Hoa Kỳ.',
        uk: 'Vương quốc Anh.',
        emergency: 'Nếu bạn hoặc người khác đang gặp nguy hiểm tức thời, hãy gọi số khẩn cấp tại địa phương.',
      },
    },
  },
};

export default vi;
