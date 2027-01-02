import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { SearchClient } from '@/components/search/SearchClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards, getPublishedGuides, toGuideSummary } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: 'Search Credit Cards & Guides — Cashback Credit Card',
    description: 'Search verified Indian credit cards and educational guides by bank, feature, category, or cashback rule.',
    path: '/search',
  }),
  robots: {
    index: false,
    follow: true,
  },
}

export default function SearchPage() {
  const cards = getPublishedCards()
  const guides = getPublishedGuides().map(toGuideSummary)
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Search' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/search" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">
              Search Credit Cards &amp; Guides
            </h1>
            <p className="text-sm text-[#4B5563] bg-[#FFFFFF] mt-1.5">
              Instant local search across published credit cards and guides. No server queries, nothing stored.
            </p>
          </div>
          <Suspense fallback={<div className="text-sm text-[#4B5563]">Loading search…</div>}>
            <SearchClient cards={cards} guides={guides} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}
