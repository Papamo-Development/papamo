import { entropyToMnemonic, mnemonicToEntropy } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english.js";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import brand from "./mark.png";
import qr from "./inbox-qr.png";

export function recoveryWords(raw) {
  if (!/^[0-9a-f]{32}$/.test(raw)) return null;
  return entropyToMnemonic(Uint8Array.from(raw.match(/../g), n => parseInt(n, 16)), wordlist).split(" ");
}
export function restoreKey(input) {
  const value = input.trim();
  if (value.length === 32 && !/\s/.test(value)) return value;
  const words = value.toLowerCase().split(/\s+/);
  if (words.length !== 12) throw Error("Enter all 12 words in order, or use your original archive key.");
  try { return Array.from(mnemonicToEntropy(words.join(" "), wordlist), n => n.toString(16).padStart(2,"0")).join(""); }
  catch { throw Error("Check the spelling and order of your 12 words."); }
}
export async function recoveryPdf(raw, username) {
  const words = recoveryWords(raw);
  const pdf = await PDFDocument.create();
  pdf.setTitle("pSMS Archive Recovery Kit");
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
  label("pSMS",99,777,24,bold,lime);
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
  label("Your archive backup",45,665,33,bold);
  label("Print this sheet or copy the words onto paper. Keep it somewhere private.",45,631,13);
  label("Anyone with this backup and your encrypted messages can read them.",45,608,13);
  rect(44,300,507,267,rgb(.94,.96,.91));
  label(words ? "RECOVERY PHRASE" : "ORIGINAL RECOVERY KEY",63,536,13,bold);
  if (words) {
    for(let i=0;i<12;i++){
      const x=63+(i%3)*160, y=484-Math.floor(i/3)*47;
      label(String(i+1).padStart(2,"0"),x,y,10,mono,gray);
      label(words[i],x+24,y,16,mono);
    }
  } else label(raw,63,465,15,mono);
  label("Restore on a new device",45,251,20,bold);
  label("1. Open www.papamo.dev/sms/inbox and sign in.",45,218,12);
  label(words?"2. Enter the 12 words in order when asked to restore.":"2. Enter your original archive key when asked to restore.",45,196,12);
  label("3. Choose whether to remember this browser.",45,174,12);
  page.drawImage(code,{x:447,y:158,width:104,height:104});
  label("Open your inbox",451,147,10,bold);
  rect(44,119,507,1,rgb(.77,.8,.79));
  label("Keep the original",45,91,13,bold);
  label("This restores your archive key. Use your usual Papamo account to sign in.",45,69,11);
  label("Papamo support will never need your phrase.",45,51,11);
  return pdf.save();
}
