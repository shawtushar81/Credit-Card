import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CardProductTile } from '@/components/cards/CardProductTile'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'
import { getPublishedCardsList } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Credit Cards in India — Cashback Credit Card',
  description: 'Browse verified Indian credit cards with joining fees, annual fees (+18% GST), cashback rules, and official bank sources.',
}

export default async function CardsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category = '' } = await searchParams
  const { dbStatus, cards, visibleCategories, activeCategory } = await getPublishedCardsList(category)
  const activeCatObj = visibleCategories.find((c) => c.slug === activeCategory) || null

  return (
    <>
      <Navbar currentPath="/cards" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: activeCatObj ? activeCatObj.name : 'Credit Cards' },
            ]}
          />

          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">
              {activeCatObj ? activeCatObj.name : 'Verified Credit Cards'}
            </h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              {activeCatObj
                ? activeCatObj.description
                : 'Explore verified Indian credit card fees, cashback caps, and exclusions from official bank documents.'}
            </p>
          </div>

          {visibleCategories.length > 0 && (
            <div className="flex flex-wrap gap-2 text-xs" role="navigation" aria-label="Filter by category">
              <Link
                href="/cards"
                className={`px-3.5 py-2 rounded-md border font-semibold transition ${
                  !activeCategory
                    ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
                    : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
                }`}
              >
                All Cards
              </Link>
              {visibleCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/cards?category=${encodeURIComponent(cat.slug)}`}
                  className={`px-3.5 py-2 rounded-md border font-semibold transition ${
                    activeCategory === cat.slug
                      ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
                      : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}

          {dbStatus !== 'ok' ? (
            <DataErrorBanner status={dbStatus} />
          ) : cards.length === 0 ? (
            <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-[#172033]">
                {activeCategory
                  ? 'No published cards found in this category.'
                  : 'No published credit cards available yet.'}
              </p>
              {activeCategory && (
                <Link
                  href="/cards"
                  className="inline-block px-4 py-2 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold"
                >
                  View All Cards
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map((card) => (
                <CardProductTile key={card.slug} card={card} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
