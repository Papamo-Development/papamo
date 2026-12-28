export const supportedLocales = ["en", "id", "ru", "vi", "th", "tl", "hi", "ja", "pt", "es"] as const;

export type Locale = (typeof supportedLocales)[number];

export const localeLabels: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  ru: "Русский",
  vi: "Tiếng Việt",
  th: "ไทย",
  tl: "Taglish",
  hi: "हिन्दी",
  ja: "日本語",
  pt: "Português (Brasil)",
  es: "Español",
};

export const localeTags: Record<Locale, string> = {
  en: "en-US",
  id: "id-ID",
  ru: "ru-RU",
  vi: "vi-VN",
  th: "th-TH",
  tl: "tl-PH",
  hi: "hi-IN",
  ja: "ja-JP",
  pt: "pt-BR",
  es: "es-419",
};

const en = {
  language: {
    label: "Language",
  },
  chrome: {
    homeAriaLabel: "Papamo Software home",
    mainNavigationAriaLabel: "Main navigation",
    releases: "Releases",
    programs: "Programs",
    softwareBy: "Papamo Software",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    valveNotice:
      "Counter-Strike and Steam are trademarks and/or registered trademarks of Valve Corporation. 1.6 Competitive is an independent project and is not affiliated with or endorsed by Valve Corporation.",
  },
  hero: {
    eyebrow: "1.6 Competitive by Papamo",
    headlineTop: "Classic aim.",
    headlineBottom: "Modern competition.",
    description:
      "A Counter-Strike 1.6 matchmaking platform for desktop and browser players across four regions. Web Play modes are set by 1.6 Competitive administrators, while the desktop client provides exclusive match and launcher features.",
    welcomeGift: "Welcome Gift",
    afterFirstGame: "After your first game",
    giftDetail: "Choose 1 of 3 random gifts!",
    playWeb: "Play in browser",
    viewSource: "View source on GitHub",
    viewOtherDownloads: "Other platforms",
    downloadWindows: "Download for Windows",
    downloadMac: "Download for macOS (Apple Silicon)",
    downloadLinux: "Download for Linux",
    windowsInstaller: "Windows installer",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Free download · NA + Europe East + SEA + SA · Counter-Strike 1.6 required",
  },
  regions: {
    eyebrow: "Global matchmaking",
    headlineTop: "Four regions.",
    headlineBottom: "One ladder.",
    description:
      "Queue closer to home, play with lower latency, and climb the same competitive ladder worldwide.",
    available: "Servers available",
    northAmerica: "North America",
    europeEast: "Europe East",
    southeastAsia: "Southeast Asia",
    southAmerica: "South America",
  },
  intro: {
    eyebrow: "Built for the 1.6 player",
    headlineTop: "The old feeling.",
    headlineBottom: "A better front door.",
    description:
      "Keep the movement, recoil, and maps you know. Join shared matches in modes currently enabled for Web Play. Ranked 5v5 awards MMR on desktop and, when administrators enable it, in Web Play. Full launcher features require the desktop app.",
    competitivePlay: "Shared matches · Desktop + Web Play",
    globalRegions: "Web Play modes · Set by admins",
    sharedLadder: "Ranked 5v5 + MMR · Web Play when enabled",
  },
  operation: {
    eyebrow: "Live operation · Free for early alpha players",
    headlineTop: "Operation",
    headlineBottom: "First Wave.",
    description:
      "The first wave starts here. Play matches, earn Operation Points, and progress through a free reward track made for our earliest alpha players.",
    imageAlt: "Operation First Wave screen in the 1.6 Competitive launcher, showing the reward track and Operation Points",
    caption: "Your progress and rewards are waiting in the 1.6 Competitive launcher.",
    cta: "Play First Wave",
    jumpToSection: "Explore First Wave",
  },
  leaderboard: {
    eyebrow: "Top players",
    headlineTop: "Climb the",
    headlineBottom: "ladder.",
    description:
      "See the ten highest-rated players in 1.6 Competitive. Your next match could put you on the board.",
    ariaLabel: "Top MMR leaderboard",
    rank: "Rank",
    player: "Player",
    mmr: "MMR",
    viewProfile: "View {username}'s profile",
    flagAlt: "{country} flag",
    unavailable:
      "Leaderboard is temporarily unavailable. Please check back soon.",
    loading: "Loading the leaderboard…",
    updated: "Updated",
    nextRefresh: "Next refresh",
    unknownTime: "Unknown",
    minimumGames: "Minimum {count} ranked games",
    ends: "Ends",
    totalGames: "Total games",
    noEligiblePlayers: "No players have met the eligibility requirement yet.",
    visibleUntil: "Visible until",
    discordServer: "Discord server",
    prizeRequirements:
      "Prize requirements: join our {discord} and have a PayPal account for payout.",
  },
  showcase: {
    eyebrow: "Make it yours",
    headlineTop: "Bring your",
    headlineBottom: "own style.",
    description:
      "Browse your collection and equip weapon skins for Terrorist or Counter-Terrorist loadouts before you connect.",
    loadout: "Loadout",
    imageAlt: "Weapon loadout and skins interface",
  },
  community: {
    eyebrow: "Our community",
    headlineTop: "Find your",
    headlineBottom: "squad.",
    description: "Meet other CS 1.6 players, organize matches, and follow 1.6 Competitive news on our Discord server.",
    join: "Join our Discord",
    joinSteam: "Join our Steam group",
    widgetTitle: "1.6 Competitive Discord server widget",
  },
  creators: {
    program: "Explore community and creator programs",
    eyebrow: "Build with us",
    headlineTop: "Build the game",
    headlineBottom: "with us.",
    description:
      "Bring your community into the game, or create skins, music kits, and stickers for Counter-Strike 1.6 players. Explore the programs and get in touch on Discord.",
    logoAlt: "1.6 Competitive logo",
  },
  download: {
    eyebrow: "Ready?",
    headlineTop: "Get in",
    headlineBottom: "the game.",
    windows: "Windows",
    windowsDetail: "64-bit · .exe installer",
    linux: "Linux",
    linuxDetail: "Choose your architecture · AppImage",
    web: "Web",
    webDetail: "Current modes shown in Web Play · no launcher install",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Choose your device architecture",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · Modern ARM",
    note:
      "The platform links always resolve to the newest published release, even when versioned filenames change.",
  },
  back: {
    more: "More from Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "1.6 Competitive lobby with a full party ready to play",
  },
} as const;

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends Record<string, unknown>
      ? DeepStringify<T[K]>
      : T[K];
};

export type CompetitiveCopy = DeepStringify<typeof en>;

