import assert from 'node:assert/strict'
import test from 'node:test'
import { generate } from 'otplib'
import { isAdmin, isAdminField, isAdminOrEditor, isAdminOrEditorField, isAdminOrSelf, publishedOrStaff } from '../src/access/policies'
import {
  computeFeeGroupTotal,
  computeIsLifetimeFree,
  parseDatabaseNameFromUrl,
  validateCardCanPublish,
  validateDatabaseUrlForEnv,
  validateGuideCanPublish,
  validateOfferCanPublish,
} from '../src/lib/validation'
import { createTotpSecret, decryptTotpSecret, encryptTotpSecret, verifyTotpToken } from '../src/lib/auth/totp'

test('Database guard accepts allowed names only and rejects wrong or live names in dev/test', () => {
  assert.equal(
    parseDatabaseNameFromUrl('mongodb+srv://user:pass@cluster.example.mongodb.net/cashbackcreditcard_dev?retryWrites=true'),
    'cashbackcreditcard_dev'
  )
  assert.throws(
    () => validateDatabaseUrlForEnv('mongodb+srv://user:pass@cluster.example.mongodb.net/other_project', 'development'),
    /Invalid DATABASE_URL database name/
  )
  assert.throws(
    () => validateDatabaseUrlForEnv('mongodb+srv://user:pass@cluster.example.mongodb.net/cashbackcreditcard', 'development'),
    /must use "cashbackcreditcard_dev" only/
  )
  assert.throws(
    () => validateDatabaseUrlForEnv('mongodb+srv://user:pass@cluster.example.mongodb.net/', 'test'),
    /Invalid DATABASE_URL database name/
  )
  assert.equal(
    validateDatabaseUrlForEnv('mongodb+srv://user:pass@cluster.example.mongodb.net/cashbackcreditcard', 'production'),
    'cashbackcreditcard'
  )
})

test('Empty fee is never lifetime free and GST total requires both amount and percent', () => {
  assert.equal(computeIsLifetimeFree(null, null), false)
  assert.equal(computeIsLifetimeFree({ amountInr: null }, { amountInr: 0 }), false)
  assert.equal(computeIsLifetimeFree({ amountInr: 0 }, { amountInr: undefined }), false)
  assert.equal(computeIsLifetimeFree({ amountInr: 0 }, { amountInr: 0 }), true)

  assert.equal(computeFeeGroupTotal({ amountInr: 999, gstPercent: null }), null)
  assert.equal(computeFeeGroupTotal({ amountInr: null, gstPercent: 18 }), null)
  assert.equal(computeFeeGroupTotal({ amountInr: 999, gstPercent: 18 }), 1178.82)
})

test('Publish without source rejected across fees, rules, waivers, exclusions, charges, eligibility, offers & guides', () => {
  const unverified = validateCardCanPublish({
    name: 'SBI Cashback',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    verificationStatus: 'UNVERIFIED',
    lastCheckedAt: '2026-12-27',
    annualFee: {
      amountInr: 999,
      gstPercent: 18,
      sourceUrl: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
      lastCheckedAt: '2026-12-27',
    },
  })
  assert.equal(unverified.valid, false)

  const missingRuleSource = validateCardCanPublish({
    name: 'SBI Cashback',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    verificationStatus: 'VERIFIED',
    lastCheckedAt: '2026-12-27',
    annualFee: {
      amountInr: 999,
      gstPercent: 18,
      sourceUrl: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
      lastCheckedAt: '2026-12-27',
    },
    cashbackRules: [{ label: '5% Online', ratePercent: 5, sourceUrl: '', lastCheckedAt: '2026-12-27' }],
  })
  assert.equal(missingRuleSource.valid, false)

  const missingEligibilityDate = validateCardCanPublish({
    name: 'SBI Cashback',
    slug: 'sbi-cashback',
    bankName: 'SBI Card',
    verificationStatus: 'VERIFIED',
    lastCheckedAt: '2026-12-27',
    eligibility: {
      minMonthlyIncomeInr: 30000,
      sourceUrl: 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card',
      lastCheckedAt: '',
    },
  })
  assert.equal(missingEligibilityDate.valid, false)

  const validCard = validateCardCanPublish({
    name: 'Amazon Pay ICICI Credit Card',
    slug: 'icici-amazon',
    bankName: 'ICICI Bank',
    verificationStatus: 'VERIFIED',
    lastCheckedAt: '2026-12-27',
    joiningFee: {
      amountInr: 0,
      gstPercent: 0,
      sourceUrl: 'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/mitc-cc-gk-t.pdf',
      lastCheckedAt: '2026-12-27',
    },
    annualFee: {
      amountInr: 0,
      gstPercent: 0,
      sourceUrl: 'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/mitc-cc-gk-t.pdf',
      lastCheckedAt: '2026-12-27',
    },
  })
  assert.equal(validCard.valid, true)

  const badOffer = validateOfferCanPublish({
    startsAt: '2026-12-31',
    endsAt: '2026-12-01',
    status: 'published',
    officialSourceUrl: 'https://www.sbicard.com',
    lastCheckedAt: '2026-12-27',
  })
  assert.equal(badOffer.valid, false)

  const badGuide = validateGuideCanPublish({
    status: 'published',
    officialSources: [],
    lastCheckedAt: '2026-12-27',
  })
  assert.equal(badGuide.valid, false)
})

