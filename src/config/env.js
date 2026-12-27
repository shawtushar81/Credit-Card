const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function getEnv() {
  const isProd = process.env.NODE_ENV === 'production';
  const sessionSecret = process.env.SESSION_SECRET;
  const totpKeyHex = process.env.TOTP_ENCRYPTION_KEY;

  if (isProd && (!sessionSecret || sessionSecret.length < 32)) {
    throw new Error('SESSION_SECRET must be at least 32 characters in production.');
  }
  if (isProd && (!totpKeyHex || totpKeyHex.length !== 64)) {
    throw new Error('TOTP_ENCRYPTION_KEY must be a 64-char hex string in production.');
  }

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProd,
    port: Number(process.env.PORT || 3000),
    appUrl: (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, ''),
    mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cashbackcreditcard',
    sessionSecret: sessionSecret || crypto.createHash('sha256').update('dev-local-session-fallback').digest('hex'),
    totpKey: Buffer.from(
      totpKeyHex && /^[0-9a-fA-F]{64}$/.test(totpKeyHex)
        ? totpKeyHex
        : crypto.createHash('sha256').update('dev-local-totp-key').digest('hex'),
      'hex'
    ),
    trustProxy: Number(process.env.TRUST_PROXY || 0),
    adminEmail: process.env.ADMIN_EMAIL || 'admin@cashbackcreditcard.store',
    adminInitialPassword: process.env.ADMIN_INITIAL_PASSWORD || ''
  };
}

module.exports = { getEnv };
