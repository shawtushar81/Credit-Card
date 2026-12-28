import fs from 'fs'
import path from 'path'
import vm from 'vm'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { validateDatabaseUrlForEnv } from '../src/lib/validation'

interface LegacyJsCard {
  id: string
  name: string
  bank: string
  categories?: string[]
  headlineRate: string
  secondaryRate: string
  monthlyCapText: string
  annualFee: number
  waiverSpend: number
  bestFor: string
  affiliateUrl: string
}

const CATEGORY_MAP: Record<string, string> = {
  'Online Shopping': 'shopping',
  'Food & Bills': 'dining',
  'UPI Cashback': 'cashback',
  'Lifetime Free': 'lifetime-free',
}

function extractCardsFromLegacyJs(): LegacyJsCard[] {
  const legacyCandidate = path.resolve(process.cwd(), 'legacy/js/app.js')
  const jsPath = fs.existsSync(legacyCandidate) ? legacyCandidate : path.resolve(process.cwd(), 'js/app.js')
  const source = fs.readFileSync(jsPath, 'utf8')
  const start = source.indexOf('const CARDS = [')
  const end = source.indexOf('const GUIDES = [')
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Could not locate CARDS array inside legacy js/app.js')
  }

  const snippet = source.slice(start, end) + '\n;CARDS;'
  const cards = vm.runInNewContext(snippet, {})
  if (!Array.isArray(cards) || cards.length !== 5) {
    throw new Error(`Expected 5 cards in legacy js/app.js, found ${Array.isArray(cards) ? cards.length : 'non-array'}`)
  }
  return cards
}

/**
 * Maps each legacy card as UNVERIFIED draft while omitting every field marked MISMATCH or UNVERIFIED
 * in docs/card-verification.md (leaving unverified/wrong values empty/null instead of copying them).
 */
function buildDraftPayload(item: LegacyJsCard) {
  const mappedCats = Array.from(
    new Set(['cashback', ...(item.categories || []).map((c) => CATEGORY_MAP[c]).filter(Boolean)])
  ) as ('cashback' | 'lifetime-free' | 'shopping' | 'dining')[]

  const base = {
    name: item.name,
    slug: item.id,
    bankName: item.bank,
    categories: mappedCats,
    headlineBenefit: item.headlineRate,
    summary: `${item.bestFor}. Imported as UNVERIFIED draft pending official MITC/KFS sign-off.`,
    verificationStatus: 'UNVERIFIED' as const,
    status: 'draft' as const,
  }

  switch (item.id) {
    case 'sbi-cashback':
      // Joining fee omitted (was "Not shown separately"); offline 0% calc is MISMATCH; Good CIBIL 750+ is UNVERIFIED.
      return {
        ...base,
        annualFee: { amountInr: 999, gstPercent: 18 },
        waivers: [{ appliesTo: 'renewal' as const, spendInr: 200000, periodDays: 365 }],
        cashbackRules: [
          {
            label: 'Online Spends (5%)',
            ratePercent: 5,
            channel: 'online' as const,
            capType: 'fixedInr' as const,
            capValue: 2000,
            capPeriod: 'statement' as const,
          },
        ],
        officialProductUrl: item.affiliateUrl,
      }

    case 'hdfc-swiggy-blck':
      // Legacy ₹2,00,000 waiver is MISMATCH; Age 21–65 is UNVERIFIED; incomplete exclusions are MISMATCH -> all omitted.
      return {
        ...base,
        joiningFee: { amountInr: 1000, gstPercent: 18 },
        annualFee: { amountInr: 1000, gstPercent: 18 },
        cashbackRules: [
          {
            label: 'Swiggy App Spends',
            ratePercent: 10,
            channel: 'app' as const,
            minTxnInr: 249,
            capType: 'fixedInr' as const,
            capValue: 1500,
            capPeriod: 'statement' as const,
          },
          {
            label: 'Online Spends',
            ratePercent: 5,
            channel: 'online' as const,
            capType: 'fixedInr' as const,
            capValue: 1500,
            capPeriod: 'statement' as const,
          },
        ],
        officialProductUrl: item.affiliateUrl,
      }

    case 'axis-airtel':
      // Legacy blended 15% / ₹500 utility cap and incomplete exclusions are MISMATCH -> omitted.
      return {
        ...base,
        joiningFee: { amountInr: 500, gstPercent: 18 },
        annualFee: { amountInr: 500, gstPercent: 18 },
        waivers: [{ appliesTo: 'renewal' as const, spendInr: 200000, periodDays: 365 }],
        cashbackRules: [
          {
            label: 'Airtel Bills via Airtel Thanks',
            ratePercent: 25,
            channel: 'app' as const,
          },
          {
            label: 'Preferred Partners (Zomato / Blinkit / District)',
            ratePercent: 10,
            channel: 'online' as const,
            minTxnInr: 499,
            capType: 'fixedInr' as const,
            capValue: 200,
            capPeriod: 'calendarMonth' as const,
          },
        ],
        officialProductUrl: item.affiliateUrl,
      }

    case 'icici-amazon':
      // Missing 2% tier and Oct 2025 exclusions are MISMATCH -> partial rules & exclusions omitted.
      return {
        ...base,
        joiningFee: { amountInr: 0, gstPercent: 0 },
        annualFee: { amountInr: 0, gstPercent: 0 },
        eligibility: { minMonthlyIncomeInr: 30000, inviteOnly: true },
        officialProductUrl: item.affiliateUrl,
      }

    case 'kiwi-rupay':
      // Paisabazaar aggregator URL, bank MITC fees (UNVERIFIED), linear 1.5% rate, and exclusions (MISMATCH) are omitted.
      return {
        ...base,
        network: ['rupay' as const],
      }

    default:
      return base
  }
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL?.trim() || ''
  const payloadSecret = process.env.PAYLOAD_SECRET?.trim() || ''
  if (!databaseUrl || !payloadSecret) {
    throw new Error('DATABASE_URL and PAYLOAD_SECRET must be set in .env before running import.')
  }

  const dbName = validateDatabaseUrlForEnv(databaseUrl, 'development')
  const payload = await getPayload({ config: configPromise })

  // Part 3 Rule 6: Check if dev database already has records before writing anything
  const existingCount = await payload.count({ collection: 'cards' })
  if (existingCount.totalDocs > 0) {
    console.log(
      `ABORTED: "${dbName}" already contains ${existingCount.totalDocs} card record(s). Confirm with owner before modifying existing records.`
    )
    process.exit(0)
  }

  const legacyCards = extractCardsFromLegacyJs()
  for (const item of legacyCards) {
    await payload.create({
      collection: 'cards',
      data: buildDraftPayload(item),
    })
    console.log(`Imported UNVERIFIED draft: ${item.id}`)
  }

  console.log(`Successfully imported ${legacyCards.length} UNVERIFIED drafts into "${dbName}".`)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
