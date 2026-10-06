export const supportedLocales = ["en", "id", "ru", "vi", "th", "tl", "hi", "ja"] as const;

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
};

const en = {
  language: {
    label: "Language",
  },
  chrome: {
    homeAriaLabel: "Papamo Software home",
    mainNavigationAriaLabel: "Main navigation",
    releases: "Releases",
    softwareBy: "Software by Papamo.",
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
      "A modern Counter-Strike 1.6 matchmaking platform. Play Unranked 5v5 or FFA First to 90 in the installed app or right in your browser, across North America, Europe East, Southeast Asia, India, and South America.",
    welcomeGift: "Welcome Gift",
    afterFirstGame: "After your first game",
    giftDetail: "Play your first game and select 1 from 3 random gifts!",
    playWeb: "Play in browser",
    viewOtherDownloads: "Other platforms",
    downloadWindows: "Download for Windows",
    downloadLinux: "Download for Linux",
    windowsInstaller: "Windows installer",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Free download · NA + Europe East + SEA + India + SA · Counter-Strike 1.6 required",
  },
  regions: {
    eyebrow: "Global matchmaking",
    headlineTop: "Five regions.",
    headlineBottom: "One ladder.",
    description:
      "Queue closer to home, play with lower latency, and climb the same competitive ladder worldwide.",
    available: "Servers available",
    northAmerica: "North America",
    europeEast: "Europe East",
    southeastAsia: "Southeast Asia",
    india: "India",
    southAmerica: "South America",
  },
  intro: {
    eyebrow: "Built for the 1.6 player",
    headlineTop: "The old feeling.",
    headlineBottom: "A better front door.",
    description:
      "Keep the movement, recoil, and maps you know. Queue Unranked 5v5 or race to 90 kills in FFA from either the installed app or web mode, then use the desktop app for Ranked 5v5 with MMR and the full client experience.",
    competitivePlay: "Unranked · Installed + Web",
    globalRegions: "FFA · First to 90 · Installed + Web",
    sharedLadder: "Ranked 5v5 + MMR · Installed",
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
    discordServer: "Discord server",
    prizeRequirements:
      "Prize requirements: join our {discord} and have a PayPal account for payout. Filipino players may receive their payout through GCash.",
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
  creators: {
    program: "1.6 Competitive creator program",
    eyebrow: "Skin creators",
    headlineTop: "Release your",
    headlineBottom: "skin with us.",
    description:
      "If you create Counter-Strike 1.6 skins, release them with 1.6 Competitive and earn when players buy your work. To talk about publishing and revenue sharing, message us.",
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
    webDetail: "Unranked 5v5 + FFA to 90 · no install",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Choose your device architecture",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · Modern ARM",
    note:
      "The platform links always resolve to the newest published release, even when versioned filenames change.",
  },
  back: {
    more: "More from Papamo Software",
    softwareBy: "Software by Papamo",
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
    softwareBy: "Software oleh Papamo.",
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
      "Platform matchmaking modern untuk Counter-Strike 1.6. Main Unranked 5v5 atau FFA First to 90 lewat aplikasi yang terpasang atau langsung di browser, dengan server di Amerika Utara, Eropa Timur, Asia Tenggara, India, dan Amerika Selatan.",
    welcomeGift: "Hadiah Selamat Datang",
    afterFirstGame: "Setelah game pertamamu",
    giftDetail: "Mainkan game pertamamu dan pilih 1 dari 3 hadiah acak!",
    playWeb: "Main di browser",
    viewOtherDownloads: "Platform lainnya",
    downloadWindows: "Unduh untuk Windows",
    downloadLinux: "Unduh untuk Linux",
    windowsInstaller: "Installer Windows",
    linuxAppImage: "AppImage Linux",
    requirement:
      "Unduhan gratis · NA + Eropa Timur + SEA + India + SA · Memerlukan Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking global",
    headlineTop: "Lima wilayah.",
    headlineBottom: "Satu ladder.",
    description:
      "Antre di server yang lebih dekat, main dengan latensi lebih rendah, dan naik di ladder kompetitif yang sama di seluruh dunia.",
    available: "Server tersedia",
    northAmerica: "Amerika Utara",
    europeEast: "Eropa Timur",
    southeastAsia: "Asia Tenggara",
    india: "India",
    southAmerica: "Amerika Selatan",
  },
  intro: {
    eyebrow: "Dibuat untuk pemain 1.6",
    headlineTop: "Rasa yang lama.",
    headlineBottom: "Cara masuk yang lebih baik.",
    description:
      "Pertahankan movement, recoil, dan map yang kamu kenal. Antre Unranked 5v5 atau kejar 90 kill di FFA lewat aplikasi atau web mode, lalu gunakan aplikasi desktop untuk Ranked 5v5 dengan MMR dan fitur klien lengkap.",
    competitivePlay: "Unranked · Aplikasi + Web",
    globalRegions: "FFA · First to 90 · Aplikasi + Web",
    sharedLadder: "Ranked 5v5 + MMR · Aplikasi",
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
    discordServer: "server Discord",
    prizeRequirements:
      "Persyaratan hadiah: bergabunglah dengan {discord} dan miliki akun PayPal untuk menerima hadiah. Pemain dari Filipina dapat menerima hadiah melalui GCash.",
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
  creators: {
    program: "Program kreator 1.6 Competitive",
    eyebrow: "Kreator skin",
    headlineTop: "Rilis skinmu",
    headlineBottom: "bersama kami.",
    description:
      "Jika kamu membuat skin Counter-Strike 1.6, rilis bersama 1.6 Competitive dan dapatkan penghasilan saat pemain membeli karyamu. Untuk membahas publikasi dan pembagian pendapatan, hubungi kami.",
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
    webDetail: "Unranked 5v5 + FFA sampai 90 · tanpa instalasi",
    appImageHeading: "AppImage Linux",
    chooseArchitecture: "Pilih arsitektur perangkatmu",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM modern",
    note:
      "Tautan platform selalu mengarah ke rilis terbaru yang telah dipublikasikan, meskipun nama file berversi berubah.",
  },
  back: {
    more: "Lihat lainnya dari Papamo Software",
    softwareBy: "Software oleh Papamo",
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
    softwareBy: "Софт от Papamo.",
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
      "Современная платформа матчмейкинга для Counter-Strike 1.6. Играйте в Unranked 5v5 или FFA до 90 убийств через установленное приложение или прямо в браузере на серверах Северной Америки, Восточной Европы, Юго-Восточной Азии, Индии и Южной Америки.",
    welcomeGift: "Приветственный подарок",
    afterFirstGame: "После первой игры",
    giftDetail: "Сыграйте первый матч и выберите 1 из 3 случайных подарков!",
    playWeb: "Играть в браузере",
    viewOtherDownloads: "Другие платформы",
    downloadWindows: "Скачать для Windows",
    downloadLinux: "Скачать для Linux",
    windowsInstaller: "Установщик Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Бесплатно · NA + Восточная Европа + SEA + Индия + SA · Требуется Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Глобальный матчмейкинг",
    headlineTop: "Пять регионов.",
    headlineBottom: "Один рейтинг.",
    description:
      "Ищите сервер ближе к себе, играйте с меньшей задержкой и поднимайтесь в общей соревновательной таблице.",
    available: "Серверы доступны",
    northAmerica: "Северная Америка",
    europeEast: "Восточная Европа",
    southeastAsia: "Юго-Восточная Азия",
    india: "Индия",
    southAmerica: "Южная Америка",
  },
  intro: {
    eyebrow: "Для игроков 1.6",
    headlineTop: "То самое ощущение.",
    headlineBottom: "Удобный вход в игру.",
    description:
      "Сохраняйте привычные движение, отдачу и карты. Играйте в Unranked 5v5 или FFA до 90 убийств через приложение или веб-режим; для Ranked 5v5 с MMR и полного набора функций используйте настольное приложение.",
    competitivePlay: "Unranked · Приложение + веб",
    globalRegions: "FFA · До 90 · Приложение + веб",
    sharedLadder: "Ranked 5v5 + MMR · Приложение",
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
    discordServer: "сервер Discord",
    prizeRequirements:
      "Условия получения приза: вступите в {discord} и имейте аккаунт PayPal для выплаты. Игроки с Филиппин могут получить выплату через GCash.",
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
  creators: {
    program: "Программа авторов 1.6 Competitive",
    eyebrow: "Авторы скинов",
    headlineTop: "Выпустите свой",
    headlineBottom: "скин вместе с нами.",
    description:
      "Если вы создаёте скины для Counter-Strike 1.6, выпускайте их в 1.6 Competitive и получайте доход, когда игроки покупают ваши работы. По вопросам публикации и разделения дохода напишите нам.",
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
    webDetail: "Unranked 5v5 + FFA до 90 · без установки",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Выберите архитектуру устройства",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · современный ARM",
    note:
      "Ссылки для платформ всегда ведут на последний опубликованный релиз, даже если имена версионных файлов меняются.",
  },
  back: {
    more: "Другие проекты Papamo Software",
    softwareBy: "Софт от Papamo",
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
    softwareBy: "Phần mềm bởi Papamo.",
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
      "Nền tảng matchmaking hiện đại cho Counter-Strike 1.6. Chơi Unranked 5v5 hoặc FFA First to 90 bằng ứng dụng đã cài hoặc ngay trên trình duyệt, với máy chủ tại Bắc Mỹ, Đông Âu, Đông Nam Á, Ấn Độ và Nam Mỹ.",
    welcomeGift: "Quà chào mừng",
    afterFirstGame: "Sau trận đầu tiên",
    giftDetail: "Chơi trận đầu tiên và chọn 1 trong 3 phần quà ngẫu nhiên!",
    playWeb: "Chơi trên trình duyệt",
    viewOtherDownloads: "Nền tảng khác",
    downloadWindows: "Tải cho Windows",
    downloadLinux: "Tải cho Linux",
    windowsInstaller: "Bộ cài Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Tải miễn phí · NA + Đông Âu + SEA + Ấn Độ + SA · Yêu cầu Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking toàn cầu",
    headlineTop: "Năm khu vực.",
    headlineBottom: "Một bảng xếp hạng.",
    description:
      "Xếp hàng ở máy chủ gần hơn, chơi với độ trễ thấp hơn và cùng leo một bảng xếp hạng thi đấu trên toàn cầu.",
    available: "Máy chủ khả dụng",
    northAmerica: "Bắc Mỹ",
    europeEast: "Đông Âu",
    southeastAsia: "Đông Nam Á",
    india: "Ấn Độ",
    southAmerica: "Nam Mỹ",
  },
  intro: {
    eyebrow: "Dành cho người chơi 1.6",
    headlineTop: "Cảm giác quen thuộc.",
    headlineBottom: "Cách vào trận tốt hơn.",
    description:
      "Giữ nguyên movement, recoil và các map quen thuộc. Xếp hàng Unranked 5v5 hoặc đua đến 90 kill trong FFA bằng app hay web mode; dùng app desktop cho Ranked 5v5 có MMR và đầy đủ tính năng client.",
    competitivePlay: "Unranked · App + Web",
    globalRegions: "FFA · First to 90 · App + Web",
    sharedLadder: "Ranked 5v5 + MMR · App",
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
    discordServer: "máy chủ Discord",
    prizeRequirements:
      "Điều kiện nhận thưởng: tham gia {discord} và có tài khoản PayPal để nhận thưởng. Người chơi ở Philippines có thể nhận tiền thưởng qua GCash.",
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
  creators: {
    program: "Chương trình nhà sáng tạo 1.6 Competitive",
    eyebrow: "Nhà sáng tạo skin",
    headlineTop: "Phát hành skin",
    headlineBottom: "cùng chúng tôi.",
    description:
      "Nếu bạn tạo skin Counter-Strike 1.6, hãy phát hành cùng 1.6 Competitive và nhận thu nhập khi người chơi mua tác phẩm của bạn. Để trao đổi về phát hành và chia sẻ doanh thu, hãy nhắn cho chúng tôi.",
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
    webDetail: "Unranked 5v5 + FFA đến 90 · không cần cài đặt",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Chọn kiến trúc thiết bị",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM hiện đại",
    note:
      "Các liên kết nền tảng luôn trỏ đến bản phát hành mới nhất đã được xuất bản, ngay cả khi tên tệp theo phiên bản thay đổi.",
  },
  back: {
    more: "Xem thêm từ Papamo Software",
    softwareBy: "Phần mềm bởi Papamo",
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
    softwareBy: "ซอฟต์แวร์โดย Papamo.",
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
      "แพลตฟอร์ม matchmaking สมัยใหม่สำหรับ Counter-Strike 1.6 เล่น Unranked 5v5 หรือ FFA First to 90 ได้ทั้งผ่านแอปที่ติดตั้งและบนเบราว์เซอร์ พร้อมเซิร์ฟเวอร์ในอเมริกาเหนือ ยุโรปตะวันออก เอเชียตะวันออกเฉียงใต้ อินเดีย และอเมริกาใต้",
    welcomeGift: "ของขวัญต้อนรับ",
    afterFirstGame: "หลังจบเกมแรกของคุณ",
    giftDetail: "เล่นเกมแรกให้จบ แล้วเลือก 1 จาก 3 ของขวัญแบบสุ่ม!",
    playWeb: "เล่นบนเบราว์เซอร์",
    viewOtherDownloads: "แพลตฟอร์มอื่น",
    downloadWindows: "ดาวน์โหลดสำหรับ Windows",
    downloadLinux: "ดาวน์โหลดสำหรับ Linux",
    windowsInstaller: "ตัวติดตั้ง Windows",
    linuxAppImage: "Linux AppImage",
    requirement:
      "ดาวน์โหลดฟรี · NA + ยุโรปตะวันออก + SEA + อินเดีย + SA · ต้องมี Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking ทั่วโลก",
    headlineTop: "ห้าภูมิภาค.",
    headlineBottom: "อันดับเดียว.",
    description:
      "เข้าคิวบนเซิร์ฟเวอร์ที่ใกล้กว่า เล่นด้วย latency ที่ต่ำลง และไต่อันดับการแข่งขันเดียวกันกับผู้เล่นทั่วโลก",
    available: "เซิร์ฟเวอร์พร้อมใช้งาน",
    northAmerica: "อเมริกาเหนือ",
    europeEast: "ยุโรปตะวันออก",
    southeastAsia: "เอเชียตะวันออกเฉียงใต้",
    india: "อินเดีย",
    southAmerica: "อเมริกาใต้",
  },
  intro: {
    eyebrow: "สร้างมาสำหรับผู้เล่น 1.6",
    headlineTop: "ความรู้สึกแบบเดิม.",
    headlineBottom: "ทางเข้าเกมที่ดีกว่า.",
    description:
      "คง movement, recoil และแผนที่ที่คุ้นเคยไว้ เข้าเล่น Unranked 5v5 หรือแข่งเก็บ 90 kills ใน FFA ได้ทั้งผ่านแอปและ web mode ส่วน Ranked 5v5 พร้อม MMR และฟีเจอร์ client แบบเต็มใช้ผ่านแอปเดสก์ท็อป",
    competitivePlay: "Unranked · แอป + เว็บ",
    globalRegions: "FFA · First to 90 · แอป + เว็บ",
    sharedLadder: "Ranked 5v5 + MMR · แอป",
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
    discordServer: "เซิร์ฟเวอร์ Discord",
    prizeRequirements:
      "เงื่อนไขการรับรางวัล: เข้าร่วม {discord} และมีบัญชี PayPal เพื่อรับเงินรางวัล ผู้เล่นชาวฟิลิปปินส์สามารถรับเงินผ่าน GCash ได้",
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
  creators: {
    program: "โปรแกรมครีเอเตอร์ 1.6 Competitive",
    eyebrow: "ครีเอเตอร์สกิน",
    headlineTop: "ปล่อยสกินของคุณ",
    headlineBottom: "ไปกับเรา.",
    description:
      "ถ้าคุณสร้างสกินสำหรับ Counter-Strike 1.6 คุณสามารถปล่อยผลงานกับ 1.6 Competitive และรับรายได้เมื่อผู้เล่นซื้อสกินของคุณ หากต้องการคุยเรื่องการเผยแพร่และการแบ่งรายได้ ส่งข้อความหาเราได้เลย",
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
    webDetail: "Unranked 5v5 + FFA ถึง 90 · ไม่ต้องติดตั้ง",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "เลือกสถาปัตยกรรมของอุปกรณ์",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM รุ่นใหม่",
    note:
      "ลิงก์ดาวน์โหลดของแต่ละแพลตฟอร์มจะชี้ไปยังเวอร์ชันล่าสุดที่เผยแพร่เสมอ แม้ว่าชื่อไฟล์ตามเวอร์ชันจะเปลี่ยนไป",
  },
  back: {
    more: "ดูผลงานอื่นจาก Papamo Software",
    softwareBy: "ซอฟต์แวร์โดย Papamo",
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
    softwareBy: "Software by Papamo.",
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
      "Modern Counter-Strike 1.6 matchmaking platform. Mag-Unranked 5v5 o FFA First to 90 sa installed app o diretso sa browser, with servers across North America, Europe East, Southeast Asia, India, at South America.",
    welcomeGift: "Welcome Gift",
    afterFirstGame: "Pagkatapos ng first game mo",
    giftDetail: "Laruin ang first game mo at pumili ng 1 sa 3 random gifts!",
    playWeb: "Play sa browser",
    viewOtherDownloads: "Other platforms",
    downloadWindows: "Download for Windows",
    downloadLinux: "Download for Linux",
    windowsInstaller: "Windows installer",
    linuxAppImage: "Linux AppImage",
    requirement:
      "Free download · NA + Europe East + SEA + India + SA · Kailangan ang Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Global matchmaking",
    headlineTop: "Limang regions.",
    headlineBottom: "Isang ladder.",
    description:
      "Mag-queue sa server na mas malapit sa'yo, maglaro with lower latency, at umakyat sa iisang competitive ladder kasama ang players worldwide.",
    available: "Servers available",
    northAmerica: "North America",
    europeEast: "Europe East",
    southeastAsia: "Southeast Asia",
    india: "India",
    southAmerica: "South America",
  },
  intro: {
    eyebrow: "Para sa 1.6 players",
    headlineTop: "Yung classic na feel.",
    headlineBottom: "Mas magandang way to play.",
    description:
      "Keep the movement, recoil, at maps na kabisado mo. Mag-queue sa Unranked 5v5 o mag-race to 90 kills sa FFA gamit ang installed app o web mode; gamitin ang desktop app para sa Ranked 5v5 with MMR at full client features.",
    competitivePlay: "Unranked · App + Web",
    globalRegions: "FFA · First to 90 · App + Web",
    sharedLadder: "Ranked 5v5 + MMR · App",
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
    discordServer: "Discord server",
    prizeRequirements:
      "Requirements para sa prize: sumali sa {discord} at kailangan ng PayPal account para sa payout. Puwedeng GCash ang payout para sa mga player na Pilipino.",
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
  creators: {
    program: "1.6 Competitive creator program",
    eyebrow: "Skin creators",
    headlineTop: "I-release ang",
    headlineBottom: "skin mo with us.",
    description:
      "Kung gumagawa ka ng Counter-Strike 1.6 skins, i-release mo sila sa 1.6 Competitive at kumita kapag binili ng players ang work mo. Message us para pag-usapan ang publishing at revenue sharing.",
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
    webDetail: "Unranked 5v5 + FFA to 90 · no install",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Piliin ang device architecture mo",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · Modern ARM",
    note:
      "Laging tumuturo ang platform links sa latest published release kahit magbago ang versioned filenames.",
  },
  back: {
    more: "More from Papamo Software",
    softwareBy: "Software by Papamo",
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
    softwareBy: "Papamo का सॉफ़्टवेयर।",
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
      "Counter-Strike 1.6 के लिए आधुनिक matchmaking platform. Unranked 5v5 या FFA First to 90 को installed app या सीधे browser में खेलें, North America, Europe East, Southeast Asia, India और South America के servers के साथ।",
    welcomeGift: "स्वागत उपहार",
    afterFirstGame: "अपने पहले गेम के बाद",
    giftDetail: "अपना पहला गेम खेलें और 3 यादृच्छिक उपहारों में से 1 चुनें!",
    playWeb: "ब्राउज़र में खेलें",
    viewOtherDownloads: "अन्य प्लेटफ़ॉर्म",
    downloadWindows: "Windows के लिए डाउनलोड करें",
    downloadLinux: "Linux के लिए डाउनलोड करें",
    windowsInstaller: "Windows इंस्टॉलर",
    linuxAppImage: "Linux AppImage",
    requirement:
      "मुफ़्त डाउनलोड · NA + पूर्वी यूरोप + SEA + भारत + SA · Counter-Strike 1.6 आवश्यक",
  },
  regions: {
    eyebrow: "वैश्विक मैचमेकिंग",
    headlineTop: "पाँच क्षेत्र।",
    headlineBottom: "एक रैंकिंग।",
    description:
      "अपने नज़दीकी सर्वर पर मैच खोजें, कम विलंबता के साथ खेलें और दुनिया भर के खिलाड़ियों के साथ एक ही प्रतिस्पर्धी रैंकिंग में आगे बढ़ें।",
    available: "सर्वर उपलब्ध हैं",
    northAmerica: "उत्तरी अमेरिका",
    europeEast: "पूर्वी यूरोप",
    southeastAsia: "दक्षिण-पूर्व एशिया",
    india: "भारत",
    southAmerica: "दक्षिण अमेरिका",
  },
  intro: {
    eyebrow: "1.6 खिलाड़ियों के लिए बनाया गया",
    headlineTop: "वही पुराना अनुभव।",
    headlineBottom: "खेलने का बेहतर तरीका।",
    description:
      "वही movement, recoil और maps बनाए रखें जिन्हें आप जानते हैं। Unranked 5v5 queue करें या FFA में 90 kills तक race करें, installed app या web mode दोनों से; Ranked 5v5, MMR और full client features के लिए desktop app इस्तेमाल करें।",
    competitivePlay: "Unranked · App + Web",
    globalRegions: "FFA · First to 90 · App + Web",
    sharedLadder: "Ranked 5v5 + MMR · App",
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
    discordServer: "Discord सर्वर",
    prizeRequirements:
      "पुरस्कार पाने की शर्तें: हमारे {discord} से जुड़ें और भुगतान के लिए PayPal खाता रखें। फ़िलिपीनी खिलाड़ी GCash के ज़रिए भुगतान पा सकते हैं।",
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
  creators: {
    program: "1.6 Competitive क्रिएटर प्रोग्राम",
    eyebrow: "स्किन क्रिएटर",
    headlineTop: "अपनी स्किन",
    headlineBottom: "हमारे साथ जारी करें।",
    description:
      "अगर आप Counter-Strike 1.6 की स्किन बनाते हैं, तो उन्हें 1.6 Competitive पर जारी करें और खिलाड़ियों की खरीद पर कमाई करें। प्रकाशन और कमाई बाँटने के बारे में बात करने के लिए हमें संदेश भेजें।",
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
    webDetail: "Unranked 5v5 + FFA 90 तक · बिना इंस्टॉल",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "अपने डिवाइस का आर्किटेक्चर चुनें",
    intelAmd: "Intel / AMD 64-बिट",
    armModern: "Asahi · आधुनिक ARM",
    note:
      "प्लेटफ़ॉर्म लिंक हमेशा सबसे नई प्रकाशित रिलीज़ पर ले जाते हैं, भले ही संस्करण वाले फ़ाइल नाम बदल जाएँ।",
  },
  back: {
    more: "Papamo Software के और प्रोजेक्ट",
    softwareBy: "Papamo का सॉफ़्टवेयर",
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
    softwareBy: "Papamoによるソフトウェア。",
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
      "Counter-Strike 1.6向けの新しいマッチメイキングプラットフォーム。インストール版でもブラウザでもUnranked 5v5やFFA First to 90を、北米、東ヨーロッパ、東南アジア、インド、南米のサーバーで楽しめます。",
    welcomeGift: "ウェルカムギフト",
    afterFirstGame: "最初のゲーム終了後",
    giftDetail: "最初のゲームをプレイして、3つのランダム報酬から1つを選ぼう！",
    playWeb: "ブラウザでプレイ",
    viewOtherDownloads: "その他のプラットフォーム",
    downloadWindows: "Windows版をダウンロード",
    downloadLinux: "Linux版をダウンロード",
    windowsInstaller: "Windowsインストーラー",
    linuxAppImage: "Linux AppImage",
    requirement:
      "無料ダウンロード · NA + 東ヨーロッパ + SEA + インド + SA · Counter-Strike 1.6が必要",
  },
  regions: {
    eyebrow: "グローバルマッチメイキング",
    headlineTop: "5つの地域。",
    headlineBottom: "1つのラダー。",
    description:
      "近いサーバーで低遅延の試合を楽しみながら、世界共通の競技ラダーを駆け上がろう。",
    available: "サーバー稼働中",
    northAmerica: "北米",
    europeEast: "東ヨーロッパ",
    southeastAsia: "東南アジア",
    india: "インド",
    southAmerica: "南米",
  },
  intro: {
    eyebrow: "1.6プレイヤーのために",
    headlineTop: "あの頃の感触。",
    headlineBottom: "もっと遊びやすく。",
    description:
      "慣れ親しんだ移動、リコイル、マップはそのまま。インストール版でもWeb版でもUnranked 5v5やFFA First to 90をプレイでき、Ranked 5v5、MMR、すべてのクライアント機能はデスクトップアプリで利用できます。",
    competitivePlay: "Unranked · アプリ + Web",
    globalRegions: "FFA · First to 90 · アプリ + Web",
    sharedLadder: "Ranked 5v5 + MMR · アプリ",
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
    discordServer: "Discordサーバー",
    prizeRequirements:
      "賞金の受け取り条件：{discord}に参加し、PayPalアカウントをご用意ください。フィリピン在住のプレイヤーはGCashで受け取ることもできます。",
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
  creators: {
    program: "1.6 Competitive クリエイタープログラム",
    eyebrow: "スキンクリエイター",
    headlineTop: "あなたのスキンを",
    headlineBottom: "一緒にリリース。",
    description:
      "Counter-Strike 1.6用スキンを制作しているなら、1.6 Competitiveで作品をリリースし、プレイヤーの購入に応じて収益を得られます。公開や収益分配について相談したい方はご連絡ください。",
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
    webDetail: "Unranked 5v5 + FFA First to 90 · インストール不要",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "デバイスのアーキテクチャを選択",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · 最新ARM",
    note:
      "各プラットフォームのリンクは、バージョン付きファイル名が変わっても常に最新の公開版を参照します。",
  },
  back: {
    more: "Papamo Softwareの他の作品を見る",
    softwareBy: "Papamoによるソフトウェア",
  },
  alt: {
    lobby: "フルパーティーでプレイ準備が整った1.6 Competitiveのロビー",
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
