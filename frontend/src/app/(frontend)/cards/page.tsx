import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CardsDirectoryClient } from '@/components/cards/CardsDirectoryClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards, getUniqueBanks, getVisibleCategories } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Credit Cards in India — Cashback Credit Card',
  description:
    'Browse, search, and filter verified Indian credit cards by bank, annual fee, category, and cashback rules backed by official issuer documents.',
  path: '/cards',
})

export default async function CardsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category = '' } = await searchParams
  const cards = getPublishedCards()
  const categories = getVisibleCategories(cards)
  const banks = getUniqueBanks(cards)
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Credit Cards' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/cards" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />

          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">
              Verified Credit Cards in India
            </h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              Search and filter official-source-backed Indian credit card fees, cashback caps, waivers, and exclusions.
            </p>
          </div>

          <CardsDirectoryClient
            cards={cards}
            categories={categories}
            banks={banks}
            initialCategory={category}
          />
        </div>
      </main>
      <Footer />
    </>
  )
}
