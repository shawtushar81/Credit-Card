import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CardsDirectoryClient } from '@/components/cards/CardsDirectoryClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards, getUniqueBanks, getVisibleCategories } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Find the Right Credit Card in India — Cashback Credit Card',
  description:
    'Explore and compare verified credit cards in India based on cashback, annual fees with 18% GST, shopping benefits, waivers, and official exclusions.',
  path: '/cards',
})

export default function CardsPage() {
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
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        {/* Editorial Swiss Header */}
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />

            <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pt-2 border-t border-[#111827]">
              <div className="lg:col-span-8 space-y-3 pt-4">
                <div className="flex items-center gap-3">
                  <span className="swiss-index text-[#7A602B]">01</span>
                  <span className="swiss-label text-[#4B5563]">Card Directory</span>
                </div>
                <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827]">
                  Find the right credit card for your spending.
                </h1>
                <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                  Explore and compare credit cards in India based on cashback, annual fees (incl. 18% GST), spending caps, waivers, and official exclusions.
                </p>
              </div>

              <dl className="lg:col-span-4 grid grid-cols-3 border-t lg:border-t-0 lg:border-l border-[#D9DEE5] pt-4 lg:pt-0 lg:pl-6 gap-4 tabular-nums">
                <div>
                  <dt className="swiss-label text-[#4B5563]">Cards</dt>
                  <dd className="font-heading font-extrabold text-2xl sm:text-3xl text-[#111827] mt-1">
                    {String(cards.length).padStart(2, '0')}
                  </dd>
                </div>
                <div>
                  <dt className="swiss-label text-[#4B5563]">Categories</dt>
                  <dd className="font-heading font-extrabold text-2xl sm:text-3xl text-[#111827] mt-1">
                    {String(categories.length).padStart(2, '0')}
                  </dd>
                </div>
                <div>
                  <dt className="swiss-label text-[#4B5563]">Issuers</dt>
                  <dd className="font-heading font-extrabold text-2xl sm:text-3xl text-[#111827] mt-1">
                    {String(banks.length).padStart(2, '0')}
                  </dd>
                </div>
              </dl>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container">
            <Suspense fallback={<div className="text-sm text-[#4B5563]">Loading cards…</div>}>
              <CardsDirectoryClient
                cards={cards}
                categories={categories}
                banks={banks}
              />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
