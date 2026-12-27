const crypto = require('crypto');
const sharp = require('sharp');
const { getEnv } = require('../config/env');

function encryptSecret(plainText) {
  const { totpKey } = getEnv();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', totpKey, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(payload) {
  const { totpKey } = getEnv();
  const parts = String(payload || '').split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted secret payload.');
  }
  const [ivHex, tagHex, dataHex] = parts;
  const decipher = crypto.createDecipheriv('aes-256-gcm', totpKey, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final()
  ]);
  return decrypted.toString('utf8');
}

function generateCsrfToken(session) {
  if (!session.csrfToken) {
    session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return session.csrfToken;
}

function verifyCsrfToken(session, candidate) {
  if (!session?.csrfToken || typeof candidate !== 'string') return false;
  const a = Buffer.from(session.csrfToken, 'utf8');
  const b = Buffer.from(candidate, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Validates and re-encodes uploaded card images to stripped WebP using sharp.
 * Rejects SVG, scripts, polyglots, or oversized images.
 */
async function sanitizeUploadedImage(buffer, originalName) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.length > 2 * 1024 * 1024) {
    throw new Error('Uploaded image exceeds 2 MB limit.');
  }

  const head = buffer.subarray(0, 256).toString('utf8').toLowerCase();
  if (head.includes('<svg') || head.includes('<html') || head.includes('<?php') || head.includes('<script')) {
    throw new Error('SVG, HTML, and script payloads are not permitted.');
  }

  const meta = await sharp(buffer).metadata();
  const allowedFormats = ['png', 'jpeg', 'jpg', 'webp'];
  if (!meta.format || !allowedFormats.includes(meta.format.toLowerCase())) {
    throw new Error(`Unsupported image format "${meta.format || 'unknown'}". Allowed: PNG, JPEG, WebP.`);
  }
  if (!meta.width || !meta.height || meta.width > 4000 || meta.height > 4000) {
    throw new Error('Image dimensions are invalid or exceed 4000x4000px.');
  }

  const safeBase = pathSafeSlug(originalName.replace(/\.[^.]+$/, '')) || 'card-art';
  const filename = `${safeBase}-${Date.now()}.webp`;
  const webpBuffer = await sharp(buffer)
    .resize({ width: 960, height: 600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();

  return { filename, webpBuffer, width: meta.width, height: meta.height };
}

function pathSafeSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

/**
 * Normalizes coarse device category without recording raw User-Agent or IP addresses.
 */
function classifyDevice(userAgent) {
  const ua = String(userAgent || '').toLowerCase();
  if (!ua) return 'unknown';
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android/.test(ua)) return 'mobile';
  return 'desktop';
}

/**
 * Extracts only the hostname from a Referer header (strips paths and query strings that may contain PII).
 */
function extractRefererHost(refererHeader) {
  if (!refererHeader || typeof refererHeader !== 'string') return 'direct';
  try {
    const parsed = new URL(refererHeader);
    return parsed.hostname.slice(0, 120) || 'direct';
  } catch {
    return 'direct';
  }
}

module.exports = {
  encryptSecret,
  decryptSecret,
  generateCsrfToken,
  verifyCsrfToken,
  sanitizeUploadedImage,
  pathSafeSlug,
  classifyDevice,
  extractRefererHost
};
