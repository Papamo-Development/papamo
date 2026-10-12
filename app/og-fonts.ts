import { readFile } from "node:fs/promises";
import { join } from "node:path";

const fonts = Promise.all(([400, 500, 700] as const).map(async (weight) => {
  const filename = { 400: "Regular", 500: "Medium", 700: "Bold" }[weight];
  const data = await readFile(join(process.cwd(), `public/fonts/rajdhani/Rajdhani-${filename}.ttf`));
  return { name: "Rajdhani", data: Uint8Array.from(data).buffer, weight, style: "normal" as const };
}));

export function getOgFonts() {
  return fonts;
}