const id: CompetitiveCopy = {
  language: { label: "Bahasa" },
  chrome: {
    homeAriaLabel: "Beranda Papamo Software",
    mainNavigationAriaLabel: "Navigasi utama",
    releases: "Rilis",
    programs: "Program",
    softwareBy: "Papamo Software",
    privacy: "Kebijakan Privasi",
    terms: "Syarat & Ketentuan",
    valveNotice:
      "Counter-Strike dan Steam adalah merek dagang dan/atau merek dagang terdaftar milik Valve Corporation. 1.6 Competitive adalah proyek independen dan tidak berafiliasi dengan atau didukung oleh Valve Corporation.",
  },
  hero: {
    eyebrow: "1.6 Competitive oleh Papamo",
    headlineTop: "Aim klasik.",
    headlineBottom: "Kompetisi modern.",
    description:
      "Platform perjodohan Counter-Strike 1.6 untuk pemain desktop dan browser di empat wilayah. Mode Web Play diatur oleh administrator 1.6 Competitive, sedangkan klien desktop menyediakan fitur pencocokan dan peluncur eksklusif.",
    welcomeGift: "Hadiah Selamat Datang",
    afterFirstGame: "Setelah game pertamamu",
    giftDetail: "Pilih 1 dari 3 hadiah acak!",
    playWeb: "Main di browser",
    viewSource: "Lihat kode sumber di GitHub",
    viewOtherDownloads: "Platform lainnya",
    downloadWindows: "Unduh untuk Windows",
    downloadMac: "Unduh untuk macOS (Apple Silicon)",
    downloadLinux: "Unduh untuk Linux",
    windowsInstaller: "Installer Windows",
    linuxAppImage: "AppImage Linux",
    requirement:
      "Unduhan gratis · NA + Eropa Timur + SEA + SA · Memerlukan Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking global",
    headlineTop: "Empat wilayah.",
    headlineBottom: "Satu ladder.",
    description:
      "Antre di server yang lebih dekat, main dengan latensi lebih rendah, dan naik di ladder kompetitif yang sama di seluruh dunia.",
    available: "Server tersedia",
    northAmerica: "Amerika Utara",
    europeEast: "Eropa Timur",
    southeastAsia: "Asia Tenggara",
    southAmerica: "Amerika Selatan",
  },
  intro: {
    eyebrow: "Dibuat untuk pemain 1.6",
    headlineTop: "Rasa yang lama.",
    headlineBottom: "Cara masuk yang lebih baik.",
    description:
      "Jaga pergerakan, recoil, dan mapnya lho. Bergabunglah dengan pertandingan bersama dalam mode yang saat ini diaktifkan untuk Web Play. Peringkat 5v5 memberikan MMR di desktop dan, ketika administrator mengaktifkannya, di Web Play. Fitur peluncur lengkap memerlukan aplikasi desktop.",
    competitivePlay: "Pertandingan bersama · Desktop + Web Play",
    globalRegions: "Mode Web Play · Ditetapkan oleh admin",
    sharedLadder: "Peringkat 5v5 + MMR · Web Play saat diaktifkan",
  },
  operation: {
    eyebrow: "Operasi aktif · Gratis untuk pemain alfa awal",
    headlineTop: "Operasi",
    headlineBottom: "First Wave.",
    description:
      "Gelombang pertama dimulai di sini. Mainkan match, kumpulkan Operation Points, dan maju di jalur hadiah gratis untuk pemain alfa paling awal.",
    imageAlt: "Layar Operation First Wave di launcher 1.6 Competitive, menampilkan jalur hadiah dan Operation Points",
    caption: "Progres dan hadiahmu tersedia di launcher 1.6 Competitive.",
    cta: "Mainkan First Wave",
    jumpToSection: "Jelajahi First Wave",
  },
  leaderboard: {
    eyebrow: "Pemain teratas",
    headlineTop: "Naikkan",
    headlineBottom: "peringkatmu.",
    description:
      "Lihat sepuluh pemain dengan rating tertinggi di 1.6 Competitive. Match berikutnya bisa membawamu masuk ke papan peringkat.",
    ariaLabel: "Papan peringkat MMR teratas",
    rank: "Peringkat",
    player: "Pemain",
    mmr: "MMR",
    viewProfile: "Lihat profil {username}",
    flagAlt: "Bendera {country}",
    unavailable:
      "Papan peringkat sedang tidak tersedia. Silakan coba lagi nanti.",
    loading: "Memuat papan peringkat…",
    updated: "Diperbarui",
    nextRefresh: "Pembaruan berikutnya",
    unknownTime: "Tidak diketahui",
    minimumGames: "Minimal {count} pertandingan ranked",
    ends: "Berakhir",
    totalGames: "Total pertandingan",
    noEligiblePlayers: "Belum ada pemain yang memenuhi syarat.",
    visibleUntil: "Ditampilkan hingga",
    discordServer: "server Discord",
    prizeRequirements:
      "Persyaratan hadiah: bergabunglah dengan {discord} dan miliki akun PayPal untuk menerima hadiah.",
  },
  showcase: {
    eyebrow: "Bikin jadi milikmu",
    headlineTop: "Tunjukkan",
    headlineBottom: "gayamu.",
    description:
      "Jelajahi koleksimu dan pasang skin senjata untuk loadout Terrorist atau Counter-Terrorist sebelum terhubung ke server.",
    loadout: "Loadout",
    imageAlt: "Tampilan loadout senjata dan skin",
  },
  community: {
    eyebrow: "Komunitas kami",
    headlineTop: "Temukan",
    headlineBottom: "tim kamu.",
    description: "Bertemu pemain CS 1.6 lainnya, atur pertandingan, dan ikuti berita 1.6 Competitive di server Discord kami.",
    join: "Gabung Discord kami",
    joinSteam: "Gabung grup Steam kami",
    widgetTitle: "Widget server Discord 1.6 Competitive",
  },
  creators: {
    program: "Jelajahi program komunitas dan kreator",
    eyebrow: "Berkarya bersama kami",
    headlineTop: "Bangun game ini",
    headlineBottom: "bersama kami.",
    description:
      "Bawa komunitasmu ke dalam game, atau buat skin, kit musik, dan stiker untuk pemain Counter-Strike 1.6. Jelajahi programnya dan hubungi kami di Discord.",
    logoAlt: "Logo 1.6 Competitive",
  },
  download: {
    eyebrow: "Siap?",
    headlineTop: "Masuk",
    headlineBottom: "ke game.",
    windows: "Windows",
    windowsDetail: "64-bit · installer .exe",
    linux: "Linux",
    linuxDetail: "Pilih arsitektur · AppImage",
    web: "Web",
    webDetail: "Mode saat ini ditampilkan di Web Play · tanpa pemasangan peluncur",
    appImageHeading: "AppImage Linux",
    chooseArchitecture: "Pilih arsitektur perangkatmu",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM modern",
    note:
      "Tautan platform selalu mengarah ke rilis terbaru yang telah dipublikasikan, meskipun nama file berversi berubah.",
  },
  back: {
    more: "Lihat lainnya dari Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "Lobby 1.6 Competitive dengan party lengkap yang siap bermain",
  },
};

const ru: CompetitiveCopy = {
  language: { label: "Язык" },
  chrome: {
    homeAriaLabel: "Главная Papamo Software",
    mainNavigationAriaLabel: "Основная навигация",
    releases: "Релизы",
    programs: "Программы",
    softwareBy: "Papamo Software",
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    valveNotice:
      "Counter-Strike и Steam являются товарными знаками и/или зарегистрированными товарными знаками Valve Corporation. 1.6 Competitive является независимым проектом и не связан с Valve Corporation и не одобрен ею.",
  },
  hero: {
    eyebrow: "1.6 Competitive от Papamo",
    headlineTop: "Классический аим.",
    headlineBottom: "Современные матчи.",
    description:
      "Платформа для подбора игроков Counter-Strike 1.6 для настольных и браузерных игроков в четырёх регионах. Режимы Web Play устанавливаются администраторами 1.6 Competitive, а настольный клиент предоставляет эксклюзивные функции сопоставления и запуска.",
    welcomeGift: "Приветственный подарок",
    afterFirstGame: "После первой игры",
    giftDetail: "Выберите 1 из 3 случайных подарков!",
    playWeb: "Играть в браузере",
    viewSource: "Посмотреть исходный код на GitHub",
    viewOtherDownloads: "Другие платформы",
    downloadWindows: "Скачать для Windows",
    downloadMac: "Скачать для macOS (Apple Silicon)",
    downloadLinux: "Скачать для Linux",
    windowsInstaller: "Установщик Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Бесплатно · NA + Восточная Европа + SEA + SA · Требуется Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Глобальный матчмейкинг",
    headlineTop: "Четыре региона.",
    headlineBottom: "Один рейтинг.",
    description:
      "Ищите сервер ближе к себе, играйте с меньшей задержкой и поднимайтесь в общей соревновательной таблице.",
    available: "Серверы доступны",
    northAmerica: "Северная Америка",
    europeEast: "Восточная Европа",
    southeastAsia: "Юго-Восточная Азия",
    southAmerica: "Южная Америка",
  },
  intro: {
    eyebrow: "Для игроков 1.6",
    headlineTop: "То самое ощущение.",
    headlineBottom: "Удобный вход в игру.",
    description:
      "Сохраняйте движение, отдачу и карты, которые вы знаете. Присоединяйтесь к общим матчам в режимах, включенных в настоящее время для Web Play. Рейтинг 5 на 5 дает MMR на настольном компьютере и, если администраторы включили эту функцию, в Web Play. Для всех функций запуска требуется настольное приложение.",
    competitivePlay: "Общие совпадения · Рабочий стол + Web Play",
    globalRegions: "Режимы Web Play · Устанавливается администратором",
    sharedLadder: "Ранговый бой 5 на 5 + MMR · Web Play при включении",
  },
  operation: {
    eyebrow: "Текущая операция · Бесплатно для первых альфа-игроков",
    headlineTop: "Операция",
    headlineBottom: "First Wave.",
    description:
      "Первая волна начинается здесь. Играйте матчи, получайте очки операции и открывайте награды в бесплатной шкале прогресса для первых альфа-игроков.",
    imageAlt: "Экран операции First Wave в клиенте 1.6 Competitive с наградами и очками операции",
    caption: "Ваш прогресс и награды ждут вас в клиенте 1.6 Competitive.",
    cta: "Играть в First Wave",
    jumpToSection: "Открыть First Wave",
  },
  leaderboard: {
    eyebrow: "Лучшие игроки",
    headlineTop: "Поднимайтесь",
    headlineBottom: "в рейтинге.",
    description:
      "Посмотрите десять игроков с самым высоким рейтингом в 1.6 Competitive. Следующий матч может вывести вас в таблицу.",
    ariaLabel: "Таблица лидеров MMR",
    rank: "Место",
    player: "Игрок",
    mmr: "MMR",
    viewProfile: "Открыть профиль {username}",
    flagAlt: "Флаг {country}",
    unavailable:
      "Таблица лидеров временно недоступна. Попробуйте позже.",
    loading: "Загрузка таблицы лидеров…",
    updated: "Обновлено",
    nextRefresh: "Следующее обновление",
    unknownTime: "Неизвестно",
    minimumGames: "Минимум {count} рейтинговых матчей",
    ends: "Завершение",
    totalGames: "Всего матчей",
    noEligiblePlayers: "Пока ни один игрок не выполнил условия участия.",
    visibleUntil: "Доступно до",
    discordServer: "сервер Discord",
    prizeRequirements:
      "Условия получения приза: вступите в {discord} и имейте аккаунт PayPal для выплаты.",
  },
  showcase: {
    eyebrow: "Сделайте по-своему",
    headlineTop: "Добавьте",
    headlineBottom: "свой стиль.",
    description:
      "Просматривайте коллекцию и выбирайте скины оружия для наборов Terrorist и Counter-Terrorist до подключения к серверу.",
    loadout: "Снаряжение",
    imageAlt: "Интерфейс снаряжения и скинов оружия",
  },
  community: {
    eyebrow: "Наше сообщество",
    headlineTop: "Найдите свою",
    headlineBottom: "команду.",
    description: "Знакомьтесь с другими игроками CS 1.6, организуйте матчи и следите за новостями 1.6 Competitive на нашем сервере Discord.",
    join: "Вступить в Discord",
    joinSteam: "Вступить в группу Steam",
    widgetTitle: "Виджет сервера Discord 1.6 Competitive",
  },
  creators: {
    program: "Программы для сообществ и авторов",
    eyebrow: "Создавайте вместе с нами",
    headlineTop: "Создавайте игру",
    headlineBottom: "вместе с нами.",
    description:
      "Приведите сообщество в игру или создавайте скины, музыкальные наборы и стикеры для игроков Counter-Strike 1.6. Узнайте о программах и свяжитесь с нами в Discord.",
    logoAlt: "Логотип 1.6 Competitive",
  },
  download: {
    eyebrow: "Готовы?",
    headlineTop: "Заходите",
    headlineBottom: "в игру.",
    windows: "Windows",
    windowsDetail: "64-bit · установщик .exe",
    linux: "Linux",
    linuxDetail: "Выберите архитектуру · AppImage",
    web: "Веб",
    webDetail: "Текущие режимы показаны в Web Play · программа запуска не устанавливается",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Выберите архитектуру устройства",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · современный ARM",
    note:
      "Ссылки для платформ всегда ведут на последний опубликованный релиз, даже если имена версионных файлов меняются.",
  },
  back: {
    more: "Другие проекты Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "Лобби 1.6 Competitive с полной группой, готовой к игре",
  },
};

