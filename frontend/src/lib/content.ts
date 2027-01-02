import { ALL_CARDS } from '@content/cards'
import { loadGuideFiles } from '@content/guides'
import { ALL_OFFERS } from '@content/offers/offers'
import { resolveGuidePillarSlug } from '@/data/guidePillars'
import { CARD_CATEGORIES, type CardCategory } from '@/data/site'
import type { CreditCard, Guide, GuidePillarSlug, CardOffer } from '@/types'
import { validateCardCanPublish, validateGuideCanPublish } from '@/lib/validation'

/**
 * Returns only cards that are explicitly marked `published` AND pass official-source verification.
 * Draft/unverified cards are never exposed on public pages.
 */
export function getPublishedCards(): CreditCard[] {
  return ALL_CARDS.filter((card) => {
    if (card.status !== 'published') return false
    const check = validateCardCanPublish({
      name: card.name,
      slug: card.slug,
      bank: card.bank,
      status: card.status,
      verificationStatus: card.verificationStatus,
      lastVerifiedAt: card.lastVerifiedAt,
      officialUrl: card.officialUrl,
      officialMitcUrl: card.officialMitcUrl,
      affiliateUrl: card.affiliateUrl,
      joiningFee: card.joiningFee,
      annualFee: card.annualFee,
      waivers: card.waivers as unknown as Array<Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }>,
      cashbackRules: card.cashbackRules as unknown as Array<Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }>,
      exclusions: card.exclusions as unknown as Array<Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }>,
      charges: card.charges as unknown as Array<Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }>,
      eligibility: card.eligibility as unknown as (Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }) | null,
      otherFacts: card.otherFacts as unknown as Array<Record<string, unknown> & { sourceUrl?: string; lastCheckedAt?: string }>,
    })
    return check.valid
  })
}

export function getPublishedCardBySlug(slug: string): CreditCard | null {
  return getPublishedCards().find((card) => card.slug === slug) || null
}

export function getVisibleCategories(cards: readonly CreditCard[] = getPublishedCards()): CardCategory[] {
  const activeSlugs = new Set(cards.flatMap((c) => c.categories))
  return CARD_CATEGORIES.filter((cat) => activeSlugs.has(cat.slug))
}

export function getUniqueBanks(cards: readonly CreditCard[] = getPublishedCards()): string[] {
  return Array.from(new Set(cards.map((c) => c.bank))).sort((a, b) => a.localeCompare(b))
}

/**
 * Returns only guides explicitly marked `published` with valid official sources and lastVerifiedAt.
 */
export function getPublishedGuides(): Guide[] {
  return loadGuideFiles()
    .filter((guide) => {
      if (guide.status !== 'published') return false
      return validateGuideCanPublish(guide).valid
    })
    .sort((a, b) => (b.updatedAt || b.publishedAt).localeCompare(a.updatedAt || a.publishedAt))
}

export function getPublishedGuideBySlug(slug: string): Guide | null {
  return getPublishedGuides().find((g) => g.slug === slug) || null
}

export interface GuideSummary {
  slug: string
  title: string
  description: string
  category: string
  pillar: GuidePillarSlug
  publishedAt: string
  updatedAt: string
  lastVerifiedAt: string
  author: string
  coverImage?: string
  coverImageAlt?: string
  featured?: boolean
  popular?: boolean
  tags?: string[]
  readingTimeMinutes: number
}

export function toGuideSummary(guide: Guide): GuideSummary {
  return {
    slug: guide.slug,
    title: guide.title,
    description: guide.description,
    category: guide.category,
    pillar: resolveGuidePillarSlug(guide),
    publishedAt: guide.publishedAt,
    updatedAt: guide.updatedAt,
    lastVerifiedAt: guide.lastVerifiedAt,
    author: guide.author,
    coverImage: guide.coverImage,
    coverImageAlt: guide.coverImageAlt,
    featured: guide.featured,
    popular: guide.popular,
    tags: guide.tags,
    readingTimeMinutes: guide.readingTimeMinutes,
  }
}

export function getPublishedGuidesByPillar(pillar: GuidePillarSlug): Guide[] {
  return getPublishedGuides().filter((g) => resolveGuidePillarSlug(g) === pillar)
}

export function getPublishedGuidesForCard(cardSlug: string, limit = 4): GuideSummary[] {
  return getPublishedGuides()
    .filter((g) => (g.relatedCardSlugs || []).includes(cardSlug))
    .slice(0, limit)
    .map(toGuideSummary)
}

export function getRelatedGuides(guide: Guide, limit = 3): GuideSummary[] {
  const all = getPublishedGuides().filter((g) => g.slug !== guide.slug)
  const explicitSlugs = new Set(guide.relatedGuideSlugs || [])
  const explicit = all.filter((g) => explicitSlugs.has(g.slug))
  const byCategory = all.filter((g) => !explicitSlugs.has(g.slug) && g.category === guide.category)
  const others = all.filter((g) => !explicitSlugs.has(g.slug) && g.category !== guide.category)
  return [...explicit, ...byCategory, ...others].slice(0, limit).map(toGuideSummary)
}

/**
 * Returns only published offers whose expiry date has not passed.
 * Expired offers are automatically excluded.
 */
export function getActiveOffers(referenceDate: Date = new Date()): CardOffer[] {
  const todayIso = referenceDate.toISOString().slice(0, 10)
  return ALL_OFFERS.filter((offer) => {
    if (offer.status !== 'published') return false
    if (!offer.expiresAt) return false
    return offer.expiresAt >= todayIso
  }).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt))
}
