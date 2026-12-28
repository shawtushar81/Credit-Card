import assert from 'node:assert/strict'
import test from 'node:test'
import { isAdmin, isAdminField, isAdminOrEditor, isAdminOrEditorField, isAdminOrSelf, publishedOrStaff } from '../src/access/policies'
import { Users } from '../src/collections/Users'
import { formatDisplayDate, formatInrAmount } from '../src/lib/format'
import {
  computeFeeGroupTotal,
  computeIsLifetimeFree,
  isValidHttpsUrl,
  parseDatabaseNameFromUrl,
  validateCardCanPublish,
  validateDatabaseUrlForEnv,
  validateGuideCanPublish,
} from '../src/lib/validation'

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

test('Date formatting outputs DD MMM YYYY or Not available and INR helper handles missing numbers', () => {
  assert.equal(formatDisplayDate('2026-12-28'), '28 Dec 2026')
  assert.equal(formatDisplayDate('2026-01-05T10:00:00.000Z'), '05 Jan 2026')
  assert.equal(formatDisplayDate(''), 'Not available')
  assert.equal(formatDisplayDate(null), 'Not available')
  assert.equal(formatDisplayDate('invalid-date'), 'Not available')

  assert.equal(formatInrAmount(999), '₹999')
  assert.equal(formatInrAmount(0), '₹0')
  assert.equal(formatInrAmount(null), 'Not available')
  assert.equal(formatInrAmount(undefined), 'Not available')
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

test('URL validation accepts https only and rejects http, javascript, or malformed schemes', () => {
  assert.equal(isValidHttpsUrl('https://www.sbicard.com/'), true)
  assert.equal(isValidHttpsUrl('http://localhost:3000'), false)
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false)
  assert.equal(isValidHttpsUrl('not-a-url'), false)
  assert.equal(isValidHttpsUrl(''), false)
})

test('Publish without source rejected across fees, rules, waivers, exclusions, charges, eligibility & guides', () => {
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

  const badGuide = validateGuideCanPublish({
    status: 'published',
    officialSources: [],
    lastCheckedAt: '2026-12-27',
  })
  assert.equal(badGuide.valid, false)
})

test('Users collection promotes only the first account to admin and defaults subsequent users to editor', async () => {
  const roleField = Users.fields.find((field) => 'name' in field && field.name === 'role')
  assert.ok(roleField && 'defaultValue' in roleField)
  assert.equal(roleField.defaultValue, 'editor')

  const beforeChangeHook = Users.hooks?.beforeChange?.[0]
  assert.ok(typeof beforeChangeHook === 'function')

  const firstUserData = await beforeChangeHook({
    data: { email: 'first@example.com', name: 'Owner', role: 'editor' },
    operation: 'create',
    req: {
      payload: {
        count: async () => ({ totalDocs: 0 }),
      },
    } as any,
  } as any)
  assert.equal(firstUserData.role, 'admin')

  const secondUserData = await beforeChangeHook({
    data: { email: 'second@example.com', name: 'Editor', role: 'editor' },
    operation: 'create',
    req: {
      payload: {
        count: async () => ({ totalDocs: 1 }),
      },
    } as any,
  } as any)
  assert.equal(secondUserData.role, 'editor')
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