const vi: CompetitiveCopy = {
  language: { label: "Ngôn ngữ" },
  chrome: {
    homeAriaLabel: "Trang chủ Papamo Software",
    mainNavigationAriaLabel: "Điều hướng chính",
    releases: "Phát hành",
    programs: "Chương trình",
    softwareBy: "Papamo Software",
    privacy: "Chính sách quyền riêng tư",
    terms: "Điều khoản & Điều kiện",
    valveNotice:
      "Counter-Strike và Steam là nhãn hiệu và/hoặc nhãn hiệu đã đăng ký của Valve Corporation. 1.6 Competitive là một dự án độc lập, không liên kết và không được Valve Corporation chứng thực.",
  },
  hero: {
    eyebrow: "1.6 Competitive bởi Papamo",
    headlineTop: "Aim cổ điển.",
    headlineBottom: "Thi đấu hiện đại.",
    description:
      "Nền tảng mai mối Counter-Strike 1.6 dành cho người chơi trên máy tính để bàn và trình duyệt trên khắp bốn khu vực. Các chế độ Web Play được quản trị viên 1.6 Competitive thiết lập, trong khi ứng dụng khách trên máy tính để bàn cung cấp các tính năng khởi chạy và kết hợp độc quyền.",
    welcomeGift: "Quà chào mừng",
    afterFirstGame: "Sau trận đầu tiên",
    giftDetail: "Chọn 1 trong 3 phần quà ngẫu nhiên!",
    playWeb: "Chơi trên trình duyệt",
    viewSource: "Xem mã nguồn trên GitHub",
    viewOtherDownloads: "Nền tảng khác",
    downloadWindows: "Tải cho Windows",
    downloadMac: "Tải cho macOS (Apple Silicon)",
    downloadLinux: "Tải cho Linux",
    windowsInstaller: "Bộ cài Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Tải miễn phí · NA + Đông Âu + SEA + SA · Yêu cầu Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking toàn cầu",
    headlineTop: "Bốn khu vực.",
    headlineBottom: "Một bảng xếp hạng.",
    description:
      "Xếp hàng ở máy chủ gần hơn, chơi với độ trễ thấp hơn và cùng leo một bảng xếp hạng thi đấu trên toàn cầu.",
    available: "Máy chủ khả dụng",
    northAmerica: "Bắc Mỹ",
    europeEast: "Đông Âu",
    southeastAsia: "Đông Nam Á",
    southAmerica: "Nam Mỹ",
  },
  intro: {
    eyebrow: "Dành cho người chơi 1.6",
    headlineTop: "Cảm giác quen thuộc.",
    headlineBottom: "Cách vào trận tốt hơn.",
    description:
      "Giữ chuyển động, độ giật và bản đồ mà bạn biết. Tham gia các trận đấu được chia sẻ ở các chế độ hiện được bật cho Web Play. Xếp hạng 5v5 trao thưởng MMR trên máy tính để bàn và khi quản trị viên kích hoạt nó, trong Web Play. Các tính năng của trình khởi chạy đầy đủ yêu cầu ứng dụng dành cho máy tính để bàn.",
    competitivePlay: "Trận đấu được chia sẻ · Máy tính để bàn + Web Play",
    globalRegions: "Chế độ Web Play · Do quản trị viên đặt",
    sharedLadder: "Xếp hạng 5v5 + MMR · Web Play khi được bật",
  },
  operation: {
    eyebrow: "Chiến dịch đang diễn ra · Miễn phí cho người chơi alpha đầu tiên",
    headlineTop: "Chiến dịch",
    headlineBottom: "First Wave.",
    description:
      "Làn sóng đầu tiên bắt đầu tại đây. Chơi trận đấu, kiếm Operation Points và tiến qua lộ trình phần thưởng miễn phí dành cho những người chơi alpha đầu tiên.",
    imageAlt: "Màn hình First Wave trong ứng dụng 1.6 Competitive, hiển thị lộ trình phần thưởng và Operation Points",
    caption: "Tiến độ và phần thưởng của bạn đang chờ trong ứng dụng 1.6 Competitive.",
    cta: "Chơi First Wave",
    jumpToSection: "Khám phá First Wave",
  },
  leaderboard: {
    eyebrow: "Người chơi hàng đầu",
    headlineTop: "Leo",
    headlineBottom: "bảng xếp hạng.",
    description:
      "Xem mười người chơi có rating cao nhất trong 1.6 Competitive. Trận tiếp theo có thể đưa bạn lên bảng.",
    ariaLabel: "Bảng xếp hạng MMR hàng đầu",
    rank: "Hạng",
    player: "Người chơi",
    mmr: "MMR",
    viewProfile: "Xem hồ sơ của {username}",
    flagAlt: "Cờ {country}",
    unavailable:
      "Bảng xếp hạng tạm thời không khả dụng. Vui lòng thử lại sau.",
    loading: "Đang tải bảng xếp hạng…",
    updated: "Đã cập nhật",
    nextRefresh: "Lần làm mới tiếp theo",
    unknownTime: "Không xác định",
    minimumGames: "Tối thiểu {count} trận xếp hạng",
    ends: "Kết thúc",
    totalGames: "Tổng số trận",
    noEligiblePlayers: "Chưa có người chơi nào đáp ứng điều kiện tham gia.",
    visibleUntil: "Hiển thị đến",
    discordServer: "máy chủ Discord",
    prizeRequirements:
      "Điều kiện nhận thưởng: tham gia {discord} và có tài khoản PayPal để nhận thưởng.",
  },
  showcase: {
    eyebrow: "Theo phong cách của bạn",
    headlineTop: "Mang",
    headlineBottom: "chất riêng.",
    description:
      "Duyệt bộ sưu tập và trang bị skin vũ khí cho loadout Terrorist hoặc Counter-Terrorist trước khi kết nối.",
    loadout: "Loadout",
    imageAlt: "Giao diện loadout và skin vũ khí",
  },
  community: {
    eyebrow: "Cộng đồng của chúng tôi",
    headlineTop: "Tìm",
    headlineBottom: "đồng đội.",
    description: "Gặp gỡ người chơi CS 1.6 khác, tổ chức trận đấu và theo dõi tin tức 1.6 Competitive trên máy chủ Discord của chúng tôi.",
    join: "Tham gia Discord",
    joinSteam: "Tham gia nhóm Steam",
    widgetTitle: "Tiện ích máy chủ Discord 1.6 Competitive",
  },
  creators: {
    program: "Khám phá chương trình cộng đồng và sáng tạo",
    eyebrow: "Cùng xây dựng",
    headlineTop: "Xây dựng trò chơi",
    headlineBottom: "cùng chúng tôi.",
    description:
      "Đưa cộng đồng vào trò chơi hoặc tạo skin, bộ nhạc và sticker cho người chơi Counter-Strike 1.6. Khám phá chương trình và liên hệ qua Discord.",
    logoAlt: "Logo 1.6 Competitive",
  },
  download: {
    eyebrow: "Sẵn sàng?",
    headlineTop: "Vào",
    headlineBottom: "trận thôi.",
    windows: "Windows",
    windowsDetail: "64-bit · bộ cài .exe",
    linux: "Linux",
    linuxDetail: "Chọn kiến trúc · AppImage",
    web: "Web",
    webDetail: "Các chế độ hiện tại được hiển thị trong Web Play · không cài đặt trình khởi chạy",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Chọn kiến trúc thiết bị",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM hiện đại",
    note:
      "Các liên kết nền tảng luôn trỏ đến bản phát hành mới nhất đã được xuất bản, ngay cả khi tên tệp theo phiên bản thay đổi.",
  },
  back: {
    more: "Xem thêm từ Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "Sảnh 1.6 Competitive với đầy đủ party sẵn sàng chơi",
  },
};

