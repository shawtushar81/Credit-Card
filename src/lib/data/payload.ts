import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { CardSummaryData } from '@/components/cards/CardProductTile'

export interface PublicOffer {
  id: string
  bankName: string
  title: string
  description: string
  conditions?: string | null
  officialSourceUrl: string
  startsAt: string
  endsAt: string
  lastCheckedAt: string
  status: string
}

export interface PublicGuide {
  id: string
  slug: string
  title: string
  category: string
  summary: string
  lastCheckedAt: string
}

export const BRIEF_CATEGORIES = [
  { slug: 'cashback', name: 'Cashback Cards', description: 'Direct statement or wallet cashback on everyday spends.' },
  { slug: 'lifetime-free', name: 'Lifetime Free Cards', description: 'Cards with ₹0 joining and ₹0 annual renewal fee.' },
  { slug: 'shopping', name: 'Shopping Cards', description: 'Higher rates on online retail and marketplaces.' },
  { slug: 'travel', name: 'Travel Cards', description: 'Cards built for flights, hotels, and airport lounge benefits.' },
  { slug: 'fuel', name: 'Fuel Cards', description: 'Co-branded fuel savings and surcharge waiver cards.' },
  { slug: 'dining', name: 'Dining Cards', description: 'Savings on food delivery, dining, and quick commerce.' },
  { slug: 'premium', name: 'Premium Cards', description: 'Higher-tier cards with concierge and travel privileges.' },
  { slug: 'beginner', name: 'Beginner Cards', description: 'Transparent starter cards with low or zero fixed fees.' },
]

function isConfiguredForDb(): boolean {
  const url = process.env.DATABASE_URL?.trim() || ''
  const secret = process.env.PAYLOAD_SECRET?.trim() || ''
  return Boolean(url && !url.includes('<db_password>') && secret)
}

export async function getPublishedHomeData(): Promise<{
  dbConnected: boolean
  cards: CardSummaryData[]
  offers: PublicOffer[]
  guides: PublicGuide[]
  visibleCategories: typeof BRIEF_CATEGORIES
}> {
  if (!isConfiguredForDb()) {
    return {
      dbConnected: false,
      cards: [],
      offers: [],
      guides: [],
      visibleCategories: [],
    }
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const todayIso = new Date().toISOString().slice(0, 10)

    const [cardsRes, offersRes, guidesRes] = await Promise.all([
      payload.find({
        collection: 'cards',
        overrideAccess: false,
        where: {
          status: { equals: 'published' },
        },
        limit: 12,
        sort: 'name',
      }),
      payload.find({
        collection: 'offers',
        overrideAccess: false,
        where: {
          and: [{ status: { equals: 'published' } }, { endsAt: { greater_than_equal: todayIso } }],
        },
        limit: 6,
        sort: 'endsAt',
      }),
      payload.find({
        collection: 'guides',
        overrideAccess: false,
        where: {
          status: { equals: 'published' },
        },
        limit: 6,
        sort: '-lastCheckedAt',
      }),
    ])

    const cards = (cardsRes.docs || []) as unknown as CardSummaryData[]
    const activeCatSlugs = new Set(cards.flatMap((c) => c.categories || []))
    const visibleCategories = BRIEF_CATEGORIES.filter((cat) => activeCatSlugs.has(cat.slug))

    return {
      dbConnected: true,
      cards,
      offers: (offersRes.docs || []) as unknown as PublicOffer[],
      guides: (guidesRes.docs || []) as unknown as PublicGuide[],
      visibleCategories,
    }
  } catch {
    return {
      dbConnected: false,
      cards: [],
      offers: [],
      guides: [],
      visibleCategories: [],
    }
  }
}

export async function searchPublishedContent(rawQuery: string): Promise<{
  dbConnected: boolean
  query: string
  cards: CardSummaryData[]
  guides: PublicGuide[]
}> {
  const query = rawQuery.trim().slice(0, 80)
  if (!isConfiguredForDb() || query.length < 2) {
    return { dbConnected: isConfiguredForDb(), query, cards: [], guides: [] }
  }

  try {
    const payload = await getPayload({ config: configPromise })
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
      dbConnected: true,
      query,
      cards: (cardsRes.docs || []) as unknown as CardSummaryData[],
      guides: (guidesRes.docs || []) as unknown as PublicGuide[],
    }
  } catch {
    return { dbConnected: false, query, cards: [], guides: [] }
  }
}
