import { entropyToMnemonic, mnemonicToEntropy } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english.js";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import brand from "./mark.png";
import qr from "./inbox-qr.png";

export function vaultEntropy(input) {
  const words = input.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  return words.length === 24 ? mnemonicToEntropy(words.join(" "), wordlist) : null;
}
export const generatorWords = wordlist;
export function recoveryWords(raw) {
  if (!/^(?:[0-9a-f]{32}|[0-9a-f]{64})$/.test(raw)) return null;
  return entropyToMnemonic(Uint8Array.from(raw.match(/../g), n => parseInt(n, 16)), wordlist).split(" ");
}
export async function restoreKey(input) {
  const value = input.trim();
  if ((value.length === 32 && !/\s/.test(value)) || /^[0-9a-f]{64}$/.test(value)) return value;
  // Anything but letters separates words, so the numbered list copied from a kit
  // ("01view02rocket…") reads as well as words typed with spaces.
  const words = value.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (![12,24].includes(words.length)) throw Error("Enter all 12 or 24 recovery words in order.");
  try {
    const entropy = mnemonicToEntropy(words.join(" "), wordlist);
    if (entropy.length === 16) return Array.from(entropy, n => n.toString(16).padStart(2,"0")).join("");
    const root = await crypto.subtle.importKey("raw", entropy, {name:"HMAC", hash:"SHA-256"}, false, ["sign"]);
    entropy.fill(0);
    const key = new Uint8Array(await crypto.subtle.sign("HMAC", root, new TextEncoder().encode("pSMS archive encryption v2")));
    return Array.from(key, n => n.toString(16).padStart(2,"0")).join("");
  }
  catch { throw Error("Check the spelling and order of your recovery words."); }
}
export async function recoveryPdf(raw, username, pad = 0) {
  const words = recoveryWords(raw);
  const pdf = await PDFDocument.create();
  pdf.setTitle("pVault Archive Recovery Kit");
  pdf.setAuthor("Papamo Software");
  const page = pdf.addPage([595,842]);
  const [regular,bold,mono,logo,code] = await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),pdf.embedFont(StandardFonts.HelveticaBold),
    pdf.embedFont(StandardFonts.CourierBold),pdf.embedPng(brand),pdf.embedPng(qr)
  ]);
  const ink=rgb(.065,.12,.13), gray=rgb(.28,.34,.34), lime=rgb(.76,.95,.3);
  const label=(t,x,y,size=10,font=regular,color=ink)=>page.drawText(t,{x,y,size,font,color});
  const rect=(x,y,width,height,color)=>page.drawRectangle({x,y,width,height,color});
  rect(0,731,595,111,ink);
  page.drawImage(logo,{x:43,y:763,width:46,height:46});
  label("pVault",99,777,24,bold,lime);
  label("Papamo Software",100,759,11,regular,rgb(1,1,1));
  label("ARCHIVE RECOVERY KIT",380,782,13,bold,rgb(1,1,1));
  label(new Date().toISOString().slice(0,10),380,760,11,mono,lime);
  label("PAPAMO ACCOUNT",45,701,9,bold,gray);
  if (/^[\x20-\x7e]{1,64}$/.test(username)) {
    label(username,147,699,14,bold);
  } else {
    const canvas = document.createElement("canvas");
    canvas.width = 1000; canvas.height = 70;
    const ctx = canvas.getContext("2d");
    ctx.font = "bold 42px system-ui"; ctx.fillText(username,0,49,1000);
    page.drawImage(await pdf.embedPng(canvas.toDataURL("image/png")),{x:147,y:691,width:333,height:23});
  }
  label(words?.length===24?"Your pVault backup":"Your archive backup",45,659,33,bold);
  label("Print this sheet or copy the words onto paper. Keep it somewhere private.",45,631,13);
  label(words?.length===24?"These words unlock your passwords, authenticators and messages.":"Anyone with this backup and your encrypted messages can read them.",45,608,13);
  rect(44,250,507,317,rgb(.94,.96,.91));
  label(words ? "RECOVERY PHRASE" : "ORIGINAL RECOVERY KEY",63,536,13,bold);
  if (words) {
    for(let i=0;i<words.length;i++){
      const x=63+(i%3)*160, y=505-Math.floor(i/3)*(words.length === 24 ? 22 : 42);
      label(String(i+1).padStart(2,"0"),x,y,10,mono,gray);
      label(words[i],x+24,y,16,mono);
    }
    // The same words without numbers, so selecting them copies a phrase that pastes anywhere.
    rect(63,333,469,1,rgb(.77,.8,.79));
    label("COPY AND PASTE",63,313,9,bold,gray);
    const lines=[""];
    for(const word of words){
      if((lines.at(-1)+" "+word).length>78) lines.push("");
      lines.push((lines.pop()+" "+word).trim());
    }
    lines.forEach((line,i)=>label(line,63,294-i*15,10,mono));
  } else label(raw,63,465,15,mono);
  label("Restore on a new device",45,220,20,bold);
  label("1. Open www.papamo.dev/sms/inbox and sign in.",45,192,12);
  label(words?"2. Enter the recovery words in order when asked to restore.":"2. Enter your original archive key when asked to restore.",45,172,12);
  label("3. Choose whether to remember this browser.",45,152,12);
  page.drawImage(code,{x:457,y:143,width:94,height:94});
  label("Open your inbox",462,131,10,bold);
  rect(44,119,507,1,rgb(.77,.8,.79));
  label("Keep the original",45,91,13,bold);
  label("This restores your archive key. Use your usual Papamo account to sign in.",45,69,11);
  label("Papamo support will never need your phrase.",45,51,11);
  // Kit readers already shipped in the apps trim line breaks off the end of a stream, and fail
  // when the compressed page really ends in one. Draw nothing once more until it doesn't.
  for (let i = 0; i < pad; i++) rect(0,0,0,0,ink);
  if ([10,13].includes(page.getContentStream().getContents().at(-1)) && pad < 9)
    return recoveryPdf(raw, username, pad + 1);
  return pdf.save();
}