const th: CompetitiveCopy = {
  language: { label: "ภาษา" },
  chrome: {
    homeAriaLabel: "หน้าแรก Papamo Software",
    mainNavigationAriaLabel: "เมนูหลัก",
    releases: "ผลงาน",
    programs: "โปรแกรม",
    softwareBy: "Papamo Software",
    privacy: "นโยบายความเป็นส่วนตัว",
    terms: "ข้อกำหนดและเงื่อนไข",
    valveNotice:
      "Counter-Strike และ Steam เป็นเครื่องหมายการค้าและ/หรือเครื่องหมายการค้าจดทะเบียนของ Valve Corporation ส่วน 1.6 Competitive เป็นโครงการอิสระที่ไม่มีความเกี่ยวข้องและไม่ได้รับการรับรองจาก Valve Corporation",
  },
  hero: {
    eyebrow: "1.6 Competitive โดย Papamo",
    headlineTop: "ความแม่นแบบคลาสสิก.",
    headlineBottom: "การแข่งขันสมัยใหม่.",
    description:
      "แพลตฟอร์มการจับคู่ Counter-Strike 1.6 สำหรับผู้เล่นบนเดสก์ท็อปและเบราว์เซอร์ในสี่ภูมิภาค โหมด Web Play ถูกกำหนดโดยผู้ดูแลระบบ 1.6 Competitive ในขณะที่ไคลเอนต์เดสก์ท็อปมีคุณสมบัติการจับคู่และตัวเรียกใช้งานพิเศษ",
    welcomeGift: "ของขวัญต้อนรับ",
    afterFirstGame: "หลังจบเกมแรกของคุณ",
    giftDetail: "เลือก 1 จาก 3 ของขวัญแบบสุ่ม!",
    playWeb: "เล่นบนเบราว์เซอร์",
    viewSource: "ดูซอร์สโค้ดบน GitHub",
    viewOtherDownloads: "แพลตฟอร์มอื่น",
    downloadWindows: "ดาวน์โหลดสำหรับ Windows",
    downloadMac: "ดาวน์โหลดสำหรับ macOS (Apple Silicon)",
    downloadLinux: "ดาวน์โหลดสำหรับ Linux",
    windowsInstaller: "ตัวติดตั้ง Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "ดาวน์โหลดฟรี · NA + ยุโรปตะวันออก + SEA + SA · ต้องมี Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking ทั่วโลก",
    headlineTop: "สี่ภูมิภาค.",
    headlineBottom: "อันดับเดียว.",
    description:
      "เข้าคิวบนเซิร์ฟเวอร์ที่ใกล้กว่า เล่นด้วย latency ที่ต่ำลง และไต่อันดับการแข่งขันเดียวกันกับผู้เล่นทั่วโลก",
    available: "เซิร์ฟเวอร์พร้อมใช้งาน",
    northAmerica: "อเมริกาเหนือ",
    europeEast: "ยุโรปตะวันออก",
    southeastAsia: "เอเชียตะวันออกเฉียงใต้",
    southAmerica: "อเมริกาใต้",
  },
  intro: {
    eyebrow: "สร้างมาสำหรับผู้เล่น 1.6",
    headlineTop: "ความรู้สึกแบบเดิม.",
    headlineBottom: "ทางเข้าเกมที่ดีกว่า.",
    description:
      "รักษาการเคลื่อนไหว การหดตัว และแผนที่ที่คุณรู้จัก เข้าร่วมการแข่งขันที่แชร์ในโหมดที่เปิดใช้งานสำหรับ Web Play ในปัจจุบัน จัดอันดับ 5v5 มอบรางวัล MMR บนเดสก์ท็อป และเมื่อผู้ดูแลระบบเปิดใช้งาน จะได้รับรางวัลใน Web Play คุณสมบัติตัวเรียกใช้งานแบบเต็มต้องใช้แอปเดสก์ท็อป",
    competitivePlay: "การแข่งขันที่แชร์ · เดสก์ท็อป + Web Play",
    globalRegions: "โหมด Web Play · กำหนดโดยผู้ดูแลระบบ",
    sharedLadder: "อันดับ 5v5 + MMR · Web Play เมื่อเปิดใช้งาน",
  },
  operation: {
    eyebrow: "ปฏิบัติการที่กำลังดำเนินอยู่ · ฟรีสำหรับผู้เล่นอัลฟารุ่นแรก",
    headlineTop: "ปฏิบัติการ",
    headlineBottom: "First Wave.",
    description:
      "คลื่นลูกแรกเริ่มแล้ว เล่นแมตช์ รับ Operation Points และปลดล็อกรางวัลในเส้นทางฟรีสำหรับผู้เล่นอัลฟารุ่นแรก",
    imageAlt: "หน้าจอ First Wave ในโปรแกรม 1.6 Competitive ที่แสดงเส้นทางรางวัลและ Operation Points",
    caption: "ความคืบหน้าและรางวัลของคุณอยู่ในโปรแกรม 1.6 Competitive",
    cta: "เล่น First Wave",
    jumpToSection: "ดู First Wave",
  },
  leaderboard: {
    eyebrow: "ผู้เล่นอันดับสูงสุด",
    headlineTop: "ไต่อันดับ",
    headlineBottom: "ให้สูงขึ้น.",
    description:
      "ดูผู้เล่น 10 อันดับที่มีเรตติ้งสูงสุดใน 1.6 Competitive แมตช์ถัดไปอาจพาคุณขึ้นสู่ตารางอันดับ",
    ariaLabel: "ตารางอันดับ MMR สูงสุด",
    rank: "อันดับ",
    player: "ผู้เล่น",
    mmr: "MMR",
    viewProfile: "ดูโปรไฟล์ของ {username}",
    flagAlt: "ธง {country}",
    unavailable:
      "ตารางอันดับไม่พร้อมใช้งานชั่วคราว โปรดลองใหม่อีกครั้งในภายหลัง",
    loading: "กำลังโหลดตารางอันดับ…",
    updated: "อัปเดตเมื่อ",
    nextRefresh: "อัปเดตครั้งถัดไป",
    unknownTime: "ไม่ทราบ",
    minimumGames: "ขั้นต่ำ {count} แมตช์จัดอันดับ",
    ends: "สิ้นสุด",
    totalGames: "แมตช์ทั้งหมด",
    noEligiblePlayers: "ยังไม่มีผู้เล่นที่ผ่านเกณฑ์เข้าร่วม",
    visibleUntil: "แสดงจนถึง",
    discordServer: "เซิร์ฟเวอร์ Discord",
    prizeRequirements:
      "เงื่อนไขการรับรางวัล: เข้าร่วม {discord} และมีบัญชี PayPal เพื่อรับเงินรางวัล",
  },
  showcase: {
    eyebrow: "ปรับให้เป็นสไตล์ของคุณ",
    headlineTop: "ใส่",
    headlineBottom: "สไตล์ของคุณ.",
    description:
      "เลือกดูคอลเลกชันและติดตั้งสกินอาวุธสำหรับ loadout ฝั่ง Terrorist หรือ Counter-Terrorist ก่อนเชื่อมต่อเข้าเซิร์ฟเวอร์",
    loadout: "Loadout",
    imageAlt: "หน้าจอ loadout และสกินอาวุธ",
  },
  community: {
    eyebrow: "ชุมชนของเรา",
    headlineTop: "พบกับ",
    headlineBottom: "ทีมของคุณ",
    description: "พบผู้เล่น CS 1.6 คนอื่น ๆ นัดหมายการแข่งขัน และติดตามข่าวสาร 1.6 Competitive บนเซิร์ฟเวอร์ Discord ของเรา",
    join: "เข้าร่วม Discord ของเรา",
    joinSteam: "เข้าร่วมกลุ่ม Steam ของเรา",
    widgetTitle: "วิดเจ็ตเซิร์ฟเวอร์ Discord ของ 1.6 Competitive",
  },
  creators: {
    program: "ดูโปรแกรมชุมชนและครีเอเตอร์",
    eyebrow: "สร้างไปด้วยกัน",
    headlineTop: "สร้างเกมนี้",
    headlineBottom: "ไปกับเรา.",
    description:
      "พาชุมชนของคุณเข้าสู่เกม หรือสร้างสกิน ชุดเพลง และสติกเกอร์สำหรับผู้เล่น Counter-Strike 1.6 ดูรายละเอียดโครงการและติดต่อเราทาง Discord",
    logoAlt: "โลโก้ 1.6 Competitive",
  },
  download: {
    eyebrow: "พร้อมไหม?",
    headlineTop: "เข้า",
    headlineBottom: "เกมกันเลย.",
    windows: "Windows",
    windowsDetail: "64-bit · ตัวติดตั้ง .exe",
    linux: "Linux",
    linuxDetail: "เลือกสถาปัตยกรรม · AppImage",
    web: "เว็บ",
    webDetail: "โหมดปัจจุบันที่แสดงใน Web Play · ไม่มีการติดตั้งตัวเรียกใช้งาน",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "เลือกสถาปัตยกรรมของอุปกรณ์",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM รุ่นใหม่",
    note:
      "ลิงก์ดาวน์โหลดของแต่ละแพลตฟอร์มจะชี้ไปยังเวอร์ชันล่าสุดที่เผยแพร่เสมอ แม้ว่าชื่อไฟล์ตามเวอร์ชันจะเปลี่ยนไป",
  },
  back: {
    more: "ดูผลงานอื่นจาก Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "ล็อบบี้ 1.6 Competitive ที่มีปาร์ตี้พร้อมเล่น",
  },
};


