import type { Locale } from "../i18n";
import styles from "./winter.module.css";

export const winterIntro: Record<Locale, string> = {
  en: "A snowball fight in Counter-Strike 1.6. Bank shots off walls, throw with both hands, and chase power-ups across the ice.",
  id: "Perang bola salju di Counter-Strike 1.6. Pantulkan bola ke dinding, lempar dengan kedua tangan, dan buru power-up di atas es.",
  ru: "Снежки в Counter-Strike 1.6. Бросайте рикошетом от стен и с обеих рук, собирайте усиления на льду.",
  vi: "Đấu ném tuyết trong Counter-Strike 1.6. Ném bật tường, dùng cả hai tay và săn vật phẩm tăng sức mạnh trên sân băng.",
  th: "ศึกปาหิมะใน Counter-Strike 1.6 ปาให้กระดอนกำแพง ขว้างด้วยมือทั้งสองข้าง แล้วออกล่าพาวเวอร์อัปบนลานน้ำแข็ง",
  tl: "Labanan ng snowball sa Counter-Strike 1.6. Ipatalbog ang tira sa pader, bumato gamit ang magkabilang kamay, at maghabol ng power-up sa yelo.",
  hi: "Counter-Strike 1.6 में बर्फ़ के गोलों की भिड़ंत। दीवार से उछालकर निशाना लगाएँ, दोनों हाथों से गोले फेंकें और बर्फ़ पर पावर-अप बटोरें।",
  ja: "Counter-Strike 1.6で雪合戦。壁に跳ね返して狙ったり、両手で連投したり。氷上のパワーアップを奪い合おう。",
  pt: "Uma guerra de bolas de neve no Counter-Strike 1.6. Acerte por tabela, arremesse com as duas mãos e dispute poderes no gelo.",
  es: "Una guerra de bolas de nieve en Counter-Strike 1.6. Haz rebotar tus tiros en las paredes, lanza con ambas manos y ve por los potenciadores sobre el hielo.",
};

export function WinterReel() {
  return (
    <figure className={styles.reel}>
      <video controls loop playsInline preload="none" width={720} height={1280}
        poster="https://www.papamo.dev/images/16competitive/winter-ffa/poster.jpg" aria-label="Winter FFA — Glacier Crossfire">
        <source src="https://www.papamo.dev/images/16competitive/winter-ffa/winter-ffa.mp4" type="video/mp4" />
      </video>
      <figcaption>♫ <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100368">Deck the Halls B · Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (edit)</figcaption>
    </figure>
  );
}
