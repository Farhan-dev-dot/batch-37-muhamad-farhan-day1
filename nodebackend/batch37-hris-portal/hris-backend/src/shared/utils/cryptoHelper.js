// src/shared/utils/cryptoHelper.js
const crypto = require('crypto');
const config = require('../../config');

const PREFIX = 'enc:';

// config.oauth.encryptionKey = 32 byte, boleh berformat hex (64 karakter) atau base64 (44 karakter).
// Generate: openssl rand -hex 32   atau   openssl rand -base64 32
const getKey = () => {
  const raw = config.oauth && config.oauth.encryptionKey && String(config.oauth.encryptionKey).trim();
  if (!raw) return null;
  const key = /^[0-9a-fA-F]{64}$/.test(raw) ? Buffer.from(raw, 'hex') : Buffer.from(raw, 'base64');
  if (key.length !== 32) throw new Error('OAUTH_TOKEN_ENC_KEY harus 32 byte (64 karakter hex atau 44 karakter base64)');
  return key;
};

// AES-256-GCM. Tanpa key -> null (token provider tidak disimpan).
const encrypt = (plain) => {
  if (plain === null || plain === undefined) return null;
  const key = getKey();
  if (!key) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), enc]).toString('base64');
};

// Nilai tanpa prefix "enc:" dianggap plain text (mis. seed dev client_secret)
const decryptIfEncrypted = (value) => {
  if (!value || !value.startsWith(PREFIX)) return value;
  const key = getKey();
  if (!key) throw new Error('oauth.encryptionKey belum di-set, tidak bisa dekripsi');
  const buf = Buffer.from(value.slice(PREFIX.length), 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
};

const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
const sha256Base64Url = (value) => crypto.createHash('sha256').update(value).digest('base64url');

module.exports = { encrypt, decryptIfEncrypted, randomToken, sha256Base64Url };