const tl: CompetitiveCopy = {
  language: { label: "Language" },
  chrome: {
    homeAriaLabel: "Papamo Software home",
    mainNavigationAriaLabel: "Main navigation",
    releases: "Releases",
    programs: "Mga programa",
    softwareBy: "Papamo Software",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    valveNotice:
      "Ang Counter-Strike at Steam ay mga trademark at/o registered trademark ng Valve Corporation. Ang 1.6 Competitive ay independent project at hindi affiliated o endorsed ng Valve Corporation.",
  },
  hero: {
    eyebrow: "1.6 Competitive by Papamo",
    headlineTop: "Classic na aim.",
    headlineBottom: "Modern na competition.",
    description:
      "Isang Counter-Strike 1.6 matchmaking platform para sa mga manlalaro ng desktop at browser sa apat na rehiyon. Ang mga Web Play mode ay itinakda ng mga administrator ng 1.6 Competitive, habang ang desktop client ay nagbibigay ng eksklusibong tugma at mga feature ng launcher.",
    welcomeGift: "Welcome Gift",
    afterFirstGame: "Pagkatapos ng first game mo",
    giftDetail: "Pumili ng 1 sa 3 random gifts!",
    playWeb: "Play sa browser",
    viewSource: "Tingnan ang source sa GitHub",
    viewOtherDownloads: "Other platforms",
    downloadWindows: "Download for Windows",
    downloadMac: "Download for macOS (Apple Silicon)",
    downloadLinux: "Download for Linux",
    windowsInstaller: "Windows installer",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Free download · NA + Europe East + SEA + SA · Kailangan ang Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Global matchmaking",
    headlineTop: "Apat na regions.",
    headlineBottom: "Isang ladder.",
    description:
      "Mag-queue sa server na mas malapit sa'yo, maglaro with lower latency, at umakyat sa iisang competitive ladder kasama ang players worldwide.",
    available: "Servers available",
    northAmerica: "North America",
    europeEast: "Europe East",
    southeastAsia: "Southeast Asia",
    southAmerica: "South America",
  },
  intro: {
    eyebrow: "Para sa 1.6 players",
    headlineTop: "Yung classic na feel.",
    headlineBottom: "Mas magandang way to play.",
    description:
      "Panatilihin ang paggalaw, pag-urong, at mga mapa na alam mo. Sumali sa mga nakabahaging laban sa mga mode na kasalukuyang pinagana para sa Web Play. Ang ranggo na 5v5 ay nagbibigay ng MMR sa desktop at, kapag pinagana ito ng mga administrator, sa Web Play. Ang mga kumpletong feature ng launcher ay nangangailangan ng desktop app.",
    competitivePlay: "Mga nakabahaging tugma · Desktop + Web Play",
    globalRegions: "Web Play mode · Itinakda ng mga admin",
    sharedLadder: "Niranggo ang 5v5 + MMR · Web Play kapag pinagana",
  },
  operation: {
    eyebrow: "Live operation · Free para sa early alpha players",
    headlineTop: "Operation",
    headlineBottom: "First Wave.",
    description:
      "Dito nagsisimula ang First Wave. Maglaro ng matches, kumita ng Operation Points, at mag-progress sa free reward track para sa mga unang alpha players natin.",
    imageAlt: "Operation First Wave screen sa 1.6 Competitive launcher na may reward track at Operation Points",
    caption: "Naghihintay ang progress at rewards mo sa 1.6 Competitive launcher.",
    cta: "Play First Wave",
    jumpToSection: "Explore First Wave",
  },
  leaderboard: {
    eyebrow: "Top players",
    headlineTop: "Umakyat sa",
    headlineBottom: "ladder.",
    description:
      "Tingnan ang ten highest-rated players sa 1.6 Competitive. Baka ang next match mo na ang maglagay sa'yo sa leaderboard.",
    ariaLabel: "Top MMR leaderboard",
    rank: "Rank",
    player: "Player",
    mmr: "MMR",
    viewProfile: "View profile ni {username}",
    flagAlt: "{country} flag",
    unavailable:
      "Temporarily unavailable ang leaderboard. Check ulit mamaya.",
    loading: "Loading leaderboard…",
    updated: "Updated",
    nextRefresh: "Next refresh",
    unknownTime: "Unknown",
    minimumGames: "Minimum na {count} ranked games",
    ends: "Matatapos",
    totalGames: "Kabuuang laro",
    noEligiblePlayers: "Wala pang player na nakamit ang eligibility requirement.",
    visibleUntil: "Makikita hanggang",
    discordServer: "Discord server",
    prizeRequirements:
      "Requirements para sa prize: sumali sa {discord} at kailangan ng PayPal account para sa payout.",
  },
  showcase: {
    eyebrow: "Gawin mong sa'yo",
    headlineTop: "Ipakita ang",
    headlineBottom: "style mo.",
    description:
      "Browse ang collection mo at mag-equip ng weapon skins para sa Terrorist o Counter-Terrorist loadouts bago ka kumonekta.",
    loadout: "Loadout",
    imageAlt: "Weapon loadout at skins interface",
  },
  community: {
    eyebrow: "Community natin",
    headlineTop: "Hanapin ang",
    headlineBottom: "squad mo.",
    description: "Kilalanin ang ibang CS 1.6 players, mag-organize ng matches, at sundan ang balita ng 1.6 Competitive sa Discord server natin.",
    join: "Join sa Discord natin",
    joinSteam: "Join sa Steam group natin",
    widgetTitle: "Discord server widget ng 1.6 Competitive",
  },
  creators: {
    program: "Tingnan ang community at creator programs",
    eyebrow: "Bumuo kasama namin",
    headlineTop: "Buuin ang game",
    headlineBottom: "kasama namin.",
    description:
      "Dalhin ang community mo sa game, o gumawa ng skins, music kits, at stickers para sa Counter-Strike 1.6 players. Alamin ang mga programa at makipag-ugnayan sa Discord.",
    logoAlt: "1.6 Competitive logo",
  },
  download: {
    eyebrow: "Ready?",
    headlineTop: "Get in",
    headlineBottom: "the game.",
    windows: "Windows",
    windowsDetail: "64-bit · .exe installer",
    linux: "Linux",
    linuxDetail: "Piliin ang architecture · AppImage",
    web: "Web",
    webDetail: "Mga kasalukuyang mode na ipinapakita sa Web Play · walang pag-install ng launcher",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Piliin ang device architecture mo",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · Modern ARM",
    note:
      "Laging tumuturo ang platform links sa latest published release kahit magbago ang versioned filenames.",
  },
  back: {
    more: "More from Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "1.6 Competitive lobby na may full party ready to play",
  },
};

