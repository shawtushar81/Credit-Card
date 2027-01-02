import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CompareMatrix } from '@/components/comparison/CompareClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { FEATURED_COMPARE_PAIRS, getCanonicalPairSlug, parseComparePairSlug } from '@/lib/comparison'
import { getPublishedCards } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export function generateStaticParams() {
  return FEATURED_COMPARE_PAIRS.map(([a, b]) => ({
    pair: getCanonicalPairSlug(a, b),
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>
}): Promise<Metadata> {
  const { pair } = await params
  const cards = getPublishedCards()
  const parsed = parseComparePairSlug(pair, cards)
  if (!parsed) {
    return { title: 'Comparison Not Found — Cashback Credit Card' }
  }
  return buildPageMetadata({
    title: `${parsed.cardA.name} vs ${parsed.cardB.name} (2027): Real Net Cashback Math`,
    description: `Side-by-side MITC comparison of ${parsed.cardA.name} vs ${parsed.cardB.name}: fees with 18% GST, cycle caps, exclusions, and estimated net annual rupee profit.`,
    path: `/compare/${parsed.canonicalPair}`,
  })
}

export default async function StaticComparisonPage({
  params,
}: {
  params: Promise<{ pair: string }>
}) {
  const { pair } = await params
  const cards = getPublishedCards()
  const parsed = parseComparePairSlug(pair, cards)
  if (!parsed) notFound()

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Compare', href: '/compare' },
    { label: `${parsed.cardA.name} vs ${parsed.cardB.name}` },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/compare" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">VS</span>
                <span className="swiss-label text-[#4B5563]">Head-to-Head Comparison</span>
              </div>
              <h1 className="swiss-display text-[clamp(2rem,4.2vw,3.5rem)] text-[#111827]">
                {parsed.cardA.name} vs {parsed.cardB.name}
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-3xl leading-relaxed">
                MITC-verified head-to-head comparison showing exact annual fees with 18% GST, cycle caps, exclusions, and net rupee savings across realistic Indian spend profiles.
              </p>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container">
            <CompareMatrix
              cards={cards}
              initialSlugs={[parsed.cardA.slug, parsed.cardB.slug]}
              lockUrlSync
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
