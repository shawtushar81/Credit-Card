import type { Metadata } from 'next'
import React from 'react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import { JsonLd } from '@/components/ui/JsonLd'
import { AnalyticsProvider } from '@/components/ui/AnalyticsProvider'
import { CompareTrayProvider } from '@/components/comparison/CompareTrayProvider'
import { SITE_INFO, getSiteUrl } from '@/data/site'
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: `${SITE_INFO.name} — Compare India's Cashback Credit Cards`,
  description: SITE_INFO.tagline,
  icons: {
    icon: '/images/logo.png',
  },
  openGraph: {
    siteName: SITE_INFO.name,
    type: 'website',
  },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="bg-[#F4F3EF] text-[#111827] antialiased min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#111827] focus:text-[#FFFFFF] focus:rounded-none"
        >
          Skip to main content
        </a>
        <JsonLd data={buildOrganizationJsonLd()} />
        <JsonLd data={buildWebSiteJsonLd()} />
        <CompareTrayProvider>{children}</CompareTrayProvider>
        <AnalyticsProvider />
      </body>
    </html>
  )
}
