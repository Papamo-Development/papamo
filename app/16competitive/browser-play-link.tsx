"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Locale } from "./i18n";

const WEB_URL = "https://16competitive.papamo.dev/web";
const SKIP_WARNING_KEY = "16competitive.web-warning.v1";

type PromptCopy = {
  kicker: string;
  title: string;
  lead: string;
  availabilityLabel: string;
  availabilityValue: string;
  missingTitle: string;
  missing: string[];
  nosteamTitle: string;
  nosteamBody: string;
  download: string;
  continue: string;
  dontAskAgain: string;
  close: string;
};

const promptCopy: Record<Locale, PromptCopy> = {
  en: {
    kicker: "Limited browser version",
    title: "Are you sure?",
    lead: "The browser version is a lightweight fallback. The desktop app gives you the full 1.6 Competitive experience.",
    availabilityLabel: "Browser matchmaking",
    availabilityValue: "Unrated only",
    missingTitle: "Unavailable in the web version",
    missing: [
      "Ranked matchmaking and MMR",
      "Automatic CS 1.6 launch and one-click server joining",
      "Custom skin/model downloads and loadout syncing",
      "Discord Rich Presence and desktop integrations",
    ],
    nosteamTitle: "No-Steam is supported",
    nosteamBody: "You do not need Steam to use the desktop launcher. No-Steam Counter-Strike 1.6 installations are compatible with the app version too.",
    download: "Get the full app",
    continue: "Continue in browser",
    dontAskAgain: "Do not ask again",
    close: "Close",
  },
  id: {
    kicker: "Versi browser terbatas",
    title: "Yakin?",
    lead: "Versi browser adalah pilihan ringan dengan fitur terbatas. Aplikasi desktop memberi pengalaman 1.6 Competitive yang lengkap.",
    availabilityLabel: "Matchmaking browser",
    availabilityValue: "Hanya unrated",
    missingTitle: "Tidak tersedia di versi web",
    missing: [
      "Matchmaking ranked dan MMR",
      "Menjalankan CS 1.6 otomatis dan masuk server dengan satu klik",
      "Unduhan skin/model kustom dan sinkronisasi loadout",
      "Discord Rich Presence dan integrasi desktop",
    ],
    nosteamTitle: "No-Steam didukung",
    nosteamBody: "Kamu tidak perlu Steam untuk memakai launcher desktop. Instalasi Counter-Strike 1.6 No-Steam juga kompatibel dengan versi aplikasi.",
    download: "Dapatkan aplikasi lengkap",
    continue: "Lanjut di browser",
    dontAskAgain: "Jangan tanyakan lagi",
    close: "Tutup",
  },
  ru: {
    kicker: "Ограниченная веб-версия",
    title: "Вы уверены?",
    lead: "Версия в браузере предназначена как облегчённый вариант. Полный набор возможностей 1.6 Competitive доступен в настольном приложении.",
    availabilityLabel: "Матчмейкинг в браузере",
    availabilityValue: "Только без рейтинга",
    missingTitle: "Недоступно в веб-версии",
    missing: [
      "Рейтинговый матчмейкинг и MMR",
      "Автозапуск CS 1.6 и подключение к серверу в один клик",
      "Загрузка пользовательских скинов/моделей и синхронизация экипировки",
      "Discord Rich Presence и интеграции рабочего стола",
    ],
    nosteamTitle: "No-Steam поддерживается",
    nosteamBody: "Steam не обязателен для настольного лаунчера. Установки Counter-Strike 1.6 No-Steam также совместимы с приложением.",
    download: "Скачать полное приложение",
    continue: "Продолжить в браузере",
    dontAskAgain: "Больше не спрашивать",
    close: "Закрыть",
  },
  vi: {
    kicker: "Bản trình duyệt giới hạn",
    title: "Bạn chắc chứ?",
    lead: "Bản trình duyệt là lựa chọn gọn nhẹ với ít tính năng hơn. Ứng dụng desktop mang lại trải nghiệm 1.6 Competitive đầy đủ.",
    availabilityLabel: "Ghép trận trên web",
    availabilityValue: "Chỉ unrated",
    missingTitle: "Không có trên bản web",
    missing: [
      "Ghép trận ranked và MMR",
      "Tự động mở CS 1.6 và vào server chỉ với một lần bấm",
      "Tải skin/model tuỳ chỉnh và đồng bộ loadout",
      "Discord Rich Presence và tích hợp desktop",
    ],
    nosteamTitle: "Có hỗ trợ No-Steam",
    nosteamBody: "Bạn không cần Steam để dùng launcher desktop. Bản cài Counter-Strike 1.6 No-Steam cũng tương thích với phiên bản ứng dụng.",
    download: "Tải ứng dụng đầy đủ",
    continue: "Tiếp tục trên trình duyệt",
    dontAskAgain: "Đừng hỏi lại",
    close: "Đóng",
  },
  th: {
    kicker: "เวอร์ชันเบราว์เซอร์แบบจำกัด",
    title: "แน่ใจหรือไม่?",
    lead: "เวอร์ชันเบราว์เซอร์เป็นทางเลือกแบบเบาที่มีฟีเจอร์จำกัด แอปเดสก์ท็อปให้ประสบการณ์ 1.6 Competitive แบบเต็มรูปแบบ",
    availabilityLabel: "จับคู่บนเบราว์เซอร์",
    availabilityValue: "Unrated เท่านั้น",
    missingTitle: "ไม่มีในเวอร์ชันเว็บ",
    missing: [
      "Ranked matchmaking และ MMR",
      "เปิด CS 1.6 อัตโนมัติและเข้าเซิร์ฟเวอร์ในคลิกเดียว",
      "ดาวน์โหลดสกิน/โมเดลแบบกำหนดเองและซิงก์ loadout",
      "Discord Rich Presence และการเชื่อมต่อกับเดสก์ท็อป",
    ],
    nosteamTitle: "รองรับ No-Steam",
    nosteamBody: "ไม่จำเป็นต้องใช้ Steam เพื่อใช้งาน launcher บนเดสก์ท็อป การติดตั้ง Counter-Strike 1.6 แบบ No-Steam ก็ใช้งานร่วมกับเวอร์ชันแอปได้",
    download: "ดาวน์โหลดแอปเต็ม",
    continue: "เล่นต่อบนเบราว์เซอร์",
    dontAskAgain: "ไม่ต้องถามอีก",
    close: "ปิด",
  },

  tl: {
    kicker: "Limited browser version",
    title: "Sure ka?",
    lead: "Lightweight fallback lang ang browser version. Sa desktop app mo makukuha ang full 1.6 Competitive experience.",
    availabilityLabel: "Browser matchmaking",
    availabilityValue: "Unrated lang",
    missingTitle: "Hindi available sa web version",
    missing: [
      "Ranked matchmaking at MMR",
      "Automatic CS 1.6 launch at one-click server joining",
      "Custom skin/model downloads at loadout syncing",
      "Discord Rich Presence at desktop integrations",
    ],
    nosteamTitle: "Supported ang No-Steam",
    nosteamBody: "Hindi mo kailangan ng Steam para gamitin ang desktop launcher. Compatible din ang No-Steam Counter-Strike 1.6 installations sa app version.",
    download: "Get the full app",
    continue: "Continue sa browser",
    dontAskAgain: "Huwag nang itanong ulit",
    close: "Close",
  },
  hi: {
    kicker: "सीमित ब्राउज़र संस्करण",
    title: "क्या आप निश्चित हैं?",
    lead: "ब्राउज़र संस्करण सीमित सुविधाओं वाला हल्का विकल्प है। डेस्कटॉप ऐप में आपको 1.6 Competitive का पूरा अनुभव मिलता है।",
    availabilityLabel: "ब्राउज़र मैचमेकिंग",
    availabilityValue: "केवल अनरेटेड",
    missingTitle: "वेब संस्करण में उपलब्ध नहीं",
    missing: [
      "रैंक्ड मैचमेकिंग और MMR",
      "CS 1.6 का अपने आप खुलना और एक क्लिक में सर्वर से जुड़ना",
      "कस्टम स्किन/मॉडल डाउनलोड और लोडआउट सिंक",
      "Discord Rich Presence और डेस्कटॉप इंटीग्रेशन",
    ],
    nosteamTitle: "No-Steam समर्थित है",
    nosteamBody: "डेस्कटॉप लॉन्चर इस्तेमाल करने के लिए Steam ज़रूरी नहीं है। Counter-Strike 1.6 का No-Steam इंस्टॉलेशन भी ऐप के साथ काम करता है।",
    download: "पूरा ऐप डाउनलोड करें",
    continue: "ब्राउज़र में जारी रखें",
    dontAskAgain: "फिर न पूछें",
    close: "बंद करें",
  },
};

