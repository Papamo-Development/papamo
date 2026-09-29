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
    kicker: "Browser play",
    title: "Play without installing.",
    lead: "Web mode now supports Unranked 5v5 and FFA First to 90. The desktop app is still required for Ranked 5v5 with MMR and full client integrations.",
    availabilityLabel: "Available in browser",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
    kicker: "Main di browser",
    title: "Main tanpa instalasi.",
    lead: "Web mode sekarang mendukung Unranked 5v5 dan FFA First to 90. Aplikasi desktop tetap diperlukan untuk Ranked 5v5 dengan MMR dan integrasi klien lengkap.",
    availabilityLabel: "Tersedia di browser",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
    kicker: "Игра в браузере",
    title: "Играйте без установки.",
    lead: "Веб-режим теперь поддерживает Unranked 5v5 и FFA до 90 убийств. Для Ranked 5v5 с MMR и полных интеграций клиента по-прежнему нужно настольное приложение.",
    availabilityLabel: "Доступно в браузере",
    availabilityValue: "Unranked 5v5 + FFA до 90",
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
    kicker: "Chơi trên trình duyệt",
    title: "Chơi không cần cài đặt.",
    lead: "Web mode hiện hỗ trợ Unranked 5v5 và FFA First to 90. App desktop vẫn cần thiết cho Ranked 5v5 có MMR và đầy đủ tích hợp client.",
    availabilityLabel: "Có trên trình duyệt",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
    kicker: "เล่นบนเบราว์เซอร์",
    title: "เล่นได้โดยไม่ต้องติดตั้ง",
    lead: "ตอนนี้ web mode รองรับ Unranked 5v5 และ FFA First to 90 แล้ว ส่วน Ranked 5v5 พร้อม MMR และ client integrations แบบเต็มยังต้องใช้แอปเดสก์ท็อป",
    availabilityLabel: "เล่นได้บนเบราว์เซอร์",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
    kicker: "Play sa browser",
    title: "Play without installing.",
    lead: "Supported na ng web mode ang Unranked 5v5 at FFA First to 90. Desktop app pa rin ang kailangan para sa Ranked 5v5 with MMR at full client integrations.",
    availabilityLabel: "Available sa browser",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
    kicker: "ब्राउज़र में खेलें",
    title: "बिना इंस्टॉल किए खेलें।",
    lead: "Web mode अब Unranked 5v5 और FFA First to 90 दोनों को support करता है। Ranked 5v5, MMR और full client integrations के लिए desktop app अभी भी ज़रूरी है।",
    availabilityLabel: "ब्राउज़र में उपलब्ध",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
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
  ja: {
    kicker: "ブラウザプレイ",
    title: "インストールせずにプレイ。",
    lead: "WebモードではUnranked 5v5とFFA First to 90をプレイできます。Ranked 5v5、MMR、すべてのクライアント連携機能を利用するにはデスクトップアプリが必要です。",
    availabilityLabel: "ブラウザで利用可能",
    availabilityValue: "Unranked 5v5 + FFA First to 90",
    missingTitle: "Web版では利用できません",
    missing: [
      "RankedマッチメイキングとMMR",
      "CS 1.6の自動起動とワンクリックでのサーバー参加",
      "カスタムスキン/モデルのダウンロードとロードアウト同期",
      "Discord Rich Presenceとデスクトップ連携",
    ],
    nosteamTitle: "No-Steamにも対応",
    nosteamBody: "デスクトップランチャーの利用にSteamは必須ではありません。No-Steam版Counter-Strike 1.6もアプリ版と互換性があります。",
    download: "フルアプリを入手",
    continue: "ブラウザで続ける",
    dontAskAgain: "今後表示しない",
    close: "閉じる",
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
