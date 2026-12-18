import type { Locale } from "../16competitive/i18n";

export type Cs13Copy = {
  seoTitle: string;
  description: string;
  eyebrow: string;
  /** Wraps the linked product name: text before and after it. */
  poweredBy: [before: string, after: string];
  intro: string;
  downloadWindows: string;
  otherDownloads: string;
  requirement: string;
  stepsTitle: string;
  steps: [string, string, string];
  featuresTitle: string;
  features: [title: string, detail: string][];
  platformNote: string;
  haveLauncher: string;
  sixteen: string;
};

export const cs13Copy: Record<Locale, Cs13Copy> = {
  en: {
    seoTitle: "1.3 Competitive — Counter-Strike 1.3 Matchmaking & Ranked",
    description: "Classic Counter-Strike 1.3 with matchmaking, ranked games and custom rooms. Download the launcher and it sets up CS 1.3 first.",
    eyebrow: "Counter-Strike 1.3 by Papamo",
    poweredBy: ["Powered by ", ""],
    intro: "Classic Counter-Strike 1.3 with matchmaking, ranked games and custom rooms. This download sets up CS 1.3 first.",
    downloadWindows: "Download for Windows",
    otherDownloads: "Linux and other options",
    requirement: "Free to play. The launcher downloads and sets up CS 1.3 for you.",
    stepsTitle: "From download to your first 1.3 match",
    steps: [
      "Install the launcher. Setup starts with Counter-Strike 1.3 already chosen.",
      "The launcher downloads and installs CS 1.3. No separate game download needed.",
      "Sign in, then queue for 1.3 or open a custom room.",
    ],
    featuresTitle: "Made for 1.3",
    features: [
      ["Ranked 1.3 queue", "Queue with other 1.3 players and climb the standings."],
      ["Custom rooms", "Set up your own 1.3 games with friends or your community."],
      ["Skins and stickers", "Your loadout comes with you into 1.3 matches."],
    ],
    platformNote: "CS 1.3 runs on Windows, and on Linux through Wine. macOS is not supported yet.",
    haveLauncher: "Already have the launcher? Add Counter-Strike 1.3 in Settings.",
    sixteen: "Looking for 1.6?",
  },
  id: {
    seoTitle: "1.3 Competitive — Matchmaking & Ranked Counter-Strike 1.3",
    description: "Counter-Strike 1.3 klasik dengan matchmaking, pertandingan ranked, dan room kustom. Unduh launcher-nya dan CS 1.3 disiapkan lebih dulu.",
    eyebrow: "Counter-Strike 1.3 oleh Papamo",
    poweredBy: ["Didukung oleh ", ""],
    intro: "Counter-Strike 1.3 klasik dengan matchmaking, pertandingan ranked, dan room kustom. Unduhan ini menyiapkan CS 1.3 lebih dulu.",
    downloadWindows: "Unduh untuk Windows",
    otherDownloads: "Linux dan opsi lain",
    requirement: "Gratis dimainkan. Launcher mengunduh dan menyiapkan CS 1.3 untukmu.",
    stepsTitle: "Dari unduhan ke pertandingan 1.3 pertama",
    steps: [
      "Pasang launcher. Pengaturan dimulai dengan Counter-Strike 1.3 yang sudah dipilih.",
      "Launcher mengunduh dan memasang CS 1.3. Tidak perlu mengunduh game terpisah.",
      "Masuk, lalu antre 1.3 atau buka room kustom.",
    ],
    featuresTitle: "Dibuat untuk 1.3",
    features: [
      ["Antrean ranked 1.3", "Antre bersama pemain 1.3 lain dan naik peringkat."],
      ["Room kustom", "Buat pertandingan 1.3 sendiri bersama teman atau komunitasmu."],
      ["Skin dan stiker", "Loadout-mu ikut ke pertandingan 1.3."],
    ],
    platformNote: "CS 1.3 berjalan di Windows, dan di Linux lewat Wine. macOS belum didukung.",
    haveLauncher: "Sudah punya launcher? Tambahkan Counter-Strike 1.3 di Pengaturan.",
    sixteen: "Mencari 1.6?",
  },
  ru: {
    seoTitle: "1.3 Competitive — подбор матчей и рейтинговые игры Counter-Strike 1.3",
    description: "Классическая Counter-Strike 1.3 с подбором матчей, рейтинговыми играми и своими комнатами. Скачайте лаунчер — он сначала настроит CS 1.3.",
    eyebrow: "Counter-Strike 1.3 от Papamo",
    poweredBy: ["Работает на ", ""],
    intro: "Классическая Counter-Strike 1.3 с подбором матчей, рейтинговыми играми и своими комнатами. Эта загрузка сначала настроит CS 1.3.",
    downloadWindows: "Скачать для Windows",
    otherDownloads: "Linux и другие варианты",
    requirement: "Игра бесплатна. Лаунчер сам скачает и настроит CS 1.3.",
    stepsTitle: "От загрузки до первого матча 1.3",
    steps: [
      "Установите лаунчер. Настройка начнётся с уже выбранной Counter-Strike 1.3.",
      "Лаунчер скачает и установит CS 1.3. Отдельно скачивать игру не нужно.",
      "Войдите и встаньте в очередь 1.3 или откройте свою комнату.",
    ],
    featuresTitle: "Сделано для 1.3",
    features: [
      ["Рейтинговая очередь 1.3", "Играйте с другими игроками 1.3 и поднимайтесь в рейтинге."],
      ["Свои комнаты", "Собирайте игры 1.3 с друзьями или своим сообществом."],
      ["Скины и наклейки", "Ваш набор снаряжения работает и в матчах 1.3."],
    ],
    platformNote: "CS 1.3 работает в Windows, а в Linux — через Wine. macOS пока не поддерживается.",
    haveLauncher: "Лаунчер уже установлен? Добавьте Counter-Strike 1.3 в настройках.",
    sixteen: "Ищете 1.6?",
  },
  vi: {
    seoTitle: "1.3 Competitive — Ghép trận & xếp hạng Counter-Strike 1.3",
    description: "Counter-Strike 1.3 cổ điển với ghép trận, trận xếp hạng và phòng tùy chỉnh. Tải launcher và nó sẽ cài CS 1.3 trước.",
    eyebrow: "Counter-Strike 1.3 bởi Papamo",
    poweredBy: ["Vận hành bởi ", ""],
    intro: "Counter-Strike 1.3 cổ điển với ghép trận, trận xếp hạng và phòng tùy chỉnh. Bản tải này cài CS 1.3 trước.",
    downloadWindows: "Tải cho Windows",
    otherDownloads: "Linux và lựa chọn khác",
    requirement: "Miễn phí. Launcher tự tải và cài đặt CS 1.3 cho bạn.",
    stepsTitle: "Từ tải xuống đến trận 1.3 đầu tiên",
    steps: [
      "Cài launcher. Phần thiết lập bắt đầu với Counter-Strike 1.3 đã được chọn sẵn.",
      "Launcher tải và cài CS 1.3. Không cần tải game riêng.",
      "Đăng nhập, rồi xếp hàng 1.3 hoặc mở phòng tùy chỉnh.",
    ],
    featuresTitle: "Dành cho 1.3",
    features: [
      ["Hàng chờ xếp hạng 1.3", "Xếp hàng cùng người chơi 1.3 khác và leo bảng xếp hạng."],
      ["Phòng tùy chỉnh", "Tự tạo trận 1.3 với bạn bè hoặc cộng đồng của bạn."],
      ["Skin và sticker", "Trang bị của bạn đi cùng bạn vào trận 1.3."],
    ],
    platformNote: "CS 1.3 chạy trên Windows, và trên Linux qua Wine. Chưa hỗ trợ macOS.",
    haveLauncher: "Đã có launcher? Thêm Counter-Strike 1.3 trong Cài đặt.",
    sixteen: "Tìm bản 1.6?",
  },
  th: {
    seoTitle: "1.3 Competitive — จับคู่และแรงก์ Counter-Strike 1.3",
    description: "Counter-Strike 1.3 แบบคลาสสิก พร้อมระบบจับคู่ แมตช์แรงก์ และห้องกำหนดเอง ดาวน์โหลดลันเชอร์แล้วจะตั้งค่า CS 1.3 ให้ก่อน",
    eyebrow: "Counter-Strike 1.3 โดย Papamo",
    poweredBy: ["ขับเคลื่อนโดย ", ""],
    intro: "Counter-Strike 1.3 แบบคลาสสิก พร้อมระบบจับคู่ แมตช์แรงก์ และห้องกำหนดเอง ตัวดาวน์โหลดนี้จะตั้งค่า CS 1.3 ให้ก่อน",
    downloadWindows: "ดาวน์โหลดสำหรับ Windows",
    otherDownloads: "Linux และตัวเลือกอื่น",
    requirement: "เล่นฟรี ลันเชอร์จะดาวน์โหลดและติดตั้ง CS 1.3 ให้คุณ",
    stepsTitle: "จากดาวน์โหลดถึงแมตช์ 1.3 แรก",
    steps: [
      "ติดตั้งลันเชอร์ การตั้งค่าจะเริ่มโดยเลือก Counter-Strike 1.3 ไว้แล้ว",
      "ลันเชอร์จะดาวน์โหลดและติดตั้ง CS 1.3 ไม่ต้องดาวน์โหลดเกมแยก",
      "ลงชื่อเข้าใช้ แล้วเข้าคิว 1.3 หรือเปิดห้องกำหนดเอง",
    ],
    featuresTitle: "ทำมาเพื่อ 1.3",
    features: [
      ["คิวแรงก์ 1.3", "เข้าคิวกับผู้เล่น 1.3 คนอื่นและไต่อันดับ"],
      ["ห้องกำหนดเอง", "สร้างเกม 1.3 ของคุณเองกับเพื่อนหรือคอมมูนิตี้"],
      ["สกินและสติกเกอร์", "ชุดอุปกรณ์ของคุณใช้ได้ในแมตช์ 1.3 ด้วย"],
    ],
    platformNote: "CS 1.3 เล่นได้บน Windows และบน Linux ผ่าน Wine ยังไม่รองรับ macOS",
    haveLauncher: "มีลันเชอร์อยู่แล้ว? เพิ่ม Counter-Strike 1.3 ได้ในการตั้งค่า",
    sixteen: "กำลังหา 1.6 อยู่หรือเปล่า?",
  },
  tl: {
    seoTitle: "1.3 Competitive — Counter-Strike 1.3 Matchmaking at Ranked",
    description: "Classic Counter-Strike 1.3 na may matchmaking, ranked games at custom rooms. I-download ang launcher at CS 1.3 agad ang ise-setup nito.",
    eyebrow: "Counter-Strike 1.3 by Papamo",
    poweredBy: ["Powered by ", ""],
    intro: "Classic Counter-Strike 1.3 na may matchmaking, ranked games at custom rooms. Itong download, CS 1.3 agad ang ise-setup.",
    downloadWindows: "I-download para sa Windows",
    otherDownloads: "Linux at iba pang options",
    requirement: "Libre laruin. Ang launcher na ang magda-download at magse-setup ng CS 1.3.",
    stepsTitle: "Mula download hanggang unang 1.3 match",
    steps: [
      "I-install ang launcher. Naka-select na ang Counter-Strike 1.3 pagsimula ng setup.",
      "Ang launcher ang magda-download at mag-i-install ng CS 1.3. Hindi mo na kailangang mag-download ng game nang hiwalay.",
      "Mag-sign in, tapos mag-queue sa 1.3 o magbukas ng custom room.",
    ],
    featuresTitle: "Para sa 1.3",
    features: [
      ["Ranked 1.3 queue", "Mag-queue kasama ang ibang 1.3 players at umakyat sa standings."],
      ["Custom rooms", "Gumawa ng sariling 1.3 games kasama ang barkada o community mo."],
      ["Skins at stickers", "Dala mo ang loadout mo sa 1.3 matches."],
    ],
    platformNote: "Gumagana ang CS 1.3 sa Windows, at sa Linux gamit ang Wine. Hindi pa supported ang macOS.",
    haveLauncher: "May launcher ka na? Idagdag ang Counter-Strike 1.3 sa Settings.",
    sixteen: "1.6 ba ang hanap mo?",
  },
  hi: {
    seoTitle: "1.3 Competitive — Counter-Strike 1.3 मैचमेकिंग और रैंक्ड",
    description: "क्लासिक Counter-Strike 1.3, मैचमेकिंग, रैंक्ड गेम और कस्टम रूम के साथ। लॉन्चर डाउनलोड करें, यह पहले CS 1.3 सेट करता है।",
    eyebrow: "Papamo का Counter-Strike 1.3",
    poweredBy: ["", " द्वारा संचालित"],
    intro: "क्लासिक Counter-Strike 1.3, मैचमेकिंग, रैंक्ड गेम और कस्टम रूम के साथ। यह डाउनलोड पहले CS 1.3 सेट करता है।",
    downloadWindows: "Windows के लिए डाउनलोड करें",
    otherDownloads: "Linux और अन्य विकल्प",
    requirement: "खेलना मुफ़्त है। लॉन्चर आपके लिए CS 1.3 डाउनलोड और सेट अप करता है।",
    stepsTitle: "डाउनलोड से पहले 1.3 मैच तक",
    steps: [
      "लॉन्चर इंस्टॉल करें। सेटअप में Counter-Strike 1.3 पहले से चुना रहता है।",
      "लॉन्चर CS 1.3 डाउनलोड और इंस्टॉल करता है। गेम अलग से डाउनलोड करने की ज़रूरत नहीं।",
      "साइन इन करें, फिर 1.3 की कतार में लगें या कस्टम रूम खोलें।",
    ],
    featuresTitle: "1.3 के लिए बना",
    features: [
      ["रैंक्ड 1.3 कतार", "दूसरे 1.3 खिलाड़ियों के साथ खेलें और रैंकिंग में ऊपर जाएँ।"],
      ["कस्टम रूम", "दोस्तों या अपनी कम्युनिटी के साथ अपने 1.3 गेम बनाएँ।"],
      ["स्किन और स्टिकर", "आपका लोडआउट 1.3 मैचों में भी साथ रहता है।"],
    ],
    platformNote: "CS 1.3 Windows पर चलता है, और Linux पर Wine के ज़रिए। macOS अभी समर्थित नहीं है।",
    haveLauncher: "लॉन्चर पहले से है? Settings में Counter-Strike 1.3 जोड़ें।",
    sixteen: "1.6 ढूँढ रहे हैं?",
  },
  ja: {
    seoTitle: "1.3 Competitive — Counter-Strike 1.3 マッチメイキング・ランク戦",
    description: "マッチメイキング、ランク戦、カスタムルームで遊べるクラシックな Counter-Strike 1.3。ランチャーをダウンロードすると、最初に CS 1.3 をセットアップします。",
    eyebrow: "Counter-Strike 1.3 by Papamo",
    poweredBy: ["", " で動いています"],
    intro: "マッチメイキング、ランク戦、カスタムルームで遊べるクラシックな Counter-Strike 1.3。このダウンロードは最初に CS 1.3 をセットアップします。",
    downloadWindows: "Windows 版をダウンロード",
    otherDownloads: "Linux とその他の選択肢",
    requirement: "無料プレイ。CS 1.3 のダウンロードとセットアップはランチャーが行います。",
    stepsTitle: "ダウンロードから最初の 1.3 の試合まで",
    steps: [
      "ランチャーをインストール。セットアップは Counter-Strike 1.3 を選んだ状態で始まります。",
      "CS 1.3 はランチャーがダウンロードしてインストールします。ゲームを別途ダウンロードする必要はありません。",
      "サインインして、1.3 のキューに入るかカスタムルームを開きましょう。",
    ],
    featuresTitle: "1.3 のために",
    features: [
      ["1.3 ランクキュー", "ほかの 1.3 プレイヤーとマッチして順位を上げよう。"],
      ["カスタムルーム", "フレンドやコミュニティと自分たちの 1.3 の試合を作れます。"],
      ["スキンとステッカー", "あなたのロードアウトは 1.3 の試合でも使えます。"],
    ],
    platformNote: "CS 1.3 は Windows と、Wine 経由の Linux で動作します。macOS にはまだ対応していません。",
    haveLauncher: "ランチャーをお持ちですか？設定から Counter-Strike 1.3 を追加できます。",
    sixteen: "1.6 をお探しですか？",
  },
  pt: {
    seoTitle: "1.3 Competitive — Matchmaking e ranqueado de Counter-Strike 1.3",
    description: "O clássico Counter-Strike 1.3 com matchmaking, partidas ranqueadas e salas personalizadas. Baixe o launcher e ele prepara o CS 1.3 primeiro.",
    eyebrow: "Counter-Strike 1.3 da Papamo",
    poweredBy: ["Com a tecnologia do ", ""],
    intro: "O clássico Counter-Strike 1.3 com matchmaking, partidas ranqueadas e salas personalizadas. Este download prepara o CS 1.3 primeiro.",
    downloadWindows: "Baixar para Windows",
    otherDownloads: "Linux e outras opções",
    requirement: "Grátis para jogar. O launcher baixa e configura o CS 1.3 para você.",
    stepsTitle: "Do download à primeira partida de 1.3",
    steps: [
      "Instale o launcher. A configuração começa com o Counter-Strike 1.3 já escolhido.",
      "O launcher baixa e instala o CS 1.3. Não é preciso baixar o jogo separadamente.",
      "Entre na conta e entre na fila do 1.3 ou abra uma sala personalizada.",
    ],
    featuresTitle: "Feito para o 1.3",
    features: [
      ["Fila ranqueada do 1.3", "Jogue com outros jogadores de 1.3 e suba no ranking."],
      ["Salas personalizadas", "Monte suas partidas de 1.3 com amigos ou sua comunidade."],
      ["Skins e adesivos", "Seu equipamento vai com você para as partidas de 1.3."],
    ],
    platformNote: "O CS 1.3 roda no Windows e no Linux pelo Wine. O macOS ainda não é compatível.",
    haveLauncher: "Já tem o launcher? Adicione o Counter-Strike 1.3 em Configurações.",
    sixteen: "Procurando o 1.6?",
  },
};