export function BrowserPlayLink({
  children,
  className,
  locale,
  downloadHref,
  downloadLabel,
}: {
  children: ReactNode;
  className?: string;
  locale: Locale;
  downloadHref: string;
  downloadLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const copy = promptCopy[locale];

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const shouldSkipWarning = () => {
    try {
      return window.localStorage.getItem(SKIP_WARNING_KEY) === "1";
    } catch {
      return false;
    }
  };

  const goToWeb = (skipFuture: boolean) => {
    if (skipFuture) {
      try {
        window.localStorage.setItem(SKIP_WARNING_KEY, "1");
      } catch {
        // Continue even when browser storage is unavailable.
      }
    }
    window.location.assign(WEB_URL);
  };

  return (
    <>
      <a
        className={className}
        href={WEB_URL}
        onClick={(event) => {
          if (shouldSkipWarning()) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>

      {open ? (
        <div
          className="browser-play-modal__backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="browser-play-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="browser-play-modal-title"
          >
            <button
              type="button"
              className="browser-play-modal__close"
              aria-label={copy.close}
              onClick={() => setOpen(false)}
            >
              ×
            </button>

            <p className="browser-play-modal__kicker">{copy.kicker}</p>
            <h2 id="browser-play-modal-title">{copy.title}</h2>
            <p className="browser-play-modal__lead">{copy.lead}</p>

            <div className="browser-play-modal__limit">
              <span>{copy.availabilityLabel}</span>
              <strong>{copy.availabilityValue}</strong>
            </div>

            <div className="browser-play-modal__missing">
              <h3>{copy.missingTitle}</h3>
              <ul>
                {copy.missing.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>

            <div className="browser-play-modal__nosteam">
              <strong>{copy.nosteamTitle}</strong>
              <p>{copy.nosteamBody}</p>
            </div>

            <div className="browser-play-modal__actions">
              <a
                className="browser-play-modal__action browser-play-modal__action--primary"
                href={downloadHref}
                onClick={() => setOpen(false)}
              >
                {copy.download}: {downloadLabel}
              </a>
              <button
                type="button"
                className="browser-play-modal__action"
                onClick={() => goToWeb(false)}
              >
                {copy.continue}
              </button>
              <button
                type="button"
                className="browser-play-modal__action browser-play-modal__action--forget"
                onClick={() => goToWeb(true)}
              >
                {copy.dontAskAgain}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
