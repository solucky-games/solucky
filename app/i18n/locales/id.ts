/** Indonesian: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const id: Dict = {
  meta: {
    title: 'S☉Lucky: permainan lotre di Solana',
    description:
      'Putar rolet setiap menit, pilih angka di lotre harian atau lotre per jam, atau buru angka yang tersembunyi. Pemenang lotre mendapat 80% pot; rolet membayar dengan odds tetap dari bank pengelola dan menumbuhkan jackpot. Setiap tiket, taruhan, pot, dan undian ada di Solana dan bisa diperiksa siapa pun.',
    ogImageAlt: 'S☉Lucky, permainan lotre di Solana',
  },

  nav: {
    play: 'Main',
    skip: 'Langsung ke konten',
    collapse: 'Ciutkan menu',
    expand: 'Bentangkan menu',
  },

  lang: {
    label: 'Bahasa',
  },

  music: {
    label: 'Pemutar musik',
    play: 'Putar',
    pause: 'Jeda',
    next: 'Lagu berikutnya',
    previous: 'Lagu sebelumnya',
    volume: 'Volume',
    seek: 'Posisi dalam lagu',
    credit: 'Musik oleh {artist}, {license}',
  },
  settings: {
    label: 'Pengaturan',
    theme: 'Tema',
    light: 'Terang',
    dark: 'Gelap',
    mode: 'Mode',
    themes: {
      classic: 'Klasik',
      neon: 'Neon',
      jade: 'Giok',
      sakura: 'Sakura',
      aurora: 'Aurora',
      chinese: 'Tiongkok',
      vegas: 'Vegas',
      pirate: 'Bajak laut',
      bitcoin: 'Bitcoin',
    },
    sound: 'Suara',
    back: 'Kembali',
  },

  update: {
    title: 'Versi baru sudah siap',
    hint: 'Muat ulang untuk langsung memakainya. Versi baru juga dimuat otomatis saat kamu pindah halaman berikutnya.',
    reload: 'Muat ulang',
  },

  install: {
    label: 'Pasang aplikasi',
    ios: 'Untuk memasang S☉Lucky, buka menu Bagikan di browser-mu lalu pilih Tambah ke Layar Utama.',
  },

  push: {
    on: 'Beri tahu aku saat ronde permainan ini dimenangkan',
    off: 'Matikan notifikasi permainan ini',
    enabled: 'Notifikasi aktif',
    enabledHint: '{game}: kamu akan mendapat notifikasi setiap kali sebuah ronde dimenangkan.',
    disabled: 'Notifikasi nonaktif',
    blocked: 'Notifikasi diblokir untuk situs ini. Izinkan di pengaturan browser-mu, lalu coba lagi.',
    failed: 'Notifikasi tidak bisa diubah. Coba lagi.',
    lottery: 'Ronde {round}: angka {drawn} terundi. Tiket terdekat, {winning}, memenangkan {prize} chip.',
    guess: 'Ronde {round}: angkanya {winning}. Tebakan yang menemukannya memenangkan {prize} chip.',
    tablesSignIn: 'Masuk dulu dengan dompetmu, supaya kami tahu meja mana yang milikmu.',
    turn: 'Giliranmu.',
    start: 'Mejamu dimulai: tangan pertama sedang dibagikan.',
    won: 'Meja sudah selesai: kamu memenangkan {prize} chip.',
    tablesOn: 'Beri tahu aku soal meja dan pertandinganku',
    tablesOff: 'Matikan notifikasi meja dan pertandinganku',
    tablesEnabledHint:
      'Kamu akan diberi tahu saat giliranmu, saat mejamu dimulai, saat kamu menang, dan saat seseorang mengundang atau menantangmu.',
    invite: '{name} mengundangmu ke mejanya.',
    challenge: '{name} menantangmu bertanding.',
  },

  header: {
    beta: 'Beta',
    getSol: 'Dapatkan SOL',
    faucetTip: 'Membuka faucet Solana dengan alamatmu dan ◎{amount} sudah terisi',
  },

  network: {
    label: 'Jaringan',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster}: chip dibayar dengan SOL uji coba yang tidak punya nilai sungguhan',
    mainHere: 'Solana Mainnet: chip dibayar dengan SOL sungguhan',
    goTest: 'Main dengan SOL uji coba gratis',
    goMain: 'Main dengan SOL sungguhan di Solana Mainnet',
    soon: 'Segera hadir',
  },

  faucet: {
    request: 'Minta SOL uji coba di faucet',
    requestHint: 'Alamatmu dan ◎{amount} sudah terisi: selesaikan verifikasinya, lalu tekan Confirm Airdrop.',
    airdropped: '◎1 berhasil di-airdrop',
    airdroppedHint: 'SOL uji coba sudah masuk di {cluster}. Kamu bisa membeli tiket sekarang.',
    failed: 'Airdrop gagal',
    slow: 'Airdrop diterima, tetapi saldo belum diperbarui. Muat ulang sebentar lagi.',
  },

  footer: {
    license: 'Lisensi MIT',
    program: 'Program {address} di {cluster}.',
    age: 'Khusus 18+. Bermainlah untuk bersenang-senang, dan hanya di tempat lotre legal.',
    legal: 'Legal',
    languages: 'Bahasa',
    source: 'Kode sumber',
    builtOn: 'Dibangun di atas {solana}',
    madeBy: 'Dibuat oleh {nexow}',
  },

  home: {
    lead: 'Rolet yang berputar setiap menit, undian setiap hari, undian setiap jam, dan angka tersembunyi untuk diburu. Pemenang lotre mendapat 80% pot, dan sisanya dibawa ke ronde berikutnya; rolet membayar dengan odds tetap dari bank pengelola dan menumbuhkan jackpot. Setiap chip, setiap tiket, dan setiap undian ada di Solana, tempat siapa pun bisa memeriksanya.',
    playNow: 'Main sekarang',
    howItWorks: 'Cara kerja',

    how: {
      tag: 'Cara kerja',
    },

    fairness: {
      tag: 'Keadilan',
      title: 'Jangan percaya kami. Periksa sendiri.',
      description:
        'S☉Lucky adalah program Solana, bukan server yang memegang uangmu. Aturan-aturan ini ditegakkan oleh kodenya.',
      rules: {
        locked: {
          title: 'Pot terkunci di dalam program',
          description:
            'Chip yang dipasang masuk ke pot ronde, yang dicatat di akun milik ronde itu sendiri. Program hanya membayarkan bagian para pemenang kepada mereka (80% di lotre), mengambil biaya pengelola, dan menaruh sisanya di ronde berikutnya dari permainan itu. Di rolet, bank pengelola menerima taruhan dan membayar setiap taruhan yang menang sesuai odds-nya, dan 1% dari setiap taruhan masuk ke jackpot. Tidak ada yang bisa mengambil chip dari sebuah pot.',
        },
        draw: {
          title: 'Undian yang tak bisa ditebak siapa pun',
          description:
            'Setiap pembelian dicampurkan ke dalam entropi ronde. Saat sebuah ronde berakhir, ronde itu menetapkan sebuah slot beberapa detik ke depan; hash slot itu, yang tidak diketahui siapa pun sampai saat itu, memilih angka yang menjadi patokan semua tiket.',
        },
        anyone: {
          title: 'Siapa pun bisa menjalankannya',
          description:
            'Menutup, mengundi, dan membayar terbuka untuk semua orang. Jika operator menghilang besok, pemain mana pun tetap bisa menuntaskan setiap ronde.',
        },
        browser: {
          title: 'Bisa diperiksa di browser-mu',
          description:
            'Setiap halaman ronde menghitung ulang undian dari data publik: entropi, hash slot, angka yang diundi, dan tiket terdekat. Input sama, pemenang sama.',
        },
        limits: {
          title: 'Batas tegas bagi pengelola',
          description:
            'Program selalu membayar pemenang 80% pot lotre, membayar setiap taruhan rolet yang menang sesuai odds-nya, dan membatasi biaya maksimal 20%. Perubahan harga dan biaya hanya berlaku untuk ronde yang dibuka sesudahnya, dan pembeli tidak pernah membayar lebih dari harga yang ditampilkan kepadanya.',
        },
        guessDraw: {
          title: 'Pemeriksaan yang tak bisa diprediksi siapa pun',
          description:
            'Setiap tebakan dicampurkan ke dalam entropi ronde. Penyegelan tebakan baru menetapkan sebuah slot beberapa detik ke depan; hash slot itu, yang tidak diketahui siapa pun sampai saat itu, menentukan apakah salah satu tebakan itu menemukan angkanya.',
        },
        guessBrowser: {
          title: 'Bisa diperiksa di browser-mu',
          description:
            'Setiap halaman ronde menghitung ulang pemeriksaan yang mengakhiri ronde itu dari data publik: entropi, hash slot, dan tebakan yang menemukan angkanya. Input sama, pemenang sama.',
        },
        open: {
          title: 'Sumber terbuka',
          description: 'Program, aplikasi, dan skrip operator bersifat publik, dengan pengujian untuk setiap aturan.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Pertanyaan',
      description: 'Masih ragu? Program, aplikasi, dan skrip operator bersifat sumber terbuka.',
      readCode: 'Baca kodenya',
      items: {
        what: {
          q: 'Apa itu S☉Lucky?',
          a: 'S☉Lucky adalah empat permainan lotre di Solana buatan Nexow, Inc.: rolet, lotre harian, lotre per jam, dan Tebak Angka. Setiap tiket, setiap taruhan, setiap pot, dan setiap undian adalah akun dari program Solana sumber terbuka, jadi siapa pun bisa memeriksanya. Di lotre dan Tebak Angka, pemenang mendapat 80% pot; biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke ronde berikutnya dari permainan itu. Di rolet, kamu bertaruh melawan pengelola: banknya membayar setiap taruhan yang menang dengan odds tetap, dikurangi keunggulan kecil, dan sebagian dari setiap taruhan menumbuhkan jackpot.',
        },
        roulette: {
          q: 'Bagaimana cara kerja rolet?',
          a: 'Ronde baru dibuka setiap menit (UTC), pada roda berisi angka 0 sampai 99 secara berurutan, tempat 99 bersebelahan dengan 0. Kamu bertaruh melawan pengelola: pasang taruhan sebesar yang kamu mau pada satu angka, satu bagian roda, atau satu warna. Beberapa detik setelah menit berakhir, bola berhenti di sebuah angka acak, dan setiap taruhan yang mencakupnya memenangkan nilai taruhannya dikali 100 dibagi jumlah angka yang dicakup taruhan itu, dikurangi keunggulan pengelola sebesar 2%: 98 kali nilai taruhan pada satu angka. Bank pengelola membayar kemenangannya, dan tidak pernah menerima taruhan yang tidak sanggup dibayarnya. 1% dari setiap taruhan masuk ke jackpot: putaran yang membayar kemenangan punya satu peluang dari 1.440 untuk mengenainya, lalu taruhan yang menang di putaran itu membagi 90% jackpot, sebanding dengan kemenangannya. Satu jam setelah ronde berakhir, akunnya ditutup.',
        },
        guess: {
          q: 'Bagaimana cara kerja Tebak Angka?',
          a: 'Permainannya berjalan seolah setiap ronde menyembunyikan satu angka dari 0 sampai {max} yang tidak diketahui siapa pun, termasuk operator. Setiap tebakan adalah tiket pada angka yang belum dicoba di ronde itu. Setiap beberapa detik, tebakan baru disegel dan diperiksa dengan hash sebuah slot yang tidak bisa diketahui siapa pun sebelumnya. Jika salah satunya tepat, pemiliknya memenangkan 80% pot dan ronde baru langsung dimulai; jika tidak, angka-angka itu gugur dan ronde berlanjut, tanpa batas waktu.',
        },
        real: {
          q: 'Apakah ini uang sungguhan?',
          a: 'Ya. Situs ini berjalan di Solana Mainnet: chip dibeli dengan SOL sungguhan dan dijual kembali untuk SOL sungguhan. Untuk mencoba permainannya dulu dengan SOL uji coba gratis, pilih jaringan uji coba di menu pengaturan. Bermainlah hanya dengan uang yang sanggup kamu relakan, dan hanya di tempat lotere online legal bagimu.',
          test: 'Bukan. Situs ini berjalan di Solana {cluster}, tempat SOL adalah uang uji coba gratis dari faucet dan tidak bernilai, jadi kamu bisa mempelajari permainannya tanpa mengeluarkan apa pun. Permainan yang sama berjalan dengan SOL sungguhan di Solana Mainnet: pilih jaringan itu di menu pengaturan.',
        },
        price: {
          q: 'Berapa harga satu tiket?',
          a: 'Harga setiap permainan ditetapkan on-chain dalam chip dan ditampilkan di halaman Main-nya; di rolet, harga itu adalah taruhan minimum, dan kamu memilih nilai taruhanmu di atasnya. Kamu membeli chip dengan SOL di kasir: 100 chip senilai satu dolar AS menurut harga SOL/USD dari Pyth, dan peti yang lebih besar menambahkan chip bonus, yang bisa dimainkan di rolet dan di lotre tetapi tidak bisa dijual. Menjual kembali chip dikenai biaya 10%. Kasir membayar sewa akun yang dibuka oleh permainan; pembelian pertamamu membayar sewa akun yang menyimpan chip-mu.',
        },
        odds: {
          q: 'Bagaimana peluangku dihitung?',
          a: 'Di lotre, tiket yang paling dekat dengan angka yang diundi akan menang, jadi peluangmu adalah bagian rentang angka yang lebih dekat ke angkamu daripada ke angka orang lain: angka yang jauh dari tiket lain mencakup bagian yang lebih besar. Di rolet, bola berhenti di salah satu dari 100 angka, masing-masing dengan peluang yang sama: taruhan yang mencakup n angka menang n kali dari 100, dan membayar 100 dibagi n kali nilai taruhannya, dikurangi keunggulan pengelola. Di Tebak Angka, setiap pemeriksaan menemukan angkanya dengan peluang sebesar jumlah tebakan baru dibagi angka yang belum dicoba.',
        },
        draw: {
          q: 'Bagaimana jika tidak ada yang mengundi ronde?',
          a: 'Sebuah bot kecil (crank) menutup, mengundi, dan membayar setiap ronde lotre dalam hitungan detik setelah ronde itu berakhir, dan memeriksa tebakan baru setiap beberapa detik. Siapa pun bisa melakukan hal yang sama dari halaman Main. Jika slot yang ditetapkan suatu saat menjadi terlalu lama untuk dibaca (sekitar tiga menit), ronde bisa ditutup lagi untuk menetapkan slot baru; program hanya mengizinkannya setelah slot lama terbukti sudah tidak terjangkau.',
        },
        country: {
          q: 'Kenapa negaraku ditampilkan?',
          a: 'S☉Lucky sejak dulu menampilkan bendera di samping setiap tiket: bendera 🏴‍☠️ Bajak Laut sampai kamu memilih negara, di profilmu atau sebelum membeli. Bendera itu disimpan on-chain bersama tiketmu.',
        },
        validator: {
          q: 'Bisakah validator mencurangi undian?',
          a: 'Pemain tidak bisa: hash pemenang belum ada saat penjualan ditutup. Validator yang menghasilkan slot yang ditetapkan bisa memengaruhinya, dengan memilih apa yang masuk ke blok itu atau dengan melewatkannya. Undian belum memakai oracle keacakan yang dapat diverifikasi; README di GitHub menjelaskan batasan ini.',
        },
      },
    },

    live: {
      drawIn: 'Undian dalam',
      noDeadline: 'Tanpa tenggat',
    },

    split: {
      title: 'dari setiap pot untuk pemenang',
      rouletteTitle: 'dari setiap taruhan kembali sebagai kemenangan, rata-rata',
      lead: 'Program mengkreditkannya dalam chip ke pemilik tiket pemenang saat ronde diselesaikan. Biaya pengelola diambil dari {rest} sisanya, dan yang tersisa dibawa ke ronde berikutnya dari permainan itu.',
      rouletteLead:
        'Setiap taruhan dibayar dengan odds wajarnya, 100 dibagi jumlah angka yang dicakupnya, dikurangi keunggulan pengelola sebesar {rest}, dari bank pengelola, begitu ronde diundi. Selain itu, 1% dari setiap taruhan masuk ke jackpot.',
      back: 'Dibayar kembali',
      edge: 'Keunggulan pengelola',
      winner: 'Pemenang',
      fee: 'Biaya pengelola',
      carry: 'Ronde berikutnya',
    },

    winners: {
      tag: 'Pemenang',
      title: 'Setiap pemenang, on-chain',
      description:
        'Ronde terbaru yang sudah diselesaikan dari permainan ini, dibaca dari akun program. Masing-masing tertaut ke halaman rondenya, tempat hasilnya bisa dihitung ulang.',
      paid: 'Dibayar ke pemenang',
      rounds: 'Ronde diselesaikan',
      empty: 'Belum ada ronde yang diselesaikan.',
      drawn: 'Keluar: {number}',
      found: 'Angka ditemukan',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    title: '{game} di Solana',
    daily: {
      kicker: 'Lotre harian · satu undian sehari',
      title: 'Pilih angka.',
      titleEnd: 'Menang saat tengah malam.',
      lead: 'Satu ronde sehari, dari pukul 00:00 sampai 24:00 UTC. Pilih angka berapa pun dari 0 sampai {max}: tepat setelah tengah malam, sebuah angka diundi secara acak, dan tiket yang paling dekat dengannya memenangkan 80% pot. Biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke hari berikutnya.',
      how: {
        title: 'Empat langkah, satu undian sehari',
        description:
          'Ronde mengikuti kalender UTC: ronde baru dibuka pukul 00:00 UTC dan diundi tepat setelah tengah malam berikutnya.',
      },
      steps: {
        wallet: {
          title: 'Hubungkan dompet',
          description:
            'Solflare, Phantom, Backpack, atau dompet apa pun yang mendukung Wallet Standard. Tanpa akun, tanpa email.',
          when: 'Kapan saja',
        },
        number: {
          title: 'Pilih angkamu',
          description:
            'Angka berapa pun dari 0 sampai {max}. Setiap angka hanya bisa dipegang satu tiket per hari, jadi cepatlah.',
          when: 'Hingga tengah malam UTC',
        },
        pot: {
          title: 'Saksikan pot bertambah',
          description:
            'Setiap tiket menambahkan harganya ke pot, yang disimpan di akun milik ronde itu sendiri di Solana. Tidak ada orang lain yang bisa memindahkannya.',
          when: 'Sepanjang hari',
        },
        win: {
          title: 'Menang saat tengah malam UTC',
          description:
            'Sebuah angka acak diundi, dan tiket yang paling dekat dengannya memenangkan 80% pot. Biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke hari berikutnya.',
          when: 'Tepat setelah tengah malam UTC',
        },
      },
      cta: {
        kicker: 'Diundi setiap hari setelah tengah malam UTC',
        title: 'Pot hari ini sudah menunggu',
        description: 'Pilih angka yang belum diambil siapa pun. Semoga beruntung!',
      },
    },
    hourly: {
      kicker: 'Lotre per jam · 24 undian sehari',
      title: 'Pilih angka.',
      titleEnd: 'Menang tepat di awal jam.',
      lead: 'Ronde baru setiap jam, tepat di awal jam (UTC). Pilih angka berapa pun dari 0 sampai {max}: tepat setelah jam itu berakhir, sebuah angka diundi secara acak, dan tiket yang paling dekat dengannya memenangkan 80% pot. Biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke jam berikutnya.',
      how: {
        title: 'Empat langkah, satu undian per jam',
        description:
          'Ronde mengikuti jam UTC: ronde baru dibuka di awal setiap jam dan diundi tepat setelah jam itu berakhir.',
      },
      steps: {
        wallet: {
          title: 'Hubungkan dompet',
          description:
            'Solflare, Phantom, Backpack, atau dompet apa pun yang mendukung Wallet Standard. Tanpa akun, tanpa email.',
          when: 'Kapan saja',
        },
        number: {
          title: 'Pilih angkamu',
          description:
            'Angka berapa pun dari 0 sampai {max}. Setiap angka hanya bisa dipegang satu tiket per jam, jadi cepatlah.',
          when: 'Hingga akhir jam',
        },
        pot: {
          title: 'Saksikan pot bertambah',
          description:
            'Setiap tiket menambahkan harganya ke pot, yang disimpan di akun milik ronde itu sendiri di Solana. Tidak ada orang lain yang bisa memindahkannya.',
          when: 'Sepanjang jam',
        },
        win: {
          title: 'Menang tepat di awal jam',
          description:
            'Sebuah angka acak diundi, dan tiket yang paling dekat dengannya memenangkan 80% pot. Biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke jam berikutnya.',
          when: 'Tepat setelah jam berakhir',
        },
      },
      cta: {
        kicker: 'Diundi setiap jam, tepat di awal jam',
        title: 'Pot jam ini sudah menunggu',
        description: 'Pilih angka yang belum diambil siapa pun di jam ini. Semoga beruntung!',
      },
    },
    guess: {
      kicker: 'Tebak Angka · tanpa batas waktu',
      title: 'Temukan angkanya.',
      titleEnd: 'Sebelum orang lain.',
      lead: 'Setiap ronde berjalan seolah menyembunyikan satu angka dari 0 sampai {max} yang tidak diketahui siapa pun, termasuk operator. Setiap tebakan adalah tiket pada angka yang belum dicoba siapa pun di ronde itu. Setiap beberapa detik, tebakan baru diperiksa: tebakan yang menemukan angkanya memenangkan 80% pot, dan ronde baru langsung dimulai.',
      how: {
        title: 'Empat langkah, tanpa batas waktu',
        description:
          'Sebuah ronde berlangsung sampai ada tebakan yang menemukan angkanya. Lalu ronde berikutnya dibuka, dengan angka baru untuk ditemukan.',
      },
      steps: {
        wallet: {
          title: 'Hubungkan dompet',
          description:
            'Solflare, Phantom, Backpack, atau dompet apa pun yang mendukung Wallet Standard. Tanpa akun, tanpa email.',
          when: 'Kapan saja',
        },
        guess: {
          title: 'Buat tebakan',
          description:
            'Angka berapa pun dari 0 sampai {max} yang belum dicoba siapa pun di ronde itu. Setiap tebakan adalah satu tiket, dan harganya masuk ke pot.',
          when: 'Kapan saja',
        },
        check: {
          title: 'Diperiksa dalam hitungan detik',
          description:
            'Setiap beberapa detik, tebakan baru disegel dan diperiksa dengan hash sebuah slot yang tidak bisa diketahui siapa pun sebelumnya. Tebakan yang meleset mengeluarkan angkanya dari ronde.',
          when: 'Setiap beberapa detik',
        },
        win: {
          title: 'Temukan lebih dulu',
          description:
            'Tebakan yang menemukan angkanya memenangkan 80% pot. Biaya pengelola diambil dari sisanya, yang tersisa dibawa ke ronde berikutnya, dan ronde baru langsung dimulai.',
          when: 'Saat angkanya ditemukan',
        },
      },
      cta: {
        kicker: 'Diperiksa setiap beberapa detik',
        title: 'Angkanya masih menunggu ditemukan',
        description: 'Coba angka yang belum dicoba siapa pun. Semoga beruntung!',
      },
    },
    roulette: {
      kicker: 'Rolet · satu putaran setiap menit',
      title: 'Pilih angka.',
      titleEnd: 'Menang setiap menit.',
      lead: 'Ronde baru setiap menit (UTC), pada roda berisi angka 0 sampai 99. Bertaruhlah melawan pengelola pada angka, bagian roda, atau warna: beberapa detik setelah menit berakhir, bola berhenti di sebuah angka acak, dan bank pengelola membayar setiap taruhan yang mencakupnya sesuai odds-nya, hingga 98 kali nilai taruhan pada satu angka. 1% dari setiap taruhan menumbuhkan jackpot yang bisa dikenai oleh putaran yang menang.',
      how: {
        title: 'Empat langkah, satu putaran setiap menit',
        description:
          'Ronde mengikuti jam UTC: ronde baru dibuka di awal setiap menit dan diundi beberapa detik setelah menit itu berakhir.',
      },
      steps: {
        wallet: {
          title: 'Hubungkan dompet',
          description:
            'Solflare, Phantom, Backpack, atau dompet apa pun yang mendukung Wallet Standard. Tanpa akun, tanpa email.',
          when: 'Kapan saja',
        },
        number: {
          title: 'Pilih angka-angkamu',
          description:
            'Pilih chip lalu ketuk angka, bagian, atau warna di roda, dari 0 sampai 99. Meja menunjukkan berapa yang dibayar setiap taruhan.',
          when: 'Hingga akhir menit',
        },
        pot: {
          title: 'Jackpot bertambah',
          description:
            'Bank pengelola menerima setiap taruhan dan menahan jumlah yang mungkin harus dibayarnya. 1% dari setiap taruhan masuk ke jackpot.',
          when: 'Sepanjang menit',
        },
        win: {
          title: 'Menang saat roda berhenti',
          description:
            'Bola berhenti di sebuah angka acak, dan setiap taruhan yang mencakupnya dibayar sesuai odds-nya. Putaran yang membayar kemenangan punya 1 peluang dari 1.440 untuk mengenai jackpot: taruhan yang menang di putaran itu membagi 90% darinya.',
          when: 'Beberapa detik setelah menit berakhir',
        },
      },
      cta: {
        kicker: 'Diputar setiap menit',
        title: 'Roda segera berputar lagi',
        description: 'Pasang taruhanmu sebelum menit berakhir. Semoga beruntung!',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Undian',
    pot: 'Pot hari ini',
    potHour: 'Pot jam ini',
    toDraw: 'menuju undian · {day}',
    potMinute: 'Pot menit ini',
    tickets: '{n} tiket hari ini',
    ticketsHour: '{n} tiket jam ini',
    ticketsMinute: '{n} tiket menit ini',
    guesses: '{n} tebakan di ronde ini',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Tiket',
    bets: 'Taruhan',
    players: 'Pemain',
    countries: 'Negara',
    ticket: 'Tiket',
    yourTickets: 'Tiketmu',
    yourBets: 'Taruhanmu',
    winChance: 'Peluang menang',
    chance: 'Peluang',
    todaysPot: 'Pot',
    waiting: 'Menunggu',
    numbersLeft: 'Angka tersisa',
    winners: 'Pemenang',
    averagePot: 'Rata-rata pot',
    biggestPot: 'Pot terbesar',
  },

  countdown: {
    h: 'j',
    m: 'm',
    s: 'd',
    left: 'sisa {time}',
  },

  play: {
    description:
      'Pilih angka di lotre harian atau lotre per jam, atau buru angka yang tersembunyi, dan saksikan pot bertambah secara langsung di Solana.',
    testMoney: 'Kamu bermain di Solana {cluster}: chip dibayar dengan SOL uji coba yang tidak punya nilai sungguhan.',
    localFunds: 'Arahkan dompetmu ke {url}, lalu isi saldonya dengan: {command}',
    phantomFunds:
      'Di Phantom: Settings → Developer Settings → aktifkan Testnet Mode → pilih {cluster}. Lalu dapatkan SOL uji coba gratis dari faucet.',
    openFaucet: 'Buka faucet',
    retry: 'Coba lagi',
    rpcError: 'Tidak dapat menjangkau endpoint RPC Solana ({reason})',
    fundHow: 'Dapatkan SOL uji',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Pilih',
    title: 'Angka',
    win: 'Menangkan',
    taken: 'Sudah diambil di ronde ini',
    range: '0 sampai {max}, satu tiket per angka',
    pad: 'Papan angka',
    reset: 'Atur ulang',
    delete: 'Hapus digit terakhir',
    dip: 'Pilih acak',
    searchCountry: 'Cari negara',
    notSetUp: 'Permainan ini belum disiapkan di jaringan ini.',
    paused: 'Penjualan tiket sedang dijeda.',
    buy: 'Beli {number} seharga {price}',
    takenToday: '{number} sudah diambil',
    outOfRange: 'Angka di luar rentang',
    loading: 'Memuat ronde…',
    unavailable: 'Ronde tidak tersedia',
    closing: 'Ronde ini segera ditutup',
    over: 'Ronde ini sudah selesai',
    full: 'Ronde ini sudah penuh',
    keys: 'Tombol 0–9 untuk mengetik, ⌫ untuk menghapus, Enter untuk membeli.',
    best: 'Posisi terbaik',
    bestHint: 'Memilih angka kosong dengan bagian undian terbesar saat ini',
    share: 'Peluang menang dengan {number}',
    wins: 'Menang jika undian jatuh di {lo} sampai {hi}. Tiket yang dibeli di dekatnya nanti akan memperkecilnya.',
    yourPick: 'Angka Anda',
    line: 'Ketuk atau geser di sepanjang garis untuk memilih angka',
  },

  batch: {
    one: 'Satu angka',
    many: 'Banyak angka',
    from: 'Dari',
    to: 'Sampai',
    count: 'Jumlah',
    upTo: 'Hingga {n}',
    random: 'Acak',
    spread: 'Tersebar',
    randomHint: 'Angka kosong yang dipilih acak dari rentang ini.',
    spreadHint:
      'Angka kosong dengan jarak yang sama di sepanjang rentang. Tiket terdekat yang menang, jadi menyebarkannya menutupi lebih banyak bagian garis.',
    onlyFree: 'Hanya ada {n} angka kosong di rentang ini',
    again: 'Pilih lagi',
    whole: 'Seluruh rentang',
    picked: '{n} angka dipilih',
    share: 'Peluang menang dengan angka-angka ini',
    shareHint: 'Bagian angka-angka ini di garis saat ini. Tiket yang dibeli di dekatnya nanti akan memperkecilnya.',
    chance: 'Peluang salah satu angka ini adalah angka yang tersembunyi',
    none: 'Tidak ada angka kosong untuk dibeli',
    buy: 'Beli {n} tiket seharga {price}',
    viaWallet: '{n} transaksi, disetujui sekali di dompetmu.',
    buying: 'Membeli {n} tiket',
    bought: '{n} tiket dibeli',
    boughtSome: '{n} dari {count} tiket dibeli: orang lain mengambil angka lainnya lebih dulu',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Termasuk {carry} yang dibawa dari ronde sebelumnya',
    split: '80% untuk pemenang · {fee} biaya pengelola · sisanya ke ronde berikutnya',
    inPlay: 'Angka yang dimainkan',
    empty: 'Belum ada tiket',
    beFirst: 'Jadilah yang pertama memilih angka di ronde ini.',
    search: 'Cari angka, dompet, atau negara',
    clearSearch: 'Hapus pencarian',
    noMatch: 'Tidak ada yang cocok dengan “{query}”',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Permainan',
    title: 'Empat cara bermain',
    description:
      'Angka dari 0 sampai {max} di lotre dan Tebak Angka, dan dari 0 sampai 99 di roda rolet. Di lotre dan Tebak Angka, pemenang mendapat 80% pot; biaya pengelola diambil dari sisanya, dan yang tersisa dibawa ke ronde berikutnya. Rolet membayar dengan odds tetap dari bank pengelola dan menumbuhkan jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Tiga cara bermain lainnya',
    discover: 'Jelajahi',
    lottery: { short: 'Lotre' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Meja turnamen Texas Hold’em di Solana: buka meja dengan buy-in, blind, dan hadiahmu sendiri, atau ambil kursi di sebuah meja. Para pemenang dibayar dalam chip.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Blackjack antara dua kubu berisi 1 sampai 3 pemain, langsung: buka meja atau ambil kursi dengan biaya masuknya dalam chip, dan kubu yang memenangkan tangan-tangannya mengambil pot. Siapa saja bisa menonton.',
    },
    baccarat: {
      name: 'Baccarat',
      short: 'Baccarat',
      description:
        'Baccarat di meja langsung dengan 1 sampai 4 kursi per kubu: bayar biaya masuk meja dalam chip untuk duduk bersama Pemain atau Bankir, sebuah slot yang tak bisa diketahui siapa pun membagikan kartunya, dan kubu yang menang berbagi pot. Siapa saja bisa menonton.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Catur dengan pasukan yang dibagikan, satu pemain melawan pemain lain: masing-masing satu raja, satu sampai tiga menteri dan satu joker, memakai jam. Pemenang mengambil kedua biaya masuk.',
    },
    roulette: {
      name: 'Rolet',
      short: 'Rolet',
      description:
        'Putaran setiap menit pada roda berisi 100 angka. Bertaruhlah melawan pengelola: satu angka membayar 98 kali nilai taruhan, dan 1% dari setiap taruhan menumbuhkan jackpot.',
    },
    daily: {
      name: 'Lotre harian',
      short: 'Harian',
      description:
        'Undian setiap hari setelah tengah malam UTC. Tiket yang paling dekat dengan angka yang diundi akan menang.',
    },
    hourly: {
      name: 'Lotre per jam',
      short: 'Per jam',
      description:
        'Undian setiap jam, tepat di awal jam (UTC). Tiket yang paling dekat dengan angka yang diundi akan menang.',
    },
    guess: {
      name: 'Tebak Angka',
      short: 'Tebak',
      description:
        'Tanpa batas waktu. Tebakan baru diperiksa setiap beberapa detik sampai salah satunya menemukan angka ronde; lalu ronde baru dimulai.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Sampai ada yang menemukannya',
    odds: 'Setiap pemeriksaan menemukan angkanya dengan peluang sebesar jumlah tebakan baru dibagi {n} angka yang belum dicoba.',
    bought: 'Tebakan {number} sudah masuk. Tebakan itu diperiksa dalam beberapa detik.',
    sealing: 'Mengunci tebakan terbaru ronde {day}',
    checkNow: 'Periksa sekarang',
    checkHint:
      'Sebuah bot memeriksa tebakan baru setiap beberapa detik. Siapa pun bisa menjalankan pemeriksaan; biayanya hanya biaya jaringan.',
    missed: 'Bukan angkanya: {numbers}',
    left: 'Angkanya adalah salah satu dari {n} angka yang belum dicoba.',
    foundByYou: 'Kamu menemukannya! Angkanya {number}',
    foundByOther: 'Pemain lain menemukan angkanya',
    nextRound: 'Ronde baru dengan angka baru sedang dijual.',
    perGuess: 'Setiap tebakan: 1 dari {n} pada pemeriksaan berikutnya',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips and the weekly pot. */
  roulette: {
    placeBets: 'Pasang taruhanmu',
    noMoreBets: 'Taruhan ditutup',
    lastBets: 'Taruhan terakhir',
    spinning: 'Berputar…',
    landed: 'Bola berhenti di {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Ditambahkan ke chip-mu.',
    paying: 'Ditambahkan ke chip-mu saat ronde diselesaikan.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'Pengelola membayar {amount} kepada taruhan yang menang.',
    nobody: 'Tidak ada taruhan yang menang di putaran ini.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Belum kali ini.',
    table: 'Meja rolet, angka 0 sampai {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, membayar {odds}',
    area: '{label}, membayar {odds}',
    selected: '{stake} siap dipasang',
    yourWin: 'kamu menang {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Satu angka membayar',
    tapHint: 'Pilih chip, lalu ketuk meja.',
    hint: 'Pilih chip, lalu ketuk angka, satu bagian, atau satu warna: setiap ketukan memasang chip itu sekali pada semua angka yang dicakupnya. Jika bola berhenti di salah satunya, pengelola membayar nilai taruhan dikali 100 dibagi jumlah angka yang dicakupnya, dikurangi keunggulannya sebesar {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} siap dipasang',
    upTo: 'Menang hingga',
    fine: 'Sebuah taruhan dibayar dengan odds wajarnya dikurangi keunggulan pengelola sebesar {edge}, dan {jackpot} darinya masuk ke jackpot. Chip bonus memenangkan chip bonus.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: '{stake} di sini menang {amount}',
    place: 'Pasang {price}',
    minimum: 'Taruhan minimum: {price}',
    tooMany: 'Terlalu banyak nilai taruhan yang berbeda: pakai lebih sedikit ukuran chip',
    placing: 'Memasang {amount} di rolet',
    placed: 'Taruhan dipasang: {amount}.',
    clear: 'Hapus',
    undo: 'Urungkan',
    repeat: 'Ulangi taruhan terakhir',
    double: 'Gandakan',
    neighbours: 'Tetangga',
    neighboursHint:
      'Tetangga: setiap angka yang kamu ketuk juga mendapat chip di dua tetangganya di tiap sisi roda, total lima chip.',
    chips: 'Chip',
    chip: 'Chip {amount}',
    custom: 'Jumlah lain (chip)',
    customShort: 'Jumlah',
    noBets: 'Belum ada taruhan di menit ini. Jadilah yang pertama.',
    connect: 'Hubungkan dompet untuk bermain. Taruhan Anda muncul di sini.',
    yourNone: 'Taruhanmu di ronde ini tampil di sini, angka demi angka.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Menang',
    numbers: '{n} angka',
    outside: 'Taruhan luar',
    red: 'Merah',
    black: 'Hitam',
    green: 'Hijau',
    even: 'Genap',
    odd: 'Ganjil',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Putaran terakhir',
    hot: 'Panas',
    cold: '{n} angka tidak muncul dalam {spins} putaran terakhir',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Setiap menit',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Putaran dalam angka',
      from: 'Dari {n} putaran terakhir',
      empty: 'Angka-angkanya muncul di sini setelah bola berhenti beberapa kali.',
      hot: 'Paling sering berhenti di',
      hotNone: 'Belum ada angka yang keluar dua kali.',
      biggest: 'Kemenangan terbesar',
      at: '{round}, angka {number}',
      fair: 'Setiap putaran diundi sendiri-sendiri: putaran sebelumnya tidak mengubah putaran berikutnya.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Ruang',
      classic: 'Klasik',
      vegas: 'Las Vegas',
      macau: 'Makau',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} dari setiap taruhan masuk ke sini. Putaran yang membayar kemenangan punya 1 peluang dari {odds} untuk mengenainya: taruhan yang menang di putaran itu membagi {share} darinya, sebanding dengan kemenangannya, dan sisanya tetap di sini.',
      odds: '1 peluang dari {odds} di setiap putaran yang menang untuk membayar {prize}',
      won: 'Termasuk {amount} dari jackpot',
      hit: 'Jackpot! Taruhan yang menang membagi {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Bank pengelola',
      rules:
        'Pengelola membayar setiap taruhan yang menang dari banknya, yang dicatat on-chain. Bank tidak pernah berutang lebih dari sepersepuluh chip-nya sekaligus: taruhan yang akan melewati batas itu ditolak.',
      room: 'Masih bisa menanggung {amount}',
      closed: 'Bank belum dibuka',
      bets: 'Menit ini: {amount} dipasang',
      short: 'Bank tidak bisa menanggung taruhan ini: pasang lebih sedikit',
      upTo: 'Bank menanggung hingga {amount} pada taruhan ini',
      none: 'Bank tidak bisa menanggung lebih pada taruhan ini menit ini',
      straight: 'Terlalu besar untuk satu angka: bank tidak bisa menanggungnya di sana',
    },
  },

  cards: {
    card: '{rank} {suit}',
    down: 'Kartu tertutup',
    ranks: {
      A: 'As',
      K: 'King',
      Q: 'Queen',
      J: 'Jack',
      T: 'Sepuluh',
      '9': 'Sembilan',
      '8': 'Delapan',
      '7': 'Tujuh',
      '6': 'Enam',
      '5': 'Lima',
      '4': 'Empat',
      '3': 'Tiga',
      '2': 'Dua',
    },
    suits: { s: 'Sekop', h: 'Hati', d: 'Wajik', c: 'Keriting' },
  },

  poker: {
    table: 'Meja poker, Texas Hold’em',
    house: 'Bandar',
    playHouse: 'Lawan bandar',
    houseHint:
      'Bandar S☉Lucky bermain di meja ini seperti pemain lain: ia memutuskan dari dua kartunya sendiri dan papan, tidak pernah dari kartu orang lain.',
    tag: 'Texas Hold’em · meja turnamen',
    intro:
      'Buka meja dengan ketentuanmu sendiri, atau ambil kursi di sebuah meja. Buy-in menjadi hadiahnya, dibayarkan dalam chip kepada para pemenang saat meja selesai.',
    you: 'Kamu',
    dealer: 'Dealer',
    board: 'Kartu bersama',
    pot: 'Pot',
    fold: 'Fold',
    check: 'Cek',
    call: 'Ikut {chips}',
    raise: 'Naikkan',
    raiseTo: 'Naikkan ke {chips}',
    betOf: 'Pasang {chips}',
    allIn: 'All in',
    allInFor: 'All in, {chips}',
    min: 'Min',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Jumlah, dalam chip',
    sit: 'Duduk',
    sitAt: 'Duduk di kursi {n}',
    empty: 'Kursi kosong',
    folded: 'Fold',
    away: 'Tidak di tempat',
    out: 'Tersingkir',
    yourTurn: 'Giliranmu',
    theirTurn: 'Giliran {name}',
    hand: 'Tangan {n}',
    blinds: 'Blind {sb}/{bb}',
    blindsUp: 'Blind naik dua kali lipat dalam {time}',
    lateEntry: 'Masuk susulan: tersisa {time}',
    lateClosed: 'Masuk susulan ditutup',
    waiting: 'Menunggu pemain: tangan pertama dibagikan setelah dua pemain duduk.',
    starting: 'Tangan pertama dalam {n} dtk',
    nextHand: 'Tangan berikutnya segera…',
    wins: '{name} memenangkan {chips}',
    winsWith: '{name} memenangkan {chips} dengan {hand}',
    hands: {
      high: 'high card',
      pair: 'one pair',
      twoPair: 'two pair',
      trips: 'three of a kind',
      straight: 'straight',
      flush: 'flush',
      fullHouse: 'full house',
      quads: 'four of a kind',
      straightFlush: 'straight flush',
    },
    over: 'Meja sudah selesai',
    place: '{n}. {name}',
    paying: 'Hadiah sedang dikirim ke para pemenang…',
    back: 'Semua meja',
    gone: 'Meja ini sudah ditutup, atau tidak pernah dibuka.',
    loading: 'Membaca meja…',
    offline: 'Menghubungkan ke meja…',
    signIn: 'Masuk untuk bermain',
    signInHint: 'Masuk dengan dompetmu supaya meja tahu kursi ini milikmu.',
    leave: 'Keluar dengan buy-in-ku',
    cancel: 'Tutup meja',
    moreChips: 'Beli chip lagi',
    rules:
      'Server situs yang mengocok dan membagikan kartu: tidak ada kartu yang pernah berada on-chain. Akun meja menyimpan setiap buy-in dan membayar peringkat yang dilaporkan server; meja yang belum diselesaikan sehari setelah dimulai mengembalikan setiap buy-in secara penuh.',
    connect: 'Hubungkan dompet untuk bermain. Siapa pun boleh menonton.',
    notSetUp: 'Poker belum dibuka di jaringan ini.',
    paused: 'Meja baru dan buy-in sedang dijeda.',
    lobby: {
      title: 'Meja',
      empty: 'Belum ada meja. Buka yang pertama.',
      open: 'Buka meja',
      players: '{n}/{seats} pemain',
      buyIn: '{min} sampai {max}',
      buyInOne: '{min}',
      prize: 'Hadiah {pot}',
      by: 'oleh {name}',
      statusOpen: 'Terbuka',
      statusLate: 'Masuk susulan',
      statusPlaying: 'Sedang bermain',
      statusOver: 'Selesai',
    },
    terms: {
      title: 'Buka meja',
      hint: 'Ketentuanmu tidak bisa diubah setelah meja dibuka.',
      seats: 'Kursi',
      minBuy: 'Buy-in terendah (chip)',
      maxBuy: 'Buy-in tertinggi (chip)',
      buyHint: 'Minimal {min}.',
      smallBlind: 'Small blind (chip)',
      smallBlindHint: 'Big blind dua kali lipatnya: {bb} chip.',
      level: 'Blind naik dua kali lipat setiap (menit)',
      levelHint: '0 membuat blind tetap seperti semula.',
      late: 'Masuk susulan (menit)',
      lateHint:
        'Setelah tangan pertama, pemain masih bisa duduk atau membeli chip lagi selama waktu ini. Setelah itu, pemain yang kehabisan chip tersingkir.',
      royalty: 'Royaltimu',
      royaltyHint: '{percent}% dari chip yang terjual menjadi milikmu saat meja dibayar. Paling banyak 30%.',
      winners: 'Peringkat berhadiah',
      share: 'Peringkat {n} (%)',
      sum: 'Jumlah semua bagian harus 100%, dengan peringkat pertama yang terbesar.',
      blindTooBig: 'Big blind tidak boleh lebih dari buy-in terendah.',
      split: 'Dari chip yang terjual: {fee}% pengelola, {royalty}% kamu, {prize}% hadiah.',
      submit: 'Buka meja',
    },
    buy: {
      title: 'Beli chip',
      amount: 'Buy-in (chip)',
      range: 'Antara {min} dan {max}.',
      split: 'Chip yang terjual menjadi hadiahnya: {places}. Pengelola mengambil {fee}%, pembuat meja {royalty}%.',
      placeShare: 'peringkat {n} {percent}%',
      submit: 'Buy-in {amount}',
      closed: 'Meja ini tidak lagi menjual chip.',
    },
    chat: {
      title: 'Obrolan',
      viewers: 'Penonton',
      players: 'Pemain',
      placeholder: 'Tulis sesuatu…',
      send: 'Kirim',
      empty: 'Belum ada pesan.',
      signIn: 'Masuk untuk menulis.',
      playersOnly: 'Hanya pemain di meja yang menulis di sini.',
      page: 'Halaman pemain',
      mute: 'Bisukan',
      unmute: 'Batalkan bisu',
      report: 'Laporkan baris ini',
      reported: 'Laporan terkirim ke operator.',
      reportFailed: 'Laporan tidak bisa dikirim.',
      muted: 'Dibisukan',
    },
    history: {
      title: 'Tangan yang dimainkan',
      empty: 'Belum ada tangan yang selesai.',
    },
    news: {
      sat: '{name} duduk',
      left: '{name} meninggalkan meja',
      bust: '{name} tersingkir',
      blinds: 'Blind sekarang {sb}/{bb}',
      over: 'Meja sudah selesai',
      paid: '{name} memenangkan {amount}',
      youPaid: 'Kamu memenangkan {amount}',
      yourTurn: 'Giliranmu di meja poker',
    },
    tx: {
      opening: 'Membuka meja',
      opened: 'Mejamu sudah dibuka',
      buying: 'Membeli chip',
      bought: 'Chip dibeli',
      leaving: 'Meninggalkan meja',
      left: 'Kamu keluar, buy-in-mu sudah kembali',
      cancelling: 'Menutup meja',
      cancelled: 'Meja ditutup',
    },
  },

  blackjack: {
    table: 'Meja blackjack',
    tag: 'Meja langsung',
    intro:
      'Meja yang bisa ditonton siapa saja. Ambil kursi kosong dengan membayar biaya masuk meja, tantang pemain di ruangan, atau buka mejamu sendiri.',
    rules:
      'Server situs yang mengocok dan membagikan kartu: tidak ada kartu yang pernah berada on-chain. Dua kubu berisi 1 sampai 3 pemain dan tanpa bandar, dek baru di setiap tangan. Bergiliran ambil kartu atau berhenti: kubu dengan tangan paling dekat ke 21 memenangkan tangan itu, yang melewati 21 gugur, blackjack mengalahkan 21 lainnya, dan tangan yang seri dimainkan ulang. {s} detik per langkah, lalu kamu berhenti. Kubu pertama yang memenangkan jumlah tangan meja itu mengambil pot-nya.',
    split:
      '{winners}% dari pot diberikan kepada kubu pemenang, dibagi rata, {creator}% kepada pembuka meja, dan {house}% kepada pengelola. Meja yang belum dibayar dalam satu jam mengembalikan setiap biaya masuk.',
    you: 'Kamu',
    sideA: 'Kubu A',
    sideB: 'Kubu B',
    versus: '{a} lawan {b}',
    hand: 'Tangan {n}',
    firstTo: 'Pertama meraih {n}',
    pot: 'Pot {sol}',
    entry: 'Biaya masuk {sol}',
    stood: 'Berhenti',
    bust: 'Lewat 21',
    empty: 'Kursi kosong',
    sit: 'Duduk',
    sitAt: 'Duduk di kursi {n} seharga {sol}',
    waiting: 'Menunggu pemain: {n} dari {seats}',
    starting: 'Semua kursi terisi: membagikan kartu…',
    yourTurn: 'Giliranmu',
    theirTurn: 'Giliran {name}',
    handWon: '{side} memenangkan tangan ini',
    push: 'Seri: tangan dimainkan ulang',
    over: '{side} memenangkan meja',
    paying: 'Membayar para pemenang…',
    paid: '{sol} untuk tiap pemenang',
    hit: 'Ambil',
    stand: 'Berhenti',
    rematch: 'Tanding ulang',
    back: 'Semua meja',
    gone: 'Meja ini sudah tidak ada',
    loading: 'Memuat meja…',
    offline: 'Menghubungkan ke ruangan…',
    signIn: 'Masuk untuk bermain',
    signInHint: 'Tanda tangani dengan dompetmu supaya meja tahu kursi ini milikmu. Tidak ada yang dibelanjakan.',
    connect: 'Hubungkan dompet untuk duduk di meja',
    pickSeat: 'Pilih kursi kosong untuk bermain',
    watching: 'Kamu sedang menonton meja ini',
    leave: 'Keluar dengan biaya masukku',
    cancel: 'Tutup meja',
    notSetUp: 'Blackjack belum dibuka di jaringan ini.',
    paused: 'Permainan sedang dijeda: saat ini meja tidak bisa dibuka atau diisi',
    lobby: {
      title: 'Meja',
      empty: 'Belum ada meja yang dibuka. Buka yang pertama.',
      open: 'Buka meja',
      players: '{n}/{seats}',
      by: 'oleh {name}',
      statusOpen: 'Terbuka',
      statusPlaying: 'Bermain',
      statusOver: 'Selesai',
    },
    floor: {
      title: 'Lantai permainan',
      watch: 'Meja {name}',
    },
    people: {
      title: 'Di ruangan',
      empty: 'Belum ada yang masuk di sini',
      signIn: 'Masuk supaya terlihat di sini',
      challenge: 'Tantang',
      invite: 'Undang',
    },
    open: {
      title: 'Buka meja',
      challenge: 'Tantang {name}',
      hint: 'Kamu menempati kursi pertama dan membayar biaya masuknya. Sebelum tangan pertama, kamu bisa keluar dan membawanya kembali.',
      entry: 'Biaya masuk (chip)',
      entryHint: 'Minimal {min}. Setiap kursi membayarnya.',
      format: 'Pemain',
      target: 'Tangan untuk menang',
      split:
        'Saat semua kursi terisi, pot-nya {pot}: {each} untuk tiap pemenang di kubumu, {other} di kubu lawan, {creator} untukmu atas mejanya, dan {house} untuk pengelola.',
      submit: 'Buka dan duduk seharga {sol}',
    },
    invite: {
      toast: '{name} mengundangmu ke sebuah meja: {format}, biaya masuk {sol}',
      join: 'Lihat mejanya',
      sent: 'Undangan terkirim ke {name}',
    },
    news: {
      sat: '{name} duduk',
      left: '{name} meninggalkan meja',
      youWon: 'Kamu menang {sol}',
      yourTurn: 'Giliranmu di meja blackjack',
    },
    tx: {
      opening: 'Membuka meja',
      opened: 'Meja dibuka, kamu sudah duduk',
      joining: 'Mengambil kursi',
      joined: 'Kamu sudah duduk',
      leaving: 'Meninggalkan meja',
      left: 'Kamu keluar, biaya masukmu kembali',
      cancelling: 'Menutup meja',
      cancelled: 'Meja ditutup',
    },
  },

  queens: {
    challenge: 'Tantang main Queens',
    challenging: 'Tantang {player}: pilih taruhan dan waktu. Pertandingan hanya menunggu dia.',
    anyone: 'Main melawan siapa saja',
    tag: 'Satu lawan satu',
    board: 'Papan Queens',
    light: 'terang',
    dark: 'gelap',
    squareEmpty: '{square}, kosong',
    squarePiece: '{square}, {piece} {side}',
    squareTarget: '{square}, buahmu bisa pindah ke sini',
    pieces: {
      king: 'raja',
      queen: 'menteri',
      rook: 'benteng',
      bishop: 'gajah',
      knight: 'kuda',
      pawn: 'bidak',
    },
    you: 'Kamu',
    winner: 'Pemenang',
    notSetUp: 'Queens belum dibuka di jaringan ini.',
    paused: 'Pertandingan baru sedang dijeda. Pertandingan yang sedang dimainkan berlanjut sampai selesai.',
    connect: 'Hubungkan dompet untuk bermain. Siapa pun boleh menonton.',
    yours: 'Pertandinganmu',
    modes: 'Pilih biaya masuk dan jam',
    mode: '{amount} · {minutes} mnt',
    minutes: '{n} mnt masing-masing',
    someoneWaits: 'Seorang pemain sedang menunggu',
    openOne: 'Buka pertandingan',
    fee: 'Pemenang mengambil kedua biaya masuk dikurangi biaya pengelola {percent}%. Hasil remis mengembalikan tiap biaya masuk, tanpa biaya.',
    live: 'Sedang dimainkan',
    noLive: 'Tidak ada pertandingan yang sedang dimainkan saat ini.',
    recent: 'Baru saja selesai',
    noRecent: 'Tidak ada pertandingan yang selesai dalam satu jam terakhir.',
    howTitle: 'Cara bermain',
    how: {
      deal: 'Tiap pemain mendapat satu raja, satu sampai tiga menteri dan satu joker: kuda, benteng, gajah, bidak atau tidak ada. Buah catur mulai di petak acak pada dua baris milik tiap pemain, tanpa ada yang terserang.',
      moves:
        'Buah catur bergerak seperti dalam catur. Tidak ada rokade, tidak ada en passant dan tidak ada langkah ganda untuk bidak. Bidak yang mencapai baris terjauh menjadi menteri.',
      first:
        'Siapa yang melangkah lebih dulu diundi secara acak, dan langkah pertama pertandingan tidak boleh memberi skak.',
      win: 'Kamu menang dengan skakmat, saat jam pemain lain habis, atau saat ia menyerah.',
      draw: 'Pertandingan berakhir remis karena pat, saat tidak ada pemain yang masih punya menteri, benteng atau bidak, saat kedua pemain sepakat, atau setelah 600 langkah. Jam yang habis melawan pemain tanpa menteri, benteng atau bidak juga remis.',
      clock:
        'Tiap pemain punya satu, tiga atau lima menit untuk seluruh pertandingan. Jammu berjalan selama giliranmu. Jam pertama mulai sepuluh detik setelah pembagian, dan 0.8 detik pertama tiap langkah tidak dihitung.',
      pay: 'Kedua pemain memasang biaya masuk yang sama. Pemenang mengambil kedua biaya masuk dikurangi biaya pengelola. Hasil remis mengembalikan tiap biaya masuk, tanpa biaya.',
      chain:
        'Program di Solana membagikan buah catur dari hash blok yang tidak diketahui siapa pun saat pemain kedua bergabung, memeriksa setiap langkah dan kedua jam, lalu membayar. Pertandingan tetap on-chain selama satu jam setelah selesai.',
    },
    invited: 'Ada tantangan menunggumu',
    waiting: 'Menunggu pemain…',
    dealing: 'Membagikan…',
    inPlay: 'Langkah {n}',
    drawn: 'Remis',
    wonBy: '{player} menang {amount}',
    reasons: {
      pending: 'Belum selesai',
      checkmate: 'Skakmat',
      stalemate: 'Pat',
      material: 'Tidak ada lagi yang bisa memberi mat',
      agreed: 'Remis disepakati',
      time: 'Waktu habis',
      resigned: 'Menyerah',
      moveCap: 'Batas langkah tercapai',
    },
    lobby: 'Semua pertandingan',
    view3d: 'Papan 3D',
    viewFlat: 'Papan datar',
    gone: 'Tidak ada pertandingan di sini. Pertandingan ditutup satu jam setelah selesai, dan yang dibatalkan langsung hilang.',
    stakes: '{amount} masing-masing · {pot} di pertandingan',
    startsIn: 'Jam mulai dalam {n} dtk',
    yourMove: 'Giliranmu',
    theirMove: 'Giliran lawan',
    check: 'Skak',
    sending: 'Mengirim langkahmu…',
    styles: {
      label: 'Bidak dan papan',
      pieces: 'Bidak',
      board: 'Papan',
      marble: 'Marmer',
      casino: 'Kasino',
      simple: 'Sederhana',
      wood: 'Kayu',
      felt: 'Laken',
    },
    youWon: 'Kamu menang {amount}',
    youLost: 'Kamu kalah {amount}',
    cancel: 'Batalkan dan ambil kembali biaya masuk',
    join: 'Gabung dengan {amount}',
    offerDraw: 'Tawarkan remis',
    acceptDraw: 'Terima remis',
    drawOffered: 'Remis ditawarkan',
    drawOfferedYou: 'Pemain lain menawarkan remis. Melangkah berarti menolaknya.',
    resign: 'Menyerah',
    resignSure: 'Menyerah dan kalah di pertandingan ini',
    rematch: 'Tanding ulang',
    acceptRematch: 'Terima tanding ulang',
    tx: {
      opening: 'Membuka pertandingan',
      opened: 'Pertandingan terbuka. Menunggu pemain.',
      joining: 'Bergabung ke pertandingan',
      joined: 'Kamu sudah bergabung. Pembagian datang dalam beberapa detik.',
      moving: 'Langkah',
      offering: 'Tawaran remis',
      resigning: 'Menyerah',
      cancelling: 'Membatalkan pertandingan',
      lost: '{label}: tidak tercatat. Coba lagi.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Meja langsung',
    table: 'Meja baccarat',
    player: 'Pemain',
    banker: 'Bankir',
    /** Beside a hand’s total, for screen readers. */
    total: 'Total {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Natural',
    you: 'Kamu',
    /** What a seat costs each hand. */
    entry: '{amount} per kursi',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Tangan {n} dari {of}',
    roundOpen: 'Tangan {n}',
    /** A table’s creator. */
    by: 'Meja oleh {name}',
    back: 'Semua meja',
    playerWins: 'Pemain menang',
    bankerWins: 'Bankir menang',
    tie: 'Seri',
    youWon: 'Kamu menang {amount}',
    youLost: 'Kamu kalah {amount}',
    push: 'Seri: {amount} kembali kepadamu',
    waiting: 'Menunggu pemain',
    dealing: 'Semua kursi sudah dibayar. Kartu datang dalam beberapa detik.',
    deal: 'Bagikan kartu',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Ketuk kartumu untuk membaliknya',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'Duduk bersama {side} dengan {amount}',
    freeSeat: 'Kursi kosong',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Bagikan sekarang',
    startHint: 'Kamu bisa membagikan kartu setelah tiap kubu punya satu pemain.',
    leave: 'Tinggalkan meja',
    cancel: 'Akhiri meja',
    nextHand: 'Ambil kursi untuk membuka tangan berikutnya.',
    over: 'Meja ini sudah memainkan semua tangannya.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Kubu yang menang berbagi {prize}% dari pot, pembuat meja mengambil {royalty}% dan pengelola {fee}%. Hasil seri mengembalikan semua biaya masuk.',
    rules:
      'Program sendiri yang membagikan setiap tangan, dari hash sebuah slot Solana yang belum tiba saat pembagian ditetapkan: tidak ada server yang melihat kartu lebih dulu. Aturan penarikan kartu punto banco yang biasa berlaku, dan tangan yang paling dekat ke 9 menang.',
    loading: 'Mencari meja…',
    offline: 'Tidak terhubung. Meja kembali saat koneksi pulih.',
    gone: 'Meja ini sudah ditutup.',
    connect: 'Hubungkan dompet untuk bermain.',
    notSetUp: 'Baccarat belum dibuka di jaringan ini.',
    paused: 'Meja dan kursi baru sedang dijeda.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Meja',
      empty: 'Tidak ada meja terbuka. Buka yang pertama.',
      openOne: 'Buka meja',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'lawan',
      open: 'Kursi tersedia',
      dealing: 'Membagikan',
      over: 'Selesai',
    },
    /** The form of a new table. */
    terms: {
      title: 'Buka meja',
      entry: 'Biaya masuk per kursi (chip)',
      minEntry: 'Minimal {amount}',
      format: 'Kursi: Pemain lawan Bankir',
      playerSeats: 'Kursi Pemain',
      bankerSeats: 'Kursi Bankir',
      rounds: 'Tangan',
      one: 'Satu tangan',
      many: 'Beberapa',
      noLimit: 'Tanpa batas',
      seat: 'Kursimu',
      hostOnly: 'Hanya tuan rumah',
      submit: 'Buka meja',
      submitFor: 'Buka dan duduk dengan {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Di ruangan',
      empty: 'Belum ada yang masuk.',
      invite: 'Undang',
      invited: 'Diundang',
      signIn: 'Masuk agar terlihat di sini.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} mengundangmu ke sebuah meja',
      terms: '{player} lawan {banker}, {amount} per kursi',
      go: 'Lihat meja',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Tangan yang dimainkan',
      empty: 'Belum ada tangan.',
    },
    phase: {
      seats: 'Kursi',
      deal: 'Bagi kartu',
      reveal: 'Buka kartu',
      result: 'Hasil',
    },
    tx: {
      opening: 'Membuka meja',
      opened: 'Mejamu sudah terbuka',
      joining: 'Mengambil kursi',
      joined: 'Kamu sudah duduk',
      leaving: 'Meninggalkan meja',
      left: 'Biaya masukmu kembali',
      starting: 'Memulai tangan',
      started: 'Kartu datang dalam beberapa detik',
      cancelling: 'Mengakhiri meja',
      cancelled: 'Meja diakhiri, biaya masuk dikembalikan',
      dealing: 'Membagikan kartu',
      dealt: 'Kartu sudah di meja',
    },
  },

  player: {
    page: 'Pemain',
    yourPage: 'Halaman Anda',
    noProfile: 'Dompet ini belum punya profil.',
    wins: 'Ronde yang dimenangkan',
    noWins: 'Belum ada kemenangan.',
    bets: 'Taruhan terbaru',
    noBets: 'Tidak ada taruhan untuk ditampilkan.',
    record: 'Rekor',
    latest: 'Permainan terakhir',
    outcome: { w: 'Menang', l: 'Kalah', d: 'Seri' },
  },

  share: {
    label: 'Bagikan',
    copied: 'Tautan disalin',
  },

  leaderboard: {
    title: 'Papan peringkat',
    description: 'Pemain yang paling banyak menang di S☉Lucky, minggu ini dan sepanjang masa.',
    week: 'Minggu ini',
    all: 'Sepanjang masa',
    game: 'Permainan',
    allGames: 'Semua permainan',
    record: 'Menang {w} · Kalah {l} · Seri {d}',
    empty: 'Belum ada permainan yang dihitung.',
    failed: 'Papan peringkat tidak bisa dimuat. Coba lagi sebentar lagi.',
    counts:
      'Dihitung dari permainan yang dilihat situs berakhir di Solana: satu ronde lotre atau rolet menghitung pemenangnya, satu meja atau pertandingan Queens menghitung setiap pemain. Minggu dimulai hari Senin pukul 00.00 UTC.',
  },

  siteChat: {
    title: 'Obrolan',
    description: 'Semua orang di situs bisa membacanya; pemain dengan profil bisa menulis.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Ronde {round}',
    winnerTakes: 'Pemenang mendapat {prize}',
    lastDraw: 'Undian terakhir',
    closesIn: 'Tutup dalam',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Belum ada tiket di ronde ini. Pilih angka untuk mendapatkannya.',
    connect: 'Hubungkan dompet untuk bermain. Tiket Anda muncul di sini.',
    missed: 'Meleset',
    won: 'Menang',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'Ronde {round} sudah diundi',
    number: 'Angka pemenang',
    youWon: 'Anda menang {amount}!',
    winner: 'Pemenang mendapat {amount}',
    see: 'Lihat undian',
    close: 'Tutup',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Riwayat',
    total: 'Total',
    games: 'permainan',
    spins: 'putaran',
    waiting: 'Menunggu undian',
    settle: 'Selesaikan',
    settleDay: 'Selesaikan {day}',
    anyone:
      'Siapa pun bisa menutup, mengundi, dan membayar ronde yang sudah selesai. Biayanya hanya biaya jaringan; hadiahnya selalu masuk ke pemenang.',
    winners: 'Pemenang',
    noWinners: 'Belum ada pemenang',
    firstDraw: 'Pemenang pertama akan muncul di sini.',
    chart: 'Pot per ronde',
    chartEmpty: 'Belum ada ronde yang selesai.',
    chartLabel: 'Pot dari {n} ronde terakhir; daftar di bawah memuat setiap nilainya.',
  },

  status: {
    open: 'Terbuka',
    toClose: 'Menunggu ditutup',
    toDraw: 'Menunggu undian',
    checking: 'Memeriksa tebakan',
    unpaid: 'Diundi, belum dibayar',
    paid: 'Dibayar',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} menantangmu main Queens',
    seeChallenge: 'Lihat pertandingan',
    live: 'Langsung',
    connecting: 'Menghubungkan',
    offline: 'Terputus',
    atTable: '{n} di meja',
    picking: '{n} sedang memilih',
    you: 'kamu',
    joined: 'bergabung',
    now: 'sekarang',
    empty: 'Meja sudah dibuka. Tiket berikutnya muncul di sini begitu masuk.',
    emptyBets: 'Taruhan sudah dibuka. Taruhan berikutnya muncul di sini begitu masuk.',
    joinedOne: 'Seorang pemain baru bergabung ke meja',
    joinedMany: '{n} pemain baru bergabung ke meja',
    hereNow: '{n} di sini sekarang',
    locked: '{who} mengunci {number}',
    lockedMany: '{who} mengunci {n} angka',
    potNow: 'Pot kini {pot} dengan {n} tiket',
    potBets: 'Pot kini {pot} dengan {n} taruhan',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} masuk',
    signup: '{who} baru bergabung di S☉Lucky',
    won: '{who} menang {amount}',
    wonWith: '{game}, dengan angka {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Konfirmasi di dompetmu…',
    cancel: 'Batal',
    otherWay: 'Coba cara lain',
    abandoned: 'Halaman berhenti menunggu dompetmu. Jika dompet masih menampilkan permintaan, tolak di sana.',
    done: '{label}: selesai',
    cancelled: '{label}: dibatalkan',
    failed: '{label} gagal',
    view: 'Lihat transaksi',
    buying: 'Membeli angka {number}',
    bought: 'Angka {number} milikmu. Semoga beruntung!',
    repin: 'Menetapkan ulang slot undian untuk {day}',
    closing: 'Menutup {day}',
    drawing: 'Mengundi {day}',
    paying: 'Membayar pemenang {day}',
    paid: '{amount} dibayarkan ke pemenang {day}',
    settleFailed: 'Tidak dapat menyelesaikan {day}',
    slowSlot: 'Jaringan lambat mencapai slot undian. Coba lagi dalam semenit.',
    noWinner: 'Tiket pemenang tidak dapat ditemukan.',
  },

  wallet: {
    connect: 'Hubungkan dompet',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Disarankan',
    title: 'Hubungkan dompet',
    description: 'Dompet Solana apa pun yang mendukung Wallet Standard bisa dipakai.',
    none: 'Tidak ada dompet Solana di browser ini. Pasang salah satunya, lalu muat ulang halaman:',
    phone: 'Browser di ponsel tidak punya ekstensi dompet. Buka S☉Lucky di aplikasi dompetmu untuk terhubung:',
    openIn: 'Buka di {wallet}',
    getApp: 'Belum punya aplikasi dompet? Pasang salah satunya, lalu buka S☉Lucky di sana:',
    failed: 'Tidak dapat menghubungkan {wallet}',
    noAccount:
      '{wallet} tidak membagikan akun Solana. Tambahkan atau pilih akun Solana di {wallet}, lalu hubungkan ulang.',
    copied: 'Alamat disalin',
    balance: 'Saldo',
    ticketsLeft: 'cukup untuk {n} tiket',
    needMore: 'perlu lebih banyak SOL untuk bermain',
    numbers: 'Angkamu di ronde ini',
    copy: 'Salin alamat',
    explorer: 'Explorer',
    play: 'Main',
    disconnect: 'Putuskan',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Silakan duduk',
      signin: 'Selamat datang kembali',
      edit: 'Profilmu',
    },
    body: 'Pilih nama, wajah, dan bendera. Semua orang di S☉Lucky melihatnya saat kamu masuk, bertaruh, dan menang.',
    signinBody: 'Tanda tangani pesan dengan dompetmu untuk masuk sebagai {name} di perangkat ini.',
    name: 'Nama pengguna',
    namePlaceholder: 'lucky_pirate',
    nameHint: '3 sampai 15 huruf, angka, atau _',
    nameTaken: 'Nama itu sudah dipakai orang lain.',
    reroll: 'Wajah baru',
    upload: 'Unggah',
    badImage: 'Gambar itu tidak bisa dipakai. Coba yang lain.',
    flag: 'Benderamu',
    adult: 'Aku berusia 18 tahun atau lebih',
    signNote:
      'Dompetmu akan memintamu menandatangani pesan: tanpa transaksi, tanpa biaya. Ini membuatmu tetap masuk di perangkat ini selama 30 hari.',
    join: 'Tanda tangani & gabung',
    signIn: 'Masuk',
    save: 'Simpan',
    later: 'Nanti saja',
    minting: 'Mencetak {name}',
    mintNote:
      'Dompetmu lebih dulu menyetujui transaksi yang mencetak nama pengguna ini untuknya di Solana: kamu membayar sewa akun dan biaya jaringan.',
    failed: 'Profilmu tidak tersimpan',
    /** In the wallet menu. */
    edit: 'Ubah profil',
    create: 'Buat profil',
  },

  round: {
    title: 'Ronde {day}',
    back: 'Kembali ke permainan',
    notDate:
      'Ini bukan ronde dari permainan ini. Ronde harian diberi nama YYYY-MM-DD, ronde per jam YYYY-MM-DDTHH, ronde rolet YYYY-MM-DDTHH:MM, dan ronde Tebak Angka dengan nomornya.',
    pruned: 'Ronde ini sudah tidak ada on-chain',
    prunedHint:
      'Akun ronde rolet ditutup satu jam setelah ronde berakhir, dan sewanya kembali ke kasir; ronde yang tidak dimainkan siapa pun memang tidak pernah punya akun. Undiannya tetap tercatat di riwayat transaksi program.',
    kicker: 'Ronde',
    nobody: 'Tidak ada yang bermain di ronde ini',
    beFirst: 'Jadilah yang pertama membeli tiket di ronde ini.',
    onlyExists: 'Ronde baru ada setelah tiket pertamanya terjual.',
    pot: 'Pot',
    usd: '{usd} dengan harga hari ini',
    winner: 'Pemenang',
    won: 'Menang {payout} · biaya {fee}',
    unpaid: 'Belum dibayar',
    anyone: 'Siapa pun bisa menuntaskan ronde ini. Biayanya hanya biaya jaringan.',
    settle: 'Selesaikan ronde ini',
    sold: 'Tiket terjual',
    price: 'Harga tiket',
    minBet: 'Taruhan minimum',
    fee: 'Biaya pengelola',
    slot: 'Slot yang ditetapkan',
    check: 'Periksa undian',
    formula: 'keacakan = sha256(entropi ‖ hash slot ‖ slot undian ‖ alamat ronde)',
    recompute: 'Hitung ulang di browser-ku',
    entropy: 'Entropi (setiap pembelian, di-hash berurutan)',
    slotHash: 'Hash slot dari slot {slot} (dibaca program dari sysvar SlotHashes)',
    randomness: 'Keacakan',
    winning: 'Tiket pemenang',
    winningFormula: '8 byte pertama sebagai u64 mod {count} = {drawn}; tiket terdekat memegang {number}',
    winningFormulaRoulette: '8 byte pertama sebagai u64 mod {count} = {drawn}; bola berhenti di {number}',
    ball: 'Bola berhenti di',
    guessFormula:
      '8 byte pertama sebagai u64 mod {left} (angka yang belum dicoba) = {r}, di bawah {batch} (tebakan dalam pemeriksaan): pembelian #{index} menemukan angkanya',
    ok: 'Undiannya terbukti benar.',
    mismatch: 'Tidak cocok: hasil yang tersimpan tidak sesuai dengan inputnya.',
    got: 'Browser-mu mendapatkan {hash}… dan angka {number}.',
    tickets: 'Tiket',
    ticketsHint:
      'Tiket yang ditutup pemiliknya setelah pembayaran tidak lagi tampil di sini; ronde tetap menyimpan totalnya.',
    noTickets: 'Tidak ada tiket terbuka yang tersisa untuk ronde ini.',
    account: 'Akun ronde {address} · {day}',
  },

  country: {
    private: 'Bajak Laut',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Galat {code}',
    title: 'Tak ada keberuntungan di sini',
    body: 'Kucing keberuntungan kami melambai dan terus melambai, tetapi halaman ini tak pernah muncul.',
    brokenTitle: 'Ada yang rusak',
    brokenBody: 'Kucing keberuntungan menjatuhkan sesuatu dari meja. Coba lagi sebentar lagi.',
    home: 'Bawa saya ke beranda',
    retry: 'Coba lagi',
    pet: 'Elus kucing keberuntungan',
    quips: {
      look: 'Meong? Aku sudah cek di bawah setiap koin. Tidak ada.',
      wheel: '{code} bahkan tidak ada di roda. Rodanya hanya sampai 99.',
      wave: 'Aku melambai untuk keberuntungan, bukan untuk halaman yang hilang.',
      fetch: 'Aku mau mengambilkannya untukmu, tapi aku cuma mengambil koin.',
      bag: 'Di kantong keberuntunganku juga tidak ada.',
      again: 'Elus aku lagi. Halamannya tidak akan kembali, tapi rasanya enak.',
      jackpot: 'Jackpot! Sayangnya cuma jackpot elusan. Halamannya masih hilang.',
    },
  },

  errors: {
    rejected: 'Kamu membatalkan permintaan di dompetmu.',
    taken: 'Seseorang sudah memegang angka ini di ronde ini. Pilih angka lain.',
    funds: 'SOL di dompet tidak cukup.',
    noSol: 'Dompet ini belum punya SOL di jaringan ini. Tambahkan sedikit, lalu coba lagi.',
    wrongCluster: 'Dompetmu mengirim transaksi ke jaringan lain. Ganti ke {network}, lalu coba lagi.',
    notSetUp: 'Permainan ini belum disiapkan di jaringan ini.',
    outdated: 'Aplikasi sudah usang. Muat ulang halaman, lalu coba lagi.',
    expired: 'Transaksi kedaluwarsa sebelum dikonfirmasi. Periksa aktivitas dompetmu sebelum mencoba lagi.',
    walletFailed:
      'Dompetmu melaporkan “Unexpected error” dan tidak menandatangani. Tutup jendelanya, kunci lalu buka kunci dompet atau mulai ulang ekstensinya, lalu coba lagi.',
    walletNetwork:
      'Pastikan dompetmu ada di {network} (di Phantom: Settings → Developer Settings → Testnet Mode), atau coba dompet lain.',
    rateLimited: 'Endpoint RPC sedang membatasi permintaan (HTTP 429). Tunggu satu menit, lalu coba lagi.',
    rpcHttp: 'Endpoint RPC menjawab dengan galat HTTP {status}.',
    unknown: 'Terjadi kesalahan.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Hanya otoritas yang dapat melakukan ini.',
      invalidTicketPrice: 'Harga tiket minimal 10 chip.',
      feeTooHigh: 'Biaya melebihi batas 20%.',
      invalidMaxNumber: 'Angka tertinggi harus lebih besar dari nol.',
      paused: 'Penjualan tiket sedang dijeda.',
      wrongRound: 'Tiket hanya bisa dibeli untuk ronde yang sedang dijual.',
      numberOutOfRange: 'Angka di luar rentang.',
      invalidCountry: 'Negara harus berupa kode ISO 3166-1 alpha-2 dengan huruf kapital.',
      roundNotOpen: 'Ronde tidak terbuka.',
      roundNotOver: 'Ronde belum berakhir.',
      roundAlreadyDrawn: 'Ronde sudah diundi.',
      drawStillPossible: 'Slot yang ditetapkan masih bisa diundi.',
      roundNotClosed: 'Ronde belum ditutup.',
      targetSlotNotReached: 'Slot yang ditetapkan belum tercapai.',
      randomnessUnavailable:
        'Hash slot yang ditetapkan belum bisa dibaca; coba lagi sebentar lagi, atau tutup ronde lagi setelah slot itu kedaluwarsa.',
      roundNotDrawn: 'Ronde belum diundi.',
      notWinningTicket: 'Ini bukan tiket pemenang.',
      roundNotSettled: 'Ronde belum diselesaikan.',
      overflow: 'Overflow aritmetika.',
      priceChanged: 'Harga tiket lebih tinggi daripada harga yang kamu setujui.',
      roundFull: 'Ronde ini sudah menjual semua tiket yang bisa ditampungnya.',
      nothingToCheck: 'Tidak ada tebakan baru untuk diperiksa.',
      batchSealed: 'Tebakan terbaru sedang diperiksa; coba lagi dalam beberapa detik.',
      invalidGame: 'Permainan tidak dikenal.',
      ticketsMismatch: 'Berikan satu akun tiket untuk setiap angka, dan minimal satu angka.',
      wrongTicketAccount: 'Ada akun tiket yang tidak cocok dengan angkanya.',
      allTaken: 'Semua angka sudah diambil. Pilih angka lain.',
      notSessionKey: 'Kunci browser ini tidak bisa memainkan chip ini: setujui lagi dengan dompetmu.',
      sessionExpired:
        'Izin browser ini untuk memainkan chip-mu sudah berakhir: dompetmu akan memperbaruinya saat kamu bermain lagi.',
      invalidSessionExpiry: 'Sebuah browser bisa memainkan chip-mu paling lama 30 hari.',
      notPrunable: 'Hanya ronde rolet yang bisa dibersihkan.',
      pruneTooEarly: 'Sebuah ronde tetap on-chain selama satu jam setelah berakhir.',
      invalidBet: 'Taruhan memerlukan angka dari 0 sampai 99 dan nilai taruhan di setiap angka.',
      betTooLow: 'Taruhan ini di bawah taruhan minimum meja.',
      notWinningBet: 'Ini bukan taruhan yang menang.',
      betWon: 'Taruhan ini menang: taruhan ini dibayar, bukan ditutup.',
      stakeTooLow: 'Taruhan di bawah minimum meja.',
      tableNotOpen: 'Meja ini sudah tidak terbuka.',
      seatTaken: 'Kursi itu baru saja diambil. Pilih yang lain.',
      tableStarted: 'Meja sudah dimulai: kursinya ditutup.',
      alreadySeated: 'Kamu sudah duduk di meja ini.',
      tableNotJoined: 'Meja ini tidak sedang menunggu pembagian kartu.',
      tableNotDealt: 'Kartu di meja ini belum dibagikan.',
      ownTable: 'Kamu tidak bisa bergabung ke mejamu sendiri.',
      tableChanged: 'Meja berubah: taruhan atau sisinya bukan yang kamu setujui.',
      tableCloseTooEarly: 'Sebuah meja tetap on-chain selama satu jam setelah kartunya dibagikan.',
      invalidMode: 'Biaya masuk atau jam itu tidak ada.',
      matchNotWaiting: 'Pertandingan ini tidak lagi menunggu pemain.',
      matchExpired:
        'Tidak ada yang menjaga pertandingan ini tetap menunggu. Biaya masuknya kembali kepada pemain yang membukanya.',
      matchStillWaiting: 'Pertandingan ini masih menunggu pemain.',
      matchChanged: 'Pertandingan berubah: biaya masuk, biaya atau jamnya bukan yang kamu setujui.',
      ownMatch: 'Kamu tidak bisa bermain melawan dirimu sendiri.',
      notInvited: 'Pertandingan ini disimpan untuk pemain lain.',
      matchNotDealing: 'Pertandingan ini tidak sedang menunggu pembagian.',
      matchNotPlaying: 'Pertandingan ini tidak sedang dimainkan.',
      notInMatch: 'Kamu tidak bermain di pertandingan ini.',
      notYourTurn: 'Ini bukan giliranmu.',
      staleMove: 'Papan sudah berubah sebelum ini sampai.',
      illegalMove: 'Langkah itu tidak diperbolehkan.',
      outOfTime: 'Jammu sudah habis.',
      clockRunning: 'Jam belum habis.',
      matchNotOver: 'Pertandingan ini belum selesai.',
      matchNotSettled: 'Pertandingan ini belum dibayar.',
      matchCloseTooEarly: 'Pertandingan tetap on-chain selama satu jam setelah selesai.',

      notEnoughChips: 'Chip tidak cukup: beli lagi di kasir.',
      wrongPurse: 'Chip ini milik pemain lain.',
      cashierLow: 'Kasir tidak bisa membayar ini sekarang. Coba jumlah yang lebih kecil, atau coba lagi nanti.',
      chestNotOnSale: 'Peti itu sedang tidak dijual.',
      badPrice: 'Itu bukan harga SOL/USD dari Pyth.',
      priceStale: 'Harga SOL sudah terlalu lama: coba lagi dalam beberapa detik.',
      priceUncertain: 'Harga SOL saat ini terlalu tidak pasti: coba lagi sebentar lagi.',
    },
  },

  legal: {
    kicker: 'Legal',
    updated: 'Terakhir diperbarui {date}',
    onThisPage: 'Di halaman ini',
    others: 'Dokumen legal lainnya',
    translated:
      'Halaman ini adalah terjemahan dari versi asli berbahasa Inggris. Jika keduanya berbeda, yang berlaku adalah versi bahasa Inggris.',
    readEnglish: 'Baca dalam bahasa Inggris',
    repository: 'repositori sumber',

    pages: {
      notice: {
        label: 'Pemberitahuan hukum',
        description: 'Siapa yang menjalankan S☉Lucky, cara menghubungi kami, dan dokumen yang berlaku.',
      },
      terms: {
        label: 'Ketentuan Layanan',
        description:
          'Aturan untuk menggunakan situs dan bermain, serta apa yang dijanjikan dan tidak dijanjikan oleh program.',
      },
      privacy: {
        label: 'Kebijakan Privasi',
        description:
          'Apa yang publik di Solana, apa yang dilihat server kami, dan apa yang tidak pernah kami kumpulkan.',
      },
      cookies: {
        label: 'Cookie & penyimpanan',
        description: 'Tanpa cookie, tanpa pelacak: pengaturan yang disimpan aplikasi di browser-mu.',
      },
      play: {
        label: 'Bermain bertanggung jawab',
        description: 'Cara kerja peluang, dan ke mana mencari bantuan jika bermain tidak lagi menyenangkan.',
      },
    },

    notice: {
      description:
        'Siapa yang menjalankan S☉Lucky, cara menghubungi kami, dan dokumen yang berlaku saat kamu menggunakannya.',
      operator: {
        title: 'Siapa yang menjalankan S☉Lucky',
        body: 'S☉Lucky dibuat dan dijalankan oleh {operator}. Kamu bisa menghubungi kami lewat email di {email} dan mengenal kami lebih jauh di {site}.',
      },
      software: {
        title: 'Program dan situs',
        intro: 'S☉Lucky terdiri dari dua bagian:',
        program:
          '{name}, program Solana yang menjual tiket, menyimpan pot setiap hari, dan membayar pemenang. Situs ini menggunakan program di {address} pada Solana {cluster}. Siapa pun bisa menggunakannya secara langsung, tanpa situs ini.',
        programName: 'Program',
        site: '{name}, yang menampilkan data publik program dan membantumu mengirim transaksi dari dompetmu sendiri, atau dari kunci yang diizinkan dompetmu untuk disimpan di browser-mu guna memainkan chip-mu. Server kami tidak pernah memegang kunci atau SOL milikmu.',
        siteName: 'Situs ini',
      },
      documents: {
        title: 'Dokumen',
        intro: 'Menggunakan situs berarti menerima dokumen-dokumen berikut:',
      },
      security: {
        title: 'Melaporkan masalah keamanan',
        body: 'Mohon jangan membuka issue publik. Kirim email ke {email} dengan subjek {subject}, dan jangan pernah melakukan pengujian terhadap dana pemain lain: gunakan devnet atau validator lokal. Kebijakan keamanan, {file} di {repository}, menjelaskan apa saja yang perlu disertakan dan apa saja yang termasuk dalam cakupan.',
      },
      license: {
        title: 'Lisensi sumber terbuka',
        body: 'Program, aplikasi, dan skrip operator bersifat sumber terbuka di bawah Lisensi MIT ({file} di {repository}), © {years} {operator}. Lisensi tersebut mencakup kodenya; {terms} mencakup penggunaan situs ini.',
      },
    },

    terms: {
      description: 'Aturan penggunaan S☉Lucky, serta apa yang dijanjikan dan tidak dijanjikan oleh programnya.',
      agreement: {
        title: 'Ketentuan ini',
        p1: 'Ketentuan ini berlaku saat kamu menggunakan situs web dan aplikasi S☉Lucky, yang dijalankan oleh {operator} (“kami”). Dengan menggunakannya, kamu menerima ketentuan ini, beserta {privacy} dan halaman {cookies}. Jika kamu tidak menerimanya, jangan gunakan situs ini.',
        p2: 'Permainannya sendiri adalah program Solana: perangkat lunak sumber terbuka yang berjalan di jaringan Solana, bukan di server kami. Situs ini adalah salah satu cara untuk menggunakannya; siapa pun juga bisa menggunakan program secara langsung.',
      },
      eligibility: {
        title: 'Siapa yang boleh bermain',
        age: 'Kamu harus berusia 18 tahun atau lebih.',
        legal:
          'Kamu hanya boleh bermain di tempat lotre dan permainan untung-untungan daring legal bagimu. Memeriksa hal itu adalah tanggung jawabmu; kami tidak memeriksa di mana kamu berada.',
        own: 'Jangan bermain atas nama orang lain, atau dengan SOL yang bukan milikmu.',
      },
      money: {
        title: 'SOL uji coba dan SOL sungguhan',
        test: 'Situs ini berjalan di {cluster}. Chip dibayar dengan SOL uji coba, yang gratis dari faucet dan tidak bernilai: SOL uji coba tidak bisa ditukar dengan uang sungguhan, begitu pula chip atau apa pun yang kamu menangkan dengannya.',
        real: 'Situs ini berjalan di {cluster}. Chip dibeli dengan SOL sungguhan dan dijual kembali untuk SOL sungguhan.',
      },
      rounds: {
        title: 'Cara kerja ronde',
        intro: 'Program menegakkan aturan-aturan ini; situs hanya menampilkannya:',
        day: 'S☉Lucky punya empat permainan. Di rolet, satu ronde berjalan setiap menit UTC; di lotre harian, setiap hari UTC, dari pukul 00:00 UTC hingga tengah malam berikutnya; di lotre per jam, setiap jam UTC. Di Tebak Angka, ronde tidak punya waktu berakhir: ronde berjalan sampai sebuah tebakan menemukan angkanya.',
        number:
          'Satu tiket adalah satu angka, dari 0 hingga angka tertinggi yang ditetapkan dalam konfigurasi program, atau dari 0 hingga 99 di rolet. Setiap angka hanya bisa dipegang satu tiket per ronde.',
        price:
          'Setiap permainan punya harga tiket dan biaya pengelolanya sendiri. Keduanya disalin, bersama angka tertinggi, saat ronde dibuka, dan tetap sama selama ronde itu. Biaya tidak pernah bisa lebih dari 20% pot. Saat membeli, kamu tidak pernah membayar lebih dari harga yang ditampilkan kepadamu.',
        pot: 'Harga setiap tiket masuk ke pot ronde, yang dicatat dalam chip di akun milik ronde itu sendiri di Solana. Di lotre, sebuah angka acak dari 0 sampai angka tertinggi diundi dan tiket yang paling dekat dengannya menang; jika seri, angka yang lebih kecil yang menang. Di rolet, pemain bertaruh melawan bank operator dengan nilai yang mereka pilih pada angka 0 sampai 99; sebuah angka acak dari 0 sampai 99 diundi, dan setiap taruhan yang mencakupnya memenangkan nilai taruhannya dikali 100 dibagi jumlah angka yang dicakupnya, dikurangi keunggulan pengelola yang ditetapkan di akun permainan, dibulatkan ke bawah. Bank tidak menerima taruhan yang akan membuat jumlah yang mungkin harus dibayarnya melebihi sepersepuluh chip-nya. 1% dari setiap taruhan masuk ke jackpot rolet. Di Tebak Angka, tebakan baru diperiksa per kelompok: sebuah kelompok memuat angkanya dengan peluang sebesar jumlah tebakannya dibagi angka yang belum dicoba, peluang yang sama seperti untuk angka yang disembunyikan saat ronde dibuka.',
        draw: 'Setelah sebuah ronde lotre berakhir, atau begitu ada tebakan baru yang menunggu pemeriksaan, siapa pun bisa menutup ronde, mengundinya, dan membayarnya. Pemilik tiket pemenang menerima 80% pot, pengelola menyimpan biayanya, dan sisanya tetap di program untuk ronde berikutnya dari permainan itu yang akan diundi. Di rolet, bank membayar setiap taruhan yang menang kemenangannya, dengan proporsi chip bonus yang sama seperti taruhannya, dan menyimpan taruhan yang kalah. Undian rolet yang membayar kemenangan mengenai jackpot dengan satu peluang dari 1.440; taruhan yang menang di undian yang mengenainya membagi 90% jackpot sebanding dengan kemenangannya, dan 10% tetap di dalamnya.',
        rent: 'Kasir mendapatkan kembali sewa akun-akun permainan saat akun itu ditutup: tiket dan taruhan setelah rondenya dibayar, ronde rolet satu jam setelah berakhir. Akun ronde lotre tetap ada di Solana selamanya, sebagai catatan publik ronde itu.',
        queens:
          'Queens dimainkan antara dua pemain, bukan dalam ronde. Keduanya memasang biaya masuk yang sama dalam chip, yang disimpan oleh akun pertandingan itu sendiri di Solana. Program membagikan kepada tiap pemain satu raja, satu sampai tiga menteri dan satu joker dari hash blok yang tidak diketahui siapa pun saat pemain kedua bergabung, memeriksa setiap langkah dan kedua jam, lalu membayar: pemenang menerima kedua biaya masuk dikurangi biaya pengelola, dan hasil remis mengembalikan tiap biaya masuk tanpa biaya. Pemain yang jamnya habis kalah, kecuali pemain lain tidak lagi punya menteri, benteng atau bidak, yang berarti remis. Pertandingan yang tidak diikuti siapa pun mengembalikan biaya masuknya kepada pemain yang membukanya.',
      },
      wallet: {
        title: 'Dompet dan transaksimu',
        own: 'Kamu bermain dengan dompetmu sendiri. Kami tidak pernah memegang kuncimu. Chip-mu disimpan oleh program untuk dompetmu: hanya dompetmu yang bisa membeli atau menjualnya, dan kami tidak bisa memindahkannya.',
        sign: 'Kamu menandatangani sendiri setiap transaksi, atau dengan kunci yang diizinkan dompetmu untuk disimpan browser-mu, dan kamu membayar biaya jaringan Solana. Transaksi yang sudah dikonfirmasi bersifat final: kami tidak bisa membatalkan, membalikkan, atau mengembalikan dananya.',
        public:
          'Angka sebuah tiket, alamat pemiliknya, dan bendera negara yang kamu pilih untuknya bersifat publik di Solana untuk selamanya. {privacy} menjelaskan apa artinya.',
        keys: 'Jaga kunci dompetmu tetap aman. Tidak ada siapa pun, termasuk kami, yang bisa memulihkannya untukmu.',
      },
      operator: {
        title: 'Apa yang bisa dan tidak bisa dilakukan operator',
        intro: 'Konfigurasi program memiliki otoritas, yang dapat:',
        price:
          'mengubah harga tiket (minimal 10 chip) dan biaya pengelola (maksimal 20%) setiap permainan, berlaku mulai ronde berikutnya dari permainan itu yang dibuka;',
        pause:
          'menjeda dan melanjutkan ronde baru dan penjualan peti. Jeda mencegah ronde baru dibuka dan peti dijual: ronde yang sudah dijual tetap berjalan sampai selesai, setiap ronde tetap bisa diundi dan dibayar, dan chip tetap bisa dijual kembali;',
        other: 'mengubah treasury, angka tertinggi, dan otoritas itu sendiri.',
        cannot:
          'Kode program tidak mengizinkan otoritas, atau siapa pun, mengambil chip dari pot sebuah ronde atau mengkreditkannya ke mana pun selain kepada para pemenangnya, biaya pengelola, bank pengelola, dan ronde berikutnya atau jackpot permainan itu, mengambil lebih dari biaya, memindahkan chip seorang pemain, atau menagih pembeli lebih dari harga yang ditampilkan kepadanya.',
        upgrade:
          'Program ini dapat di-upgrade: siapa pun yang memegang otoritas upgrade-nya bisa men-deploy kode yang berbeda, jadi kamu memercayai mereka sampai program dibuat tidak dapat diubah atau diserahkan ke multisig. Kode sumber setiap versi bersifat publik, dan program yang sudah di-deploy dapat dicocokkan dengannya seperti dijelaskan di bagian “Verifiable builds” pada README.',

        cashier:
          'memilih peti yang dijual, dan memindahkan SOL dari kasir ke treasury. Tidak ada apa pun on-chain yang membatasi ini pada SOL yang tidak dibutuhkan oleh chip yang beredar, jadi penjualan kembali chip bergantung pada operator yang menjaga dana kasir tetap cukup;',
      },
      risks: {
        title: 'Risiko',
        intro: 'Dengan bermain, kamu menerima bahwa:',
        bugs: 'perangkat lunak bisa memiliki bug, termasuk program, aplikasi, dan dompetmu, dan sebuah bug bisa membuatmu kehilangan chip atau SOL;',
        network:
          'Solana atau endpoint RPC yang digunakan situs bisa lambat, padat, atau mati, dan sebuah transaksi bisa gagal atau baru tiba setelah ronde ditutup;',
        draw: 'undian menggunakan hash dari sebuah slot Solana yang tidak diketahui siapa pun saat sebuah ronde ditutup atau sekelompok tebakan dikunci. Pemain tidak bisa menebaknya, tetapi validator yang menghasilkan slot itu bisa memengaruhinya, dan siapa pun yang menutup ronde bisa menahan hasil undian yang tidak menguntungkan sampai slot itu tidak bisa dibaca lagi. Ini bukan oracle keacakan yang dapat diverifikasi;',
        site: 'situs bisa tidak tersedia kapan saja. Program, dan tiketmu, tetap berfungsi tanpanya;',
        law: 'hukum tentang lotre dan aset kripto berbeda di setiap negara dan bisa berubah.',
      },
      use: {
        title: 'Menggunakan situs secara wajar',
        body: 'Jangan menyerang atau membebani situs atau servernya, mencoba mengakali batasannya, mengganggu pemain lain, atau menggunakan situs untuk melanggar hukum. Kami dapat memblokir akses siapa pun yang melakukannya.',
      },
      liability: {
        title: 'Tanpa jaminan',
        body: 'Situs dan program disediakan “apa adanya”, tanpa jaminan apa pun. Sejauh diizinkan oleh hukum, kami tidak bertanggung jawab atas kerugian apa pun yang timbul dari penggunaannya, termasuk tiket yang hilang, transaksi yang gagal atau terlambat, bug, masalah jaringan, atau undian yang kamu anggap tidak adil. Tidak ada isi ketentuan ini yang membatasi tanggung jawab yang menurut hukum tidak boleh kami batasi.',
      },
      openSource: {
        title: 'Sumber terbuka',
        body: 'Program, aplikasi, dan skrip operator bersifat sumber terbuka di bawah Lisensi MIT: lihat {repository}. Lisensi itu mencakup kodenya; ketentuan ini mencakup penggunaan situs ini.',
      },
      changes: {
        title: 'Perubahan',
        body: 'Kami dapat memperbarui ketentuan ini. Tanggal di bagian atas menunjukkan perubahan terakhir, dan versi yang ditampilkan di sini berlaku sejak tanggal tersebut.',
      },
      contact: {
        title: 'Kontak',
        body: 'Pertanyaan tentang ketentuan ini: {email}.',
      },

      chips: {
        title: 'Chip',
        value:
          'Setiap permainan dimainkan dengan chip, yang dicatat di akun yang disimpan program untuk dompetmu. 100 chip senilai satu dolar AS: peti diberi harga dalam dolar dan dibayar dalam SOL menurut harga SOL/USD dari Pyth, diambil di batas bawah rentang keyakinannya. Program menolak harga yang lebih lama dari dua menit atau yang ketidakpastiannya lebih dari 2%.',
        bonus:
          'Peti yang lebih besar disertai chip bonus: 10% untuk peti 1.000, 20% untuk peti 10.000, 30% untuk peti 100.000, 40% untuk peti 1.000.000, dan 50% untuk peti 10.000.000, yang hanya dijual saat operator membukanya. Chip bonus dipakai lebih dulu daripada chip-mu yang lain di rolet dan di lotre, tidak bisa dipasang di meja atau di Queens, dan tidak bisa dijual. Pot yang berisi chip bonus membayar para pemenangnya bonus dalam proporsi yang sama, dibulatkan ke atas.',
        sell: 'Kamu bisa menjual kembali chip kapan saja, bahkan saat permainan dijeda, untuk SOL menurut harga Pyth yang diambil di batas atas rentang keyakinannya, dikurangi biaya kasir 10%, selama kasir memiliki cukup SOL untuk membayar.',
        key: 'Dompetmu bisa mengizinkan kunci yang disimpan di browser-mu memainkan chip-mu hingga 30 hari, sehingga permainan tidak memerlukan konfirmasi dompet, dan memberi kunci itu sedikit SOL untuk biaya jaringan. Kunci itu hanya bisa memasang chip-mu di permainan: membeli dan menjual chip selalu memerlukan dompetmu.',
        rent: 'Pembelian pertamamu membayar sewa akun yang menyimpan chip-mu. Kasir membayar sewa setiap akun lain yang dibuka oleh permainan.',
      },
    },

    privacy: {
      description: 'Apa yang publik di Solana, apa yang dilihat server kami, dan apa yang tidak pernah kami kumpulkan.',
      summary: {
        title: 'Singkatnya',
        account: 'Tidak ada akun, email, atau pendaftaran. Kamu bermain dengan dompet.',
        cookies: 'Situs ini tidak memasang cookie dan tidak memuat analitik, iklan, atau pelacak.',
        database:
          'Kami hanya menyimpan yang dicantumkan halaman ini, dan kami tidak menjual atau membagikan data tentang dirimu.',
        public:
          'Tiketmu bersifat publik di Solana, memang dirancang begitu: itulah yang memungkinkan siapa pun memeriksa permainannya.',
        controller: '{operator} menjalankan situs ini dan bertanggung jawab atas data yang ditanganinya.',
      },
      onChain: {
        title: 'Apa yang publik di Solana',
        intro: 'Saat kamu membeli tiket, transaksi dan akun tiket mencatat secara publik:',
        address: 'alamat dompetmu, dan transaksi yang ditandatanganinya;',
        number: 'angka yang kamu pilih, rondenya, dan waktu pembelian;',
        flag: 'bendera negara yang kamu pilih untuk tiket itu, atau tidak ada jika kamu tetap memakai bendera 🏴‍☠️ Bajak Laut.',
        ledger:
          'Saat sebuah ronde diundi, akunnya juga mencatat alamat pemenang, angka pemenang beserta benderanya, dan jumlah pembayarannya. Chip-mu dicatat di akun yang alamatnya berasal dari alamat dompetmu, jadi siapa pun bisa melihat berapa banyak chip yang kamu punya. Solana adalah buku besar publik: siapa pun bisa membaca data ini, banyak orang menyimpan salinannya, dan data itu tetap ada di sana selamanya. Menutup tiket akan menghapus akunnya, tetapi transaksi yang membuat dan menutupnya tetap ada di buku besar. Baik kami maupun siapa pun tidak bisa mengubah atau menghapusnya.',
        link: 'Alamat dompet bukanlah namamu, tetapi bisa dikaitkan denganmu, misalnya melalui exchange yang pernah kamu gunakan. Gunakan dompet terpisah jika kamu ingin memisahkan aktivitas bermainmu dari aktivitasmu yang lain.',
      },
      servers: {
        title: 'Apa yang dilihat server kami',
        visit: 'Setiap kunjungan',
        visitBody:
          'Situs ini di-hosting di Cloudflare. Seperti situs web lainnya, situs ini menerima alamat IP-mu, user agent browser-mu, dan halaman yang kamu minta, untuk menyajikannya dan melindungi situs dari penyalahgunaan. Cloudflare menyimpan log operasional untuk waktu terbatas sesuai {policy}. Kami menggunakannya hanya untuk menjalankan dan memperbaiki situs.',
        policy: 'kebijakan privasinya sendiri',
        live: 'Meja langsung',
        liveBody:
          'Selama situs terbuka, browser-mu menjaga koneksi ke server kami agar semua orang bisa melihat siapa yang ada di sana dan apa yang terjadi. Semua orang di situs melihat ID acak khusus untuk koneksi itu, bendera yang kamu pilih (🏴‍☠️ jika kamu tetap memakai bendera Bajak Laut), apakah kamu sedang memasukkan angka, tidak pernah angkanya sendiri, dan bahwa kamu baru saja membeli tiket di sebuah permainan. Saat kamu membeli, halamanmu juga mengirim ronde dan angka-angkamu: server kami membaca tiket-tiket itu di Solana dan menampilkan kepada semua orang nama dan gambar profilmu, atau alamat dompetmu yang dipersingkat jika kamu tidak punya profil, beserta angka-angkamu dan pot-nya. Hadiah yang dibayarkan server kami ditampilkan dengan cara yang sama. Jika kamu sudah masuk, semua orang juga melihat nama dan gambarmu saat kamu datang. Tidak ada apa pun tentang koneksi itu yang disimpan atau dipertahankan setelah koneksi ditutup.',
        profile: 'Profilmu',
        profileBody:
          'Jika kamu membuat profil, server kami menyimpannya di bawah alamat dompetmu: nama penggunamu, benderamu, gambarmu (gambar yang dibuat otomatis, atau yang kamu unggah, diperkecil menjadi 64 piksel), dan kapan kamu mengonfirmasi bahwa usiamu 18 tahun atau lebih. Profil ini publik: siapa pun bisa mencarinya lewat alamatmu, dan semua orang di situs melihatnya di samping taruhan dan kemenanganmu. Untuk masuk, dompetmu menandatangani pesan yang menyebutkan situs ini, alamatmu, konfirmasi 18+ milikmu, dan masa berlaku yang berakhir 30 hari kemudian. Browser-mu menyimpan tanda tangan itu dan mengirimkannya saat kamu berkunjung; server kami memeriksanya dan tidak menyimpannya. Kamu bisa mengubah profilmu kapan saja; untuk menghapusnya, kirim email ke {email}.',
        leaderboard: 'Papan peringkat',
        leaderboardBody:
          'Server kami menghitung, per alamat dompet, permainan yang dilihatnya berakhir di Solana: menang, kalah, seri, dan berapa yang dibayar setiap kemenangan, secara total, minggu ini, dan per permainan, serta 50 permainan terakhir setiap dompet. Satu ronde lotre atau rolet hanya menghitung pemenangnya; satu meja atau pertandingan Queens menghitung setiap pemain. Semuanya berasal dari data publik Solana dan juga publik, di papan peringkat dan di halaman setiap pemain. Untuk menghapus rekormu, kirim email ke {email}.',
        chat: 'Obrolan',
        chatBody:
          'Jika kamu menulis di obrolan meja atau obrolan situs, server kami menyimpan barismu beserta alamat dompetmu dan waktunya, di antara 50 baris terakhir obrolan itu, dan semua orang di situs melihatnya dengan nama profil dan gambarmu. Operator bisa menghapus baris dan memblokir dompet yang melanggar aturan: dompet yang diblokir tidak bisa lagi menulis, mengundang siapa pun, atau mengubah profilnya, dan barisnya keluar dari obrolan situs.',
        reportBody:
          'Jika kamu melaporkan baris obrolan, server kami menyimpan alamat dompetmu beserta baris itu, alamat penulisnya, dan waktunya, di antara 200 laporan terakhir, untuk dibaca operator.',
        price: 'Harga SOL',
        priceBody:
          'Untuk menampilkan SOL di dompetmu dalam dolar, server kami mengambil harga SOL dari Coinbase, atau dari CoinGecko jika Coinbase tidak menjawab, lalu menyimpannya di cache selama satu menit. Permintaan ini berasal dari server kami dan tidak membawa apa pun tentang dirimu. Harga kasir berasal dari akun harga Pyth di Solana, yang dibaca aplikasi seperti halnya permainan.',
        push: 'Notifikasi undian',
        pushBody:
          'Jika kamu mengaktifkan notifikasi untuk sebuah permainan, browser-mu memberi server kami sebuah langganan push: alamat di layanan push browser-mu (dijalankan oleh Google, Mozilla, Apple, atau Microsoft, tergantung browser-nya) dan kunci untuk mengenkripsi pesan ke sana. Kami menyimpannya bersama bahasamu dan permainan yang kamu pilih, dan tidak ada yang lain: tanpa alamat dompet, tanpa alamat IP. Saat ronde salah satu permainan itu dimenangkan, server kami mengirim hasilnya, terenkripsi, lewat layanan push itu, yang mengantarkannya ke browser-mu sesuai kebijakannya sendiri. Mematikan notifikasi menghapus langganan itu, dan kami juga menghapusnya saat layanan push memberi tahu bahwa langganan itu sudah tidak ada.',
        pushTablesBody:
          'Jika kamu juga menyalakan notifikasi meja dan pertandinganmu, yang memerlukan masuk, kami menyimpan langganan itu juga di bawah alamat dompetmu, agar meja dan pertandinganmu bisa menjangkaumu: giliranmu, meja yang dimulai, hadiah yang dibayar, undangan, atau tantangan. Mematikannya menghapus alamat itu.',
      },
      thirdParties: {
        title: 'Layanan yang digunakan browser-mu',
        rpc: '{name}, tempat aplikasi membaca data permainan dan mengirimkan transaksimu: {endpoint}. Endpoint ini menerima alamat IP-mu dan akun-akun yang dicari aplikasi, termasuk akun dompetmu setelah kamu menghubungkannya, sesuai kebijakan operatornya.',
        rpcName: 'Endpoint RPC Solana',
        rpcHost: '{host} di situs ini',
        rpcPublic: 'endpoint publik Solana untuk {cluster}',
        wallet:
          '{name}, seperti Solflare, Phantom, atau Backpack, yang merupakan perangkat lunak dari pembuatnya sendiri, dengan kebijakannya sendiri. Situs ini hanya memintanya untuk terhubung dan menandatangani transaksi yang kamu setujui.',
        walletName: 'Dompetmu',
        links:
          '{name}: Solana Explorer, faucet Solana, GitHub, dan akun media sosial kami adalah situs lain, dengan kebijakannya masing-masing.',
        linksName: 'Tautan yang kamu buka',
        own: 'Font, suara, dan gambar berasal dari domain kami sendiri, jadi memuat situs ini tidak menghubungi pihak lain mana pun.',
      },
      browser: {
        title: 'Apa yang tetap ada di browser-mu',
        body: 'Aplikasi menyimpan beberapa pengaturan di penyimpanan lokal browser-mu: tema, dompet terakhir, sesi masukmu, pilihan negara, pengaturan suara, bahasamu, tampilan papan Queens, gaya kasir, ruang rolet, dan pemain yang kamu bisukan. Halaman {cookies} mencantumkannya. Jika kamu membeli chip, aplikasi juga menyimpan sebuah kunci di IndexedDB browser-mu yang diizinkan dompetmu untuk memainkan chip-mu: halaman bisa menandatangani dengannya, tetapi tidak pernah bisa membacanya.',
        cache:
          'Agar bisa dibuka tanpa koneksi, aplikasi juga menyimpan salinan halaman yang kamu kunjungi dan file-filenya sendiri di penyimpanan cache browser-mu. Setiap versi baru situs menggantikannya.',
      },
      purposes: {
        title: 'Untuk apa, dan apa yang tidak pernah kami lakukan',
        body: 'Kami menangani data di atas hanya untuk menampilkan situs, menjalankan permainan yang ingin kamu mainkan, menjaga keamanan situs, dan memperbaiki masalah. Kami tidak melacakmu, membuat profil iklan, menampilkan iklan, menjual data, atau membagikannya kepada pengiklan.',
      },
      rights: {
        title: 'Pilihan dan hakmu',
        flag: 'Kamu bisa bermain tanpa bendera negara, di bawah bendera 🏴‍☠️ Bajak Laut, dan tanpa profil.',
        clear:
          'Kamu bisa menghapus pengaturan di browser-mu kapan saja, dan menggunakan dompet baru kapan pun kamu mau.',
        law: 'Tergantung tempat tinggalmu, kamu mungkin berhak mengakses, memperbaiki, atau menghapus data pribadi tentang dirimu, atau menolak cara data itu digunakan. Kirim email ke {email} dan kami akan menjawab. Selain profil yang mungkin kamu pilih untuk dibuat, kami hampir tidak menyimpan apa pun tentang dirimu, dan kami tidak bisa mengubah atau menghapus apa yang ada di Solana.',
      },
      children: {
        title: 'Anak-anak',
        body: 'S☉Lucky ditujukan untuk orang berusia 18 tahun ke atas. Kami tidak dengan sengaja menangani data siapa pun yang lebih muda.',
      },
      changes: {
        title: 'Perubahan dan kontak',
        body: 'Kami akan memperbarui halaman ini saat situs mengubah cara menangani data; tanggal di bagian atas menunjukkan perubahan terakhir. Pertanyaan: {email}.',
      },
    },

    cookies: {
      description:
        'Tanpa cookie, tanpa pelacak: pengaturan yang disimpan aplikasi di browser-mu, dan cara menghapusnya.',
      none: {
        title: 'Tanpa cookie',
        p1: 'S☉Lucky tidak memasang cookie, dan tidak memuat skrip analitik, iklan, atau pelacakan. Kebijakan keamanan situs hanya mengizinkan skrip dari domainnya sendiri.',
        p2: 'Host kami, Cloudflare, dapat memasang cookie keamanan yang benar-benar diperlukan, seperti {cookie}, saat perlindungan botnya aktif. Cloudflare menggunakannya untuk membedakan manusia dari bot, seperti dijelaskan dalam {list}.',
        list: 'daftar cookie-nya',
      },
      storage: {
        title: 'Apa yang disimpan aplikasi di browser-mu',
        intro:
          'Aplikasi menyimpan beberapa pengaturan di penyimpanan lokal browser-mu, agar tetap ada di kunjungan berikutnya. Pengaturan ini tetap di perangkatmu, dengan dua pengecualian: bendera yang kamu pilih disertakan pada tiket yang kamu beli dan ditampilkan kepada semua orang di situs selama kamu ada di sana, dan sesi masukmu dikirim ke server kami saat kamu berkunjung, yang memeriksa bahwa sesi itu memang milikmu.',
        key: 'Kunci',
        holds: 'Isinya',
        saved: 'Disimpan',
        wallet: 'Ekstensi dompetmu menyimpan datanya sendiri, sesuai kebijakan pembuatnya.',
        cache:
          'Agar bisa dibuka tanpa koneksi, aplikasi juga menyimpan salinan halaman yang kamu kunjungi dan file-filenya sendiri di penyimpanan cache browser-mu; setiap versi baru situs menggantikannya. Jika kamu mengaktifkan notifikasi undian, browser-mu juga menyimpan langganan push sampai kamu mematikannya. Jika kamu membeli chip, browser-mu juga menyimpan di IndexedDB kunci yang diizinkan dompetmu untuk memainkannya. Menghapus data situs ini menghapus semuanya.',
      },
      keys: {
        theme: {
          holds: 'Tema terang atau gelapmu.',
          when: 'Saat kamu mengganti tema.',
        },
        look: {
          holds: 'Tema yang kamu pilih: warna situs.',
          when: 'Saat kamu memilih tema.',
        },
        wallet: {
          holds:
            'Nama dompet yang terakhir kamu hubungkan beserta alamatnya, agar aplikasi bisa menghubungkannya kembali.',
          when: 'Saat kamu menghubungkan dompet; dihapus saat kamu memutuskannya.',
        },
        session: {
          holds:
            'Sesi masukmu: pesan yang ditandatangani dompetmu, beserta alamatmu dan masa berlakunya, agar kamu tetap masuk selama 30 hari.',
          when: 'Saat kamu masuk atau membuat profil; dihapus saat kamu memutuskan dompetmu.',
        },
        country: {
          holds: 'Bendera negara yang kamu pilih untuk tiketmu, atau bendera 🏴‍☠️ Bajak Laut.',
          when: 'Saat kamu memilih bendera.',
        },
        sound: {
          holds: 'Apakah suara menyala atau mati.',
          when: 'Saat kamu mematikan atau menyalakan suara.',
        },
        lang: {
          holds: 'Bahasa yang kamu pilih, agar aplikasi tidak menawarkan bahasa lain lagi kepadamu.',
          when: 'Saat kamu memilih bahasa, atau menanggapi tawaran untuk membaca situs dalam bahasamu.',
        },
        queensLook: {
          holds: 'Bidak dan papan yang kamu pilih untuk papan 3D Queens.',
          when: 'Saat kamu memilihnya di atas pertandingan Queens.',
        },
        muted: {
          holds: 'Pemain yang kamu bisukan: baris obrolan dan undangan mereka tetap tersembunyi di perangkat ini.',
          when: 'Saat kamu membisukan atau membatalkan bisu seorang pemain di obrolan.',
        },
        cashierLook: {
          holds: 'Gaya yang terakhir kamu pilih di kasir.',
          when: 'Saat kamu memilih gaya di kasir.',
        },
        room: {
          holds: 'Ruang yang kamu pilih untuk meja rolet.',
          when: 'Saat kamu memilih ruang di rolet, atau tema Tiongkok atau Vegas.',
        },
      },
      clear: {
        title: 'Menghapusnya',
        disconnect: 'Putuskan dompetmu di aplikasi untuk menghapus {key} dan {session}.',
        site: 'Hapus data situs ini di pengaturan browser-mu untuk menghapus semuanya.',
        private: 'Di jendela pribadi, semuanya terhapus saat kamu menutup jendela itu.',
        reset: 'Menghapusnya hanya mengatur ulang pengaturan ini; tiketmu ada di Solana dan tetap milikmu.',
      },
      banner: {
        title: 'Mengapa tidak ada banner cookie',
        body: 'Tidak ada apa pun di sini yang melacakmu, dan setiap pengaturan di atas ada karena kamu yang mengaturnya. Jadi tidak ada yang perlu diterima atau ditolak.',
      },
    },

    play: {
      description: 'Cara kerja peluang, dan ke mana mencari bantuan jika bermain tidak lagi menyenangkan.',
      basics: {
        title: 'Sebelum bermain',
        age: 'S☉Lucky ditujukan untuk orang berusia 18 tahun ke atas, di tempat lotre legal.',
        test: 'Situs ini berjalan di Solana {cluster}: chip dibayar dengan SOL uji coba, yang gratis dan tidak bernilai. Ini cara yang baik untuk melihat cara kerja permainan tanpa mengeluarkan apa pun.',
        real: 'Situs ini berjalan di Solana Mainnet: chip dibayar dengan SOL sungguhan.',
        fun: 'Bermainlah untuk bersenang-senang, jangan pernah untuk mencari uang atau memenangkan kembali uang yang hilang.',
      },
      odds: {
        title: 'Ketahui peluangnya',
        same: 'Di lotre, tiket yang paling dekat dengan sebuah angka acak akan menang: peluangmu adalah bagian rentang angka yang lebih dekat ke angkamu daripada ke angka orang lain. Di rolet, taruhan yang mencakup n dari 100 angka menang dengan peluang n dari 100. Di Tebak Angka, setiap pemeriksaan menemukan angkanya dengan peluang sebesar jumlah tebakan baru dibagi angka yang belum dicoba.',
        label:
          'Tidak ada angka yang lebih beruntung daripada yang lain: angka yang diundi berpeluang sama untuk menjadi angka mana pun dalam rentang.',
        fee: 'Pemenang menerima 80% pot. Biaya pengelola, yang dibatasi program maksimal 20%, diambil dari sisanya, dan yang tersisa masuk ke ronde berikutnya dari permainan itu. Di rolet, sebuah taruhan dibayar dengan odds wajarnya dikurangi keunggulan pengelola, dan 1% darinya masuk ke jackpot. Jadi, jika dihitung untuk semua pemain, tiket dan taruhan mengembalikan uang yang dibelanjakan untuknya dikurangi biaya atau keunggulan itu: rata-rata, sebuah tiket atau taruhan menghasilkan kembali lebih sedikit daripada harganya.',
        nothing: 'Tidak ada apa pun di situs ini yang mengubah peluang tersebut.',
      },
      final: {
        title: 'Tiket bersifat final',
        body: 'Tiket atau taruhan tidak bisa dibatalkan atau dikembalikan dananya setelah dipasang. Chip bisa dijual kembali, tetapi kasir menahan 10%, dan chip bonus tidak bisa dijual.',
      },
      habits: {
        title: 'Tetap menyenangkan',
        budget:
          'Tentukan sebelumnya berapa banyak yang siap kamu relakan hilang, dan berhentilah saat jumlah itu habis.',
        chase:
          'Jangan pernah mengejar kerugian, dan jangan pernah bermain dengan uang pinjaman atau uang yang kamu butuhkan.',
        mood: 'Jangan bermain saat kamu sedang kesal, lelah, atau habis minum alkohol.',
        breaks: 'Ambil jeda, dan jadikan bermain hanya satu bagian dari banyak hal dalam hidupmu.',
      },
      limits: {
        title: 'Menetapkan batasmu sendiri',
        intro:
          'S☉Lucky tidak punya akun, jadi tidak bisa menetapkan batas atau melarangmu bermain. Kamu bisa menetapkan batasmu sendiri:',
        wallet: 'Gunakan dompet terpisah yang hanya berisi jumlah yang siap kamu belanjakan.',
        block: 'Gunakan pemblokir situs web atau kontrol orang tua di perangkatmu untuk memblokir situs ini.',
        trust: 'Ceritakan kepada orang yang kamu percayai, dan minta mereka membantumu mematuhi batasmu.',
      },
      help: {
        title: 'Mendapatkan bantuan',
        intro:
          'Jika bermain tidak lagi menyenangkan, atau seseorang yang dekat denganmu mengkhawatirkannya, organisasi independen berikut menawarkan bantuan gratis dan rahasia. Kami tidak berafiliasi dengan mereka.',
        worldwide: 'Seluruh dunia: pertemuan dan kontak per negara.',
        us: 'Amerika Serikat.',
        uk: 'Britania Raya.',
        emergency: 'Jika kamu atau orang lain berada dalam bahaya langsung, hubungi nomor darurat setempat.',
      },
    },
  },

  chips: {
    n: '{n} chip',
    noPrompt: 'Dibayar dari chip-mu: tanpa konfirmasi dompet.',
    buyMore: 'Beli chip',
    get: 'Dapatkan chip',
    open: 'Chip-mu: {chips}. Buka kasir',
  },
  cashier: {
    kicker: 'Chip S☉Lucky',
    title: 'Kasir',
    description: 'Beli chip dengan SOL, atau jual kembali.',
    close: 'Tutup kasir',
    theme: 'Gaya kasir',
    themes: {
      chinese: 'Tiongkok',
      vegas: 'Vegas',
      pirate: 'Bajak laut',
      bitcoin: 'Bitcoin',
    },
    yours: 'Chip-mu',
    chips: 'Chip',
    bonus: 'Bonus',
    bonusHint: 'Untuk permainan pengelola',
    live: 'Browser ini memainkan chip-mu tanpa konfirmasi dompet sampai {date}.',
    notLive:
      'Pembelian atau permainanmu berikutnya mengizinkan browser ini memainkan chip-mu tanpa konfirmasi dompet, selama 30 hari.',
    connect: 'Hubungkan dompet untuk membeli chip.',
    sell: 'Jual chip',
    sellAmount: 'Chip yang dijual',
    sellable: 'Kamu bisa menjual {n}',
    all: 'Semua',
    sellNote:
      'Dibayar dalam SOL di batas atas rentang harga Pyth, dikurangi 10% untuk kasir. Chip bonus tidak bisa dijual.',
    sellFor: 'Jual {chips}',
    chests: 'Peti',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue:
      'Harga SOL dari Pyth terlalu lama atau terlalu tidak pasti untuk bertransaksi saat ini: coba lagi sebentar lagi.',
    closed: 'Kasir belum dibuka.',
    off: 'Hemat {percent}%',
    rare: 'Langka',
    mix: '{chips} chip + {bonus} bonus',
    buy: 'Beli',
    buyChest: 'Beli peti {chips}',
    buying: 'Membeli {chips}',
    bought: '{chips} dibeli.',
    selling: 'Menjual {chips}',
    sold: '{chips} terjual: SOL-nya sudah di dompetmu.',
    notes: {
      value:
        '100 chip senilai {usd}. Peti diberi harga dalam dolar dan dibayar dalam SOL menurut harga SOL/USD dari Pyth, diambil di batas bawah rentangnya.',
      bonus:
        'Diskon sebuah peti diberikan sebagai chip bonus. Bonus bisa dimainkan di rolet dan di lotre, tidak pernah di meja, dan tidak bisa dijual. Pot yang berisi bonus membayar para pemenangnya bonus dalam proporsi yang sama.',
      first: 'Pembelian pertamamu juga membayar sewa ◎{rent} untuk akun yang menyimpan chip-mu.',
    },
  },
};

export default id;
