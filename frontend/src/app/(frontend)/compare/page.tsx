import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CompareClient } from '@/components/comparison/CompareClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Compare Credit Cards Side by Side — Cashback Credit Card',
  description:
    'Compare up to 4 verified Indian credit cards side by side: joining fees, annual fees with 18% GST, cashback caps, waivers, exclusions, and eligibility.',
  path: '/compare',
})

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ cards?: string }>
}) {
  const { cards: cardsParam = '' } = await searchParams
  const initialSlugs = cardsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const cards = getPublishedCards()
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Compare Cards' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/compare" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Compare Credit Cards</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              Compare up to 4 verified cards using official issuer terms. Selection stays only in your browser.
            </p>
          </div>
          <CompareClient cards={cards} initialSlugs={initialSlugs} />
        </div>
      </main>
      <Footer />
    </>
  )
}
