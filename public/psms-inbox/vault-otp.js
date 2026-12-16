// pAutofill shared TOTP parsing and generation, without extension storage.
class AuthenticatorInputError extends Error {}
export async function parse(data, exportable = false, keepass = false) {
  const u = new URL(data);
  if (
    u.protocol !== "otpauth:" ||
    u.host !== "totp" ||
    u.username ||
    u.password
  )
    throw new AuthenticatorInputError("Use a time-based authenticator QR.");
  const q = u.searchParams,
    name = decodeURIComponent(u.pathname.slice(1)).trim();
  const secret = (q.get("secret") ?? "").toUpperCase().replace(/=+$/, "");
  const steam = keepass && q.get("encoder") === "steam";
  if (q.get("encoder") && !steam)
    throw new AuthenticatorInputError("Unsupported encoder.");
  const digits = Number(q.get("digits") ?? (steam ? 5 : 6)),
    period = Number(q.get("period") ?? 30);
  const hash = { SHA1: "SHA-1", SHA256: "SHA-256", SHA512: "SHA-512" }[
    (q.get("algorithm") ?? "SHA1").toUpperCase()
  ];
  if (!name)
    throw new AuthenticatorInputError(
      "The authenticator link is missing its account label.",
    );
  if (!/^[A-Z2-7]{2,1024}$/.test(secret))
    throw new AuthenticatorInputError("The link needs a Base32 setup key.");
  if (!Number.isInteger(digits) || digits < (keepass ? 1 : 6) || digits > (keepass ? 10 : 8))
    throw new AuthenticatorInputError("Choose 6, 7, or 8 digits.");
  if (!Number.isSafeInteger(period) || period < 1 || period > (keepass ? 86400 : 3600))
    throw new AuthenticatorInputError(
      "The code period must be 1 to 3600 seconds.",
    );
  if (!hash) throw new AuthenticatorInputError("Use SHA1, SHA256 or SHA512.");
  const bits = [...secret]
    .map((c) =>
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
        .indexOf(c)
        .toString(2)
        .padStart(5, "0"),
    )
    .join("");
  const bytes = Uint8Array.from(bits.match(/.{8}/g), (s) => parseInt(s, 2));
  const key = await crypto.subtle.importKey(
    "raw",
    bytes,
    { name: "HMAC", hash },
    exportable,
    ["sign"],
  );
  bytes.fill(0);
  return { id: crypto.randomUUID(), name, digits, period, key, steam };
}
export async function generate(entry, time = Date.now()) {
  const counter = Math.floor(time / (entry.period * 1000));
  const message = new DataView(new ArrayBuffer(8));
  message.setBigUint64(0, BigInt(counter));
  const mac = new DataView(
    await crypto.subtle.sign("HMAC", entry.key, message.buffer),
  );
  const offset = mac.getUint8(mac.byteLength - 1) & 15;
  let value = mac.getUint32(offset) & 0x7fffffff;
  const alphabet = entry.steam ? "23456789BCDFGHJKMNPQRTVWXY" : "0123456789";
  let code = "";
  for (let i = 0; i < entry.digits; i++) {
    const digit = alphabet[value % alphabet.length];
    code = entry.steam ? code + digit : digit + code;
    value = Math.floor(value / alphabet.length);
  }
  return { code, expires: (counter + 1) * entry.period * 1000 };
}
