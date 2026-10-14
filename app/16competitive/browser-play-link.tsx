"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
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
  pt: {
    kicker: "Jogar no navegador",
    title: "Jogue sem instalar.",
    lead: "Os administradores do 1.6 Competitive controlam os modos disponíveis no Web Play, exibidos na tela de jogo. O modo ranqueado 5v5 concede MMR no Web Play quando habilitado. As integrações completas do launcher exigem o aplicativo.",
    availabilityLabel: "Disponível no navegador",
    availabilityValue: "Modos disponíveis no Web Play",
    missingTitle: "Recursos que exigem o aplicativo",
    missing: [
      "Placar personalizado, recursos de sequência de abates e tags de equipe",
      "Inicialização automática do CS 1.6 e entrada no servidor com um clique",
      "Download de skins e modelos personalizados e sincronização de equipamentos",
      "Discord Rich Presence e integrações com o computador",
    ],
    nosteamTitle: "Compatível com No-Steam",
    nosteamBody: "Você não precisa do Steam para usar o launcher. Instalações No-Steam do Counter-Strike 1.6 também são compatíveis com o aplicativo.",
    download: "Baixar o aplicativo completo",
    continue: "Continuar no navegador",
    dontAskAgain: "Não perguntar novamente",
    close: "Fechar",
  },
  en: {
    kicker: "Browser play",
    title: "Play without installing.",
    lead: "Available Web Play modes are controlled by 1.6 Competitive administrators and shown in the Play screen. Ranked 5v5 awards MMR in Web Play when enabled. Full client integrations require the desktop app.",
    availabilityLabel: "Available in browser",
    availabilityValue: "Current modes shown in Web Play",
    missingTitle: "Unavailable in the web version",
    missing: [
      "Custom scoreboard, kill-spree features, and team tags",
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
    lead: "Mode Web Play yang tersedia dikontrol oleh administrator 1.6 Competitive dan ditampilkan di layar Putar. Peringkat 5v5 memberikan MMR di Web Play saat diaktifkan. Integrasi klien penuh memerlukan aplikasi desktop.",
    availabilityLabel: "Tersedia di browser",
    availabilityValue: "Mode saat ini ditampilkan di Web Play",
    missingTitle: "Tidak tersedia di versi web",
    missing: [
      "Scoreboard kustom, fitur kill spree, dan tag tim",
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
    lead: "Доступные режимы Web Play контролируются администраторами 1.6 Competitive и отображаются на экране воспроизведения. Рейтинг 5 на 5 дает MMR в Web Play, если он включен. Для полной интеграции клиента требуется настольное приложение.",
    availabilityLabel: "Доступно в браузере",
    availabilityValue: "Текущие режимы показаны в Web Play",
    missingTitle: "Недоступно в веб-версии",
    missing: [
      "Свой счёт матча, функции серий убийств и командные метки",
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
    lead: "Các chế độ Web Play có sẵn được quản trị viên 1.6 Competitive kiểm soát và hiển thị trên màn hình Play. Xếp hạng 5v5 thưởng MMR trong Web Play khi được kích hoạt. Tích hợp máy khách đầy đủ yêu cầu ứng dụng dành cho máy tính để bàn.",
    availabilityLabel: "Có trên trình duyệt",
    availabilityValue: "Các chế độ hiện tại được hiển thị trong Web Play",
    missingTitle: "Không có trên bản web",
    missing: [
      "Bảng điểm tùy chỉnh, tính năng chuỗi hạ gục và thẻ đội",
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
    lead: "โหมด Web Play ที่ใช้งานได้นั้นควบคุมโดยผู้ดูแลระบบ 1.6 Competitive และแสดงในหน้าจอเล่น จัดอันดับ 5v5 มอบรางวัล MMR ใน Web Play เมื่อเปิดใช้งาน การผสานรวมไคลเอนต์แบบเต็มต้องใช้แอปเดสก์ท็อป",
    availabilityLabel: "เล่นได้บนเบราว์เซอร์",
    availabilityValue: "โหมดปัจจุบันที่แสดงใน Web Play",
    missingTitle: "ไม่มีในเวอร์ชันเว็บ",
    missing: [
      "กระดานคะแนนแบบกำหนดเอง ฟีเจอร์สังหารต่อเนื่อง และแท็กทีม",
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
    lead: "Ang mga available na Web Play mode ay kinokontrol ng mga administrator ng 1.6 Competitive at ipinapakita sa screen ng Play. Ang ranggo na 5v5 ay nagbibigay ng MMR sa Web Play kapag pinagana. Ang buong pagsasama ng kliyente ay nangangailangan ng desktop app.",
    availabilityLabel: "Available sa browser",
    availabilityValue: "Mga kasalukuyang mode na ipinapakita sa Web Play",
    missingTitle: "Hindi available sa web version",
    missing: [
      "Custom scoreboard, kill-spree features, at team tags",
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
    lead: "उपलब्ध Web Play मोड 1.6 Competitive प्रशासकों द्वारा नियंत्रित होते हैं और प्ले स्क्रीन में दिखाए जाते हैं। सक्षम होने पर Web Play में 5v5 पुरस्कार MMR रैंक किया गया। पूर्ण क्लाइंट एकीकरण के लिए डेस्कटॉप ऐप की आवश्यकता होती है।",
    availabilityLabel: "ब्राउज़र में उपलब्ध",
    availabilityValue: "वर्तमान मोड Web Play में दिखाए गए हैं",
    missingTitle: "वेब संस्करण में उपलब्ध नहीं",
    missing: [
      "कस्टम स्कोरबोर्ड, लगातार किल की सुविधाएँ और टीम टैग",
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
    lead: "利用可能な Web Play モードは、1.6 Competitive 管理者によって制御され、プレイ画面に表示されます。有効にすると、Web Play でランク 5v5 が MMR を獲得します。完全なクライアント統合にはデスクトップ アプリが必要です。",
    availabilityLabel: "ブラウザで利用可能",
    availabilityValue: "Web Play に表示される現在のモード",
    missingTitle: "Web版では利用できません",
    missing: [
      "カスタムスコアボード、キルストリーク機能、チームタグ",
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
  partnerId,
}: {
  children: ReactNode;
  className?: string;
  locale: Locale;
  downloadHref: string;
  downloadLabel: string;
  partnerId?: string;
}) {
  const webUrl = partnerId ? `${WEB_URL}?partnerId=${encodeURIComponent(partnerId)}` : WEB_URL;
  const [open, setOpen] = useState(false);
  const copy = promptCopy[locale];
  const dialog = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const controls = dialog.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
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
    window.location.assign(webUrl);
  };

  return (
    <>
      <a
        className={className}
        href={webUrl}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || shouldSkipWarning()) return;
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
            ref={dialog}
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
              <X aria-hidden="true" size={20} />
            </button>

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
                onClick={() => {
                  if (downloadHref === "#linux-downloads") {
                    const options = document.getElementById("linux-downloads");
                    if (options instanceof HTMLDetailsElement) options.open = true;
                  }
                  setOpen(false);
                }}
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
