import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/constants'
import { getSitemapEntries } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

const STATIC_ROUTES: Array<{ path: string; changeFrequency: 'weekly' | 'monthly'; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/cards', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/guides', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/disclaimer', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/affiliate-disclosure', changeFrequency: 'monthly', priority: 0.4 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const { cards, guides } = await getSitemapEntries()

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  for (const card of cards) {
    entries.push({
      url: `${siteUrl}/cards/${card.slug}`,
      ...(card.lastCheckedAt ? { lastModified: new Date(card.lastCheckedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const guide of guides) {
    entries.push({
      url: `${siteUrl}/guides/${guide.slug}`,
      ...(guide.lastCheckedAt ? { lastModified: new Date(guide.lastCheckedAt) } : {}),
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  }

  return entries
}
