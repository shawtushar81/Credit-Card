import assert from 'node:assert/strict'
import test from 'node:test'
import { isAdmin, isAdminOrEditor, isAdminOrSelf, publishedOrStaff } from '../src/access/policies'
import { parseDatabaseNameFromUrl, validateCardCanPublish } from '../src/lib/validation'
import { createTotpSecret, decryptTotpSecret, encryptTotpSecret, verifyTotpToken } from '../src/lib/totp'
import { generate } from 'otplib'

test('Database guard accepts only cashbackcreditcard_dev / cashbackcreditcard names from DATABASE_URL', () => {
  assert.equal(
    parseDatabaseNameFromUrl('mongodb+srv://user:pass@cluster.example.mongodb.net/cashbackcreditcard_dev?retryWrites=true'),
    'cashbackcreditcard_dev'
  )
  assert.equal(
    parseDatabaseNameFromUrl('mongodb+srv://user:pass@cluster.example.mongodb.net/other_project'),
    'other_project'
  )
  assert.equal(parseDatabaseNameFromUrl(''), null)
})

test('Publish rule blocks cards marked UNVERIFIED or missing official source URLs / last-checked dates', () => {
  const unverified = validateCardCanPublish({
    name: 'SBI Cashback Credit Card',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    status: 'published',
    verificationStatus: 'UNVERIFIED',
    lastCheckedAt: '2026-12-27',
    verifiedFacts: [
      {
        label: 'Annual Fee',
        value: '₹999 + GST',
        sourceUrl: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
        lastCheckedAt: '2026-12-27',
      },
    ],
  })
  assert.equal(unverified.valid, false)

  const missingFactSource = validateCardCanPublish({
    name: 'SBI Cashback Credit Card',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    status: 'published',
    verificationStatus: 'VERIFIED',
    lastCheckedAt: '2026-12-27',
    verifiedFacts: [
      {
        label: 'Annual Fee',
        value: '₹999 + GST',
        sourceUrl: '',
        lastCheckedAt: '2026-12-27',
      },
    ],
  })
  assert.equal(missingFactSource.valid, false)

  const validCard = validateCardCanPublish({
    name: 'SBI Cashback Credit Card',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    status: 'published',
    verificationStatus: 'VERIFIED',
    lastCheckedAt: '2026-12-27',
    officialProductUrl: 'https://www.sbicard.com/en/personal/credit-cards/cashback-sbi-card.html',
    verifiedFacts: [
      {
        label: 'Annual Fee',
        value: '₹999 + GST',
        sourceUrl: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
        lastCheckedAt: '2026-12-27',
      },
      {
        label: 'Minimum CIBIL',
        value: 'Not available',
        sourceUrl: '',
        lastCheckedAt: '',
      },
    ],
  })
  assert.equal(validCard.valid, true)
})

test('Role & public access policies enforce public published-only reads and admin vs editor boundaries', () => {
  const publicReq = { req: { user: null } } as any
  const editorReq = { req: { user: { id: 'ed-1', role: 'editor' } } } as any
  const adminReq = { req: { user: { id: 'ad-1', role: 'admin' } } } as any

  // Public sees only published records
  assert.deepEqual(publishedOrStaff(publicReq), { status: { equals: 'published' } })
  assert.equal(publishedOrStaff(editorReq), true)
  assert.equal(publishedOrStaff(adminReq), true)

  // Public cannot write; editor can edit content; admin manages users
  assert.equal(isAdminOrEditor(publicReq), false)
  assert.equal(isAdminOrEditor(editorReq), true)
  assert.equal(isAdminOrEditor(adminReq), true)

  assert.equal(isAdmin(publicReq), false)
  assert.equal(isAdmin(editorReq), false)
  assert.equal(isAdmin(adminReq), true)

  assert.equal(isAdminOrSelf(publicReq), false)
  assert.deepEqual(isAdminOrSelf(editorReq), { id: { equals: 'ed-1' } })
  assert.equal(isAdminOrSelf(adminReq), true)
})

test('TOTP 2FA helper encrypts secret cleanly and verifies live authenticator tokens', async () => {
  const secret = createTotpSecret()
  const encrypted = encryptTotpSecret(secret)
  const decrypted = decryptTotpSecret(encrypted)
  assert.equal(decrypted, secret)

  const token = await generate({ secret })
  assert.equal(verifyTotpToken(token, decrypted), true)
  assert.equal(verifyTotpToken('000000', decrypted), false)
})

test('Live Payload Local API integration test against cashbackcreditcard_dev (skipped until DATABASE_URL & PAYLOAD_SECRET set)', async (t) => {
  const dbUrl = process.env.DATABASE_URL || ''
  const secret = process.env.PAYLOAD_SECRET || ''
  if (!dbUrl || !secret) {
    t.skip('DATABASE_URL and PAYLOAD_SECRET not yet configured in .env')
    return
  }
  assert.equal(
    parseDatabaseNameFromUrl(dbUrl),
    'cashbackcreditcard_dev',
    'Integration tests must only target cashbackcreditcard_dev'
  )

  const [{ getPayload }, configModule] = await Promise.all([
    import('payload'),
    import('../src/payload.config'),
  ])
  const payload = await getPayload({ config: configModule.default })

  const testSlug = `test-publish-rule-${Date.now()}`
  await assert.rejects(
    () =>
      payload.create({
        collection: 'cards',
        data: {
          name: 'Test Card Missing Source',
          slug: testSlug,
          bankName: 'Test Bank',
          headlineBenefit: '5% Cashback',
          summary: 'Test summary',
          verificationStatus: 'UNVERIFIED',
          status: 'published',
        },
      }),
    /Cannot publish card/
  )
})
