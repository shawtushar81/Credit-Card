import type { Metadata } from 'next'
import { SITE_INFO, getSiteUrl } from '@/data/site'

function normalizeCanonicalPath(path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

export function buildPageMetadata({
  title,
  description,
  path,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
}): Metadata {
  const siteUrl = getSiteUrl()
  const canonical = `${siteUrl}${normalizeCanonicalPath(path)}`
  const ogImageUrl = `${siteUrl}/images/logo.png`

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_INFO.name,
      type,
      images: [
        {
          url: ogImageUrl,
          alt: `${SITE_INFO.name} logo`,
        },
      ],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_INFO.name,
    url: `${siteUrl}/`,
    email: SITE_INFO.email,
    logo: `${siteUrl}/images/logo.png`,
  }
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_INFO.name,
    url: `${siteUrl}/`,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }
}

export function buildBreadcrumbJsonLd(items: Array<{ label: string; href?: string }>) {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: `${siteUrl}${normalizeCanonicalPath(item.href)}` } : {}),
    })),
  }
}
