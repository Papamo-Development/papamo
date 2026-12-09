import {
  createCipheriv,
  createECDH,
  createHash,
  randomBytes,
} from "node:crypto";

// Only the instance of pVault that opened this browser has the private key.
export function desktopReturn(port: string, state: string, key: string) {
  if (
    !/^\d{4,5}$/.test(port) ||
    +port < 1024 ||
    +port > 65535 ||
    !/^[0-9a-f]{32}$/.test(state) ||
    !/^[A-Za-z0-9_-]{87}$/.test(key)
  )
    throw Error("Invalid desktop sign-in request.");
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  const shared = ecdh.computeSecret(Buffer.from(key, "base64url"));
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    createHash("sha256").update(shared).digest(),
    iv,
  );
  cipher.setAAD(Buffer.from(state));
  return (token: string) => {
    const ciphertext = Buffer.concat([
      cipher.update(token, "utf8"),
      cipher.final(),
      cipher.getAuthTag(),
    ]);
    const url = new URL("http://127.0.0.1:" + port + "/papamo/return");
    url.search = new URLSearchParams({
      state,
      envelope: Buffer.concat([ecdh.getPublicKey(), iv, ciphertext]).toString(
        "base64url",
      ),
    }).toString();
    return url.href;
  };
}
