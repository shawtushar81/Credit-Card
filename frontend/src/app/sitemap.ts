import type { MetadataRoute } from 'next'
import { GUIDE_PILLARS } from '@/data/guidePillars'
import { PUBLISHED_LANDING_PAGES } from '@/data/landingPages'
import { getSiteUrl } from '@/data/site'
import { FEATURED_COMPARE_PAIRS, getCanonicalPairSlug } from '@/lib/comparison'
import { getPublishedCards, getPublishedGuides, getPublishedGuidesByPillar } from '@/lib/content'

export const dynamic = 'force-static'

const STATIC_ROUTES: Array<{ path: string; changeFrequency: 'weekly' | 'monthly'; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/cards', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/best-credit-cards', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/compare', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/calculator', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/offers', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/guides', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/editorial-method', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/how-we-review', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/corrections-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/disclaimer', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/affiliate-disclosure', changeFrequency: 'monthly', priority: 0.4 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl()
  const withSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`)
  const cards = getPublishedCards()
  const guides = getPublishedGuides()

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${withSlash(route.path)}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  for (const page of PUBLISHED_LANDING_PAGES) {
    entries.push({
      url: `${siteUrl}/best-credit-cards/${page.slug}/`,
      lastModified: new Date(page.lastReviewedAt),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const card of cards) {
    entries.push({
      url: `${siteUrl}/cards/${card.slug}/`,
      ...(card.lastVerifiedAt ? { lastModified: new Date(card.lastVerifiedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const pillar of GUIDE_PILLARS) {
    const pillarGuides = getPublishedGuidesByPillar(pillar.slug)
    if (pillarGuides.length > 0) {
      entries.push({
        url: `${siteUrl}/guides/${pillar.slug}/`,
        lastModified: new Date(pillarGuides[0].updatedAt || pillarGuides[0].publishedAt),
        changeFrequency: 'weekly',
        priority: 0.78,
      })
    }
  }

  for (const guide of guides) {
    entries.push({
      url: `${siteUrl}/guides/${guide.slug}/`,
      ...(guide.updatedAt ? { lastModified: new Date(guide.updatedAt) } : {}),
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  }

  for (const [a, b] of FEATURED_COMPARE_PAIRS) {
    const pairSlug = getCanonicalPairSlug(a, b)
    entries.push({
      url: `${siteUrl}/compare/${pairSlug}/`,
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  return entries
}