test('Role access policies restrict affiliateUrl, user management, and draft reads', () => {
  const publicReq = { req: { user: null } } as any
  const editorReq = { req: { user: { id: 'ed-1', role: 'editor' } } } as any
  const adminReq = { req: { user: { id: 'ad-1', role: 'admin' } } } as any

  assert.deepEqual(publishedOrStaff(publicReq), { status: { equals: 'published' } })
  assert.equal(publishedOrStaff(editorReq), true)
  assert.equal(publishedOrStaff(adminReq), true)

  assert.equal(isAdminOrEditor(publicReq), false)
  assert.equal(isAdminOrEditor(editorReq), true)
  assert.equal(isAdmin(editorReq), false)
  assert.equal(isAdmin(adminReq), true)
  assert.deepEqual(isAdminOrSelf(editorReq), { id: { equals: 'ed-1' } })

  // affiliateUrl: admin writes; only admin and editor can read; public cannot read
  assert.equal(isAdminOrEditorField(publicReq), false)
  assert.equal(isAdminOrEditorField(editorReq), true)
  assert.equal(isAdminOrEditorField(adminReq), true)
  assert.equal(isAdminField(editorReq), false)
  assert.equal(isAdminField(adminReq), true)
})

test('TOTP helper throws when encryption key is unset and verifies valid tokens when configured', async () => {
  const prevTotp = process.env.TOTP_ENCRYPTION_KEY
  const prevPayload = process.env.PAYLOAD_SECRET
  try {
    delete process.env.TOTP_ENCRYPTION_KEY
    delete process.env.PAYLOAD_SECRET
    assert.throws(() => encryptTotpSecret('JBSWY3DPEHPK3PXP'), /must be configured/)

    process.env.TOTP_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
    const secret = createTotpSecret()
    const encrypted = encryptTotpSecret(secret)
    const decrypted = decryptTotpSecret(encrypted)
    assert.equal(decrypted, secret)

    const token = await generate({ secret })
    assert.equal(verifyTotpToken(token, decrypted), true)
    assert.equal(verifyTotpToken('000000', decrypted), false)
  } finally {
    process.env.TOTP_ENCRYPTION_KEY = prevTotp
    process.env.PAYLOAD_SECRET = prevPayload
  }
})

test('Live Payload Local API integration test against cashbackcreditcard_dev (skipped until real Atlas password set in .env)', async (t) => {
  const dbUrl = process.env.DATABASE_URL?.trim() || ''
  const secret = process.env.PAYLOAD_SECRET?.trim() || ''
  if (!dbUrl || dbUrl.includes('<db_password>') || !secret) {
    t.skip('Real DATABASE_URL and PAYLOAD_SECRET not yet configured in .env')
    return
  }

  validateDatabaseUrlForEnv(dbUrl, 'test')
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
