// AES-256-GCM helpers (no external libs)
const crypto = require('crypto');

function keyFromPass(pass) {
  return crypto.createHash('sha256').update(String(pass)).digest(); // 32 bytes
}

function encrypt(plainText, pass) {
  const iv = crypto.randomBytes(12);
  const key = keyFromPass(pass);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: enc.toString('base64'),
  });
}

function decrypt(payload, pass) {
  const msg = JSON.parse(payload.toString());
  const iv = Buffer.from(msg.iv, 'base64');
  const tag = Buffer.from(msg.tag, 'base64');
  const data = Buffer.from(msg.data, 'base64');
  const key = keyFromPass(pass);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(data), decipher.final()]);
  return dec.toString('utf8');
}

module.exports = { encrypt, decrypt };

