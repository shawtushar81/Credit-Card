import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/data/site'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/go/',
          '/api/',
          '/admin/',
          '/search',
          '/*?*sort=',
          '/*?*filter=',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
