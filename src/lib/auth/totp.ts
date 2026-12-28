import crypto from 'crypto'
import { generateSecret, generateURI, verifySync } from 'otplib'
import QRCode from 'qrcode'

function getEncryptionKey(): Buffer {
  const raw = (process.env.TOTP_ENCRYPTION_KEY || process.env.PAYLOAD_SECRET || '').trim()
  if (!raw) {
    throw new Error('TOTP_ENCRYPTION_KEY or PAYLOAD_SECRET must be configured before encrypting or decrypting 2FA secrets.')
  }
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex')
  }
  return crypto.createHash('sha256').update(raw).digest()
}

export function createTotpSecret(): string {
  return generateSecret()
}

export async function createTotpQrCode(email: string, secret: string): Promise<string> {
  const uri = generateURI({
    issuer: 'cashbackcreditcard.store',
    label: email,
    secret,
  })
  return QRCode.toDataURL(uri)
}

export function verifyTotpToken(token: string, secret: string): boolean {
  const res = verifySync({ token: token.trim(), secret })
  return Boolean(res?.valid)
}

export function encryptTotpSecret(plainSecret: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plainSecret, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export function decryptTotpSecret(payload: string): string {
  const key = getEncryptionKey()
  const [ivHex, tagHex, dataHex] = payload.split(':')
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error('Invalid encrypted TOTP secret payload.')
  }
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8')
}
