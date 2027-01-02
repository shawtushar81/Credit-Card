import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { PUBLISHED_LANDING_PAGES } from '@/data/landingPages'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Best Credit Cards in India by Category — Cashback Credit Card',
  description:
    'Explore official-source-backed Indian credit card guides grouped by cashback, online shopping, dining, groceries, lifetime free, and utility bills.',
  path: '/best-credit-cards',
})

export default function BestCreditCardsHubPage() {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Best Credit Cards' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/best-credit-cards" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">INDEX</span>
                <span className="swiss-label text-[#4B5563]">Category Guides</span>
              </div>
              <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827]">
                Best credit cards in India by category.
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                We only publish category pages where verified official bank MITC &amp; KFS data supports genuine comparison.
              </p>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
              {PUBLISHED_LANDING_PAGES.map((page, i) => (
                <Link
                  key={page.slug}
                  href={`/best-credit-cards/${page.slug}`}
                  className="border-r border-b border-[#D9DEE5] hover:bg-[#F4F3EF] p-6 sm:p-7 bg-[#FFFFFF] flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="swiss-index text-[#7A602B]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 bg-[#F4F3EF] border border-[#D9DEE5] text-[#111827]">
                        {page.cardSlugs.length} Verified
                      </span>
                    </div>
                    <h2 className="font-heading font-bold text-xl text-[#111827] tracking-[-0.02em]">{page.navTitle}</h2>
                    <p className="text-[13px] text-[#4B5563] leading-relaxed">{page.intro}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#111827] underline underline-offset-4">Explore guide →</span>
                </Link>
              ))}
            </div>

            <section className="border-t border-[#D9DEE5] pt-6 flex flex-wrap gap-6 text-xs font-semibold uppercase tracking-[0.08em]">
              <Link href="/cards" className="text-[#111827] underline underline-offset-4">All Verified Cards</Link>
              <Link href="/compare" className="text-[#111827] underline underline-offset-4">Compare Cards</Link>
              <Link href="/calculator" className="text-[#111827] underline underline-offset-4">Cashback Calculator</Link>
              <Link href="/#card-finder" className="text-[#111827] underline underline-offset-4">Smart Card Finder</Link>
              <Link href="/editorial-method" className="text-[#111827] underline underline-offset-4">Editorial Policy</Link>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
