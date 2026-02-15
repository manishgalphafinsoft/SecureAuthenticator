import base32 from 'base32.js';
import sha1 from 'js-sha1';

function intToBytes(num) {
  const bytes = new Uint8Array(8);
  for (let i = 7; i >= 0; i--) {
    bytes[i] = num & 0xff;
    num = num >> 8;
  }
  return bytes;
}

export const generateOtp = (secret) => {
  const timeStep = 30;
  const epoch = Math.floor(Date.now() / 1000);
  const counter = Math.floor(epoch / timeStep);

  const decoder = new base32.Decoder();
  const key = decoder.write(secret).finalize();

  const counterBytes = intToBytes(counter);

  const hmac = sha1.hmac.array(key, counterBytes);

  const offset = hmac[hmac.length - 1] & 0xf;

  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = (binary % 1000000).toString().padStart(6, '0');

  return otp;
};
