import type { MetadataRoute } from 'next'
import { getPublishedHomeData } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://cashbackcreditcard.store').replace(/\/+$/, '')
  const { cards, guides, visibleCategories } = await getPublishedHomeData()
  const fallbackDate = new Date('2026-12-27')

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/cards`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/compare`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/guides`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ]

  for (const cat of visibleCategories) {
    entries.push({
      url: `${siteUrl}/categories/${cat.slug}`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  for (const card of cards) {
    entries.push({
      url: `${siteUrl}/cards/${card.slug}`,
      lastModified: card.lastCheckedAt ? new Date(card.lastCheckedAt) : fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const guide of guides) {
    entries.push({
      url: `${siteUrl}/guides/${guide.slug}`,
      lastModified: guide.lastCheckedAt ? new Date(guide.lastCheckedAt) : fallbackDate,
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  }

  return entries
}
