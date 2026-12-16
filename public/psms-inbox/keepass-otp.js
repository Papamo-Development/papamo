// KeePassXC Entry::updateTotp and Totp::parseSettings. Read only the OTP
// attributes, never copy passwords, notes, history or attachments.
export function keepassLink(db, entry) {
  const field = key => entry.fields.includes(key) ? db.secret(entry.id, key) : "";
  let secret, digits, period, algorithm, encoder;
  const settings = field("TOTP Settings");
  if (settings || entry.otp || entry.fields.includes("TOTP Seed")) {
    const raw = settings || (entry.otp ? db.secret(entry.id, "otp") : "");
    if (/^otpauth:\/\//i.test(raw)) return raw;
    const params = new URLSearchParams(raw);
    if (params.has("key")) {
      secret = params.get("key");
      digits = params.get("size");
      period = params.get("step");
      algorithm = params.get("otpHashMode");
    } else {
      secret = field("TOTP Seed");
      [period, digits] = raw.split(";");
      if (digits === "S") {
        encoder = "steam";
        digits = "5";
        period = "30";
      }
    }
  } else if (entry.fields.includes("TimeOtp-Secret-Base32")) {
    secret = field("TimeOtp-Secret-Base32");
    digits = field("TimeOtp-Length");
    period = field("TimeOtp-Period");
    algorithm = field("TimeOtp-Algorithm");
  } else return null;

  if (!secret) throw "Missing authenticator key in KeePass database.";
  const label = [entry.title, entry.user].filter(Boolean).join(":") || "KeePass";
  const query = new URLSearchParams({secret: secret.replace(/[\s-]/g, "")});
  if (digits) query.set("digits", digits);
  if (period) query.set("period", period);
  if (algorithm) query.set("algorithm", algorithm.toUpperCase().replace(/^HMAC-/, "").replace("SHA-", "SHA"));
  if (encoder) query.set("encoder", encoder);
  return "otpauth://totp/" + encodeURIComponent(label) + "?" + query;
}