const hi: CompetitiveCopy = {
  language: { label: "भाषा" },
  chrome: {
    homeAriaLabel: "Papamo Software का होम पेज",
    mainNavigationAriaLabel: "मुख्य नेविगेशन",
    releases: "रिलीज़",
    programs: "कार्यक्रम",
    softwareBy: "Papamo Software",
    privacy: "गोपनीयता नीति",
    terms: "नियम और शर्तें",
    valveNotice:
      "Counter-Strike और Steam, Valve Corporation के ट्रेडमार्क और/या पंजीकृत ट्रेडमार्क हैं। 1.6 Competitive एक स्वतंत्र प्रोजेक्ट है और Valve Corporation से संबद्ध या उसके द्वारा समर्थित नहीं है।",
  },
  hero: {
    eyebrow: "Papamo का 1.6 Competitive",
    headlineTop: "क्लासिक निशाना।",
    headlineBottom: "आधुनिक मुकाबला।",
    description:
      "चार क्षेत्रों में डेस्कटॉप और ब्राउज़र प्लेयर्स के लिए एक काउंटर-स्ट्राइक 1.6 मैचमेकिंग प्लेटफ़ॉर्म। Web Play मोड 1.6 Competitive प्रशासकों द्वारा निर्धारित किए जाते हैं, जबकि डेस्कटॉप क्लाइंट विशेष मिलान और लॉन्चर सुविधाएँ प्रदान करता है।",
    welcomeGift: "स्वागत उपहार",
    afterFirstGame: "अपने पहले गेम के बाद",
    giftDetail: "3 यादृच्छिक उपहारों में से 1 चुनें!",
    playWeb: "ब्राउज़र में खेलें",
    viewSource: "GitHub पर सोर्स कोड देखें",
    viewOtherDownloads: "अन्य प्लेटफ़ॉर्म",
    downloadWindows: "Windows के लिए डाउनलोड करें",
    downloadMac: "macOS के लिए डाउनलोड करें (Apple Silicon)",
    downloadLinux: "Linux के लिए डाउनलोड करें",
    windowsInstaller: "Windows इंस्टॉलर",
    linuxAppImage: "Linux AppImage",
    requirement:
      "मुफ़्त डाउनलोड · NA + पूर्वी यूरोप + SEA + SA · Counter-Strike 1.6 आवश्यक",
  },
  regions: {
    eyebrow: "वैश्विक मैचमेकिंग",
    headlineTop: "चार क्षेत्र।",
    headlineBottom: "एक रैंकिंग।",
    description:
      "अपने नज़दीकी सर्वर पर मैच खोजें, कम विलंबता के साथ खेलें और दुनिया भर के खिलाड़ियों के साथ एक ही प्रतिस्पर्धी रैंकिंग में आगे बढ़ें।",
    available: "सर्वर उपलब्ध हैं",
    northAmerica: "उत्तरी अमेरिका",
    europeEast: "पूर्वी यूरोप",
    southeastAsia: "दक्षिण-पूर्व एशिया",
    southAmerica: "दक्षिण अमेरिका",
  },
  intro: {
    eyebrow: "1.6 खिलाड़ियों के लिए बनाया गया",
    headlineTop: "वही पुराना अनुभव।",
    headlineBottom: "खेलने का बेहतर तरीका।",
    description:
      "मूवमेंट, रिकॉइल और मानचित्रों को आप जानते रहें। Web Play के लिए वर्तमान में सक्षम मोड में साझा मैचों में शामिल हों। 5v5 रैंक डेस्कटॉप पर MMR प्रदान करती है और, जब प्रशासक इसे सक्षम करते हैं, तो Web Play में। पूर्ण लॉन्चर सुविधाओं के लिए डेस्कटॉप ऐप की आवश्यकता होती है।",
    competitivePlay: "साझा मिलान · डेस्कटॉप + Web Play",
    globalRegions: "Web Play मोड · व्यवस्थापकों द्वारा निर्धारित",
    sharedLadder: "सक्षम होने पर रैंक 5v5 + MMR · Web Play",
  },
  operation: {
    eyebrow: "जारी ऑपरेशन · शुरुआती अल्फ़ा खिलाड़ियों के लिए मुफ़्त",
    headlineTop: "ऑपरेशन",
    headlineBottom: "First Wave.",
    description:
      "पहली लहर यहीं से शुरू होती है। मैच खेलें, ऑपरेशन पॉइंट्स कमाएँ और शुरुआती अल्फ़ा खिलाड़ियों के लिए मुफ़्त इनाम ट्रैक पर आगे बढ़ें।",
    imageAlt: "1.6 Competitive लॉन्चर में First Wave ऑपरेशन की स्क्रीन, जिसमें इनाम ट्रैक और ऑपरेशन पॉइंट्स दिखते हैं",
    caption: "आपकी प्रगति और इनाम 1.6 Competitive लॉन्चर में आपका इंतज़ार कर रहे हैं।",
    cta: "First Wave खेलें",
    jumpToSection: "First Wave देखें",
  },
  leaderboard: {
    eyebrow: "शीर्ष खिलाड़ी",
    headlineTop: "रैंकिंग में",
    headlineBottom: "ऊपर चढ़ें।",
    description:
      "1.6 Competitive के दस सबसे अधिक रेटिंग वाले खिलाड़ियों को देखें। आपका अगला मैच आपको इस सूची में ला सकता है।",
    ariaLabel: "शीर्ष MMR रैंकिंग",
    rank: "स्थान",
    player: "खिलाड़ी",
    mmr: "MMR",
    viewProfile: "{username} की प्रोफ़ाइल देखें",
    flagAlt: "{country} का झंडा",
    unavailable: "रैंकिंग अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद फिर देखें।",
    loading: "रैंकिंग लोड हो रही है…",
    updated: "अपडेट किया गया",
    nextRefresh: "अगला अपडेट",
    unknownTime: "अज्ञात",
    minimumGames: "कम से कम {count} रैंक्ड मैच",
    ends: "समाप्ति",
    totalGames: "कुल मैच",
    noEligiblePlayers: "अभी तक किसी खिलाड़ी ने पात्रता की शर्त पूरी नहीं की है।",
    visibleUntil: "इस समय तक दिखाई देगा",
    discordServer: "Discord सर्वर",
    prizeRequirements:
      "पुरस्कार पाने की शर्तें: हमारे {discord} से जुड़ें और भुगतान के लिए PayPal खाता रखें।",
  },
  showcase: {
    eyebrow: "अपना अंदाज़ दिखाएँ",
    headlineTop: "खेलें अपने",
    headlineBottom: "अंदाज़ में।",
    description:
      "कनेक्ट होने से पहले अपना संग्रह देखें और Terrorist या Counter-Terrorist लोडआउट के लिए हथियार स्किन चुनें।",
    loadout: "लोडआउट",
    imageAlt: "हथियार लोडआउट और स्किन इंटरफ़ेस",
  },
  community: {
    eyebrow: "हमारा समुदाय",
    headlineTop: "अपनी टीम",
    headlineBottom: "खोजें।",
    description: "दूसरे CS 1.6 खिलाड़ियों से मिलें, मैच आयोजित करें और हमारे Discord सर्वर पर 1.6 Competitive की खबरें देखें।",
    join: "हमारे Discord से जुड़ें",
    joinSteam: "हमारे Steam ग्रुप से जुड़ें",
    widgetTitle: "1.6 Competitive Discord सर्वर विजेट",
  },
  creators: {
    program: "समुदाय और क्रिएटर कार्यक्रम देखें",
    eyebrow: "हमारे साथ बनाएँ",
    headlineTop: "गेम को बनाएँ",
    headlineBottom: "हमारे साथ।",
    description:
      "अपने समुदाय को गेम में लाएँ या Counter-Strike 1.6 खिलाड़ियों के लिए स्किन, म्यूज़िक किट और स्टिकर बनाएँ। कार्यक्रम देखें और Discord पर संपर्क करें।",
    logoAlt: "1.6 Competitive का लोगो",
  },
  download: {
    eyebrow: "तैयार हैं?",
    headlineTop: "खेल में",
    headlineBottom: "उतरें।",
    windows: "Windows",
    windowsDetail: "64-बिट · .exe इंस्टॉलर",
    linux: "Linux",
    linuxDetail: "आर्किटेक्चर चुनें · AppImage",
    web: "वेब",
    webDetail: "Web Play में वर्तमान मोड दिखाए गए हैं · कोई लॉन्चर इंस्टॉल नहीं है",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "अपने डिवाइस का आर्किटेक्चर चुनें",
    intelAmd: "Intel / AMD 64-बिट",
    armModern: "Asahi · आधुनिक ARM",
    note:
      "प्लेटफ़ॉर्म लिंक हमेशा सबसे नई प्रकाशित रिलीज़ पर ले जाते हैं, भले ही संस्करण वाले फ़ाइल नाम बदल जाएँ।",
  },
  back: {
    more: "Papamo Software के और प्रोजेक्ट",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "1.6 Competitive की लॉबी, जिसमें पूरी पार्टी खेलने के लिए तैयार है",
  },
};

