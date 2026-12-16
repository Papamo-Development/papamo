/*! Includes jsQR 1.4.0 (Apache-2.0), see /psms-inbox/jsqr-LICENSE.txt */
import jsQR from "jsqr";

// Decode only in the vault worker. Never follow a scanned link.
export function readQR({ data, width, height }) {
  try {
    const uri = jsQR(data, width, height)?.data.trim();
    if (!uri) throw "Could not find a QR code. Crop the image around one code and retry.";
    if (/[\r\n]/.test(uri) || !/^otpauth:\/\/totp\//i.test(uri))
      throw "Choose a time-based authenticator QR code, not a website or transfer code.";
    return uri;
  } finally {
    data.fill(0);
  }
}
