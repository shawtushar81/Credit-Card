import fs from 'fs'
import path from 'path'
import vm from 'vm'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { parseDatabaseNameFromUrl } from '../src/lib/validation'

interface LegacyJsCard {
  id: string
  name: string
  bank: string
  categories?: string[]
  headlineRate: string
  secondaryRate: string
  monthlyCapText: string
  annualFee: number
  annualFeeGst: number
  waiverSpend: number
  isLtf: boolean
  bestFor: string
  eligibility: string
  pros: string[]
  exclusions: string
  affiliateUrl: string
}

const CATEGORY_MAP: Record<string, string> = {
  'Online Shopping': 'shopping',
  'Food & Bills': 'dining',
  'UPI Cashback': 'cashback',
  'Lifetime Free': 'lifetime-free',
}

function extractCardsFromLegacyJs(): LegacyJsCard[] {
  const jsPath = path.resolve(process.cwd(), 'js/app.js')
  const source = fs.readFileSync(jsPath, 'utf8')
  const start = source.indexOf('const CARDS = [')
  const end = source.indexOf('const GUIDES = [')
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Could not locate CARDS array inside js/app.js')
  }

  const snippet = source.slice(start, end) + '\n;CARDS;'
  const sandbox = {}
  const cards = vm.runInNewContext(snippet, sandbox)
  if (!Array.isArray(cards) || cards.length !== 5) {
    throw new Error(`Expected 5 cards in js/app.js, found ${Array.isArray(cards) ? cards.length : 'non-array'}`)
  }
  return cards
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL || ''
  const payloadSecret = process.env.PAYLOAD_SECRET || ''
  const dbName = parseDatabaseNameFromUrl(databaseUrl)

  if (!databaseUrl || !payloadSecret) {
    throw new Error('DATABASE_URL and PAYLOAD_SECRET must be set in .env before running import.')
  }
  if (dbName !== 'cashbackcreditcard_dev') {
    throw new Error(`Safety check blocked import: DATABASE_URL points to "${dbName}", expected "cashbackcreditcard_dev".`)
  }

  const legacyCards = extractCardsFromLegacyJs()
  const payload = await getPayload({ config: configPromise })

  for (const item of legacyCards) {
    const mappedCats = Array.from(
      new Set(['cashback', ...(item.categories || []).map((c) => CATEGORY_MAP[c]).filter(Boolean)])
    )

    const existing = await payload.find({
      collection: 'cards',
      where: { slug: { equals: item.id } },
      limit: 1,
    })

    const docData = {
      name: item.name,
      slug: item.id,
      bankName: item.bank,
      categories: mappedCats as ('cashback' | 'lifetime-free' | 'shopping' | 'dining')[],
      joiningFeeInr: item.annualFee || 0,
      annualFeeInr: item.annualFee || 0,
      waiverSpendInr: item.waiverSpend || 0,
      feeWaiverRule: item.waiverSpend ? `Legacy note (UNVERIFIED): Waived on ₹${item.waiverSpend.toLocaleString('en-IN')} spend` : 'Not available',
      headlineBenefit: item.headlineRate,
      summary: `${item.bestFor}. Imported from js/app.js as UNVERIFIED draft.`,
      benefits: [
        {
          title: item.headlineRate,
          rate: item.secondaryRate || item.headlineRate,
          monthlyCap: item.monthlyCapText || 'Not available',
          notes: item.pros.join(' | '),
        },
      ],
      comparisonAttributes: {
        eligibility: item.eligibility || 'Not available',
        importantExclusions: item.exclusions || 'Not available',
      },
      officialProductUrl: item.affiliateUrl?.startsWith('https://') ? item.affiliateUrl : '',
      verifiedFacts: [
        {
          label: 'Headline Rate (Legacy Import)',
          value: item.headlineRate,
          sourceUrl: '',
          lastCheckedAt: '',
        },
      ],
      lastCheckedAt: '',
      verificationStatus: 'UNVERIFIED' as const,
      status: 'draft' as const,
    }

    if (existing.docs.length > 0) {
      await payload.update({
        collection: 'cards',
        id: existing.docs[0].id,
        data: docData,
      })
      console.log(`Updated UNVERIFIED draft: ${item.id}`)
    } else {
      await payload.create({
        collection: 'cards',
        data: docData,
      })
      console.log(`Imported UNVERIFIED draft: ${item.id}`)
    }
  }

  console.log(`Successfully imported ${legacyCards.length} cards from js/app.js into "${dbName}" as UNVERIFIED drafts.`)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
