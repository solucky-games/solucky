/** Turkish: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const tr: Dict = {
  meta: {
    title: 'S☉Lucky: Solana’da piyango oyunları',
    description:
      'Her dakika ruleti çevirin, günlük ya da saatlik piyangoda bir sayı seçin veya gizli sayının peşine düşün. Piyangoları kazananlar havuzun %80’ini alır; rulet ise kasanın bankasından sabit oranlarla öder ve bir büyük ikramiyeyi büyütür. Her bilet, bahis, havuz ve çekiliş Solana’da yer alır ve herkes tarafından kontrol edilebilir.',
    ogImageAlt: 'S☉Lucky, Solana’da piyango oyunları',
  },

  nav: {
    play: 'Oyna',
    skip: 'İçeriğe geç',
    collapse: 'Menüyü daralt',
    expand: 'Menüyü genişlet',
  },

  lang: {
    label: 'Dil',
  },

  music: {
    label: 'Müzik çalar',
    play: 'Oynat',
    pause: 'Duraklat',
    next: 'Sonraki parça',
    previous: 'Önceki parça',
    volume: 'Ses düzeyi',
    seek: 'Parçadaki konum',
    credit: 'Müzik: {artist}, {license}',
  },
  settings: {
    label: 'Ayarlar',
    theme: 'Tema',
    light: 'Açık',
    dark: 'Koyu',
    mode: 'Mod',
    themes: {
      classic: 'Klasik',
      neon: 'Neon',
      jade: 'Yeşim',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'Çin',
      vegas: 'Vegas',
      pirate: 'Korsan',
      bitcoin: 'Bitcoin',
    },
    sound: 'Ses',
    back: 'Geri',
  },

  update: {
    title: 'Yeni bir sürüm hazır',
    hint: 'Hemen almak için yeniden yükleyin. Bir sonraki sayfa geçişinde kendiliğinden de yüklenir.',
    reload: 'Yeniden yükle',
  },

  install: {
    label: 'Uygulamayı yükle',
    ios: 'S☉Lucky’yi yüklemek için tarayıcınızın Paylaş menüsünü açın ve Ana Ekrana Ekle’yi seçin.',
  },

  push: {
    on: 'Bu oyunun bir turu kazanıldığında bana haber ver',
    off: 'Bu oyunun bildirimlerini kapat',
    enabled: 'Bildirimler açık',
    enabledHint: '{game}: Her tur kazanıldığında bir bildirim alacaksınız.',
    disabled: 'Bildirimler kapalı',
    blocked: 'Bu site için bildirimler engellenmiş. Tarayıcınızın ayarlarından izin verin, sonra yeniden deneyin.',
    failed: 'Bildirimler değiştirilemedi. Yeniden deneyin.',
    lottery: 'Tur {round}: {drawn} çekildi. En yakın bilet, {winning}, {prize} jeton kazanıyor.',
    guess: 'Tur {round}: Sayı {winning} idi. Onu bulan tahmin {prize} jeton kazanıyor.',
    tablesSignIn: 'Hangi masaların sizin olduğunu bilmemiz için önce cüzdanınızla giriş yapın.',
    turn: 'Sıra sizde.',
    start: 'Masanız başlıyor: İlk el dağıtılıyor.',
    won: 'Masa bitti: {prize} jeton kazandınız.',
    tablesOn: 'Masalarım ve maçlarım için bildir',
    tablesOff: 'Masalarım ve maçlarım için bildirimleri kapat',
    tablesEnabledHint:
      'Sıra size geldiğinde, masanız başladığında, kazandığınızda ve biri sizi davet ettiğinde ya da size meydan okuduğunda haber alırsınız.',
    invite: '{name} sizi masasına davet ediyor.',
    challenge: '{name} size bir maç için meydan okuyor.',
  },

  header: {
    beta: 'Beta',
    getSol: 'SOL alın',
    faucetTip: 'Solana faucet’ini adresiniz ve ◎{amount} doldurulmuş olarak açar',
  },

  network: {
    label: 'Ağ',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: jetonlar gerçek değeri olmayan test SOL ile alınır',
    mainHere: 'Solana Mainnet: jetonlar gerçek SOL ile alınır',
    goTest: 'Ücretsiz test SOL ile oynayın',
    goMain: 'Solana Mainnet’te gerçek SOL ile oynayın',
    soon: 'Yakında',
  },

  faucet: {
    request: 'Faucet üzerinden test SOL isteyin',
    requestHint: 'Adresiniz ve ◎{amount} zaten dolduruldu: doğrulamayı tamamlayın, ardından Confirm Airdrop’a basın.',
    airdropped: '◎1 airdrop edildi',
    airdroppedHint: 'Test SOL {cluster} ağına ulaştı. Artık bilet alabilirsiniz.',
    failed: 'Airdrop başarısız oldu',
    slow: 'Airdrop kabul edildi ancak bakiye henüz güncellenmedi. Birazdan sayfayı yenileyin.',
  },

  footer: {
    license: 'MIT Lisansı',
    program: '{cluster} üzerindeki program: {address}.',
    age: 'Yalnızca 18 yaş ve üzeri. Eğlence için ve yalnızca piyangoların yasal olduğu yerlerde oynayın.',
    legal: 'Yasal',
    languages: 'Diller',
    source: 'Kaynak kod',
    builtOn: '{solana} üzerinde geliştirildi',
    madeBy: '{nexow} tarafından yapıldı',
  },

  home: {
    lead: 'Her dakika dönen bir rulet, her gün bir çekiliş, her saat bir çekiliş ve bulunmayı bekleyen gizli bir sayı. Piyangoları kazananlar havuzun %80’ini alır, kalanı bir sonraki tura aktarılır; rulet ise kasanın bankasından sabit oranlarla öder ve bir büyük ikramiyeyi büyütür. Her jeton, her bilet ve her çekiliş Solana’da yer alır; orada herkes kontrol edebilir.',
    playNow: 'Hemen oynayın',
    howItWorks: 'Nasıl çalışır',

    how: {
      tag: 'Nasıl çalışır',
    },

    fairness: {
      tag: 'Adillik',
      title: 'Bize güvenmeyin. Kontrol edin.',
      description: 'S☉Lucky, paranızı tutan bir sunucu değil, bir Solana programıdır. Bu kuralları onun kodu uygular.',
      rules: {
        locked: {
          title: 'Havuz programda kilitli',
          description:
            'Yatırılan jetonlar turun havuzuna girer ve turun kendi hesabında sayılır. Program bu havuzdan yalnızca kazananlara paylarını (piyangolarda %80) öder, kasa payını alır ve kalanını oyunun bir sonraki turuna koyar. Rulette kasanın bankası bahisleri kabul eder ve kazanan her bahse kendi oranını öder; her bahsin %1’i de büyük ikramiyeye gider. Kimse bir havuzdan jeton çekemez.',
        },
        draw: {
          title: 'Kimsenin tahmin edemeyeceği bir çekiliş',
          description:
            'Her satın alma, turun entropisine karıştırılır. Bir tur bittiğinde, birkaç saniye sonrasındaki bir slotu sabitler; o ana kadar kimsenin bilmediği bu slotun hash’i, biletlerin karşılaştırılacağı sayıyı seçer.',
        },
        anyone: {
          title: 'Herkes çalıştırabilir',
          description:
            'Kapatma, çekiliş ve ödeme herkese açıktır. Operatör yarın ortadan kaybolsa bile herhangi bir oyuncu her turu yine de tamamlayabilir.',
        },
        browser: {
          title: 'Tarayıcınızda kontrol edilebilir',
          description:
            'Her tur sayfası çekilişi herkese açık verilerden yeniden hesaplar: entropi, slot hash’i, çekilen sayı ve en yakın bilet. Aynı girdiler, aynı kazanan.',
        },
        limits: {
          title: 'Kasaya kesin sınırlar',
          description:
            'Program her zaman kazanana bir piyango havuzunun %80’ini öder, kazanan her rulet bahsine kendi oranını öder ve kasa payını %20 ile sınırlar. Fiyat ve pay değişiklikleri yalnızca sonradan açılan turlarda geçerli olur ve bir alıcı, kendisine gösterilen fiyattan asla fazlasını ödemez.',
        },
        guessDraw: {
          title: 'Kimsenin tahmin edemeyeceği bir kontrol',
          description:
            'Her tahmin, turun entropisine karıştırılır. Yeni tahminlerin mühürlenmesi, birkaç saniye sonrasındaki bir slotu sabitler; o ana kadar kimsenin bilmediği bu slotun hash’i, tahminlerden birinin sayıyı bulup bulmadığına karar verir.',
        },
        guessBrowser: {
          title: 'Tarayıcınızda kontrol edilebilir',
          description:
            'Her tur sayfası, turu bitiren kontrolü herkese açık verilerden yeniden hesaplar: entropi, slot hash’i ve sayıyı bulan tahmin. Aynı girdiler, aynı kazanan.',
        },
        open: {
          title: 'Açık kaynak',
          description: 'Program, uygulama ve operatör betikleri herkese açıktır; her kural için testleri vardır.',
        },
      },
    },

    faq: {
      tag: 'SSS',
      title: 'Sorular',
      description: 'Hâlâ emin değil misiniz? Program, uygulama ve operatör betikleri açık kaynaktır.',
      readCode: 'Kodu okuyun',
      items: {
        what: {
          q: 'S☉Lucky nedir?',
          a: 'S☉Lucky, Nexow, Inc. tarafından geliştirilen ve Solana üzerinde çalışan dört piyango oyunudur: rulet, günlük piyango, saatlik piyango ve Sayıyı Tahmin Et. Her bilet, her bahis, her havuz ve her çekiliş açık kaynaklı bir Solana programının hesabıdır; bu yüzden herkes kontrol edebilir. Piyangolarda ve Sayıyı Tahmin Et oyununda kazanan, havuzun %80’ini alır; kasa payı kalandan düşülür, geriye kalan da oyunun bir sonraki turuna aktarılır. Rulette kasaya karşı oynarsınız: kasanın bankası kazanan her bahse küçük bir kasa avantajı düşülmüş sabit oranlar öder ve her bahsin bir kısmı bir büyük ikramiyeyi büyütür.',
        },
        roulette: {
          q: 'Rulet nasıl işler?',
          a: 'Her dakika (UTC) yeni bir tur açılır; çarkta 0 ile 99 arasındaki sayılar sırayla dizilidir ve 99, 0’ın yanındadır. Kasaya karşı oynarsınız: bir sayıya, bir bölüme ya da bir renge dilediğiniz kadar bahis koyun. Dakika bittikten birkaç saniye sonra top rastgele bir sayıda durur ve o sayıyı kapsayan her bahis, bahis tutarının 100 ile çarpılıp bahsin kapsadığı sayı adedine bölünmesiyle bulunan tutarı, %2’lik kasa avantajı düşülmüş olarak kazanır: tek bir sayıdaki bahsin 98 katı. Kazançları kasanın bankası öder ve ödeyemeyeceği bahisleri asla kabul etmez. Her bahsin %1’i büyük ikramiyeyi besler: kazanç ödeyen bir dönüşün onu vurma şansı 1.440’ta birdir; o zaman bu dönüşün kazanan bahisleri, kazançlarıyla orantılı olarak ikramiyenin %90’ını paylaşır. Tur bittikten bir saat sonra turun hesabı kapatılır.',
        },
        guess: {
          q: 'Sayıyı Tahmin Et nasıl işler?',
          a: 'Her tur, operatör dahil kimsenin bilmediği 0 ile {max} arasında bir sayı saklıyormuş gibi oynanır. Her tahmin, o turda henüz denenmemiş bir sayıya alınmış bir bilettir. Birkaç saniyede bir yeni tahminler mühürlenir ve kimsenin önceden bilemeyeceği bir slotun hash’iyle kontrol edilir. Biri tutarsa sahibi havuzun %80’ini kazanır ve hemen yeni bir tur başlar; tutmazsa bu sayılar elenir ve tur, süre sınırı olmadan devam eder.',
        },
        real: {
          q: 'Bu gerçek para mı?',
          a: 'Evet. Bu site Solana Mainnet üzerinde çalışır: jetonlar gerçek SOL ile satın alınır ve gerçek SOL karşılığında geri satılır. Oyunları önce ücretsiz test SOL ile denemek için ayarlar menüsünden test ağını seçin. Yalnızca kaybetmeyi göze alabileceğiniz parayla ve yalnızca çevrim içi piyangoların sizin için yasal olduğu yerlerde oynayın.',
          test: 'Hayır. Bu site Solana {cluster} üzerinde çalışır; burada SOL, faucet’ten ücretsiz alınan ve hiçbir değeri olmayan test parasıdır, böylece hiçbir şey harcamadan oyunları öğrenebilirsiniz. Aynı oyunlar Solana Mainnet üzerinde gerçek SOL ile çalışır: ayarlar menüsünden onu seçin.',
        },
        price: {
          q: 'Bir bilet ne kadar?',
          a: 'Her oyunun fiyatı zincir üstünde jeton olarak belirlenir ve o oyunun Oyna sayfasında gösterilir; rulette bu fiyat minimum bahistir ve bahislerinizi bunun üzerinde siz seçersiniz. Jetonları veznede SOL ile satın alırsınız: 100 jeton, Pyth’in SOL/USD fiyatıyla bir ABD doları değerindedir ve daha büyük sandıklar bonus jeton ekler; bonus jetonlar rulette ve piyangolarda oynanır ama satılamaz. Jetonları geri satmanın bedeli %10’dur. Oyunların açtığı hesapların kirasını vezne öder; ilk satın alımınız, jetonlarınızı tutan hesabın kirasını öder.',
        },
        odds: {
          q: 'Kazanma şansım nasıl hesaplanır?',
          a: 'Piyangolarda çekilen sayıya en yakın bilet kazanır; bu yüzden şansınız, sayı aralığının sizin sayılarınıza başkalarınınkinden daha yakın olan payıdır: diğer biletlerden uzak bir sayı bu aralığın daha büyük bir kısmını kapsar. Rulette top, her biri eşit olasılıklı 100 sayıdan birinde durur: n sayıyı kapsayan bir bahis 100’de n kez kazanır ve kasa avantajı düşülerek bahis tutarının 100 bölü n katını öder. Sayıyı Tahmin Et oyununda her kontrol, sayıyı yeni tahminlerin henüz denenmemiş sayılara oranı kadar bir olasılıkla bulur.',
        },
        draw: {
          q: 'Turun çekilişini kimse yapmazsa ne olur?',
          a: 'Küçük bir bot (crank), her piyango turunu bitişinden sonraki saniyeler içinde kapatır, çekilişini yapar ve ödemesini gerçekleştirir; yeni tahminleri de birkaç saniyede bir kontrol eder. Aynısını Oyna sayfasından herkes yapabilir. Sabitlenen slot okunamayacak kadar eskirse (yaklaşık üç dakika), yeni bir slot sabitlemek için tur yeniden kapatılabilir; program buna yalnızca eski slota artık erişilemeyeceği kanıtlanabildiğinde izin verir.',
        },
        country: {
          q: 'Ülkemi neden gösteriyorsunuz?',
          a: 'S☉Lucky her zaman her biletin yanında bir bayrak göstermiştir: profilinizde ya da satın almadan önce bir ülke seçene kadar 🏴‍☠️ korsan bayrağı. Bayrak, biletinizle birlikte zincir üstünde saklanır.',
        },
        validator: {
          q: 'Bir doğrulayıcı çekilişte hile yapabilir mi?',
          a: 'Oyuncular yapamaz: satışlar kapandığında kazanan hash henüz mevcut değildir. Sabitlenen slotu üreten doğrulayıcı ise o bloğa neyin gireceğini seçerek ya da bloğu atlayarak sonucu etkileyebilir. Çekiliş henüz doğrulanabilir bir rastgelelik oracle’ı kullanmıyor; bu sınırlar GitHub’daki README’de açıklanıyor.',
        },
      },
    },

    live: {
      drawIn: 'Çekilişe kalan',
      noDeadline: 'Süre sınırı yok',
    },

    split: {
      title: 'her havuzdan kazanana gider',
      rouletteTitle: 'her bahisten ortalamada kazanç olarak geri döner',
      lead: 'Program bunu, tur sonuçlandığında kazanan biletin sahibine jeton olarak yatırır. Kasa payı kalan {rest} içinden düşülür, geriye kalan da oyunun bir sonraki turuna aktarılır.',
      rouletteLead:
        'Her bahis, adil oranını, yani 100’ün kapsadığı sayı adedine bölümünü, {rest} kasa avantajı düşülmüş olarak, tur çekilir çekilmez kasanın bankasından öder. Bunun üstüne her bahsin %1’i büyük ikramiyeyi besler.',
      back: 'Geri ödenen',
      edge: 'Kasa avantajı',
      winner: 'Kazanan',
      fee: 'Kasa payı',
      carry: 'Sonraki tur',
    },

    winners: {
      tag: 'Kazananlar',
      title: 'Her kazanan zincir üstünde',
      description:
        'Bu oyunun en son sonuçlanan turları, doğrudan programın hesaplarından okunur. Her biri kendi tur sayfasına bağlanır; sonuç orada yeniden hesaplanabilir.',
      paid: 'Kazananlara ödenen',
      rounds: 'Sonuçlanan turlar',
      empty: 'Henüz sonuçlanan tur yok.',
      drawn: 'Çekilen: {number}',
      found: 'Sayı bulundu',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: 'Solana’da {game}',
    daily: {
      kicker: 'Günlük piyango · günde bir çekiliş',
      title: 'Bir sayı seçin.',
      titleEnd: 'Gece yarısı kazanın.',
      lead: 'Günde bir tur, UTC saatiyle 00:00’dan 24:00’e kadar. 0 ile {max} arasında herhangi bir sayı seçin: gece yarısının hemen ardından rastgele bir sayı çekilir ve ona en yakın bilet havuzun %80’ini kazanır. Kasa payı kalandan düşülür; geriye kalan da ertesi güne aktarılır.',
      how: {
        title: 'Dört adım, günde bir çekiliş',
        description:
          'Turlar UTC takvimini izler: yeni tur 00:00 UTC’de açılır ve bir sonraki gece yarısının hemen ardından çekilir.',
      },
      steps: {
        wallet: {
          title: 'Bir cüzdan bağlayın',
          description:
            'Solflare, Phantom, Backpack ya da Wallet Standard ile uyumlu herhangi bir cüzdan. Hesap yok, e-posta yok.',
          when: 'Her zaman',
        },
        number: {
          title: 'Sayınızı seçin',
          description:
            '0 ile {max} arasında herhangi bir sayı. Her sayı günde yalnızca bir bilete ait olabilir; bu yüzden çabuk olun.',
          when: 'UTC gece yarısına kadar',
        },
        pot: {
          title: 'Havuzun büyümesini izleyin',
          description:
            'Her bilet, fiyatını havuza ekler; havuz, turun Solana’daki kendi hesabında tutulur. Onu başka hiç kimse hareket ettiremez.',
          when: 'Gün boyu',
        },
        win: {
          title: 'UTC gece yarısı kazanın',
          description:
            'Rastgele bir sayı çekilir ve ona en yakın bilet havuzun %80’ini kazanır. Kasa payı kalandan düşülür; geriye kalan da ertesi güne aktarılır.',
          when: 'UTC gece yarısından hemen sonra',
        },
      },
      cta: {
        kicker: 'Her gün UTC gece yarısından sonra çekilir',
        title: 'Bugünkü havuz sizi bekliyor',
        description: 'Henüz kimsenin almadığı bir sayı seçin. Bol şans!',
      },
    },
    hourly: {
      kicker: 'Saatlik piyango · günde 24 çekiliş',
      title: 'Bir sayı seçin.',
      titleEnd: 'Saat başı kazanın.',
      lead: 'Her saat başı yeni bir tur (UTC). 0 ile {max} arasında herhangi bir sayı seçin: saat biter bitmez rastgele bir sayı çekilir ve ona en yakın bilet havuzun %80’ini kazanır. Kasa payı kalandan düşülür; geriye kalan da bir sonraki saate aktarılır.',
      how: {
        title: 'Dört adım, saatte bir çekiliş',
        description: 'Turlar UTC saatini izler: her saatin başında yeni bir tur açılır ve saat biter bitmez çekilir.',
      },
      steps: {
        wallet: {
          title: 'Bir cüzdan bağlayın',
          description:
            'Solflare, Phantom, Backpack ya da Wallet Standard ile uyumlu herhangi bir cüzdan. Hesap yok, e-posta yok.',
          when: 'Her zaman',
        },
        number: {
          title: 'Sayınızı seçin',
          description:
            '0 ile {max} arasında herhangi bir sayı. Her sayı saatte yalnızca bir bilete ait olabilir; bu yüzden çabuk olun.',
          when: 'Saat bitene kadar',
        },
        pot: {
          title: 'Havuzun büyümesini izleyin',
          description:
            'Her bilet, fiyatını havuza ekler; havuz, turun Solana’daki kendi hesabında tutulur. Onu başka hiç kimse hareket ettiremez.',
          when: 'Saat boyunca',
        },
        win: {
          title: 'Saat başı kazanın',
          description:
            'Rastgele bir sayı çekilir ve ona en yakın bilet havuzun %80’ini kazanır. Kasa payı kalandan düşülür; geriye kalan da bir sonraki saate aktarılır.',
          when: 'Saat biter bitmez',
        },
      },
      cta: {
        kicker: 'Her saat başı çekilir',
        title: 'Bu saatin havuzu sizi bekliyor',
        description: 'Bu saat henüz kimsenin almadığı bir sayı seçin. Bol şans!',
      },
    },
    guess: {
      kicker: 'Sayıyı Tahmin Et · süre sınırı yok',
      title: 'Sayıyı bulun.',
      titleEnd: 'Herkesten önce.',
      lead: 'Her tur, operatör dahil kimsenin bilmediği, 0 ile {max} arasında tek bir sayı saklıyormuş gibi oynanır. Her tahmin, o turda henüz kimsenin denemediği bir sayıya alınmış bir bilettir. Birkaç saniyede bir yeni tahminler kontrol edilir: sayıyı bulan tahmin havuzun %80’ini kazanır ve hemen yeni bir tur başlar.',
      how: {
        title: 'Dört adım, süre sınırı yok',
        description:
          'Bir tur, tahminlerden biri turun sayısını bulana kadar sürer. Ardından bulunacak yeni bir sayıyla bir sonraki tur açılır.',
      },
      steps: {
        wallet: {
          title: 'Bir cüzdan bağlayın',
          description:
            'Solflare, Phantom, Backpack ya da Wallet Standard ile uyumlu herhangi bir cüzdan. Hesap yok, e-posta yok.',
          when: 'Her zaman',
        },
        guess: {
          title: 'Bir tahmin yapın',
          description:
            '0 ile {max} arasında, o turda henüz kimsenin denemediği herhangi bir sayı. Her tahmin bir bilettir ve fiyatı havuza eklenir.',
          when: 'Her zaman',
        },
        check: {
          title: 'Saniyeler içinde kontrol edilir',
          description:
            'Birkaç saniyede bir yeni tahminler mühürlenir ve kimsenin önceden bilemeyeceği bir slotun hash’iyle kontrol edilir. Tutmayan bir tahmin, sayısını turdan çıkarır.',
          when: 'Birkaç saniyede bir',
        },
        win: {
          title: 'İlk siz bulun',
          description:
            'Sayıyı bulan tahmin havuzun %80’ini kazanır. Kasa payı kalandan düşülür, geriye kalan aktarılır ve hemen yeni bir tur başlar.',
          when: 'Bulunduğu anda',
        },
      },
      cta: {
        kicker: 'Birkaç saniyede bir kontrol edilir',
        title: 'Sayı hâlâ bulunmayı bekliyor',
        description: 'Henüz kimsenin denemediği bir sayı deneyin. Bol şans!',
      },
    },
    roulette: {
      kicker: 'Rulet · her dakika bir dönüş',
      title: 'Bir sayı seçin.',
      titleEnd: 'Her dakika kazanın.',
      lead: 'Her dakika yeni bir tur (UTC), 0 ile 99 arasındaki sayılardan oluşan bir çarkta. Sayılara, bölümlere ya da renklere kasaya karşı bahis koyun: dakika bittikten birkaç saniye sonra top rastgele bir sayıda durur ve kasanın bankası o sayıyı kapsayan her bahse kendi oranını öder; tek bir sayıdaki bahiste bu, bahsin 98 katına kadar çıkar. Her bahsin %1’i, kazançlı bir dönüşün vurabileceği bir büyük ikramiyeyi büyütür.',
      how: {
        title: 'Dört adım, dakikada bir dönüş',
        description:
          'Turlar UTC saatini izler: her dakikanın başında yeni bir tur açılır ve dakika bittikten birkaç saniye sonra çekilir.',
      },
      steps: {
        wallet: {
          title: 'Bir cüzdan bağlayın',
          description:
            'Solflare, Phantom, Backpack ya da Wallet Standard ile uyumlu herhangi bir cüzdan. Hesap yok, e-posta yok.',
          when: 'Her zaman',
        },
        number: {
          title: 'Sayılarınızı seçin',
          description:
            'Bir jeton seçin ve çarkın 0 ile 99 arasındaki sayılarına, bölümlerine ya da renklerine dokunun. Masa, her bahsin ne ödediğini gösterir.',
          when: 'Dakika bitene kadar',
        },
        pot: {
          title: 'Büyük ikramiye büyür',
          description:
            'Kasanın bankası her bahsi kabul eder ve ödeyebileceği tutarı ayırır. Her bahsin %1’i büyük ikramiyeyi besler.',
          when: 'Dakika boyunca',
        },
        win: {
          title: 'Çark durunca kazanın',
          description:
            'Top rastgele bir sayıda durur ve o sayıyı kapsayan her bahse kendi oranı ödenir. Kazanç ödeyen bir dönüşün büyük ikramiyeyi vurma şansı 1.440’ta 1’dir: o dönüşün kazanan bahisleri ikramiyenin %90’ını paylaşır.',
          when: 'Dakika bittikten saniyeler sonra',
        },
      },
      cta: {
        kicker: 'Her dakika döner',
        title: 'Çark birazdan yeniden dönecek',
        description: 'Dakika bitmeden bahislerinizi koyun. Bol şans!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Çekiliş',
    pot: 'Bugünkü havuz',
    potHour: 'Bu saatin havuzu',
    toDraw: 'çekilişe kalan · {day}',
    potMinute: 'Bu dakikanın havuzu',
    tickets: 'bugün {n} bilet | bugün {n} bilet',
    ticketsHour: 'bu saat {n} bilet | bu saat {n} bilet',
    ticketsMinute: 'bu dakika {n} bilet | bu dakika {n} bilet',
    guesses: 'bu turda {n} tahmin | bu turda {n} tahmin',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Biletler',
    bets: 'Bahisler',
    players: 'Oyuncular',
    countries: 'Ülkeler',
    ticket: 'Bilet',
    yourTickets: 'Biletleriniz',
    yourBets: 'Bahisleriniz',
    winChance: 'Kazanma şansı',
    chance: 'Şans',
    todaysPot: 'Havuz',
    waiting: 'Bekleyen',
    numbersLeft: 'Kalan sayılar',
    winners: 'Kazananlar',
    averagePot: 'Ortalama havuz',
    biggestPot: 'En büyük havuz',
  },

  countdown: {
    h: 'sa',
    m: 'dk',
    s: 'sn',
    left: '{time} kaldı',
  },

  play: {
    description:
      'Günlük ya da saatlik piyangoda bir sayı seçin veya gizli sayının peşine düşün ve havuzun Solana’da canlı olarak büyümesini izleyin.',
    testMoney: 'Solana {cluster} üzerinde oynuyorsunuz: jetonların bedeli, gerçek değeri olmayan test SOL ile ödenir.',
    localFunds: 'Cüzdanınızı {url} adresine yönlendirin, ardından şu komutla bakiye yükleyin: {command}',
    phantomFunds:
      'Phantom’da: Settings → Developer Settings → Testnet Mode seçeneğini etkinleştirin → {cluster} ağını seçin. Ardından faucet’ten ücretsiz test SOL alın.',
    openFaucet: 'Faucet’i açın',
    retry: 'Tekrar deneyin',
    rpcError: 'Solana RPC uç noktasına ulaşılamadı ({reason})',
    fundHow: 'Test SOL’ü alın',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Bir sayı',
    title: 'Seçin',
    win: 'Kazanın',
    taken: 'Bu turda zaten alınmış',
    range: '0 ile {max} arası, her sayı için bir bilet',
    pad: 'Sayı tuş takımı',
    reset: 'Sıfırlayın',
    delete: 'Son rakamı silin',
    dip: 'Rastgele sayı',
    searchCountry: 'Ülke arayın',
    notSetUp: 'Bu oyun bu ağda henüz kurulmadı.',
    paused: 'Bilet satışları duraklatıldı.',
    buy: '{price} karşılığında {number} sayısını alın',
    takenToday: '{number} sayısı alınmış',
    outOfRange: 'Sayı aralık dışında',
    loading: 'Tur yükleniyor…',
    unavailable: 'Tur kullanılamıyor',
    closing: 'Bu tur kapanıyor',
    over: 'Bu tur bitti',
    full: 'Bu tur doldu',
    keys: '0–9 tuşları yazar, ⌫ siler, Enter satın alır.',
    best: 'En iyi yer',
    bestHint: 'Şu anda çekilişin en büyük payına sahip boş sayıyı seçer',
    share: '{number} ile kazanma şansı',
    wins: 'Çekiliş {lo} ile {hi} arasına düşerse kazanır. Yakına sonradan alınan biletler bunu küçültür.',
    yourPick: 'Seçtiğiniz sayı',
    line: 'Sayı seçmek için çizgiye dokunun veya üzerinde sürükleyin',
  },

  batch: {
    one: 'Tek sayı',
    many: 'Birden çok sayı',
    from: 'Başlangıç',
    to: 'Bitiş',
    count: 'Kaç tane',
    upTo: 'En fazla {n}',
    random: 'Rastgele',
    spread: 'Eşit aralıklı',
    randomHint: 'Aralıktan rastgele seçilen boş sayılar.',
    spreadHint:
      'Aralık boyunca eşit biçimde yayılan boş sayılar. En yakın bilet kazanır; bu yüzden sayıları birbirinden uzak tutmak çizginin daha büyük bir kısmını kapsar.',
    onlyFree: 'Bu aralıkta yalnızca {n} boş sayı var | Bu aralıkta yalnızca {n} boş sayı var',
    again: 'Yeniden seçin',
    whole: 'Tüm aralık',
    picked: '{n} sayı seçildi | {n} sayı seçildi',
    share: 'Bunlarla kazanma şansı',
    shareHint: 'Şu anda çizgideki payları. Yakına sonradan alınan biletler bunu küçültür.',
    chance: 'Bunlardan birinin aranan sayı olma şansı',
    none: 'Alınacak boş sayı yok',
    buy: '{price} karşılığında {n} bilet alın | {price} karşılığında {n} bilet alın',
    viaWallet: '{n} işlem, cüzdanınızda tek seferde onaylanır. | {n} işlem, cüzdanınızda tek seferde onaylanır.',
    buying: '{n} bilet alınıyor | {n} bilet alınıyor',
    bought: '{n} bilet alındı | {n} bilet alındı',
    boughtSome: '{count} biletten {n} tanesi alındı: diğer sayıları sizden önce başkası aldı',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Önceki turdan aktarılan {carry} dahil',
    split: 'Kazanana %80 · {fee} kasa payı · kalanı bir sonraki tura',
    inPlay: 'Oyundaki sayılar',
    empty: 'Henüz bilet yok',
    beFirst: 'Bu turda bir sayı seçen ilk kişi siz olun.',
    search: 'Sayı, cüzdan veya ülke arayın',
    clearSearch: 'Aramayı temizle',
    noMatch: 'Oyunda “{query}” ile eşleşen bir şey yok',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Oyunlar',
    title: 'Oynamanın dört yolu',
    description:
      'Piyangolarda ve Sayıyı Tahmin Et oyununda 0 ile {max} arası, ruletin çarkında ise 0 ile 99 arası sayılar. Piyangolarda ve Sayıyı Tahmin Et oyununda kazanan, havuzun %80’ini alır; kasa payı kalandan düşülür, geriye kalan da bir sonraki tura aktarılır. Rulet, kasanın bankasından sabit oranlarla öder ve bir büyük ikramiyeyi büyütür.',
    /** On a game's page, over the cards of the three others. */
    others: 'Oynamanın üç yolu daha',
    discover: 'Keşfedin',
    lottery: { short: 'Piyango' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Solana’da Texas Hold’em turnuva masaları: Kendi giriş ücretiniz, blind’larınız ve ödüllerinizle bir masa açın ya da bir masaya oturun. Kazananlara jeton olarak ödeme yapılır.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Canlı blackjack, 1 ila 3 oyunculu iki taraf arasında: bir masa açın ya da jeton cinsinden giriş ücretini ödeyip bir koltuğa oturun; ellerini kazanan taraf potu alır. Herkes izleyebilir.',
    },
    baccarat: {
      name: 'Bakara',
      short: 'Bakara',
      description:
        'Her tarafında 1 ila 4 koltuk bulunan canlı masalarda bakara: masanın jeton cinsinden giriş ücretini ödeyip Oyuncu’nun ya da Bankacı’nın yanına oturun; kartları kimsenin önceden bilemeyeceği bir slot dağıtır ve kazanan taraf potu paylaşır. Herkes izleyebilir.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Dağıtılan bir orduyla satranç, bir oyuncu diğerine karşı: herkese bir şah, bir ila üç vezir ve bir joker, saatli. Kazanan iki giriş ücretini de alır.',
    },
    roulette: {
      name: 'Rulet',
      short: 'Rulet',
      description:
        'Her dakika 100 sayılık bir çarkta bir dönüş. Kasaya karşı oynayın: tek bir sayı bahsin 98 katını öder ve her bahsin %1’i bir büyük ikramiyeyi büyütür.',
    },
    daily: {
      name: 'Günlük piyango',
      short: 'Günlük',
      description: 'Her gün UTC gece yarısından sonra bir çekiliş. Çekilen sayıya en yakın bilet kazanır.',
    },
    hourly: {
      name: 'Saatlik piyango',
      short: 'Saatlik',
      description: 'Her saat başı bir çekiliş (UTC). Çekilen sayıya en yakın bilet kazanır.',
    },
    guess: {
      name: 'Sayıyı Tahmin Et',
      short: 'Tahmin',
      description:
        'Süre sınırı yok. Yeni tahminler, biri turun sayısını bulana kadar birkaç saniyede bir kontrol edilir; ardından yeni bir tur başlar.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Biri bulana kadar',
    odds: 'Her kontrol, sayıyı yeni tahminlerin henüz denenmemiş {n} sayıya oranı kadar bir olasılıkla bulur.',
    bought: '{number} tahmininiz alındı. Birkaç saniye içinde kontrol edilecek.',
    sealing: '{day} turunun son tahminleri mühürleniyor',
    checkNow: 'Şimdi kontrol edin',
    checkHint:
      'Bir bot yeni tahminleri birkaç saniyede bir kontrol eder. Kontrolü herkes çalıştırabilir; maliyeti ağ ücretleridir.',
    missed: 'Sayı bu değil: {numbers}',
    left: 'Sayı, henüz denenmemiş {n} sayıdan biri.',
    foundByYou: 'Buldunuz! Sayı {number} idi',
    foundByOther: 'Başka bir oyuncu sayıyı buldu',
    nextRound: 'Yeni bir sayıyla yeni bir tur satışta.',
    perGuess: 'Her tahmin: sonraki kontrolde {n} ihtimalde 1',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Bahislerinizi yapın',
    noMoreBets: 'Bahisler kapandı',
    lastBets: 'Son bahisler',
    spinning: 'Dönüyor…',
    landed: 'Top {number} sayısında durdu',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Jetonlarınıza eklendi.',
    paying: 'Tur sonuçlandırıldığında jetonlarınıza eklenir.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'Kasa, kazanan bahislere {amount} ödedi.',
    nobody: 'Bu dönüşte hiçbir bahis kazanmadı.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Bu sefer olmadı.',
    table: 'Rulet masası, 0 ile {max} arası sayılar',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, {odds} öder',
    area: '{label}, {odds} öder',
    selected: 'koyulacak tutar: {stake}',
    yourWin: 'kazancınız: {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Bir sayı öder',
    tapHint: 'Bir fiş seçin, sonra masaya dokunun.',
    hint: 'Bir jeton seçin, ardından sayılara, bir bölüme ya da bir renge dokunun: her dokunuş, jetonu kapsanan tüm sayılara bir kez yatırır. Top bunlardan birinde durursa kasa, bahis tutarının 100 ile çarpılıp kapsanan sayı adedine bölünmesiyle bulunan tutarı, {edge} kasa avantajını düşerek öder.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: 'Koyulacak: {amount}',
    upTo: 'En fazla kazanç',
    fine: 'Bir bahis, adil oranını {edge} kasa avantajı düşülmüş olarak öder ve bahsin {jackpot} kadarı büyük ikramiyeyi besler. Bonus jetonlar bonus jeton kazandırır.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Buraya {stake} koyarsanız kazancınız {amount}',
    place: '{price} koyun',
    minimum: 'Minimum bahis: {price}',
    tooMany: 'Çok fazla farklı bahis tutarı var: daha az jeton değeri kullanın',
    placing: 'Rulete {amount} konuyor',
    placed: 'Bahis koyuldu: {amount}.',
    clear: 'Temizle',
    undo: 'Geri al',
    repeat: 'Son bahsi tekrarla',
    double: 'İkiye katla',
    neighbours: 'Komşular',
    neighboursHint:
      'Komşular: dokunduğun her sayı, çarkta iki yanındaki ikişer komşusuna da birer jeton alır; toplam beş jeton.',
    chips: 'Jeton',
    chip: '{amount} jeton',
    custom: 'Başka tutar (jeton)',
    customShort: 'Tutar',
    noBets: 'Bu dakika henüz bahis yok. İlk siz olun.',
    connect: 'Oynamak için bir cüzdan bağlayın. Bahisleriniz burada görünür.',
    yourNone: 'Bu turdaki bahisleriniz burada sayı sayı görünür.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Kazanç',
    numbers: '{n} sayı | {n} sayı',
    outside: 'Dış bahisler',
    red: 'Kırmızı',
    black: 'Siyah',
    green: 'Yeşil',
    even: 'Çift',
    odd: 'Tek',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Son dönüşler',
    hot: 'Sıcak',
    cold: 'Son dönüşte çıkmayan {n} sayı | Son {spins} dönüşte çıkmayan {n} sayı',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Her dakika',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Rakamlarla dönüşler',
      from: 'Son dönüşe göre | Son {n} dönüşe göre',
      empty: 'Top birkaç kez durduktan sonra rakamlar burada görünür.',
      hot: 'En çok durduğu yer',
      hotNone: 'Henüz hiçbir sayı iki kez gelmedi.',
      biggest: 'En büyük kazanç',
      at: '{round}, {number} sayısı',
      fair: 'Her dönüş ayrı çekilir: öncekiler bir sonrakini değiştirmez.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Salon',
      classic: 'Klasik',
      vegas: 'Las Vegas',
      macau: 'Makao',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Büyük ikramiye',
      rules:
        'Her bahsin {feed} kadarı onu besler. Kazanç ödeyen bir dönüşün onu vurma şansı 1/{odds}: o dönüşün kazanan bahisleri, kazançlarıyla orantılı olarak ikramiyenin {share} kadarını paylaşır, kalanı ikramiyede kalır.',
      odds: 'Kazançlı her dönüşte {prize} ödeme şansı 1/{odds}',
      won: 'Büyük ikramiyeden gelen {amount} dahil',
      hit: 'Büyük ikramiye! Kazanan bahisler {amount} paylaştı.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Kasanın bankası',
      rules:
        'Kasa, kazanan her bahsi zincir üstünde sayılan bankasından öder. Hiçbir zaman aynı anda jetonlarının onda birinden fazlasını borçlanmaz: bu sınırı aşacak bir bahis reddedilir.',
      room: 'Karşılayabileceği tutar: {amount}',
      closed: 'Banka henüz açılmadı',
      bets: 'Bu dakika: {amount} bahis',
      short: 'Banka bu bahsi karşılayamaz: daha az bahis koyun',
      upTo: 'Banka bu bahiste en fazla {amount} karşılar',
      none: 'Banka bu dakika bu bahiste daha fazlasını karşılayamaz',
      straight: 'Tek sayı için fazla: banka orada karşılayamaz',
    },
  },

  /** The card games’ playing cards (poker, blackjack, baccarat), named for screen readers. */
  cards: {
    /** One card face up: its rank (Ace, King…) and its suit (spades, hearts…). */
    card: '{suit} {rank}',
    down: 'Kapalı kart',
    ranks: {
      A: 'As',
      K: 'Papaz',
      Q: 'Kız',
      J: 'Vale',
      T: 'On',
      '9': 'Dokuz',
      '8': 'Sekiz',
      '7': 'Yedi',
      '6': 'Altı',
      '5': 'Beş',
      '4': 'Dört',
      '3': 'Üç',
      '2': 'İki',
    },
    suits: { s: 'Maça', h: 'Kupa', d: 'Karo', c: 'Sinek' },
  },

  poker: {
    table: 'Poker masası, Texas Hold’em',
    house: 'Kasa',
    playHouse: 'Kasaya karşı oyna',
    houseHint:
      'S☉Lucky’nin kasası bu masada herhangi bir oyuncu gibi oynar: yalnızca kendi iki kartına ve masadaki kartlara bakarak karar verir, başkalarının kartlarını asla görmez.',
    tag: 'Texas Hold’em · turnuva masaları',
    intro:
      'Kendi koşullarınızla bir masa açın ya da bir masaya oturun. Giriş ücretleri ödüldür ve masa bittiğinde kazananlara jeton olarak ödenir.',
    you: 'Siz',
    dealer: 'Krupiye',
    board: 'Ortak kartlar',
    pot: 'Pot',
    fold: 'Çekil',
    check: 'Kontrol',
    call: 'Gör {chips}',
    raise: 'Yükselt',
    raiseTo: 'Yükselt: {chips}',
    betOf: 'Bahis {chips}',
    allIn: 'Rest',
    allInFor: 'Rest, {chips}',
    min: 'Min',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Tutar, jeton olarak',
    sit: 'Otur',
    sitAt: '{n}. koltuğa otur',
    empty: 'Boş koltuk',
    folded: 'Çekildi',
    away: 'Uzakta',
    out: 'Elendi',
    yourTurn: 'Sıra sizde',
    theirTurn: 'Sıra {name} oyuncusunda',
    hand: 'El {n}',
    blinds: 'Blind’lar {sb}/{bb}',
    blindsUp: 'Blind’lar {time} sonra ikiye katlanır',
    lateEntry: 'Geç katılım: {time} kaldı',
    lateClosed: 'Geç katılım kapandı',
    waiting: 'Oyuncular bekleniyor: İki kişi oturduğunda ilk el dağıtılır.',
    starting: 'İlk el {n} sn sonra',
    nextHand: 'Sıradaki el geliyor…',
    wins: '{name} {chips} kazanıyor',
    winsWith: '{name}, {hand} ile {chips} kazanıyor',
    hands: {
      high: 'yüksek kart',
      pair: 'per',
      twoPair: 'döper',
      trips: 'üçlü',
      straight: 'kent',
      flush: 'floş',
      fullHouse: 'ful',
      quads: 'kare',
      straightFlush: 'kent floş',
    },
    over: 'Masa bitti',
    place: '{n}. {name}',
    paying: 'Ödüller kazananlara doğru yolda…',
    back: 'Tüm masalar',
    gone: 'Bu masa kapalı ya da hiç açılmadı.',
    loading: 'Masa okunuyor…',
    offline: 'Masaya bağlanılıyor…',
    signIn: 'Oynamak için giriş yapın',
    signInHint: 'Masanın bu koltuğun sizin olduğunu bilmesi için cüzdanınızla giriş yapın.',
    leave: 'Giriş ücretimle ayrıl',
    cancel: 'Masayı kapat',
    moreChips: 'Daha fazla jeton al',
    rules:
      'Kartları sitenin sunucusu karıştırır ve dağıtır: Hiçbir kart asla zincir üstünde yer almaz. Masanın hesabı tüm giriş ücretlerini tutar ve sunucunun bildirdiği sıralamaya göre ödeme yapar; başladıktan bir gün sonra hâlâ sonuçlandırılmamış bir masa, her giriş ücretini eksiksiz iade eder.',
    connect: 'Oynamak için bir cüzdan bağlayın. Herkes izleyebilir.',
    notSetUp: 'Poker bu ağda henüz açık değil.',
    paused: 'Yeni masa açma ve jeton satın alma duraklatıldı.',
    lobby: {
      title: 'Masalar',
      empty: 'Henüz masa yok. İlkini siz açın.',
      open: 'Masa aç',
      players: '{n}/{seats} oyuncu',
      buyIn: '{min} ile {max} arası',
      buyInOne: '{min}',
      prize: 'Ödül: {pot}',
      by: 'Açan: {name}',
      statusOpen: 'Açık',
      statusLate: 'Geç katılım',
      statusPlaying: 'Oynanıyor',
      statusOver: 'Bitti',
    },
    terms: {
      title: 'Masa aç',
      hint: 'Masa açıldıktan sonra koşullarınız değişmez.',
      seats: 'Koltuk',
      minBuy: 'En düşük giriş ücreti (jeton)',
      maxBuy: 'En yüksek giriş ücreti (jeton)',
      buyHint: 'En az {min}.',
      smallBlind: 'Küçük blind (jeton)',
      smallBlindHint: 'Büyük blind bunun iki katıdır: {bb} jeton.',
      level: 'Blind’ların ikiye katlanma aralığı (dakika)',
      levelHint: '0 girilirse blind’lar olduğu gibi kalır.',
      late: 'Geç katılım (dakika)',
      lateHint:
        'İlk elden sonra oyuncular bu süre boyunca hâlâ oturabilir veya daha fazla jeton alabilir. Sonrasında jetonu biten oyuncu elenir.',
      royalty: 'Sizin payınız',
      royaltyHint: 'Masa ödendiğinde satılan jetonların %{percent} kadarı size gider. En fazla %30.',
      winners: 'Ödül alan sıralar',
      share: '{n}. sıra (%)',
      sum: 'Payların toplamı %100 olmalı ve en yüksek pay birinciye ait olmalıdır.',
      blindTooBig: 'Büyük blind, en düşük giriş ücretinden fazla olamaz.',
      split: 'Satılan jetonlardan: %{fee} kasa, %{royalty} siz, %{prize} ödüller.',
      submit: 'Masayı aç',
    },
    buy: {
      title: 'Jeton al',
      amount: 'Giriş ücreti (jeton)',
      range: '{min} ile {max} arasında.',
      split: 'Satılan jetonlar ödüldür: {places}. Kasa %{fee}, masayı açan %{royalty} alır.',
      placeShare: '{n}. sıra %{percent}',
      submit: '{amount} ile masaya gir',
      closed: 'Bu masa artık jeton satmıyor.',
    },
    chat: {
      title: 'Sohbet',
      viewers: 'İzleyiciler',
      players: 'Oyuncular',
      placeholder: 'Bir şeyler yazın…',
      send: 'Gönder',
      empty: 'Henüz bir şey yazılmadı.',
      signIn: 'Yazmak için giriş yapın.',
      playersOnly: 'Buraya yalnızca masadaki oyuncular yazar.',
      page: 'Oyuncu sayfası',
      mute: 'Sessize al',
      unmute: 'Sesi aç',
      report: 'Bu satırı bildir',
      reported: 'Bildirim işletmeciye gönderildi.',
      reportFailed: 'Bildirim gönderilemedi.',
      muted: 'Sessizde',
    },
    history: {
      title: 'Oynanan eller',
      empty: 'Henüz hiçbir el bitmedi.',
    },
    news: {
      sat: '{name} masaya oturdu',
      left: '{name} masadan ayrıldı',
      bust: '{name} elendi',
      blinds: 'Blind’lar artık {sb}/{bb}',
      over: 'Masa bitti',
      paid: '{name} {amount} kazanıyor',
      youPaid: '{amount} kazandınız',
      yourTurn: 'Poker masasında sıra sizde',
    },
    tx: {
      opening: 'Masa açılıyor',
      opened: 'Masanız açık',
      buying: 'Jeton alınıyor',
      bought: 'Jeton alındı',
      leaving: 'Masadan ayrılınıyor',
      left: 'Ayrıldınız, giriş ücretiniz iade edildi',
      cancelling: 'Masa kapatılıyor',
      cancelled: 'Masa kapatıldı',
    },
  },

  blackjack: {
    table: 'Blackjack masası',
    tag: 'Canlı masalar',
    intro:
      'Herkesin izleyebildiği masalar. Masanın giriş ücretini ödeyip boş bir koltuğa oturun, salondaki bir oyuncuya meydan okuyun ya da kendi masanızı açın.',
    rules:
      'Kartları sitenin sunucusu karıştırır ve dağıtır: Hiçbir kart asla zincir üstünde yer almaz. 1 ila 3 oyunculu iki taraf, krupiye yok; her elde yeni bir deste. Sırayla kart çekin ya da durun: eli 21’e en yakın olan taraf eli kazanır, 21’i geçen elenir, blackjack diğer her 21’i yener ve eşit eller yeniden oynanır. Hamle başına {s} saniye; süre dolunca durursunuz. Masanın el sayısını ilk kazanan taraf potu alır.',
    split:
      'Potun %{winners} kadarı kazanan tarafa gider ve eşit paylaşılır; %{creator} masayı açana, %{house} kasaya gider. Bir saat içinde ödenmeyen masa tüm giriş ücretlerini iade eder.',
    you: 'Siz',
    sideA: 'A tarafı',
    sideB: 'B tarafı',
    versus: '{a} - {b}',
    hand: '{n}. el',
    firstTo: '{n} el alan kazanır',
    pot: 'Pot {sol}',
    entry: 'Giriş {sol}',
    stood: 'Durdu',
    bust: 'Battı',
    empty: 'Boş koltuk',
    sit: 'Otur',
    sitAt: '{sol} karşılığında {n}. koltuğa otur',
    waiting: 'Oyuncular bekleniyor: {n}/{seats}',
    starting: 'Tüm koltuklar doldu: kartlar dağıtılıyor…',
    yourTurn: 'Sıra sizde',
    theirTurn: 'Sıra {name} oyuncusunda',
    handWon: 'Eli {side} kazandı',
    push: 'Berabere: el yeniden oynanıyor',
    over: 'Masayı {side} kazandı',
    paying: 'Kazananlara ödeme yapılıyor…',
    paid: 'Her kazanana {sol}',
    hit: 'Kart çek',
    stand: 'Dur',
    rematch: 'Rövanş',
    back: 'Tüm masalar',
    gone: 'Bu masa artık yok',
    loading: 'Masa yükleniyor…',
    offline: 'Salona bağlanılıyor…',
    signIn: 'Oynamak için giriş yapın',
    signInHint: 'Masanın bu koltuğun sizin olduğunu bilmesi için cüzdanınızla imzalayın. Hiçbir şey harcanmaz.',
    connect: 'Bir masaya oturmak için cüzdan bağlayın',
    pickSeat: 'Oynamak için boş bir koltuk seçin',
    watching: 'Bu masayı izliyorsunuz',
    leave: 'Giriş ücretimle ayrıl',
    cancel: 'Masayı kapat',
    notSetUp: 'Blackjack bu ağda henüz açık değil.',
    paused: 'Oyunlar duraklatıldı: şu anda masa açılamaz ve dolamaz',
    lobby: {
      title: 'Masalar',
      empty: 'Açık masa yok. İlkini siz açın.',
      open: 'Masa aç',
      players: '{n}/{seats}',
      by: 'açan: {name}',
      statusOpen: 'Açık',
      statusPlaying: 'Oynanıyor',
      statusOver: 'Bitti',
    },
    floor: {
      title: 'Oyun salonu',
      watch: '{name} oyuncusunun masası',
    },
    people: {
      title: 'Salonda',
      empty: 'Burada henüz kimse giriş yapmadı',
      signIn: 'Burada görünmek için giriş yapın',
      challenge: 'Meydan oku',
      invite: 'Davet et',
    },
    open: {
      title: 'Masa aç',
      challenge: '{name} oyuncusuna meydan oku',
      hint: 'İlk koltuğa siz oturur ve giriş ücretini ödersiniz. İlk ele kadar ücretinizi alıp ayrılabilirsiniz.',
      entry: 'Giriş ücreti (jeton)',
      entryHint: 'En az {min}. Her koltuk bu ücreti öder.',
      format: 'Oyuncular',
      target: 'Kazanmak için el sayısı',
      split:
        'Tüm koltuklar dolduğunda pot {pot} olur: sizin tarafınızdaki her kazanana {each}, diğer taraftakine {other}, masa için size {creator} ve kasaya {house}.',
      submit: '{sol} ile aç ve otur',
    },
    invite: {
      toast: '{name} sizi bir masaya davet ediyor: {format}, giriş ücreti {sol}',
      join: 'Masayı gör',
      sent: '{name} oyuncusuna davet gönderildi',
    },
    news: {
      sat: '{name} masaya oturdu',
      left: '{name} masadan ayrıldı',
      youWon: '{sol} kazandınız',
      yourTurn: 'Blackjack masasında sıra sizde',
    },
    tx: {
      opening: 'Masa açılıyor',
      opened: 'Masa açık, oturdunuz',
      joining: 'Koltuğa oturuluyor',
      joined: 'Oturdunuz',
      leaving: 'Masadan ayrılınıyor',
      left: 'Ayrıldınız, giriş ücretiniz iade edildi',
      cancelling: 'Masa kapatılıyor',
      cancelled: 'Masa kapatıldı',
    },
  },

  queens: {
    challenge: 'Queens’te meydan oku',
    challenging: '{player} oyuncusuna meydan okuyun: bir giriş ve bir süre seçin. Maç yalnızca onu bekler.',
    anyone: 'Bunun yerine herkesle oyna',
    tag: 'Bire bir',
    board: 'Queens tahtası',
    light: 'açık',
    dark: 'koyu',
    squareEmpty: '{square}, boş',
    squarePiece: '{square}, {side} renkli {piece}',
    squareTarget: '{square}, taşınız buraya gidebilir',
    pieces: {
      king: 'şah',
      queen: 'vezir',
      rook: 'kale',
      bishop: 'fil',
      knight: 'at',
      pawn: 'piyon',
    },
    you: 'Siz',
    winner: 'Kazanan',
    notSetUp: 'Queens bu ağda henüz açık değil.',
    paused: 'Yeni maç açma duraklatıldı. Oynanan maçlar sonuna kadar sürer.',
    connect: 'Oynamak için bir cüzdan bağlayın. Herkes izleyebilir.',
    yours: 'Maçlarınız',
    modes: 'Bir giriş ücreti ve bir süre seçin',
    mode: '{amount} · {minutes} dk',
    minutes: 'Kişi başı {n} dk',
    someoneWaits: 'Bir oyuncu bekliyor',
    openOne: 'Maç aç',
    fee: 'Kazanan, %{percent} kasa payı düşülerek iki giriş ücretini de alır. Beraberlikte herkesin giriş ücreti kesintisiz geri verilir.',
    live: 'Oynanıyor',
    noLive: 'Şu anda oynanan maç yok.',
    recent: 'Az önce bitenler',
    noRecent: 'Son bir saatte biten maç yok.',
    howTitle: 'Nasıl oynanır',
    how: {
      deal: 'Her oyuncuya bir şah, bir ila üç vezir ve bir joker dağıtılır: bir at, bir kale, bir fil, bir piyon ya da hiçbir şey. Taşlar, her oyuncunun kendi iki yatayında rastgele karelerde başlar ve hiçbir taş tehdit altında olmaz.',
      moves:
        'Taşlar satrançtaki gibi hareket eder. Rok, geçerken alma ve piyonun çift adımı yoktur. Son yataya ulaşan piyon vezir olur.',
      first: 'İlk hamleyi kimin yapacağı kurayla belirlenir ve maçın ilk hamlesi şah çekemez.',
      win: 'Şah matla, diğer oyuncunun saati bittiğinde ya da o terk ettiğinde kazanırsınız.',
      draw: 'Maç; pat olduğunda, iki oyuncunun da veziri, kalesi ya da piyonu kalmadığında, iki oyuncu anlaştığında ya da 600 hamleden sonra berabere biter. Saat, veziri, kalesi ya da piyonu olmayan bir oyuncuya karşı biterse bu da beraberliktir.',
      clock:
        'Her oyuncunun maçın tamamı için bir, üç ya da beş dakikası vardır. Saatiniz, sıra sizdeyken işler. İlk saat dağıtımdan on saniye sonra başlar ve her hamlenin ilk 0.8 saniyesi sayılmaz.',
      pay: 'İki oyuncu da aynı giriş ücretini yatırır. Kazanan, kasa payı düşülerek iki giriş ücretini de alır. Beraberlikte herkesin giriş ücreti kesintisiz geri verilir.',
      chain:
        'Solana’daki program, ikinci oyuncu katıldığında kimsenin bilmediği bir blok hash’inden taşları dağıtır, her hamleyi ve iki saati denetler ve ödemeyi yapar. Bir maç, bittikten sonra bir saat boyunca zincir üstünde kalır.',
    },
    invited: 'Sizi bir meydan okuma bekliyor',
    waiting: 'Bir oyuncu bekleniyor…',
    dealing: 'Dağıtılıyor…',
    inPlay: 'Hamle {n}',
    drawn: 'Beraberlik',
    wonBy: '{player} {amount} kazandı',
    reasons: {
      pending: 'Bitmedi',
      checkmate: 'Şah mat',
      stalemate: 'Pat',
      material: 'Artık kimse mat edemez',
      agreed: 'Anlaşmalı beraberlik',
      time: 'Süre bitti',
      resigned: 'Terk',
      moveCap: 'Hamle sınırına ulaşıldı',
    },
    lobby: 'Tüm maçlar',
    view3d: '3B tahta',
    viewFlat: 'Düz tahta',
    gone: 'Burada maç yok. Bir maç bittikten bir saat sonra kapanır, iptal edilen ise hemen silinir.',
    stakes: 'Kişi başı {amount} · maçta {pot}',
    startsIn: 'Saat {n} sn sonra başlıyor',
    yourMove: 'Sıra sizde',
    theirMove: 'Sıra rakipte',
    check: 'Şah',
    sending: 'Hamleniz gönderiliyor…',
    styles: {
      label: 'Taşlar ve tahta',
      pieces: 'Taşlar',
      board: 'Tahta',
      marble: 'Mermer',
      casino: 'Kumarhane',
      simple: 'Sade',
      wood: 'Ahşap',
      felt: 'Çuha',
    },
    youWon: '{amount} kazandınız',
    youLost: '{amount} kaybettiniz',
    cancel: 'İptal et ve giriş ücretini geri al',
    join: '{amount} ile katıl',
    offerDraw: 'Beraberlik teklif et',
    acceptDraw: 'Beraberliği kabul et',
    drawOffered: 'Beraberlik teklif edildi',
    drawOfferedYou: 'Diğer oyuncu beraberlik teklif ediyor. Hamle yapmak teklifi reddeder.',
    resign: 'Terk et',
    resignSure: 'Terk et ve maçı kaybet',
    rematch: 'Rövanş',
    acceptRematch: 'Rövanşı kabul et',
    tx: {
      opening: 'Maç açılıyor',
      opened: 'Maç açık. Bir oyuncu bekleniyor.',
      joining: 'Maça katılınıyor',
      joined: 'Maça katıldınız. Dağıtım birkaç saniye içinde gelecek.',
      moving: 'Hamle',
      offering: 'Beraberlik teklifi',
      resigning: 'Terk',
      cancelling: 'Maç iptal ediliyor',
      lost: '{label}: zincire ulaşmadı. Yeniden deneyin.',
    },
  },

  baccarat: {
    /** The page’s tag. */
    tag: 'Canlı masalar',
    table: 'Bakara masası',
    player: 'Oyuncu',
    banker: 'Bankacı',
    /** Beside a hand’s total, for screen readers. */
    total: 'Toplam {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Doğal',
    you: 'Siz',
    /** What a seat costs each hand. */
    entry: 'Koltuk başı {amount}',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: '{n}. el / {of}',
    roundOpen: '{n}. el',
    /** A table’s creator. */
    by: 'Masayı açan: {name}',
    back: 'Tüm masalar',
    playerWins: 'Oyuncu kazandı',
    bankerWins: 'Bankacı kazandı',
    tie: 'Beraberlik',
    youWon: '{amount} kazandınız',
    youLost: '{amount} kaybettiniz',
    push: 'Beraberlik: {amount} size geri döndü',
    waiting: 'Oyuncular bekleniyor',
    dealing: 'Koltukların ücreti ödendi. Kartlar birkaç saniye içinde gelecek.',
    deal: 'Kartları dağıt',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Çevirmek için kartınıza dokunun',
    /** A free seat’s button: the side and the entry. */
    joinSide: '{amount} karşılığında {side} tarafına otur',
    freeSeat: 'Boş koltuk',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Şimdi dağıt',
    startHint: 'Her tarafta bir oyuncu olduğunda kartları dağıtabilirsiniz.',
    leave: 'Masadan ayrıl',
    cancel: 'Masayı sonlandır',
    nextHand: 'Sonraki eli açmak için bir koltuğa oturun.',
    over: 'Bu masa ellerini oynadı.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Kazanan taraf potun %{prize} kadarını paylaşır; masayı açan %{royalty}, kasa %{fee} alır. Beraberlikte tüm giriş ücretleri geri verilir.',
    rules:
      'Her eli programın kendisi dağıtır, dağıtım belirlendiğinde henüz gelmemiş bir Solana slotunun hash’iyle: Hiçbir sunucu kartları önceden görmez. Punto banco’nun olağan kart çekme kuralları geçerlidir ve 9’a en yakın el kazanır.',
    loading: 'Masa aranıyor…',
    offline: 'Bağlantı yok. Bağlantı gelince masa geri döner.',
    gone: 'Bu masa kapandı.',
    connect: 'Oynamak için bir cüzdan bağlayın.',
    notSetUp: 'Bakara bu ağda henüz açık değil.',
    paused: 'Yeni masa açma ve koltuk alma duraklatıldı.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Masalar',
      empty: 'Açık masa yok. İlkini siz açın.',
      openOne: 'Masa aç',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: '-',
      open: 'Koltuklar satışta',
      dealing: 'Dağıtılıyor',
      over: 'Oynandı',
    },
    /** The form of a new table. */
    terms: {
      title: 'Masa aç',
      entry: 'Koltuk giriş ücreti (jeton)',
      minEntry: 'En az {amount}',
      format: 'Koltuklar: Oyuncu - Bankacı',
      playerSeats: 'Oyuncu koltukları',
      bankerSeats: 'Bankacı koltukları',
      rounds: 'El sayısı',
      one: 'Tek el',
      many: 'Birkaç el',
      noLimit: 'Sınırsız',
      seat: 'Koltuğunuz',
      hostOnly: 'Yalnızca ev sahibi',
      submit: 'Masayı aç',
      submitFor: '{amount} ile aç ve otur',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Salonda',
      empty: 'Henüz kimse giriş yapmadı.',
      invite: 'Davet et',
      invited: 'Davet edildi',
      signIn: 'Burada görünmek için giriş yapın.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} sizi bir masaya davet ediyor',
      terms: '{player} - {banker}, koltuk başı {amount}',
      go: 'Masayı gör',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Oynanan eller',
      empty: 'Henüz el yok.',
    },
    phase: {
      seats: 'Koltuklar',
      deal: 'Dağıtım',
      reveal: 'Açılış',
      result: 'Sonuç',
    },
    tx: {
      opening: 'Masa açılıyor',
      opened: 'Masanız açık',
      joining: 'Koltuğa oturuluyor',
      joined: 'Oturdunuz',
      leaving: 'Masadan ayrılınıyor',
      left: 'Giriş ücretiniz iade edildi',
      starting: 'El başlatılıyor',
      started: 'Kartlar birkaç saniye içinde gelecek',
      cancelling: 'Masa sonlandırılıyor',
      cancelled: 'Masa sonlandırıldı, giriş ücretleri iade edildi',
      dealing: 'Kartlar dağıtılıyor',
      dealt: 'Kartlar masada',
    },
  },

  player: {
    page: 'Oyuncu',
    yourPage: 'Sayfanız',
    noProfile: 'Bu cüzdanın henüz profili yok.',
    wins: 'Kazanılan turlar',
    noWins: 'Henüz kazanç yok.',
    bets: 'Son bahisler',
    noBets: 'Gösterilecek bahis yok.',
    record: 'Karne',
    latest: 'Son oyunlar',
    outcome: { w: 'Kazandı', l: 'Kaybetti', d: 'Berabere' },
  },

  share: {
    label: 'Paylaş',
    copied: 'Bağlantı kopyalandı',
  },

  leaderboard: {
    title: 'Sıralama',
    description: 'S☉Lucky’de en çok kazanan oyuncular, bu hafta ve tüm zamanlar.',
    week: 'Bu hafta',
    all: 'Tüm zamanlar',
    game: 'Oyun',
    allGames: 'Tüm oyunlar',
    record: 'Galibiyet {w} · Mağlubiyet {l} · Beraberlik {d}',
    empty: 'Henüz sayılan oyun yok.',
    failed: 'Sıralama yüklenemedi. Birazdan tekrar deneyin.',
    counts:
      'Sitenin Solana’da bittiğini gördüğü oyunlar sayılır: bir piyango ya da rulet turu kazananını, bir masa ya da Queens maçı her oyuncuyu sayar. Haftalar pazartesi 00:00 UTC’de başlar.',
  },

  siteChat: {
    title: 'Sohbet',
    description: 'Sitedeki herkes okur; profili olan oyuncular yazar.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: '{round} turu',
    winnerTakes: 'Kazanan {prize} alır',
    lastDraw: 'Son çekiliş',
    closesIn: 'Kapanışa kalan',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Bu turda henüz biletiniz yok. Bir bilet için sayı seçin.',
    connect: 'Oynamak için bir cüzdan bağlayın. Biletleriniz burada görünür.',
    missed: 'Tutmadı',
    won: 'Kazandı',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: '{round} turunun çekilişi yapıldı',
    number: 'Kazanan sayı',
    youWon: '{amount} kazandınız!',
    winner: 'Kazanan {amount} alır',
    see: 'Çekilişi görün',
    close: 'Kapat',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Geçmiş',
    total: 'Toplam',
    games: 'oyun | oyun',
    spins: 'dönüş | dönüş',
    waiting: 'Çekiliş bekleniyor',
    settle: 'Sonuçlandırın',
    settleDay: '{day} turunu sonuçlandırın',
    anyone:
      'Biten bir turu herkes kapatabilir, çekilişini yapabilir ve ödemesini gerçekleştirebilir. Bunun maliyeti yalnızca ağ ücretleridir; ödül her zaman kazanana gider.',
    winners: 'Kazananlar',
    noWinners: 'Henüz kazanan yok',
    firstDraw: 'İlk kazanan burada görünecek.',
    chart: 'Tur başına havuz',
    chartEmpty: 'Henüz biten tur yok.',
    chartLabel:
      'Son turun havuzu; tüm değerler aşağıdaki listede. | Son {n} turun havuzu; tüm değerler aşağıdaki listede.',
  },

  status: {
    open: 'Açık',
    toClose: 'Kapanış bekleniyor',
    toDraw: 'Çekiliş bekleniyor',
    checking: 'Tahminler kontrol ediliyor',
    unpaid: 'Çekildi, ödenmedi',
    paid: 'Ödendi',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} size Queens’te meydan okuyor',
    seeChallenge: 'Maçı gör',
    live: 'Canlı',
    connecting: 'Bağlanıyor',
    offline: 'Çevrimdışı',
    atTable: 'Masada {n} kişi',
    picking: '{n} kişi seçiyor | {n} kişi seçiyor',
    you: 'siz',
    joined: 'katıldı',
    now: 'şimdi',
    empty: 'Masa açık. Bir sonraki bilet, alındığı anda burada görünür.',
    emptyBets: 'Bahisler açık. Bir sonraki, alındığı anda burada görünür.',
    joinedOne: 'Masaya yeni bir oyuncu katıldı',
    joinedMany: 'Masaya {n} yeni oyuncu katıldı | Masaya {n} yeni oyuncu katıldı',
    hereNow: 'Şu an burada {n} kişi',
    locked: '{who}: {number} sayısı kilitlendi',
    lockedMany: '{who}: {n} sayı kilitlendi',
    potNow: 'Havuz {n} biletle {pot} oldu | Havuz {n} biletle {pot} oldu',
    potBets: 'Havuz {n} bahisle {pot} oldu | Havuz {n} bahisle {pot} oldu',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} giriş yaptı',
    signup: '{who} az önce S☉Lucky’ye katıldı',
    won: '{who} {amount} kazandı',
    wonWith: '{game}, {number} sayısıyla',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Cüzdanınızda onaylayın…',
    cancel: 'İptal',
    otherWay: 'Başka bir yolla dene',
    abandoned: 'Sayfa artık cüzdanınızı beklemiyor. Cüzdan isteği hâlâ gösteriyorsa orada reddedin.',
    done: '{label}: tamamlandı',
    cancelled: '{label}: iptal edildi',
    failed: '{label}: başarısız oldu',
    view: 'İşlemi görüntüleyin',
    buying: '{number} sayısı alınıyor',
    bought: '{number} sayısı artık sizin. Bol şans!',
    repin: '{day} turunun çekiliş slotu yeniden sabitleniyor',
    closing: '{day} turu kapatılıyor',
    drawing: '{day} turunun çekilişi yapılıyor',
    paying: '{day} turunun kazananına ödeme yapılıyor',
    paid: '{day} turunun kazananına {amount} ödendi',
    settleFailed: '{day} turu sonuçlandırılamadı',
    slowSlot: 'Ağ, çekiliş slotuna ulaşmakta yavaş. Bir dakika sonra tekrar deneyin.',
    noWinner: 'Kazanan bilet bulunamadı.',
  },

  wallet: {
    connect: 'Cüzdan bağlayın',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Önerilen',
    title: 'Bir cüzdan bağlayın',
    description: 'Wallet Standard destekli her Solana cüzdanı çalışır.',
    none: 'Bu tarayıcıda Solana cüzdanı bulunamadı. Bir tane kurun, ardından sayfayı yenileyin:',
    phone: 'Telefon tarayıcılarında cüzdan eklentisi yoktur. Bağlanmak için S☉Lucky’yi cüzdan uygulamanızda açın:',
    openIn: '{wallet} ile aç',
    getApp: 'Henüz cüzdan uygulamanız yok mu? Bir tane kurun, ardından S☉Lucky’yi onda açın:',
    failed: '{wallet} bağlanamadı',
    noAccount:
      '{wallet} hiçbir Solana hesabı paylaşmadı. {wallet} içinde bir Solana hesabı ekleyin veya seçin, sonra yeniden bağlanın.',
    copied: 'Adres kopyalandı',
    balance: 'Bakiye',
    ticketsLeft: '{n} bilete yeter | {n} bilete yeter',
    needMore: 'oynamak için daha fazla SOL gerekli',
    numbers: 'Bu turdaki sayılarınız',
    copy: 'Adresi kopyalayın',
    explorer: 'Explorer',
    play: 'Oyna',
    disconnect: 'Bağlantıyı kesin',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Masaya oturun',
      signin: 'Tekrar hoş geldiniz',
      edit: 'Profiliniz',
    },
    body: 'Bir ad, bir yüz ve bir bayrak seçin. Giriş yaptığınızda, bahis oynadığınızda ve kazandığınızda S☉Lucky’deki herkes bunları görür.',
    signinBody: 'Bu cihazda {name} olarak giriş yapmak için cüzdanınızla bir mesaj imzalayın.',
    name: 'Kullanıcı adı',
    namePlaceholder: 'sansli_korsan',
    nameHint: '3 ile 15 arası harf, rakam veya _',
    nameTaken: 'Bu adı zaten başka biri kullanıyor.',
    reroll: 'Yeni yüz',
    upload: 'Yükle',
    badImage: 'Bu resim kullanılamadı. Başka bir tane deneyin.',
    flag: 'Bayrağınız',
    adult: '18 yaşında veya daha büyüğüm',
    signNote:
      'Cüzdanınız bir mesaj imzalamanızı ister: işlem yok, ücret yok. Böylece bu cihazda 30 gün boyunca oturumunuz açık kalır.',
    join: 'İmzala ve katıl',
    signIn: 'Giriş yap',
    save: 'Kaydet',
    later: 'Şimdi değil',
    minting: '{name} mint ediliyor',
    mintNote:
      'Cüzdanınız önce bu kullanıcı adını Solana’da kendisine mint eden bir işlemi onaylar: hesap kirasını ve ağ ücretini siz ödersiniz.',
    failed: 'Profiliniz kaydedilmedi',
    /** In the wallet menu. */
    edit: 'Profili düzenle',
    create: 'Profil oluştur',
  },

  round: {
    title: '{day} turu',
    back: 'Oyuna dönün',
    notDate:
      'Bu, bu oyunun bir turu değil. Günlük turlar YYYY-MM-DD, saatlik turlar YYYY-MM-DDTHH, rulet turları YYYY-MM-DDTHH:MM biçiminde, Sayıyı Tahmin Et turları ise numaralarıyla adlandırılır.',
    pruned: 'Bu tur artık zincir üstünde değil',
    prunedHint:
      'Bir rulet turunun hesabı, tur bittikten bir saat sonra kapatılır ve kirası vezneye geri döner; kimsenin oynamadığı bir turun ise hiç hesabı olmadı. Turun çekilişi, programın işlem geçmişinde kalır.',
    kicker: 'Tur',
    nobody: 'Bu turda kimse oynamadı',
    beFirst: 'Bu turda bilet alan ilk kişi siz olun.',
    onlyExists: 'Bir tur ancak ilk bileti satıldığında var olur.',
    pot: 'Havuz',
    usd: 'bugünkü fiyatla {usd}',
    winner: 'Kazanan',
    won: 'Kazanç {payout} · kasa payı {fee}',
    unpaid: 'Henüz ödenmedi',
    anyone: 'Bu turu herkes tamamlayabilir. Bunun maliyeti yalnızca ağ ücretleridir.',
    settle: 'Bu turu sonuçlandırın',
    sold: 'Satılan biletler',
    price: 'Bilet fiyatı',
    minBet: 'Minimum bahis',
    fee: 'Kasa payı',
    slot: 'Sabitlenen slot',
    check: 'Çekilişi kontrol edin',
    formula: 'rastgelelik = sha256(entropi ‖ slot hash’i ‖ çekiliş slotu ‖ tur adresi)',
    recompute: 'Tarayıcımda yeniden hesapla',
    entropy: 'Entropi (her satın alma, sırayla hash’lenmiş)',
    slotHash: '{slot} numaralı slotun hash’i (program tarafından SlotHashes sysvar’ından okunur)',
    randomness: 'Rastgelelik',
    winning: 'Kazanan bilet',
    winningFormula: 'ilk 8 bayt u64 olarak mod {count} = {drawn}; en yakın biletin sayısı {number}',
    winningFormulaRoulette: 'ilk 8 bayt u64 olarak mod {count} = {drawn}; top {number} sayısında durdu',
    ball: 'Topun durduğu sayı',
    guessFormula:
      'ilk 8 bayt u64 olarak mod {left} (henüz denenmemiş sayılar) = {r}, {batch} değerinin altında (kontroldeki tahminler): #{index} numaralı satın alma sayıyı buldu',
    ok: 'Çekiliş doğrulandı.',
    mismatch: 'Uyuşmazlık: kayıtlı sonuç girdilerle eşleşmiyor.',
    got: 'Tarayıcınızın sonucu: {hash}… ve {number} sayısı.',
    tickets: 'Biletler',
    ticketsHint: 'Ödemeden sonra sahipleri tarafından kapatılan biletler artık burada görünmez; tur, toplamları korur.',
    noTickets: 'Bu tur için açık bilet kalmadı.',
    account: 'Tur hesabı {address} · {day}',
  },

  country: {
    private: 'Korsan',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Hata {code}',
    title: 'Burada şans yok',
    body: 'Şans kedimiz el salladı da el salladı, ama bu sayfa hiç gelmedi.',
    brokenTitle: 'Bir şey bozuldu',
    brokenBody: 'Şans kedisi masadan bir şey düşürdü. Birazdan tekrar deneyin.',
    home: 'Ana sayfaya dön',
    retry: 'Tekrar deneyin',
    pet: 'Şans kedisini sevin',
    quips: {
      look: 'Miyav? Her paranın altına baktım. Hiçbir şey yok.',
      wheel: '{code} çarkta bile yok. Çark 99’da bitiyor.',
      wave: 'Şans için el sallarım, kayıp sayfalar için değil.',
      fetch: 'Size getirirdim ama ben sadece para getiririm.',
      bag: 'Şans kesemde de yok.',
      again: 'Beni yine sevin. Sayfa geri gelmez ama hoş oluyor.',
      jackpot: 'Büyük ikramiye! Ne yazık ki sevgiden. Sayfa hâlâ kayıp.',
    },
  },

  errors: {
    rejected: 'İsteği cüzdanınızda iptal ettiniz.',
    taken: 'Bu sayı bu turda başka birine ait. Başka bir sayı seçin.',
    funds: 'Cüzdanda yeterli SOL yok.',
    noSol: 'Bu cüzdanda bu ağda henüz SOL yok. Biraz ekleyin, sonra tekrar deneyin.',
    wrongCluster: 'Cüzdanınız işlemi başka bir ağa gönderdi. {network} ağına geçin, sonra tekrar deneyin.',
    notSetUp: 'Bu oyun bu ağda henüz kurulmadı.',
    outdated: 'Uygulama güncel değil. Sayfayı yenileyin, sonra tekrar deneyin.',
    expired: 'İşlem onaylanmadan önce süresi doldu. Tekrar denemeden önce cüzdan etkinliğinizi kontrol edin.',
    walletFailed:
      'Cüzdanınız “Unexpected error” bildirdi ve imzalamadı. Penceresini kapatın, cüzdanı kilitleyip kilidini açın ya da eklentiyi yeniden başlatın, sonra tekrar deneyin.',
    walletNetwork:
      'Cüzdanınızın {network} ağında olduğundan emin olun (Phantom’da: Settings → Developer Settings → Testnet Mode) ya da başka bir cüzdan deneyin.',
    rateLimited: 'RPC uç noktası istekleri sınırlıyor (HTTP 429). Bir dakika bekleyip tekrar deneyin.',
    rpcHttp: 'RPC uç noktası HTTP {status} hatasıyla yanıt verdi.',
    unknown: 'Bir şeyler ters gitti.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Bunu yalnızca yetkili yapabilir.',
      invalidTicketPrice: 'Bilet fiyatı en az 10 jeton olmalıdır.',
      feeTooHigh: 'Kasa payı %20 sınırının üzerinde.',
      invalidMaxNumber: 'En yüksek sayı sıfırdan büyük olmalıdır.',
      paused: 'Bilet satışları duraklatıldı.',
      wrongRound: 'Biletler yalnızca satıştaki tur için alınabilir.',
      numberOutOfRange: 'Sayı aralık dışında.',
      invalidCountry: 'Ülke, büyük harfli bir ISO 3166-1 alpha-2 kodu olmalıdır.',
      roundNotOpen: 'Tur açık değil.',
      roundNotOver: 'Tur henüz bitmedi.',
      roundAlreadyDrawn: 'Turun çekilişi zaten yapıldı.',
      drawStillPossible: 'Sabitlenen slot ile hâlâ çekiliş yapılabilir.',
      roundNotClosed: 'Tur kapalı değil.',
      targetSlotNotReached: 'Sabitlenen slota henüz ulaşılmadı.',
      randomnessUnavailable:
        'Sabitlenen slotun hash’i henüz okunamıyor; birazdan tekrar deneyin ya da süresi dolduğunda turu yeniden kapatın.',
      roundNotDrawn: 'Turun çekilişi yapılmadı.',
      notWinningTicket: 'Bu, kazanan bilet değil.',
      roundNotSettled: 'Tur sonuçlandırılmadı.',
      overflow: 'Aritmetik taşma.',
      priceChanged: 'Bilet fiyatı, kabul ettiğiniz fiyattan yüksek.',
      roundFull: 'Bu tur, alabileceği tüm biletleri sattı.',
      nothingToCheck: 'Kontrol edilecek yeni tahmin yok.',
      batchSealed: 'Son tahminler kontrol ediliyor; birkaç saniye sonra tekrar deneyin.',
      invalidGame: 'Bilinmeyen oyun.',
      ticketsMismatch: 'Her sayı için bir bilet hesabı verin ve en az bir sayı belirtin.',
      wrongTicketAccount: 'Bir bilet hesabı, sayısıyla eşleşmiyor.',
      allTaken: 'Tüm sayılar zaten alınmıştı. Başka sayılar seçin.',
      notSessionKey: 'Bu tarayıcının anahtarı bu jetonlarla oynayamaz: cüzdanınızla yeniden onaylayın.',
      sessionExpired:
        'Bu tarayıcının jetonlarınızla oynama izni sona erdi: cüzdanınız bir sonraki oyununuzda bu izni yeniler.',
      invalidSessionExpiry: 'Bir tarayıcı jetonlarınızla en fazla 30 gün oynayabilir.',
      notPrunable: 'Yalnızca rulet turları temizlenebilir.',
      pruneTooEarly: 'Bir tur, bittikten sonra bir saat boyunca zincir üstünde kalır.',
      invalidBet: 'Bir bahis için 0 ile 99 arasında sayılar ve her birine bir tutar gerekir.',
      betTooLow: 'Bahis, masanın alt sınırının altında.',
      notWinningBet: 'Bu, kazanan bir bahis değil.',
      betWon: 'Bu bahis kazandı: kapatılmaz, ödenir.',
      stakeTooLow: 'Bahis, masanın alt sınırının altında.',
      tableNotOpen: 'Bu masa artık açık değil.',
      seatTaken: 'Bu koltuk az önce alındı. Başka birini seç.',
      tableStarted: 'Masa başladı: koltukları kapandı.',
      alreadySeated: 'Bu masada zaten oturuyorsun.',
      tableNotJoined: 'Bu masa kart dağıtımını beklemiyor.',
      tableNotDealt: 'Bu masada henüz kart dağıtılmadı.',
      ownTable: 'Kendi masanıza katılamazsınız.',
      tableChanged: 'Masa değişti: bahsi ya da tarafı kabul ettiğiniz gibi değil.',
      tableCloseTooEarly: 'Bir masa, kartlar dağıtıldıktan sonra bir saat boyunca zincir üstünde kalır.',
      invalidMode: 'Böyle bir giriş ücreti ya da süre yok.',
      matchNotWaiting: 'Bu maç artık bir oyuncu beklemiyor.',
      matchExpired: 'Bu maçı kimse beklemede tutmadı. Giriş ücreti, maçı açan oyuncuya geri döner.',
      matchStillWaiting: 'Bu maç hâlâ bir oyuncu bekliyor.',
      matchChanged: 'Maç değişti: giriş ücreti, kasa payı ya da süresi kabul ettiğiniz gibi değil.',
      ownMatch: 'Kendinize karşı oynayamazsınız.',
      notInvited: 'Bu maç başka bir oyuncu için ayrıldı.',
      matchNotDealing: 'Bu maç dağıtımını beklemiyor.',
      matchNotPlaying: 'Bu maç şu anda oynanmıyor.',
      notInMatch: 'Bu maçta oynamıyorsunuz.',
      notYourTurn: 'Sıra sizde değil.',
      staleMove: 'Bu ulaşmadan önce tahta değişti.',
      illegalMove: 'Bu hamleye izin verilmiyor.',
      outOfTime: 'Saatiniz bitti.',
      clockRunning: 'Saat henüz bitmedi.',
      matchNotOver: 'Bu maç bitmedi.',
      matchNotSettled: 'Bu maçın ödemesi henüz yapılmadı.',
      matchCloseTooEarly: 'Bir maç, bittikten sonra bir saat boyunca zincir üstünde kalır.',

      notEnoughChips: 'Yeterli jeton yok: veznede daha fazla jeton alın.',
      wrongPurse: 'Bu jetonlar başka bir oyuncuya ait.',
      cashierLow: 'Vezne şu anda bunu ödeyemiyor. Daha küçük bir tutar deneyin ya da daha sonra yeniden deneyin.',
      chestNotOnSale: 'Bu sandık şu anda satışta değil.',
      badPrice: 'Bu, Pyth’in SOL/USD fiyatı değil.',
      priceStale: 'SOL fiyatı çok eski: birkaç saniye sonra yeniden deneyin.',
      priceUncertain: 'SOL fiyatı şu anda çok belirsiz: biraz sonra yeniden deneyin.',
    },
  },

  legal: {
    kicker: 'Yasal',
    updated: 'Son güncelleme: {date}',
    onThisPage: 'Bu sayfada',
    others: 'Diğer yasal belgeler',
    translated:
      'Bu sayfa, İngilizce aslının bir çevirisidir. Aralarında fark olması hâlinde İngilizce sürüm geçerlidir.',
    readEnglish: 'İngilizcesini okuyun',
    repository: 'kaynak kod deposu',

    pages: {
      notice: {
        label: 'Yasal bilgiler',
        description: 'S☉Lucky’yi kimin işlettiği, bize nasıl ulaşabileceğiniz ve geçerli belgeler.',
      },
      terms: {
        label: 'Kullanım Koşulları',
        description: 'Siteyi kullanma ve oynama kuralları; programın neyi vaat ettiği ve neyi etmediği.',
      },
      privacy: {
        label: 'Gizlilik Politikası',
        description: 'Solana’da neyin herkese açık olduğu, sunucularımızın neyi gördüğü ve neyi asla toplamadığımız.',
      },
      cookies: {
        label: 'Çerezler ve depolama',
        description: 'Çerez yok, izleyici yok: uygulamanın tarayıcınızda sakladığı ayarlar.',
      },
      play: {
        label: 'Sorumlu oyun',
        description: 'Şansın nasıl işlediği ve oynamak eğlenceli olmaktan çıkarsa nereden yardım alabileceğiniz.',
      },
    },

    notice: {
      description:
        'S☉Lucky’yi kimin işlettiği, bize nasıl ulaşabileceğiniz ve onu kullandığınızda geçerli olan belgeler.',
      operator: {
        title: 'S☉Lucky’yi kim işletiyor',
        body: 'S☉Lucky, {operator} tarafından yapılır ve işletilir. Bize {email} adresinden e-postayla ulaşabilir, hakkımızda daha fazla bilgiyi {site} adresinde bulabilirsiniz.',
      },
      software: {
        title: 'Program ve site',
        intro: 'S☉Lucky iki bölümden oluşur:',
        program:
          '{name}: biletleri satan, her günün havuzunu tutan ve kazanana ödeme yapan bir Solana programı. Bu site, Solana {cluster} üzerinde {address} adresindeki programı kullanır. Herkes onu bu site olmadan, doğrudan kullanabilir.',
        programName: 'Program',
        site: '{name}: programın herkese açık verilerini gösterir ve kendi cüzdanınızdan ya da cüzdanınızın jetonlarınızla oynamak için tarayıcınızda tutmasına izin verdiği anahtardan işlem göndermenize yardımcı olur. Sunucularımız anahtarlarınızı ya da SOL’unuzu asla tutmaz.',
        siteName: 'Bu site',
      },
      documents: {
        title: 'Belgeler',
        intro: 'Siteyi kullanmak, şu belgeleri kabul etmek anlamına gelir:',
      },
      security: {
        title: 'Güvenlik açığı bildirme',
        body: 'Lütfen herkese açık bir issue açmayın. {email} adresine {subject} konulu bir e-posta gönderin ve asla diğer oyuncuların fonları üzerinde test yapmayın: devnet ya da yerel bir doğrulayıcı kullanın. {repository} içindeki {file} dosyası olan güvenlik politikası, neleri eklemeniz gerektiğini ve nelerin kapsamda olduğunu açıklar.',
      },
      license: {
        title: 'Açık kaynak lisansı',
        body: 'Program, uygulama ve operatör betikleri MIT Lisansı altında açık kaynaktır ({repository} içindeki {file} dosyası), © {years} {operator}. Lisans kodu kapsar; bu sitenin kullanımını ise {terms} kapsar.',
      },
    },

    terms: {
      description: 'S☉Lucky’yi kullanma kuralları; programının neyi vaat ettiği ve neyi etmediği.',
      agreement: {
        title: 'Bu koşullar',
        p1: 'Bu koşullar, {operator} (“biz”) tarafından işletilen S☉Lucky web sitesini ve uygulamasını kullandığınızda geçerlidir. Siteyi kullanarak bu koşulları {privacy} ve {cookies} sayfasıyla birlikte kabul etmiş olursunuz. Kabul etmiyorsanız siteyi kullanmayın.',
        p2: 'Oyunun kendisi bir Solana programıdır: sunucularımızda değil, Solana ağında çalışan açık kaynaklı bir yazılım. Site, onu kullanmanın yollarından biridir; programı herkes doğrudan da kullanabilir.',
      },
      eligibility: {
        title: 'Kimler oynayabilir',
        age: '18 yaşında veya daha büyük olmalısınız.',
        legal:
          'Yalnızca piyangoların ve çevrim içi şans oyunlarının sizin için yasal olduğu yerlerde oynayabilirsiniz. Bunu kontrol etmek sizin sorumluluğunuzdadır; nerede olduğunuzu biz kontrol etmeyiz.',
        own: 'Başkası adına ya da size ait olmayan SOL ile oynamayın.',
      },
      money: {
        title: 'Test SOL ve gerçek SOL',
        test: 'Bu site {cluster} üzerinde çalışır. Jetonların bedeli test SOL ile ödenir; test SOL bir faucet’ten ücretsiz alınır ve hiçbir değeri yoktur: gerçek parayla takas edilemez; jetonlar ve onlarla kazandığınız hiçbir şey de takas edilemez.',
        real: 'Bu site {cluster} üzerinde çalışır. Jetonlar gerçek SOL ile alınır ve gerçek SOL karşılığında geri satılır.',
      },
      rounds: {
        title: 'Bir tur nasıl işler',
        intro: 'Bu kuralları program uygular; site yalnızca gösterir:',
        day: 'S☉Lucky’de dört oyun vardır. Rulette her UTC dakikasında bir tur sürer; günlük piyangoda her UTC gününde, 00:00 UTC’den bir sonraki gece yarısına kadar; saatlik piyangoda ise her UTC saatinde. Sayıyı Tahmin Et oyununda bir turun bitiş zamanı yoktur: bir tahmin sayısını bulana kadar sürer.',
        number:
          'Bir bilet, 0 ile programın yapılandırmasında belirlenen en yüksek sayı arasındaki, rulette ise 0 ile 99 arasındaki tek bir sayıdır. Her sayı, tur başına yalnızca bir bilete ait olabilir.',
        price:
          'Her oyunun kendi bilet fiyatı ve kasa payı vardır. Bunlar, bir tur açıldığında en yüksek sayıyla birlikte kopyalanır ve o tur boyunca sabit kalır. Kasa payı hiçbir zaman havuzun %20’sinden fazla olamaz. Satın alırken, size gösterilen fiyattan asla fazlasını ödemezsiniz.',
        pot: 'Her biletin fiyatı turun havuzuna girer ve turun Solana’daki kendi hesabında jeton olarak sayılır. Piyangolarda 0 ile en yüksek sayı arasında rastgele bir sayı çekilir ve ona en yakın bilet kazanır; eşitlik durumunda küçük sayı kazanır. Rulette oyuncular, operatörün bankasına karşı 0 ile 99 arasındaki sayılara kendi seçtikleri tutarlarda bahis koyar; 0 ile 99 arasında rastgele bir sayı çekilir ve o sayıyı kapsayan her bahis, bahis tutarının 100 ile çarpılıp kapsadığı sayı adedine bölünmesiyle bulunan tutarı, oyunun hesabında belirlenen kasa avantajı düşülmüş ve aşağı yuvarlanmış olarak kazanır. Banka, borçlu olabileceği tutarı jetonlarının onda birinin üzerine çıkaracak hiçbir bahsi kabul etmez. Her bahsin %1’i ruletin büyük ikramiyesine gider. Sayıyı Tahmin Et oyununda yeni tahminler gruplar hâlinde kontrol edilir: bir grubun sayıyı içerme olasılığı, tahminlerinin henüz denenmemiş sayılara oranıdır; bu, tur açılırken gizlenmiş bir sayı için geçerli olasılığın aynısıdır.',
        draw: 'Bir piyango turu sona erdiğinde ya da yeni tahminler kontrol beklemeye başlar başlamaz, herkes turu kapatabilir, çekilişini yapabilir ve ödemesini gerçekleştirebilir. Kazanan biletin sahibi havuzun %80’ini alır, kasa kendi payını alır ve kalanı, oyunun çekilecek bir sonraki turu için programda kalır. Rulette banka, kazanan her bahse kazancını, bahisteki bonus jeton oranıyla aynı oranda bonus jetonla öder ve kaybeden bahisleri tutar. Kazanç ödeyen bir rulet çekilişi, büyük ikramiyeyi 1.440’ta bir şansla vurur; onu vuran bir çekilişin kazanan bahisleri, kazançlarıyla orantılı olarak büyük ikramiyenin %90’ını paylaşır ve %10’u ikramiyede kalır.',
        rent: 'Oyunların hesapları kapandığında kiraları vezneye geri döner: biletler ve bahisler turları ödendiğinde, bir rulet turu ise bittikten bir saat sonra. Bir piyango turunun hesabı, turun herkese açık kaydı olarak Solana’da kalıcı olarak kalır.',
        queens:
          'Queens turlar hâlinde değil, iki oyuncu arasında oynanır. İkisi de jeton cinsinden aynı giriş ücretini yatırır; bu ücret Solana’da maçın kendi hesabında tutulur. Program, ikinci oyuncu katıldığında kimsenin bilmediği bir blok hash’inden her oyuncuya bir şah, bir ila üç vezir ve bir joker dağıtır, her hamleyi ve iki saati denetler ve ödemeyi yapar: kazanan, kasa payı düşülerek iki giriş ücretini de alır; beraberlikte herkesin giriş ücreti kesintisiz geri verilir. Saati biten oyuncu kaybeder; ancak diğer oyuncunun veziri, kalesi ya da piyonu kalmamışsa sonuç beraberliktir. Kimsenin katılmadığı bir maç, giriş ücretini maçı açan oyuncuya geri verir.',
      },
      wallet: {
        title: 'Cüzdanınız ve işlemleriniz',
        own: 'Kendi cüzdanınızla oynarsınız. Anahtarlarınızı asla tutmayız. Jetonlarınız program tarafından cüzdanınız adına tutulur: onları yalnızca cüzdanınız satın alabilir ya da satabilir ve biz onları hareket ettiremeyiz.',
        sign: 'Her işlemi kendiniz ya da cüzdanınızın tarayıcınızda tutulmasına izin verdiği anahtarla imzalarsınız ve Solana’nın ağ ücretlerini siz ödersiniz. Onaylanmış işlemler kesindir: bunları iptal edemez, geri çeviremez ya da iade edemeyiz.',
        public:
          'Bir biletin sayısı, sahibinin adresi ve bilet için seçtiğiniz ülke bayrağı Solana’da kalıcı olarak herkese açıktır. Bunun ne anlama geldiğini {privacy} açıklar.',
        keys: 'Cüzdanınızın anahtarlarını güvende tutun. Biz dahil hiç kimse onları sizin için kurtaramaz.',
      },
      operator: {
        title: 'Operatörün yapabildikleri ve yapamadıkları',
        intro: 'Programın yapılandırmasında bir yetkili tanımlıdır; yetkili şunları yapabilir:',
        price:
          'her oyunun bilet fiyatını (en az 10 jeton) ve kasa payını (en fazla %20) değiştirmek; değişiklik, o oyunun açılacak bir sonraki turundan itibaren geçerli olur;',
        pause:
          'yeni turları ve sandık satışlarını duraklatmak ve yeniden başlatmak. Duraklatma, yeni turların açılmasını ve sandıkların satılmasını engeller: satışta olan bir tur bitene kadar satmaya devam eder, her turun çekilişi ve ödemesi yine yapılabilir ve jetonlar yine geri satılabilir;',
        other: 'hazineyi, en yüksek sayıyı ve yetkilinin kendisini değiştirmek.',
        cannot:
          'Programın kodu, yetkilinin ya da başka birinin bir turun havuzundan jeton almasına veya onları kazananları, kasa payı, kasanın bankası ve oyunun bir sonraki turu ya da büyük ikramiyesi dışında bir yere aktarmasına, kasa payından fazlasını almasına, bir oyuncunun jetonlarını hareket ettirmesine ya da bir alıcıdan kendisine gösterilen fiyattan fazlasını tahsil etmesine izin vermez.',
        upgrade:
          'Program yükseltilebilir: yükseltme yetkisini elinde tutan kişi farklı bir kod dağıtabilir; bu nedenle program değiştirilemez hâle getirilene ya da bir multisig’e devredilene kadar o kişiye güvenmiş olursunuz. Her sürümün kaynak kodu herkese açıktır ve dağıtılmış bir program, README’nin “Verifiable builds” bölümünde açıklandığı şekilde bu kaynakla karşılaştırılarak kontrol edilebilir.',

        cashier:
          'satıştaki sandıkları seçmek ve vezneden hazineye SOL aktarmak. Zincir üstünde hiçbir şey bunu oyundaki jetonların ihtiyaç duymadığı SOL ile sınırlamaz; bu yüzden jetonların geri satılabilmesi, operatörün vezneyi yeterli bakiyede tutmasına bağlıdır;',
      },
      risks: {
        title: 'Riskler',
        intro: 'Oynayarak şunları kabul etmiş olursunuz:',
        bugs: 'program, uygulama ve cüzdanınız dahil yazılımlarda hata olabilir ve bir hata jetonlarınızı ya da SOL’unuzu kaybetmenize yol açabilir;',
        network:
          'Solana ya da sitenin kullandığı RPC uç noktası yavaş, yoğun ya da kapalı olabilir ve bir işlem başarısız olabilir ya da tur kapandıktan sonra ulaşabilir;',
        draw: 'çekiliş, bir tur kapandığında ya da bir tahmin grubu mühürlendiğinde kimsenin bilmediği bir Solana slotunun hash’ini kullanır. Oyuncular bunu tahmin edemez, ancak o slotu üreten doğrulayıcı sonucu etkileyebilir ve bir turu kapatan kişi, elverişsiz bir çekilişi o slot artık okunamayana kadar bekletebilir. Bu, doğrulanabilir bir rastgelelik oracle’ı değildir;',
        site: 'site herhangi bir zamanda erişilemez olabilir. Program ve biletleriniz onsuz da çalışmaya devam eder;',
        law: 'piyangolar ve kripto varlıklarla ilgili yasalar ülkeden ülkeye farklıdır ve değişebilir.',
      },
      use: {
        title: 'Siteyi adil kullanmak',
        body: 'Siteye veya sunucularına saldırmayın, onları aşırı yüklemeyin, sınırlarını aşmaya çalışmayın, diğer oyunculara müdahale etmeyin ya da siteyi yasaları çiğnemek için kullanmayın. Bunu yapan herkesin erişimini engelleyebiliriz.',
      },
      liability: {
        title: 'Garanti yok',
        body: 'Site ve program, hiçbir garanti olmaksızın “olduğu gibi” sunulur. Yasanın izin verdiği ölçüde; kaybedilen biletler, başarısız ya da gecikmiş işlemler, hatalar, ağ sorunları veya adil bulmadığınız bir çekiliş dahil, bunların kullanımından doğan hiçbir kayıptan sorumlu değiliz. Bu koşullardaki hiçbir hüküm, yasanın sınırlamamıza izin vermediği bir sorumluluğu sınırlamaz.',
      },
      openSource: {
        title: 'Açık kaynak',
        body: 'Program, uygulama ve operatör betikleri MIT Lisansı altında açık kaynaktır: bkz. {repository}. Bu lisans kodu kapsar; bu koşullar ise bu sitenin kullanımını kapsar.',
      },
      changes: {
        title: 'Değişiklikler',
        body: 'Bu koşulları güncelleyebiliriz. En üstteki tarih son değişikliği gösterir ve burada gösterilen sürüm o tarihten itibaren geçerlidir.',
      },
      contact: {
        title: 'İletişim',
        body: 'Bu koşullarla ilgili sorular için: {email}.',
      },

      chips: {
        title: 'Jetonlar',
        value:
          'Her oyun, programın cüzdanınız için tuttuğu bir hesapta sayılan jetonlarla oynanır. 100 jeton bir ABD doları değerindedir: bir sandığın fiyatı dolar cinsindendir ve Pyth’in SOL/USD fiyatıyla, güven aralığının alt ucu alınarak SOL olarak ödenir. Program, iki dakikadan eski ya da %2’den daha belirsiz bir fiyatı reddeder.',
        bonus:
          'Daha büyük sandıklar bonus jetonla gelir: 1.000’lik sandıkta %10, 10.000’likte %20, 100.000’likte %30, 1.000.000’lukta %40 ve yalnızca operatör satışa açtığında satışta olan 10.000.000’lukta %50. Bonus jetonlar rulette ve piyangolarda diğer jetonlarınızdan önce harcanır, masalarda ya da Queens’te yatırılamaz ve satılamaz. Bonus jeton içeren bir havuz, kazananlarına aynı oranda, yukarı yuvarlanmış bonus öder.',
        sell: 'Jetonlarınızı, oyunlar duraklatılmışken bile, istediğiniz zaman geri satabilirsiniz; karşılığında Pyth fiyatıyla, güven aralığının üst ucu alınarak ve veznenin %10 ücreti düşülerek SOL alırsınız; yeter ki veznede ödeme için yeterli SOL bulunsun.',
        key: 'Cüzdanınız, tarayıcınızda tutulan bir anahtarın jetonlarınızla 30 güne kadar oynamasına izin verebilir; böylece oyunlar cüzdan onayı gerektirmez. Cüzdanınız bu anahtara ağ ücretleri için biraz SOL da verir. Anahtar jetonlarınızı yalnızca oyunlarda yatırabilir: jeton almak ve satmak her zaman cüzdanınızı gerektirir.',
        rent: 'İlk satın alımınız, jetonlarınızı tutan hesabın kirasını öder. Oyunların açtığı diğer tüm hesapların kirasını vezne öder.',
      },
    },

    privacy: {
      description: 'Solana’da neyin herkese açık olduğu, sunucularımızın neyi gördüğü ve neyi asla toplamadığımız.',
      summary: {
        title: 'Kısaca',
        account: 'Hesap, e-posta ya da kayıt yok. Bir cüzdanla oynarsınız.',
        cookies: 'Site hiçbir çerez yerleştirmez; analiz, reklam ya da izleme aracı yüklemez.',
        database: 'Yalnızca bu sayfada yazanları saklarız; sizinle ilgili verileri satmayız ya da paylaşmayız.',
        public:
          'Biletleriniz tasarım gereği Solana’da herkese açıktır: oyunu herkesin kontrol edebilmesini sağlayan şey budur.',
        controller: 'Siteyi {operator} işletir ve sitenin işlediği verilerden sorumludur.',
      },
      onChain: {
        title: 'Solana’da neler herkese açık',
        intro: 'Bir bilet aldığınızda işlem ve biletin hesabı, şunları herkese açık olarak kaydeder:',
        address: 'cüzdan adresiniz ve imzaladığı işlemler;',
        number: 'seçtiğiniz sayı, tur ve satın alma zamanı;',
        flag: 'bilet için seçtiğiniz ülke bayrağı ya da 🏴‍☠️ korsan bayrağında kalıyorsanız hiçbiri.',
        ledger:
          'Bir turun çekilişi yapıldığında, turun hesabı ayrıca kazananın adresini, kazanan sayıyı ve bayrağını ve ödeme tutarını kaydeder. Jetonlarınız, adresi cüzdanınızın adresinden türetilen bir hesapta sayılır; bu yüzden kaç jetonunuz olduğunu herkes görebilir. Solana herkese açık bir defterdir: bu verileri herkes okuyabilir, birçok kişi kopyalarını saklar ve veriler orada kalıcı olarak kalır. Bir bileti kapatmak hesabını siler, ancak onu oluşturan ve kapatan işlemler defterde kalır. Ne biz ne de bir başkası bunları değiştirebilir veya silebilir.',
        link: 'Bir cüzdan adresi adınız değildir, ancak örneğin kullandığınız bir borsa aracılığıyla sizinle ilişkilendirilebilir. Oyununuzu diğer etkinliklerinizden ayrı tutmak istiyorsanız ayrı bir cüzdan kullanın.',
      },
      servers: {
        title: 'Sunucularımız neleri görür',
        visit: 'Her ziyaret',
        visitBody:
          'Site Cloudflare üzerinde barındırılır. Her web sitesi gibi, sayfaları sunmak ve siteyi kötüye kullanıma karşı korumak için IP adresinizi, tarayıcınızın user agent bilgisini ve istediğiniz sayfaları alır. Cloudflare operasyonel kayıtları {policy} kapsamında sınırlı bir süre saklar. Biz bunları yalnızca siteyi çalıştırmak ve sorunlarını gidermek için kullanırız.',
        policy: 'kendi gizlilik politikası',
        live: 'Canlı masa',
        liveBody:
          'Site açıkken tarayıcınız, herkes orada kimlerin olduğunu ve neler olduğunu görebilsin diye sunucumuzla bir bağlantı sürdürür. Sitedeki herkes şunları görür: yalnızca o bağlantıya özgü rastgele bir kimlik, seçtiğiniz bayrak (korsan bayrağında kalıyorsanız 🏴‍☠️), bir sayı girip girmediğiniz (sayının kendisi asla görünmez) ve bir oyunda az önce bilet aldığınız. Satın aldığınızda sayfanız turu ve sayılarınızı da gönderir: sunucumuz bu biletleri Solana’dan okur ve herkese profil adınızı ve resminizi, profiliniz yoksa kısaltılmış cüzdan adresinizi, sayılarınız ve havuzla birlikte gösterir. Sunucumuzun ödediği ödüller de aynı şekilde gösterilir. Giriş yaptıysanız, geldiğinizde herkes adınızı ve resminizi de görür. Bağlantıyla ilgili hiçbir şey kaydedilmez ya da bağlantı kapandıktan sonra saklanmaz.',
        profile: 'Profiliniz',
        profileBody:
          'Bir profil oluşturursanız sunucumuz onu cüzdan adresinizle birlikte saklar: kullanıcı adınız, bayrağınız, resminiz (oluşturulmuş bir resim ya da yüklediğiniz resim, 64 piksele küçültülmüş olarak) ve 18 yaşında veya daha büyük olduğunuzu onayladığınız zaman. Profil herkese açıktır: herkes onu adresinizle sorgulayabilir ve sitedeki herkes onu bahislerinizin ve kazançlarınızın yanında görür. Giriş yapmak için cüzdanınız; bu sitenin adını, adresinizi, 18+ onayınızı ve 30 gün sonra dolan bir geçerlilik süresini içeren bir mesajı imzalar. Tarayıcınız bu imzayı saklar ve ziyaret ettiğinizde gönderir; sunucumuz onu doğrular ve saklamaz. Profilinizi istediğiniz zaman değiştirebilirsiniz; silinmesini istiyorsanız {email} adresine e-posta gönderin.',
        leaderboard: 'Sıralama',
        leaderboardBody:
          'Sunucumuz, Solana’da bittiğini gördüğü oyunları cüzdan adresine göre sayar: galibiyetler, mağlubiyetler, beraberlikler ve her galibiyetin ne ödediği; toplamda, bu hafta ve her oyun için; ayrıca her cüzdanın son 50 oyunu. Bir piyango ya da rulet turu yalnızca kazananını sayar; bir masa ya da Queens maçı her oyuncuyu sayar. Hepsi Solana’nın herkese açık verilerinden gelir ve sıralamada ve her oyuncunun sayfasında herkese açıktır. Karnenizin silinmesini istiyorsanız {email} adresine e-posta gönderin.',
        chat: 'Sohbetler',
        chatBody:
          'Bir masanın sohbetine ya da site sohbetine yazarsanız sunucumuz satırınızı cüzdan adresiniz ve saatiyle, o sohbetin son 50 satırı arasında saklar ve sitedeki herkes onu profil adınız ve resminizle görür. İşletmeci satırları kaldırabilir ve kuralları çiğneyen bir cüzdanı yasaklayabilir: yasaklı bir cüzdan artık yazamaz, kimseyi davet edemez ve profilini değiştiremez; satırları da site sohbetinden çıkar.',
        reportBody:
          'Bir sohbet satırını bildirirseniz sunucumuz cüzdan adresinizi satırla, yazarının adresiyle ve saatiyle birlikte, işletmecinin okuması için son 200 bildirim arasında saklar.',
        price: 'SOL fiyatı',
        priceBody:
          'Cüzdanınızdaki SOL’u dolar cinsinden göstermek için sunucumuz SOL fiyatını Coinbase’den, Coinbase yanıt vermezse CoinGecko’dan alır ve bir dakika boyunca önbellekte tutar. Bu istekler sunucumuzdan gelir ve sizinle ilgili hiçbir bilgi taşımaz. Veznenin fiyatları Pyth’in Solana’daki fiyat hesabından gelir; uygulama bu hesabı oyunlar gibi okur.',
        push: 'Çekiliş bildirimleri',
        pushBody:
          'Bir oyun için bildirimleri açarsanız, tarayıcınız sunucumuza bir anlık bildirim aboneliği verir: tarayıcınızın anlık bildirim hizmetindeki bir adres (tarayıcıya göre Google, Mozilla, Apple veya Microsoft tarafından işletilir) ve ona gönderilecek mesajları şifrelemek için anahtarlar. Bunu dilinizle ve seçtiğiniz oyunlarla birlikte saklarız, başka hiçbir şeyi değil: cüzdan adresi yok, IP adresi yok. Bu oyunlardan birinin bir turu kazanıldığında sunucumuz sonucu şifreli olarak bu hizmet üzerinden gönderir; hizmet de onu kendi politikası kapsamında tarayıcınıza iletir. Bildirimleri kapatmak aboneliği siler; anlık bildirim hizmeti aboneliğin artık var olmadığını bildirdiğinde de onu sileriz.',
        pushTablesBody:
          'Masalarınız ve maçlarınız için bildirimleri de açarsanız (bunun için giriş yapmanız gerekir), aboneliği cüzdan adresinizle de saklarız; böylece masalarınız ve maçlarınız size ulaşabilir: sıranız, başlayan bir masa, ödenen bir ödül, bir davet ya da bir meydan okuma. Kapattığınızda adres silinir.',
      },
      thirdParties: {
        title: 'Tarayıcınızın kullandığı hizmetler',
        rpc: '{name} ({endpoint}): uygulama oyunu buradan okur ve işlemlerinizi buradan gönderir. Bu uç nokta, operatörünün politikası kapsamında IP adresinizi ve uygulamanın sorguladığı hesapları (cüzdanınızı bağladıktan sonra cüzdanınızınki de dahil) alır.',
        rpcName: 'Bir Solana RPC uç noktası',
        rpcHost: 'bu sitedeki {host}',
        rpcPublic: 'Solana’nın {cluster} için herkese açık uç noktası',
        wallet:
          '{name} (Solflare, Phantom ya da Backpack gibi): kendi üreticisinin yazılımıdır ve kendi politikasına tabidir. Site ondan yalnızca bağlanmasını ve onayladığınız işlemleri imzalamasını ister.',
        walletName: 'Cüzdanınız',
        links:
          '{name}: Solana Explorer, Solana faucet sitesi, GitHub ve sosyal medya hesaplarımız, kendi politikaları olan başka sitelerdir.',
        linksName: 'Açtığınız bağlantılar',
        own: 'Yazı tipleri, sesler ve görseller kendi alan adımızdan gelir; bu yüzden siteyi yüklemek başka hiç kimseyle bağlantı kurmaz.',
      },
      browser: {
        title: 'Tarayıcınızda neler kalır',
        body: 'Uygulama, tarayıcınızın yerel depolamasında birkaç ayar saklar: temanız, son cüzdanınız, oturumunuz, ülke tercihiniz, ses ayarı, diliniz, Queens tahtasının görünümü, veznenin tarzı, ruletin salonu ve sessize aldığınız oyuncular. {cookies} sayfası bunları listeler. Jeton satın alırsanız uygulama ayrıca tarayıcınızın IndexedDB’sinde, cüzdanınızın jetonlarınızla oynamasına izin verdiği bir anahtar saklar: sayfa bu anahtarla imza atabilir ama onu asla okuyamaz.',
        cache:
          'Uygulama, bağlantı olmadan da açılabilmek için ziyaret ettiğiniz sayfaların ve kendi dosyalarının kopyalarını tarayıcınızın önbellek deposunda da saklar. Sitenin her yeni sürümü bunların yerini alır.',
      },
      purposes: {
        title: 'Neden ve asla yapmadıklarımız',
        body: 'Yukarıdaki verileri yalnızca siteyi göstermek, oynamak istediğiniz oyunu çalıştırmak, siteyi güvende tutmak ve sorunları gidermek için işleriz. Sizi izlemeyiz, reklam profili oluşturmayız, reklam göstermeyiz, veri satmayız ve verileri reklamverenlerle paylaşmayız.',
      },
      rights: {
        title: 'Seçenekleriniz ve haklarınız',
        flag: 'Ülke bayrağı olmadan, 🏴‍☠️ korsan bayrağıyla ve profil olmadan oynayabilirsiniz.',
        clear:
          'Tarayıcınızdaki ayarları istediğiniz zaman silebilir, dilediğiniz zaman yeni bir cüzdan kullanabilirsiniz.',
        law: 'Yaşadığınız yere bağlı olarak, hakkınızdaki kişisel verilere erişme, bunları düzeltme veya silme ya da nasıl kullanıldıklarına itiraz etme hakkınız olabilir. {email} adresine e-posta gönderin, size yanıt verelim. Oluşturmayı seçebileceğiniz profil dışında hakkınızda neredeyse hiçbir şey tutmuyoruz ve Solana’da olanı değiştiremez ya da silemeyiz.',
      },
      children: {
        title: 'Çocuklar',
        body: 'S☉Lucky, 18 yaş ve üzeri kişiler içindir. Daha küçük yaştaki hiç kimseye ait verileri bilerek işlemeyiz.',
      },
      changes: {
        title: 'Değişiklikler ve iletişim',
        body: 'Site verileri işleme biçimini değiştirdiğinde bu sayfayı güncelleyeceğiz; en üstteki tarih son değişikliği gösterir. Sorular için: {email}.',
      },
    },

    cookies: {
      description:
        'Çerez yok, izleyici yok: uygulamanın tarayıcınızda sakladığı ayarlar ve bunları nasıl kaldıracağınız.',
      none: {
        title: 'Çerez yok',
        p1: 'S☉Lucky hiçbir çerez yerleştirmez ve hiçbir analiz, reklam ya da izleme betiği yüklemez. Sitenin güvenlik politikası yalnızca kendi alan adından gelen betiklere izin verir.',
        p2: 'Barındırma sağlayıcımız Cloudflare, bot koruması açıkken {cookie} gibi kesinlikle gerekli güvenlik çerezleri yerleştirebilir. Cloudflare bunları, {list} açıkladığı gibi, insanları botlardan ayırt etmek için kullanır.',
        list: 'kendi çerez listesinde',
      },
      storage: {
        title: 'Uygulamanın tarayıcınızda sakladıkları',
        intro:
          'Uygulama, bir sonraki ziyaretinizde de yerinde olmaları için birkaç ayarı tarayıcınızın yerel depolamasına kaydeder. Bunlar cihazınızda kalır, iki istisna dışında: seçtiğiniz bayrak, satın aldığınız biletlere eklenir ve siz sitedeyken sitedeki herkese gösterilir; oturumunuz ise ziyaret ettiğinizde sunucumuza gider ve sunucumuz onun size ait olduğunu doğrular.',
        key: 'Anahtar',
        holds: 'Ne içerir',
        saved: 'Kayıt zamanı',
        wallet: 'Cüzdan eklentiniz kendi verilerini, üreticisinin politikası kapsamında kendisi saklar.',
        cache:
          'Uygulama, bağlantı olmadan da açılabilmek için ziyaret ettiğiniz sayfaların ve kendi dosyalarının kopyalarını tarayıcınızın önbellek deposunda da saklar; sitenin her yeni sürümü bunların yerini alır. Çekiliş bildirimlerini açarsanız tarayıcınız, siz kapatana kadar anlık bildirim aboneliğini de saklar. Jeton satın alırsanız tarayıcınız, cüzdanınızın jetonlarınızla oynamasına izin verdiği anahtarı da IndexedDB’de saklar. Bu sitenin verilerini temizlemek hepsini kaldırır.',
      },
      keys: {
        theme: {
          holds: 'Açık ya da koyu temanız.',
          when: 'Temayı değiştirdiğinizde.',
        },
        look: {
          holds: 'Seçtiğiniz tema: sitenin renkleri.',
          when: 'Bir tema seçtiğinizde.',
        },
        wallet: {
          holds: 'Uygulamanın yeniden bağlanabilmesi için en son bağladığınız cüzdanın adı ve adresi.',
          when: 'Bir cüzdan bağladığınızda; bağlantısını kestiğinizde silinir.',
        },
        session: {
          holds:
            'Oturumunuz: 30 gün boyunca oturumunuz açık kalsın diye cüzdanınızın imzaladığı mesaj, adresiniz ve geçerlilik süresiyle birlikte.',
          when: 'Giriş yaptığınızda ya da profilinizi oluşturduğunuzda; cüzdanınızın bağlantısını kestiğinizde silinir.',
        },
        country: {
          holds: 'Biletleriniz için seçtiğiniz ülke bayrağı ya da 🏴‍☠️ korsan bayrağı.',
          when: 'Bir bayrak seçtiğinizde.',
        },
        sound: {
          holds: 'Seslerin açık mı kapalı mı olduğu.',
          when: 'Sesi kapattığınızda ya da açtığınızda.',
        },
        lang: {
          holds: 'Seçtiğiniz dil; böylece uygulama size tekrar başka bir dil önermez.',
          when: 'Bir dil seçtiğinizde ya da siteyi kendi dilinizde okuma önerisine yanıt verdiğinizde.',
        },
        queensLook: {
          holds: 'Queens’in 3B tahtası için seçtiğiniz taşlar ve tahta.',
          when: 'Bunları bir Queens maçının üstünden seçtiğinizde.',
        },
        muted: {
          holds: 'Sessize aldığınız oyuncular: sohbet satırları ve davetleri bu cihazda gizli kalır.',
          when: 'Bir sohbette bir oyuncuyu sessize aldığınızda ya da sesini açtığınızda.',
        },
        cashierLook: {
          holds: 'Veznede en son seçtiğiniz tarz.',
          when: 'Veznede bir tarz seçtiğinizde.',
        },
        room: {
          holds: 'Rulet masası için seçtiğiniz salon.',
          when: 'Rulette bir salon seçtiğinizde ya da Çin veya Vegas temasını seçtiğinizde.',
        },
      },
      clear: {
        title: 'Kaldırma',
        disconnect: '{key} ve {session} anahtarlarını kaldırmak için uygulamada cüzdanınızın bağlantısını kesin.',
        site: 'Hepsini kaldırmak için tarayıcınızın ayarlarından bu sitenin verilerini temizleyin.',
        private: 'Gizli bir pencerede, pencereyi kapattığınızda silinirler.',
        reset: 'Bunları kaldırmak yalnızca bu ayarları sıfırlar; biletleriniz Solana’dadır ve sizin olmaya devam eder.',
      },
      banner: {
        title: 'Neden çerez bildirimi yok',
        body: 'Burada hiçbir şey sizi izlemez ve yukarıdaki her ayar, siz ayarladığınız için vardır. Bu yüzden kabul edecek ya da reddedecek bir şey yok.',
      },
    },

    play: {
      description: 'Şansın nasıl işlediği ve oynamak eğlenceli olmaktan çıkarsa nereden yardım alabileceğiniz.',
      basics: {
        title: 'Oynamadan önce',
        age: 'S☉Lucky, piyangoların yasal olduğu yerlerde 18 yaş ve üzeri kişiler içindir.',
        test: 'Bu site Solana {cluster} üzerinde çalışır: jetonların bedeli, ücretsiz ve değersiz olan test SOL ile ödenir. Hiç para harcamadan oyunun nasıl işlediğini görmenin iyi bir yoludur.',
        real: 'Bu site Solana Mainnet üzerinde çalışır: jetonların bedeli gerçek SOL ile ödenir.',
        fun: 'Eğlence için oynayın; asla para kazanmak ya da kaybettiğiniz parayı geri kazanmak için oynamayın.',
      },
      odds: {
        title: 'Şansınızı bilin',
        same: 'Piyangolarda rastgele bir sayıya en yakın bilet kazanır: şansınız, sayı aralığının sizin sayılarınıza başkalarınınkinden daha yakın olan payıdır. Rulette 100 sayıdan n tanesini kapsayan bir bahis, 100’de n şansla kazanır. Sayıyı Tahmin Et oyununda her kontrol, sayıyı yeni tahminlerin henüz denenmemiş sayılara oranı kadar bir olasılıkla bulur.',
        label:
          'Hiçbir sayı diğerinden daha şanslı değildir: çekilen sayının aralıktaki herhangi bir sayı olma olasılığı eşittir.',
        fee: 'Kazanan, havuzun %80’ini alır. Program tarafından %20 ile sınırlanan kasa payı kalandan düşülür; geriye kalan da oyunun bir sonraki turuna gider. Rulette bir bahis, adil oranını kasa avantajı düşülmüş olarak öder ve bahsin %1’i büyük ikramiyeyi besler. Yani tüm oyuncular birlikte ele alındığında biletler ve bahisler, onlara harcanan parayı bu pay ya da avantaj düşülmüş olarak geri öder: ortalamada bir bilet ya da bir bahis, maliyetinden daha azını geri getirir.',
        nothing: 'Sitedeki hiçbir şey bu şansı değiştirmez.',
      },
      final: {
        title: 'Biletler kesindir',
        body: 'Bir bilet ya da bahis yapıldıktan sonra iptal edilemez ve bedeli iade edilemez. Jetonlar geri satılabilir, ancak vezne %10’unu alır ve bonus jetonlar satılamaz.',
      },
      habits: {
        title: 'Eğlenceli tutun',
        budget: 'Ne kadar kaybetmeyi göze aldığınıza önceden karar verin ve o miktar bitince durun.',
        chase:
          'Kayıplarınızın peşinden asla koşmayın; asla borç aldığınız parayla ya da ihtiyacınız olan parayla oynamayın.',
        mood: 'Üzgün, yorgun ya da alkollüyken oynamayın.',
        breaks: 'Ara verin ve oyunu hayatınızın birçok parçasından yalnızca biri olarak tutun.',
      },
      limits: {
        title: 'Kendi sınırlarınızı koymak',
        intro:
          'S☉Lucky’de hesap olmadığı için size sınır koyamaz ya da sizi oyundan men edemez. Kendi sınırlarınızı koyabilirsiniz:',
        wallet: 'Yalnızca harcamayı göze aldığınız miktarı tutan ayrı bir cüzdan kullanın.',
        block: 'Siteyi engellemek için bir web sitesi engelleyici ya da cihazınızın ebeveyn denetimlerini kullanın.',
        trust: 'Güvendiğiniz birine anlatın ve sınırlarınıza bağlı kalmanız için ondan yardım isteyin.',
      },
      help: {
        title: 'Yardım almak',
        intro:
          'Oynamak artık eğlenceli değilse ya da yakınınızdaki biri bu konuda endişeliyse, bu bağımsız kuruluşlar ücretsiz ve gizli yardım sunar. Onlarla bir bağlantımız yoktur.',
        worldwide: 'Dünya genelinde: ülkelere göre toplantılar ve iletişim bilgileri.',
        us: 'Amerika Birleşik Devletleri.',
        uk: 'Birleşik Krallık.',
        emergency: 'Siz ya da bir başkası acil tehlike altındaysanız yerel acil durum numarasını arayın.',
      },
    },
  },

  chips: {
    n: '{n} jeton | {n} jeton',
    noPrompt: 'Jetonlarınızdan ödendi: cüzdan onayı yok.',
    buyMore: 'Jeton al',
    get: 'Jeton edinin',
    open: 'Jetonlarınız: {chips}. Vezneyi açın',
  },
  cashier: {
    kicker: 'S☉Lucky jetonları',
    title: 'Vezne',
    description: 'SOL ile jeton alın ya da jetonlarınızı geri satın.',
    close: 'Vezneyi kapat',
    theme: 'Veznenin tarzı',
    themes: {
      chinese: 'Çin',
      vegas: 'Vegas',
      pirate: 'Korsan',
      bitcoin: 'Bitcoin',
    },
    yours: 'Jetonlarınız',
    chips: 'Jeton',
    bonus: 'Bonus',
    bonusHint: 'Kasa oyunlarında oynanır',
    live: 'Bu tarayıcı {date} tarihine kadar jetonlarınızla cüzdan onayı olmadan oynar.',
    notLive:
      'Bir sonraki satın alımınız ya da oyununuz, bu tarayıcının jetonlarınızla 30 gün boyunca cüzdan onayı olmadan oynamasına izin verir.',
    connect: 'Jeton almak için bir cüzdan bağlayın.',
    sell: 'Jeton sat',
    sellAmount: 'Satılacak jeton',
    sellable: 'Satabileceğiniz: {n}',
    all: 'Tümü',
    sellNote:
      'Pyth fiyat aralığının üst ucundan, veznenin %10’u düşülerek SOL olarak ödenir. Bonus jetonlar satılamaz.',
    sellFor: '{chips} sat',
    chests: 'Sandıklar',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue: 'Pyth’in SOL fiyatı şu anda işlem için çok eski ya da çok belirsiz: birazdan yeniden deneyin.',
    closed: 'Vezne henüz açık değil.',
    off: '-%{percent}',
    rare: 'Nadir',
    mix: '{chips} jeton + {bonus} bonus',
    buy: 'Satın al',
    buyChest: '{chips} içeren bir sandık satın al',
    buying: '{chips} satın alınıyor',
    bought: '{chips} satın alındı.',
    selling: '{chips} satılıyor',
    sold: '{chips} satıldı: SOL cüzdanınızda.',
    notes: {
      value:
        '100 jeton {usd} değerindedir. Sandıkların fiyatı dolar cinsindendir ve Pyth’in SOL/USD fiyatıyla, aralığının alt ucu alınarak SOL olarak ödenir.',
      bonus:
        'Bir sandığın indirimi bonus jeton olarak gelir. Bonus rulette ve piyangolarda oynanır, masalarda asla oynanmaz ve satılamaz. Bonus içeren bir havuz, kazananlarına aynı oranda bonus öder.',
      first: 'İlk satın alımınız ayrıca jetonlarınızı tutan hesap için ◎{rent} kira öder.',
    },
  },
};

export default tr;