const ja: CompetitiveCopy = {
  language: { label: "言語" },
  chrome: {
    homeAriaLabel: "Papamo Software ホーム",
    mainNavigationAriaLabel: "メインナビゲーション",
    releases: "リリース",
    programs: "プログラム",
    softwareBy: "Papamo Software",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
    valveNotice:
      "Counter-StrikeおよびSteamはValve Corporationの商標または登録商標です。1.6 Competitiveは独立したプロジェクトであり、Valve Corporationとは提携しておらず、同社の承認も受けていません。",
  },
  hero: {
    eyebrow: "Papamoの1.6 Competitive",
    headlineTop: "クラシックなエイム。",
    headlineBottom: "モダンな競技体験。",
    description:
      "4 つの地域にわたるデスクトップおよびブラウザ プレーヤー向けの Counter-Strike 1.6 マッチメイキング プラットフォーム。 Web Play モードは 1.6 Competitive 管理者によって設定されますが、デスクトップ クライアントは独自のマッチ機能とランチャー機能を提供します。",
    welcomeGift: "ウェルカムギフト",
    afterFirstGame: "最初のゲーム終了後",
    giftDetail: "3つのランダム報酬から1つを選ぼう！",
    playWeb: "ブラウザでプレイ",
    viewSource: "GitHubでソースを見る",
    viewOtherDownloads: "その他のプラットフォーム",
    downloadWindows: "Windows版をダウンロード",
    downloadMac: "macOS版をダウンロード (Apple Silicon)",
    downloadLinux: "Linux版をダウンロード",
    windowsInstaller: "Windowsインストーラー",
    linuxAppImage: "Linux AppImage",
    requirement:
      "無料ダウンロード · NA + 東ヨーロッパ + SEA + SA · Counter-Strike 1.6が必要",
  },
  regions: {
    eyebrow: "グローバルマッチメイキング",
    headlineTop: "4つの地域。",
    headlineBottom: "1つのラダー。",
    description:
      "近いサーバーで低遅延の試合を楽しみながら、世界共通の競技ラダーを駆け上がろう。",
    available: "サーバー稼働中",
    northAmerica: "北米",
    europeEast: "東ヨーロッパ",
    southeastAsia: "東南アジア",
    southAmerica: "南米",
  },
  intro: {
    eyebrow: "1.6プレイヤーのために",
    headlineTop: "あの頃の感触。",
    headlineBottom: "もっと遊びやすく。",
    description:
      "知っている動き、反動、マップを維持します。 Web Play で現在有効になっているモードで共有マッチに参加します。ランク 5v5 では、デスクトップおよび管理者が有効にしている場合は Web Play で MMR を獲得できます。完全なランチャー機能にはデスクトップ アプリが必要です。",
    competitivePlay: "共有マッチ · デスクトップ + Web Play",
    globalRegions: "Web Play モード · 管理者によって設定",
    sharedLadder: "ランク 5v5 + MMR · Web Play 有効時",
  },
  operation: {
    eyebrow: "開催中のOperation · 初期アルファプレイヤーは無料",
    headlineTop: "Operation",
    headlineBottom: "First Wave.",
    description:
      "最初の波はここから始まります。試合をプレイしてOperation Pointsを獲得し、初期アルファプレイヤー向けの無料リワードトラックを進めよう。",
    imageAlt: "1.6 CompetitiveランチャーのOperation First Wave画面。リワードトラックとOperation Pointsを表示",
    caption: "進行状況と報酬は1.6 Competitiveランチャーで確認できます。",
    cta: "First Waveをプレイ",
    jumpToSection: "First Waveを見る",
  },
  leaderboard: {
    eyebrow: "トッププレイヤー",
    headlineTop: "ラダーを",
    headlineBottom: "駆け上がれ。",
    description:
      "1.6 Competitiveで最もレーティングの高い10人をチェック。次の試合であなたもランキング入りできるかもしれません。",
    ariaLabel: "トップMMRランキング",
    rank: "順位",
    player: "プレイヤー",
    mmr: "MMR",
    viewProfile: "{username}のプロフィールを見る",
    flagAlt: "{country}の国旗",
    unavailable:
      "現在ランキングを表示できません。しばらくしてからもう一度お試しください。",
    loading: "ランキングを読み込み中…",
    updated: "更新",
    nextRefresh: "次回更新",
    unknownTime: "不明",
    minimumGames: "最低{count}回のランクマッチ",
    ends: "終了",
    totalGames: "総試合数",
    noEligiblePlayers: "参加条件を満たしたプレイヤーはまだいません。",
    visibleUntil: "公開期限",
    discordServer: "Discordサーバー",
    prizeRequirements:
      "賞金の受け取り条件：{discord}に参加し、PayPalアカウントをご用意ください。",
  },
  showcase: {
    eyebrow: "自分らしく",
    headlineTop: "自分だけの",
    headlineBottom: "スタイルで。",
    description:
      "コレクションから武器スキンを選び、TerroristまたはCounter-Terroristのロードアウトに装備してからサーバーへ接続できます。",
    loadout: "ロードアウト",
    imageAlt: "武器ロードアウトとスキンの画面",
  },
  community: {
    eyebrow: "コミュニティ",
    headlineTop: "一緒に戦う",
    headlineBottom: "仲間を探そう。",
    description: "DiscordサーバーでほかのCS 1.6プレイヤーと交流し、試合を企画したり、1.6 Competitiveの最新情報をチェックしたりしよう。",
    join: "Discordに参加",
    joinSteam: "Steamグループに参加",
    widgetTitle: "1.6 Competitive Discordサーバーウィジェット",
  },
  creators: {
    program: "コミュニティ・クリエイタープログラムを見る",
    eyebrow: "一緒につくろう",
    headlineTop: "ゲームを",
    headlineBottom: "一緒につくろう。",
    description:
      "コミュニティをゲームに迎えたり、Counter-Strike 1.6のプレイヤー向けにスキン、ミュージックキット、ステッカーを制作したりできます。 プログラムを確認し、Discordでご相談ください。",
    logoAlt: "1.6 Competitiveロゴ",
  },
  download: {
    eyebrow: "準備はいい？",
    headlineTop: "ゲームへ",
    headlineBottom: "飛び込もう。",
    windows: "Windows",
    windowsDetail: "64-bit · .exeインストーラー",
    linux: "Linux",
    linuxDetail: "アーキテクチャを選択 · AppImage",
    web: "Web",
    webDetail: "Web Play に表示される現在のモード · ランチャーのインストールなし",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "デバイスのアーキテクチャを選択",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · 最新ARM",
    note:
      "各プラットフォームのリンクは、バージョン付きファイル名が変わっても常に最新の公開版を参照します。",
  },
  back: {
    more: "Papamo Softwareの他の作品を見る",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "フルパーティーでプレイ準備が整った1.6 Competitiveのロビー",
  },
};

const pt: CompetitiveCopy = {
  language: { label: "Idioma" },
  chrome: {
    homeAriaLabel: "Página inicial da Papamo Software",
    mainNavigationAriaLabel: "Navegação principal",
    releases: "Versões",
    programs: "Programas",
    softwareBy: "Papamo Software",
    privacy: "Política de Privacidade",
    terms: "Termos e Condições",
    valveNotice:
      "Counter-Strike e Steam são marcas comerciais e/ou marcas registradas da Valve Corporation. 1.6 Competitive é um projeto independente e não tem vínculo com a Valve Corporation nem é endossado por ela.",
  },
  hero: {
    eyebrow: "1.6 Competitive da Papamo",
    headlineTop: "Mira clássica.",
    headlineBottom: "Competição moderna.",
    description:
      "Uma plataforma de matchmaking de Counter-Strike 1.6 para jogar pelo aplicativo ou navegador em quatro regiões. Os administradores do 1.6 Competitive definem os modos do Web Play, enquanto o aplicativo oferece recursos exclusivos para partidas e para iniciar o jogo.",
    welcomeGift: "Presente de boas-vindas",
    afterFirstGame: "Após sua primeira partida",
    giftDetail: "Escolha 1 entre 3 presentes aleatórios!",
    playWeb: "Jogar no navegador",
    viewSource: "Ver código-fonte no GitHub",
    viewOtherDownloads: "Outras plataformas",
    downloadWindows: "Baixar para Windows",
    downloadMac: "Baixar para macOS (Apple Silicon)",
    downloadLinux: "Baixar para Linux",
    windowsInstaller: "Instalador para Windows",
    linuxAppImage: "AppImage para Linux",
    requirement:
      "Download gratuito · América do Norte + Europa Oriental + Sudeste Asiático + América do Sul · Requer Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking global",
    headlineTop: "Quatro regiões.",
    headlineBottom: "Um só ranking.",
    description:
      "Entre na fila em servidores mais próximos, jogue com menor latência e suba no mesmo ranking competitivo mundial.",
    available: "Servidores disponíveis",
    northAmerica: "América do Norte",
    europeEast: "Europa Oriental",
    southeastAsia: "Sudeste Asiático",
    southAmerica: "América do Sul",
  },
  intro: {
    eyebrow: "Feito para quem joga 1.6",
    headlineTop: "A mesma sensação.",
    headlineBottom: "Um jeito melhor de jogar.",
    description:
      "Mantenha a movimentação, o recuo e os mapas que você conhece. Jogue nas mesmas partidas pelo aplicativo ou pelos modos disponíveis no Web Play. O modo ranqueado 5v5 concede MMR no aplicativo e, quando habilitado pelos administradores, também no Web Play. Todos os recursos do launcher exigem o aplicativo.",
    competitivePlay: "Partidas compartilhadas · Aplicativo + Web Play",
    globalRegions: "Modos do Web Play · Definidos pelos administradores",
    sharedLadder: "Ranqueado 5v5 + MMR · Web Play quando habilitado",
  },
  operation: {
    eyebrow: "Operação ativa · Grátis para os primeiros jogadores do alfa",
    headlineTop: "Operação",
    headlineBottom: "First Wave.",
    description:
      "A primeira onda começa aqui. Jogue partidas, ganhe Pontos de Operação e avance em uma trilha de recompensas gratuita feita para nossos primeiros jogadores do alfa.",
    imageAlt: "Tela da Operação First Wave no launcher do 1.6 Competitive, mostrando a trilha de recompensas e os Pontos de Operação",
    caption: "Seu progresso e suas recompensas esperam por você no launcher do 1.6 Competitive.",
    cta: "Jogar First Wave",
    jumpToSection: "Conhecer First Wave",
  },
  leaderboard: {
    eyebrow: "Melhores jogadores",
    headlineTop: "Suba no",
    headlineBottom: "ranking.",
    description:
      "Confira os dez jogadores com maior pontuação no 1.6 Competitive. Sua próxima partida pode colocar você no ranking.",
    ariaLabel: "Ranking dos melhores jogadores por MMR",
    rank: "Posição",
    player: "Jogador",
    mmr: "MMR",
    viewProfile: "Ver o perfil de {username}",
    flagAlt: "Bandeira de {country}",
    unavailable:
      "O ranking está temporariamente indisponível. Tente novamente em breve.",
    loading: "Carregando o ranking…",
    updated: "Atualizado",
    nextRefresh: "Próxima atualização",
    unknownTime: "Desconhecido",
    minimumGames: "Mínimo de {count} partidas ranqueadas",
    ends: "Termina em",
    totalGames: "Total de partidas",
    noEligiblePlayers: "Nenhum jogador atingiu os requisitos de participação ainda.",
    visibleUntil: "Visível até",
    discordServer: "servidor do Discord",
    prizeRequirements:
      "Requisitos para receber o prêmio: entre no nosso {discord} e tenha uma conta PayPal para o pagamento.",
  },
  showcase: {
    eyebrow: "Do seu jeito",
    headlineTop: "Mostre o",
    headlineBottom: "seu estilo.",
    description:
      "Explore sua coleção e equipe skins de armas para os conjuntos de Terroristas ou Contra-Terroristas antes de entrar no servidor.",
    loadout: "Equipamento",
    imageAlt: "Interface de equipamentos e skins de armas",
  },
  community: {
    eyebrow: "Nossa comunidade",
    headlineTop: "Encontre sua",
    headlineBottom: "equipe.",
    description: "Conheça outros jogadores de CS 1.6, organize partidas e acompanhe as novidades do 1.6 Competitive no nosso servidor do Discord.",
    join: "Entre no nosso Discord",
    joinSteam: "Entre no nosso grupo Steam",
    widgetTitle: "Widget do servidor do Discord do 1.6 Competitive",
  },
  creators: {
    program: "Conheça os programas para comunidades e criadores",
    eyebrow: "Crie com a gente",
    headlineTop: "Construa o jogo",
    headlineBottom: "com a gente.",
    description:
      "Traga sua comunidade para o jogo ou crie skins, kits de música e adesivos para jogadores de Counter-Strike 1.6. Conheça os programas e fale conosco no Discord.",
    logoAlt: "Logo do 1.6 Competitive",
  },
  download: {
    eyebrow: "Pronto?",
    headlineTop: "Entre no",
    headlineBottom: "jogo.",
    windows: "Windows",
    windowsDetail: "64 bits · instalador .exe",
    linux: "Linux",
    linuxDetail: "Escolha a arquitetura · AppImage",
    web: "Web",
    webDetail: "Modos disponíveis no Web Play · sem instalar o launcher",
    appImageHeading: "AppImage para Linux",
    chooseArchitecture: "Escolha a arquitetura do seu dispositivo",
    intelAmd: "Intel / AMD de 64 bits",
    armModern: "Asahi · ARM moderno",
    note:
      "Os links de cada plataforma sempre levam à versão publicada mais recente, mesmo quando os nomes dos arquivos mudam com a versão.",
  },
  back: {
    more: "Mais projetos da Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "Lobby do 1.6 Competitive com um grupo completo pronto para jogar",
  },
};

