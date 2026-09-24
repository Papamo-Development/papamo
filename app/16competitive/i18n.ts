export const supportedLocales = ["en", "id", "ru", "vi", "th"] as const;

export type Locale = (typeof supportedLocales)[number];

export const localeLabels: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  ru: "Русский",
  vi: "Tiếng Việt",
  th: "ไทย",
};

export const localeTags: Record<Locale, string> = {
  en: "en-US",
  id: "id-ID",
  ru: "ru-RU",
  vi: "vi-VN",
  th: "th-TH",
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
      "A modern matchmaking launcher for Counter-Strike 1.6. Find your squad, customize your loadout, and queue across North America, Europe East, or Southeast Asia.",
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
      "Free download · NA + Europe East + SEA · Counter-Strike 1.6 required",
  },
  regions: {
    eyebrow: "Global matchmaking",
    headlineTop: "Three regions.",
    headlineBottom: "One ladder.",
    description:
      "Queue closer to home, play with lower latency, and climb the same competitive ladder worldwide.",
    available: "Servers available",
    northAmerica: "North America",
    europeEast: "Europe East",
    southeastAsia: "Southeast Asia",
  },
  intro: {
    eyebrow: "Built for the 1.6 player",
    headlineTop: "The old feeling.",
    headlineBottom: "A better front door.",
    description:
      "Keep the movement, the recoil, and the maps you know. Add a clean way to find matches across North America, Europe East, and Southeast Asia, bring a party, track your history, and manage your loadout.",
    competitivePlay: "Competitive play",
    globalRegions: "Global regions",
    sharedLadder: "Shared ladder",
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
    webDetail: "Unrated matchmaking · no install",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Choose your device architecture",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · Modern ARM",
    note:
      "The platform links always resolve to the newest published release, even when versioned filenames change.",
  },
  back: {
    more: "← More from Papamo Software",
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
      "Launcher matchmaking modern untuk Counter-Strike 1.6. Temukan skuadmu, atur loadout, lalu antre di Amerika Utara, Eropa Timur, atau Asia Tenggara.",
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
      "Unduhan gratis · NA + Eropa Timur + SEA · Memerlukan Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking global",
    headlineTop: "Tiga wilayah.",
    headlineBottom: "Satu ladder.",
    description:
      "Antre di server yang lebih dekat, main dengan latensi lebih rendah, dan naik di ladder kompetitif yang sama di seluruh dunia.",
    available: "Server tersedia",
    northAmerica: "Amerika Utara",
    europeEast: "Eropa Timur",
    southeastAsia: "Asia Tenggara",
  },
  intro: {
    eyebrow: "Dibuat untuk pemain 1.6",
    headlineTop: "Rasa yang lama.",
    headlineBottom: "Cara masuk yang lebih baik.",
    description:
      "Pertahankan movement, recoil, dan map yang kamu kenal. Tambahkan cara yang rapi untuk mencari match di Amerika Utara, Eropa Timur, dan Asia Tenggara, bermain bersama party, melacak riwayat, dan mengatur loadout.",
    competitivePlay: "Permainan kompetitif",
    globalRegions: "Wilayah global",
    sharedLadder: "Ladder bersama",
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
    webDetail: "Matchmaking unrated · tanpa instalasi",
    appImageHeading: "AppImage Linux",
    chooseArchitecture: "Pilih arsitektur perangkatmu",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM modern",
    note:
      "Tautan platform selalu mengarah ke rilis terbaru yang telah dipublikasikan, meskipun nama file berversi berubah.",
  },
  back: {
    more: "← Lihat lainnya dari Papamo Software",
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
      "Современный лаунчер матчмейкинга для Counter-Strike 1.6. Соберите команду, настройте снаряжение и ищите матчи в Северной Америке, Восточной Европе или Юго-Восточной Азии.",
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
      "Бесплатно · NA + Восточная Европа + SEA · Требуется Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Глобальный матчмейкинг",
    headlineTop: "Три региона.",
    headlineBottom: "Один рейтинг.",
    description:
      "Ищите сервер ближе к себе, играйте с меньшей задержкой и поднимайтесь в общей соревновательной таблице.",
    available: "Серверы доступны",
    northAmerica: "Северная Америка",
    europeEast: "Восточная Европа",
    southeastAsia: "Юго-Восточная Азия",
  },
  intro: {
    eyebrow: "Для игроков 1.6",
    headlineTop: "То самое ощущение.",
    headlineBottom: "Удобный вход в игру.",
    description:
      "Сохраните знакомые движение, отдачу и карты. Получите удобный поиск матчей в Северной Америке, Восточной Европе и Юго-Восточной Азии, собирайте группу, отслеживайте историю и управляйте снаряжением.",
    competitivePlay: "Соревновательная игра",
    globalRegions: "Глобальные регионы",
    sharedLadder: "Общий рейтинг",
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
    webDetail: "Только без рейтинга · без установки",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Выберите архитектуру устройства",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · современный ARM",
    note:
      "Ссылки для платформ всегда ведут на последний опубликованный релиз, даже если имена версионных файлов меняются.",
  },
  back: {
    more: "← Другие проекты Papamo Software",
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
      "Trình khởi chạy matchmaking hiện đại cho Counter-Strike 1.6. Tìm đội của bạn, tùy chỉnh loadout và xếp hàng tại Bắc Mỹ, Đông Âu hoặc Đông Nam Á.",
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
      "Tải miễn phí · NA + Đông Âu + SEA · Yêu cầu Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking toàn cầu",
    headlineTop: "Ba khu vực.",
    headlineBottom: "Một bảng xếp hạng.",
    description:
      "Xếp hàng ở máy chủ gần hơn, chơi với độ trễ thấp hơn và cùng leo một bảng xếp hạng thi đấu trên toàn cầu.",
    available: "Máy chủ khả dụng",
    northAmerica: "Bắc Mỹ",
    europeEast: "Đông Âu",
    southeastAsia: "Đông Nam Á",
  },
  intro: {
    eyebrow: "Dành cho người chơi 1.6",
    headlineTop: "Cảm giác quen thuộc.",
    headlineBottom: "Cách vào trận tốt hơn.",
    description:
      "Giữ nguyên movement, recoil và những bản đồ bạn quen thuộc. Thêm cách tìm trận gọn gàng tại Bắc Mỹ, Đông Âu và Đông Nam Á, lập party, theo dõi lịch sử và quản lý loadout.",
    competitivePlay: "Thi đấu cạnh tranh",
    globalRegions: "Khu vực toàn cầu",
    sharedLadder: "Bảng xếp hạng chung",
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
    webDetail: "Chỉ ghép trận unrated · không cần cài đặt",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "Chọn kiến trúc thiết bị",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM hiện đại",
    note:
      "Các liên kết nền tảng luôn trỏ đến bản phát hành mới nhất đã được xuất bản, ngay cả khi tên tệp theo phiên bản thay đổi.",
  },
  back: {
    more: "← Xem thêm từ Papamo Software",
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
      "ลอนเชอร์ matchmaking สมัยใหม่สำหรับ Counter-Strike 1.6 หาเพื่อนร่วมทีม ปรับแต่ง loadout และเข้าคิวเล่นในอเมริกาเหนือ ยุโรปตะวันออก หรือเอเชียตะวันออกเฉียงใต้",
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
      "ดาวน์โหลดฟรี · NA + ยุโรปตะวันออก + SEA · ต้องมี Counter-Strike 1.6",
  },
  regions: {
    eyebrow: "Matchmaking ทั่วโลก",
    headlineTop: "สามภูมิภาค.",
    headlineBottom: "อันดับเดียว.",
    description:
      "เข้าคิวบนเซิร์ฟเวอร์ที่ใกล้กว่า เล่นด้วย latency ที่ต่ำลง และไต่อันดับการแข่งขันเดียวกันกับผู้เล่นทั่วโลก",
    available: "เซิร์ฟเวอร์พร้อมใช้งาน",
    northAmerica: "อเมริกาเหนือ",
    europeEast: "ยุโรปตะวันออก",
    southeastAsia: "เอเชียตะวันออกเฉียงใต้",
  },
  intro: {
    eyebrow: "สร้างมาสำหรับผู้เล่น 1.6",
    headlineTop: "ความรู้สึกแบบเดิม.",
    headlineBottom: "ทางเข้าเกมที่ดีกว่า.",
    description:
      "ยังคง movement, recoil และแผนที่ที่คุณคุ้นเคย พร้อมวิธีหาแมตช์ที่ง่ายขึ้นในอเมริกาเหนือ ยุโรปตะวันออก และเอเชียตะวันออกเฉียงใต้ สร้างปาร์ตี้ ดูประวัติการเล่น และจัดการ loadout ของคุณ",
    competitivePlay: "การแข่งขัน 5v5",
    globalRegions: "ภูมิภาคทั่วโลก",
    sharedLadder: "อันดับร่วมกัน",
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
    webDetail: "จับคู่ Unrated เท่านั้น · ไม่ต้องติดตั้ง",
    appImageHeading: "Linux AppImage",
    chooseArchitecture: "เลือกสถาปัตยกรรมของอุปกรณ์",
    intelAmd: "Intel / AMD 64-bit",
    armModern: "Asahi · ARM รุ่นใหม่",
    note:
      "ลิงก์ดาวน์โหลดของแต่ละแพลตฟอร์มจะชี้ไปยังเวอร์ชันล่าสุดที่เผยแพร่เสมอ แม้ว่าชื่อไฟล์ตามเวอร์ชันจะเปลี่ยนไป",
  },
  back: {
    more: "← ดูผลงานอื่นจาก Papamo Software",
    softwareBy: "ซอฟต์แวร์โดย Papamo",
  },
  alt: {
    lobby: "ล็อบบี้ 1.6 Competitive ที่มีปาร์ตี้พร้อมเล่น",
  },
};

export const translations: Record<Locale, CompetitiveCopy> = {
  en,
  id,
  ru,
  vi,
  th,
};

export function normalizeLocale(value: string | null | undefined): Locale | null {
  const language = value?.trim().toLowerCase().split("-")[0];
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
