import { cache } from 'react'
import configPromise from '@payload-config'
import { getPayload, type Payload } from 'payload'
import type { CardSummaryData } from '@/components/cards/CardProductTile'
import { CARD_CATEGORIES, type CardCategory } from '@/lib/constants'
import type { FeeSummaryInput } from '@/lib/format'

export { CARD_CATEGORIES }
export type { CardCategory }

export type DbStatus = 'ok' | 'unconfigured' | 'error'

export interface CardWaiver {
  appliesTo: 'joining' | 'renewal'
  spendInr?: number | null
  periodDays?: number | null
  excludedSpends?: string | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardCashbackRule {
  label: string
  ratePercent?: number | null
  channel?: string | null
  merchants?: string | null
  mccCodes?: string | null
  condition?: string | null
  minTxnInr?: number | null
  earnStepInr?: number | null
  capType?: string | null
  capValue?: number | null
  capGroup?: string | null
  capPeriod?: string | null
  isBaseRate?: boolean | null
  effectiveFrom?: string | null
  effectiveTo?: string | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardExclusion {
  label: string
  mccCodes?: string[] | null
  effectiveFrom?: string | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardCharge {
  label: string
  ratePercent?: number | null
  flatInr?: number | null
  thresholdInr?: number | null
  gstPercent?: number | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardEligibility {
  minAge?: number | null
  maxAge?: number | null
  minMonthlyIncomeInr?: number | null
  inviteOnly?: boolean | null
  notes?: string | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardOtherFact {
  label: string
  value: string
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface FullCardData extends CardSummaryData {
  id: string
  network?: string[] | null
  joiningFee?: FeeSummaryInput | null
  annualFee?: FeeSummaryInput | null
  waivers?: CardWaiver[] | null
  cashbackRules?: CardCashbackRule[] | null
  exclusions?: CardExclusion[] | null
  charges?: CardCharge[] | null
  eligibility?: CardEligibility | null
  otherFacts?: CardOtherFact[] | null
  officialProductUrl?: string | null
  officialMitcUrl?: string | null
  seo?: {
    title?: string | null
    description?: string | null
    canonicalUrl?: string | null
  } | null
}

export interface PublicGuide {
  id: string
  slug: string
  title: string
  category: string
  summary: string
  sections?: Array<{ heading: string; body: string }> | null
  officialSources?: Array<{ label: string; url: string }> | null
  relatedCards?: Array<CardSummaryData | string> | null
  lastCheckedAt: string
  seo?: {
    title?: string | null
    description?: string | null
    canonicalUrl?: string | null
  } | null
}

export function isConfiguredForDb(): boolean {
  const url = process.env.DATABASE_URL?.trim() || ''
  const secret = process.env.PAYLOAD_SECRET?.trim() || ''
  return Boolean(url && !url.includes('<db_password>') && secret)
}

function getVisibleCategories(cards: Array<{ categories?: string[] | null }>): CardCategory[] {
  const activeCatSlugs = new Set(cards.flatMap((c) => c.categories || []))
  return CARD_CATEGORIES.filter((cat) => activeCatSlugs.has(cat.slug))
}

async function runQuery<T>(
  context: string,
  fn: (payload: Payload) => Promise<T>,
  fallback: T
): Promise<{ dbStatus: DbStatus } & T> {
  if (!isConfiguredForDb()) {
    return { dbStatus: 'unconfigured', ...fallback }
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const result = await fn(payload)
    return { dbStatus: 'ok', ...result }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`[DB Error] ${context}: ${msg}`)
    return { dbStatus: 'error', ...fallback }
  }
}

export function getPublishedHomeData(): Promise<{
  dbStatus: DbStatus
  cards: CardSummaryData[]
  guides: PublicGuide[]
  visibleCategories: CardCategory[]
}> {
  return runQuery(
    'getPublishedHomeData',
    async (payload) => {
      const [cardsRes, guidesRes] = await Promise.all([
        payload.find({
          collection: 'cards',
          overrideAccess: false,
          where: { status: { equals: 'published' } },
          limit: 12,
          sort: 'name',
        }),
        payload.find({
          collection: 'guides',
          overrideAccess: false,
          where: { status: { equals: 'published' } },
          limit: 6,
          sort: '-lastCheckedAt',
        }),
      ])

      const cards = (cardsRes.docs || []) as unknown as CardSummaryData[]
      return {
        cards,
        guides: (guidesRes.docs || []) as unknown as PublicGuide[],
        visibleCategories: getVisibleCategories(cards),
      }
    },
    { cards: [], guides: [], visibleCategories: [] }
  )
}

export function getPublishedCardsList(categorySlug?: string): Promise<{
  dbStatus: DbStatus
  cards: CardSummaryData[]
  visibleCategories: CardCategory[]
  activeCategory: string
}> {
  const activeCategory = categorySlug?.trim() || ''

  return runQuery(
    'getPublishedCardsList',
    async (payload) => {
      const cardsQuery = payload.find({
        collection: 'cards',
        overrideAccess: false,
        where: activeCategory
          ? {
              and: [
                { status: { equals: 'published' } },
                { categories: { contains: activeCategory } },
              ],
            }
          : { status: { equals: 'published' } },
        limit: 100,
        sort: 'name',
      })

      if (!activeCategory) {
        const res = await cardsQuery
        const cards = (res.docs || []) as unknown as CardSummaryData[]
        return {
          cards,
          visibleCategories: getVisibleCategories(cards),
          activeCategory,
        }
      }

      const [filteredRes, categoriesRes] = await Promise.all([
        cardsQuery,
        payload.find({
          collection: 'cards',
          overrideAccess: false,
          where: { status: { equals: 'published' } },
          select: { categories: true },
          limit: 500,
        }),
      ])

      return {
        cards: (filteredRes.docs || []) as unknown as CardSummaryData[],
        visibleCategories: getVisibleCategories(
          (categoriesRes.docs || []) as unknown as Array<{ categories?: string[] | null }>
        ),
        activeCategory,
      }
    },
    { cards: [], visibleCategories: [], activeCategory }
  )
}

export const getPublishedCardBySlug = cache((slug: string): Promise<{
  dbStatus: DbStatus
  card: FullCardData | null
}> =>
  runQuery(
    `getPublishedCardBySlug(${slug})`,
    async (payload) => {
      const res = await payload.find({
        collection: 'cards',
        overrideAccess: false,
        where: {
          and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }],
        },
        limit: 1,
      })

      return {
        card: (res.docs?.[0] || null) as unknown as FullCardData | null,
      }
    },
    { card: null }
  )
)

export function getPublishedGuidesList(): Promise<{
  dbStatus: DbStatus
  guides: PublicGuide[]
}> {
  return runQuery(
    'getPublishedGuidesList',
    async (payload) => {
      const res = await payload.find({
        collection: 'guides',
        overrideAccess: false,
        where: { status: { equals: 'published' } },
        limit: 100,
        sort: '-lastCheckedAt',
      })

      return {
        guides: (res.docs || []) as unknown as PublicGuide[],
      }
    },
    { guides: [] }
  )
}

export const getPublishedGuideBySlug = cache((slug: string): Promise<{
  dbStatus: DbStatus
  guide: PublicGuide | null
}> =>
  runQuery(
    `getPublishedGuideBySlug(${slug})`,
    async (payload) => {
      const res = await payload.find({
        collection: 'guides',
        overrideAccess: false,
        depth: 1,
        where: {
          and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }],
        },
        limit: 1,
      })

      return {
        guide: (res.docs?.[0] || null) as unknown as PublicGuide | null,
      }
    },
    { guide: null }
  )
)

export function getSitemapEntries(): Promise<{
  dbStatus: DbStatus
  cards: Array<{ slug: string; lastCheckedAt?: string | null }>
  guides: Array<{ slug: string; lastCheckedAt?: string | null }>
}> {
  return runQuery(
    'getSitemapEntries',
    async (payload) => {
      const [cardsRes, guidesRes] = await Promise.all([
        payload.find({
          collection: 'cards',
          overrideAccess: false,
          where: { status: { equals: 'published' } },
          select: { slug: true, lastCheckedAt: true },
          limit: 1000,
        }),
        payload.find({
          collection: 'guides',
          overrideAccess: false,
          where: { status: { equals: 'published' } },
          select: { slug: true, lastCheckedAt: true },
          limit: 1000,
        }),
      ])

      return {
        cards: (cardsRes.docs || []) as unknown as Array<{ slug: string; lastCheckedAt?: string | null }>,
        guides: (guidesRes.docs || []) as unknown as Array<{ slug: string; lastCheckedAt?: string | null }>,
      }
    },
    { cards: [], guides: [] }
  )
}

export async function searchPublishedContent(rawQuery: string): Promise<{
  dbStatus: DbStatus
  query: string
  cards: CardSummaryData[]
  guides: PublicGuide[]
}> {
  const query = rawQuery.trim().slice(0, 80)
  if (query.length < 2) {
    return {
      dbStatus: isConfiguredForDb() ? 'ok' : 'unconfigured',
      query,
      cards: [],
      guides: [],
    }
  }

  return runQuery(
    'searchPublishedContent',
    async (payload) => {
      const [cardsRes, guidesRes] = await Promise.all([
        payload.find({
          collection: 'cards',
          overrideAccess: false,
          where: {
            and: [
              { status: { equals: 'published' } },
              {
                or: [
                  { name: { like: query } },
                  { bankName: { like: query } },
                  { headlineBenefit: { like: query } },
                  { summary: { like: query } },
                ],
              },
            ],
          },
          limit: 20,
        }),
        payload.find({
          collection: 'guides',
          overrideAccess: false,
          where: {
            and: [
              { status: { equals: 'published' } },
              {
                or: [
                  { title: { like: query } },
                  { category: { like: query } },
                  { summary: { like: query } },
                ],
              },
            ],
          },
          limit: 20,
        }),
      ])

      return {
        query,
        cards: (cardsRes.docs || []) as unknown as CardSummaryData[],
        guides: (guidesRes.docs || []) as unknown as PublicGuide[],
      }
    },
    { query, cards: [], guides: [] }
  )
}

/**
 * Resolves outbound /go/[slug] URL strictly server-side from a published card's
 * saved affiliateUrl (or fallback officialProductUrl).
 */
export function resolveGoCardUrl(slug: string): Promise<{
  dbStatus: DbStatus
  destinationUrl: string | null
}> {
  return runQuery(
    `resolveGoCardUrl(${slug})`,
    async (payload) => {
      const res = await payload.find({
        collection: 'cards',
        overrideAccess: true, // Server-side only so affiliateUrl can be read safely
        where: {
          and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }],
        },
        select: {
          affiliateUrl: true,
          officialProductUrl: true,
        },
        limit: 1,
      })

      const doc = res.docs?.[0] as { affiliateUrl?: string | null; officialProductUrl?: string | null } | undefined
      if (!doc) return { destinationUrl: null }

      const candidate = doc.affiliateUrl?.trim() || doc.officialProductUrl?.trim() || ''
      return { destinationUrl: candidate || null }
    },
    { destinationUrl: null }
  )
}