const es: CompetitiveCopy = {
  language: { label: "Idioma" },
  chrome: {
    homeAriaLabel: "Página de inicio de Papamo Software",
    mainNavigationAriaLabel: "Navegación principal",
    releases: "Versiones",
    programs: "Programas",
    softwareBy: "Papamo Software",
    privacy: "Política de privacidad",
    terms: "Términos y condiciones",
    valveNotice:
      "Counter-Strike y Steam son marcas comerciales y/o marcas registradas de Valve Corporation. 1.6 Competitive es un proyecto independiente y no está afiliado a Valve Corporation ni cuenta con su respaldo.",
  },
  hero: {
    eyebrow: "1.6 Competitive de Papamo",
    headlineTop: "Puntería clásica.",
    headlineBottom: "Competencia moderna.",
    description:
      "Una plataforma de emparejamiento de Counter-Strike 1.6 para jugar desde la aplicación o el navegador en cuatro regiones. Los administradores de 1.6 Competitive definen los modos de Web Play, mientras que la aplicación de escritorio ofrece funciones exclusivas para las partidas y el launcher.",
    welcomeGift: "Regalo de bienvenida",
    afterFirstGame: "Después de tu primera partida",
    giftDetail: "¡Elige 1 de 3 regalos al azar!",
    playWeb: "Jugar en el navegador",
    viewSource: "Ver el código fuente en GitHub",
    viewOtherDownloads: "Otras plataformas",
    downloadWindows: "Descargar para Windows",
    downloadMac: "Descargar para macOS (Apple Silicon)",
    downloadLinux: "Descargar para Linux",
    windowsInstaller: "Instalador para Windows",
    linuxAppImage: "AppImage para Linux",
    requirement:
      "Descarga gratuita · Norteamérica + Europa del Este + Sudeste Asiático + Sudamérica · Requiere Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Emparejamiento global",
    headlineTop: "Cuatro regiones.",
    headlineBottom: "Una sola clasificación.",
    description:
      "Busca partida más cerca de casa, juega con menor latencia y sube en la misma clasificación competitiva mundial.",
    available: "Servidores disponibles",
    northAmerica: "Norteamérica",
    europeEast: "Europa del Este",
    southeastAsia: "Sudeste Asiático",
    southAmerica: "Sudamérica",
  },
  intro: {
    eyebrow: "Hecho para quienes juegan 1.6",
    headlineTop: "La sensación de siempre.",
    headlineBottom: "Una mejor forma de entrar.",
    description:
      "Conserva el movimiento, el retroceso y los mapas que conoces. Únete a partidas compartidas en los modos habilitados para Web Play. El 5v5 clasificatorio otorga MMR en la aplicación de escritorio y, cuando los administradores lo habilitan, también en Web Play. Para usar todas las funciones del launcher necesitas la aplicación de escritorio.",
    competitivePlay: "Partidas compartidas · Escritorio + Web Play",
    globalRegions: "Modos de Web Play · Definidos por los administradores",
    sharedLadder: "5v5 clasificatorio + MMR · Web Play cuando está habilitado",
  },
  operation: {
    eyebrow: "Operación activa · Gratis para los primeros jugadores de la alfa",
    headlineTop: "Operación",
    headlineBottom: "First Wave.",
    description:
      "La primera ola empieza aquí. Juega partidas, gana Puntos de Operación y avanza por una ruta de recompensas gratuita creada para nuestros primeros jugadores de la alfa.",
    imageAlt: "Pantalla de la Operación First Wave en el launcher de 1.6 Competitive, con la ruta de recompensas y los Puntos de Operación",
    caption: "Tu progreso y tus recompensas te esperan en el launcher de 1.6 Competitive.",
    cta: "Jugar First Wave",
    jumpToSection: "Conocer First Wave",
  },
  leaderboard: {
    eyebrow: "Mejores jugadores",
    headlineTop: "Sube en la",
    headlineBottom: "clasificación.",
    description:
      "Mira a los diez jugadores con mayor puntuación en 1.6 Competitive. Tu próxima partida podría ponerte en la tabla.",
    ariaLabel: "Tabla de posiciones de los mejores jugadores por MMR",
    rank: "Posición",
    player: "Jugador",
    mmr: "MMR",
    viewProfile: "Ver el perfil de {username}",
    flagAlt: "Bandera de {country}",
    unavailable:
      "La tabla de posiciones no está disponible por el momento. Vuelve a intentarlo pronto.",
    loading: "Cargando la tabla de posiciones…",
    updated: "Actualizada",
    nextRefresh: "Próxima actualización",
    unknownTime: "Desconocido",
    minimumGames: "Mínimo de {count} partidas clasificatorias",
    ends: "Termina",
    totalGames: "Total de partidas",
    noEligiblePlayers: "Ningún jugador cumple todavía los requisitos de participación.",
    visibleUntil: "Visible hasta",
    discordServer: "servidor de Discord",
    prizeRequirements:
      "Requisitos para recibir el premio: únete a nuestro {discord} y ten una cuenta de PayPal para el pago.",
  },
  showcase: {
    eyebrow: "Hazlo tuyo",
    headlineTop: "Trae tu",
    headlineBottom: "propio estilo.",
    description:
      "Explora tu colección y equipa skins de armas para tu equipamiento de Terrorista o Antiterrorista antes de conectarte.",
    loadout: "Equipamiento",
    imageAlt: "Interfaz de equipamiento y skins de armas",
  },
  community: {
    eyebrow: "Nuestra comunidad",
    headlineTop: "Encuentra a tu",
    headlineBottom: "equipo.",
    description: "Conoce a otros jugadores de CS 1.6, organiza partidas y sigue las novedades de 1.6 Competitive en nuestro servidor de Discord.",
    join: "Únete a nuestro Discord",
    joinSteam: "Únete a nuestro grupo de Steam",
    widgetTitle: "Widget del servidor de Discord de 1.6 Competitive",
  },
  creators: {
    program: "Conoce los programas para comunidades y creadores",
    eyebrow: "Crea con nosotros",
    headlineTop: "Construye el juego",
    headlineBottom: "con nosotros.",
    description:
      "Trae a tu comunidad al juego o crea skins, kits de música y stickers para jugadores de Counter-Strike 1.6. Conoce los programas y escríbenos en Discord.",
    logoAlt: "Logo de 1.6 Competitive",
  },
  download: {
    eyebrow: "¿Listo?",
    headlineTop: "Entra al",
    headlineBottom: "juego.",
    windows: "Windows",
    windowsDetail: "64 bits · instalador .exe",
    linux: "Linux",
    linuxDetail: "Elige tu arquitectura · AppImage",
    web: "Web",
    webDetail: "Modos disponibles en Web Play · sin instalar el launcher",
    appImageHeading: "AppImage para Linux",
    chooseArchitecture: "Elige la arquitectura de tu dispositivo",
    intelAmd: "Intel / AMD de 64 bits",
    armModern: "Asahi · ARM moderno",
    note:
      "Los enlaces de cada plataforma siempre llevan a la versión publicada más reciente, aunque cambien los nombres de los archivos.",
  },
  back: {
    more: "Más de Papamo Software",
    softwareBy: "Papamo Software",
  },
  alt: {
    lobby: "Sala de 1.6 Competitive con un grupo completo listo para jugar",
  },
};

export const translations: Record<Locale, CompetitiveCopy> = {
  en,
  id,
  ru,
  vi,
  th,
  tl,
  hi,
  ja,
  pt,
  es,
};

export function normalizeLocale(value: string | null | undefined): Locale | null {
  const language = value?.trim().toLowerCase().split("-")[0];
  if (language === "fil") return "tl";
  return supportedLocales.includes(language as Locale) ? (language as Locale) : null;
}

export function resolveLocale(value: string | null | undefined): Locale {
  if (!value) return "en";

  for (const part of value.toLowerCase().split(",")) {
    const locale = normalizeLocale(part.trim().split(";")[0]);
    if (locale) return locale;
  }

  return "en";
}

export function interpolate(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