// Reads the archive key back out of a recovery kit PDF made by recoveryPdf.
// The kit draws each word right after its two-digit number, so collect those pairs.
export async function keyFromKit(bytes, onWords) {
  const data = new Uint8Array(bytes);
  const latin = new TextDecoder("latin1").decode(data);
  const chunks = [latin];
  for (let at = latin.indexOf("stream"); at !== -1; at = latin.indexOf("stream", at + 6)) {
    if (latin.slice(at - 3, at) === "end") continue;
    let start = at + 6;
    if (latin[start] === "\r") start++;
    if (latin[start] === "\n") start++;
    let end = latin.indexOf("endstream", start);
    if (end === -1) break;
    // The line break before "endstream" isn't data, but the data itself can end in one too.
    for (;; end--) {
      try {
        const inflated = new Response(new Blob([data.subarray(start, end)]).stream().pipeThrough(new DecompressionStream("deflate")));
        chunks.push(new TextDecoder("latin1").decode(await inflated.arrayBuffer()));
        break;
      } catch {
        // Not compressed, not a stream this needs, or still followed by a line break.
      }
      if (end <= start || !/[\r\n]/.test(latin[end - 1])) break;
    }
  }
  const text = [];
  for (const chunk of chunks)
    for (const [, hex, plain] of chunk.matchAll(/<([0-9A-Fa-f\s]*)>\s*Tj|\(((?:\\.|[^\\)])*)\)\s*Tj/g))
      text.push(hex !== undefined ? hex.replace(/\s/g, "").replace(/../g, (h) => String.fromCharCode(parseInt(h, 16))) : plain);
  const words = new Array(24);
  text.forEach((value, i) => {
    const match = /^(\d\d)(?:\s+([a-z]+))?$/.exec(value.trim());
    if (!match) return;
    const n = Number(match[1]), word = match[2] || text[i+1];
    if (n >= 1 && n <= 24 && wordlist.includes(word)) words[n-1] ??= word;
  });
  const kit = words.slice(12).some(Boolean) ? words : words.slice(0,12);
  if (kit.filter(Boolean).length === kit.length) {
    const phrase = kit.join(" ");
    const key = await restoreKey(phrase);
    onWords?.(phrase);
    return key;
  }
  const raw = text.find((value) => /^[\x21-\x7e]{32}$/.test(value) && value !== "ARCHIVE RECOVERY KIT");
  if (raw) return raw;
  throw Error("This file doesn't look like a pVault recovery kit.");
}
