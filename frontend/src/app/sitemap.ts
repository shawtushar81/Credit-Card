import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/data/site'
import { getPublishedCards, getPublishedGuides } from '@/lib/content'

const STATIC_ROUTES: Array<{ path: string; changeFrequency: 'weekly' | 'monthly'; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/cards', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/compare', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/calculator', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/offers', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/guides', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/search', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/editorial-method', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/disclaimer', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/affiliate-disclosure', changeFrequency: 'monthly', priority: 0.4 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl()
  const cards = getPublishedCards()
  const guides = getPublishedGuides()

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  for (const card of cards) {
    entries.push({
      url: `${siteUrl}/cards/${card.slug}`,
      ...(card.lastVerifiedAt ? { lastModified: new Date(card.lastVerifiedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const guide of guides) {
    entries.push({
      url: `${siteUrl}/guides/${guide.slug}`,
      ...(guide.updatedAt ? { lastModified: new Date(guide.updatedAt) } : {}),
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  }

  return entries
}
