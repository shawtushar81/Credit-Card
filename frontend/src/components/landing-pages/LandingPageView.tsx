import Link from 'next/link'
import { CardProductTile } from '@/components/cards/CardProductTile'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { PUBLISHED_LANDING_PAGES, type LandingPageConfig } from '@/data/landingPages'
import { getCardAnnualFeeLabel, getCardCapSummary } from '@/lib/comparison'
import { formatDisplayDate } from '@/lib/format'
import { buildBreadcrumbJsonLd } from '@/lib/seo'
import type { CreditCard } from '@/types'

export function LandingPageView({
  page,
  cards,
}: {
  page: LandingPageConfig
  cards: CreditCard[]
}) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Best Credit Cards', href: '/best-credit-cards' },
    { label: page.navTitle },
  ]

  const relatedPages = page.relatedLandingSlugs
    .map((slug) => PUBLISHED_LANDING_PAGES.find((p) => p.slug === slug))
    .filter((p): p is LandingPageConfig => Boolean(p))

  const compareHref = `/compare?cards=${encodeURIComponent(cards.slice(0, 3).map((c) => c.slug).join(','))}`

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      {page.faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: page.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }}
        />
      )}

      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        {/* Section 1 — Editorial Hero */}
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="ledger-stamp">{cards.length} Verified Card{cards.length === 1 ? '' : 's'}</span>
                <span className="font-mono text-[11px] text-[#4B5563]">
                  Reviewed <strong className="text-[#111827]">{formatDisplayDate(page.lastReviewedAt)}</strong>
                </span>
              </div>

              <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827] max-w-4xl">
                {page.h1}
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-3xl leading-relaxed">
                {page.intro}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#recommended-cards"
                  className="swiss-btn-primary px-6 py-3 text-sm rounded-none"
                >
                  View Matching Cards
                </a>
                {cards.length >= 2 && (
                  <Link
                    href={compareHref}
                    className="swiss-btn-secondary px-6 py-3 text-sm rounded-none"
                  >
                    Compare Side by Side
                  </Link>
                )}
              </div>
            </header>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-[#FFFFFF]">
          <div className="swiss-container space-y-14">
            {/* Section 2 — Recommended Cards */}
            <section id="recommended-cards" className="space-y-6 scroll-mt-24">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-[-0.025em] text-[#111827] border-b border-[#111827] pb-3">
                Verified Matching Cards
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {cards.map((card) => (
                  <CardProductTile key={card.slug} card={card} showCap />
                ))}
              </div>
            </section>

            {/* Section 3 — How We Selected These Cards */}
            <section className="border-l-2 border-[#D9BC80] border-t border-r border-b border-t-[#D9DEE5] border-r-[#D9DEE5] border-b-[#D9DEE5] bg-[#F4F3EF] p-6 sm:p-8 space-y-4">
              <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#111827]">
                How We Selected These Cards
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B5563] leading-relaxed">
                {page.selectionCriteria.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <p className="text-xs text-[#4B5563] pt-3 border-t border-[#D9DEE5]">
                Information is compiled strictly from official issuing bank documents available on this site and does not constitute personal financial advice. See our{' '}
                <Link href="/editorial-method" className="underline underline-offset-2 text-[#111827] font-semibold">Editorial Policy</Link>{' '}
                and{' '}
                <Link href="/affiliate-disclosure" className="underline underline-offset-2 text-[#111827] font-semibold">Affiliate Disclosure</Link>.
              </p>
            </section>

            {/* Section 4 — Comparison Table */}
            <section className="space-y-5">
              <h2 className="font-heading font-extrabold text-2xl text-[#111827] border-b border-[#111827] pb-3">
                Quick Comparison Table
              </h2>
              <div className="overflow-x-auto border-t border-b border-[#D9DEE5] bg-[#FFFFFF]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#F4F3EF] border-b border-[#111827]">
                    <tr>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Card</th>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Bank</th>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Annual Fee</th>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Key Benefit</th>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Caps &amp; Limitations</th>
                      <th className="px-4 py-3 swiss-label text-[#111827]">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9DEE5]">
                    {cards.map((card) => (
                      <tr key={card.slug}>
                        <td className="px-4 py-3.5 font-heading font-bold text-[#111827] whitespace-nowrap">{card.name}</td>
                        <td className="px-4 py-3.5 text-[#4B5563] whitespace-nowrap">{card.bank}</td>
                        <td className="px-4 py-3.5 font-mono text-[#111827] tabular-nums whitespace-nowrap">{getCardAnnualFeeLabel(card)}</td>
                        <td className="px-4 py-3.5 text-[#2F4A3E] font-semibold">{card.headlineBenefit}</td>
                        <td className="px-4 py-3.5 text-[#4B5563]">{getCardCapSummary(card)}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Link href={`/cards/${card.slug}`} className="underline underline-offset-2 font-semibold text-[#111827]">
                            View Details →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 5 — How to Choose */}
            <section className="space-y-5">
              <h2 className="font-heading font-extrabold text-2xl text-[#111827] border-b border-[#111827] pb-3">
                {page.howToChooseTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D9DEE5]">
                {page.howToChoosePoints.map((pt, i) => (
                  <div key={pt.heading} className="border-r border-b border-[#D9DEE5] p-6 bg-[#FFFFFF] space-y-2">
                    <span className="swiss-index text-[#7A602B] block">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="font-heading font-bold text-base text-[#111827]">{pt.heading}</h3>
                    <p className="text-[13px] text-[#4B5563] leading-relaxed">{pt.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 6 — FAQs */}
            <section className="space-y-5">
              <h2 className="font-heading font-extrabold text-2xl text-[#111827] border-b border-[#111827] pb-3">
                Frequently Asked Questions
              </h2>
              <div className="border-t border-[#D9DEE5] divide-y divide-[#D9DEE5]">
                {page.faqs.map((faq, idx) => (
                  <details key={idx} className="group py-5">
                    <summary className="font-heading font-bold text-[15px] text-[#111827] cursor-pointer list-none flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      <span aria-hidden="true" className="font-mono text-[#4B5563] group-open:rotate-45 transition-transform text-xl leading-none shrink-0">+</span>
                    </summary>
                    <p className="text-[13px] sm:text-sm text-[#4B5563] mt-3 leading-relaxed max-w-3xl">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* Section 7 — Related Resources */}
            <section className="border-t border-[#111827] pt-8 space-y-5">
              <h2 className="font-heading font-extrabold text-xl text-[#111827]">Related Resources &amp; Tools</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5] text-xs">
                {relatedPages.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/best-credit-cards/${rp.slug}`}
                    className="border-r border-b border-[#D9DEE5] hover:bg-[#F4F3EF] p-5 bg-[#FFFFFF] space-y-1.5 block transition-colors"
                  >
                    <div className="font-heading font-bold text-sm text-[#111827]">{rp.navTitle}</div>
                    <p className="text-[#4B5563] line-clamp-2">{rp.seoDescription}</p>
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-6 pt-2 text-xs font-semibold uppercase tracking-[0.08em]">
                <Link href={`/cards?category=${encodeURIComponent(page.relatedCategoryFilter)}`} className="text-[#111827] underline underline-offset-4">
                  Filter in Directory
                </Link>
                <Link href="/calculator" className="text-[#111827] underline underline-offset-4">Cashback Calculator</Link>
                <Link href="/compare" className="text-[#111827] underline underline-offset-4">Compare Cards</Link>
                <Link href="/#card-finder" className="text-[#111827] underline underline-offset-4">Smart Card Finder</Link>
                <Link href="/guides" className="text-[#111827] underline underline-offset-4">Guides</Link>
              </div>
            </section>
          </div>
        </section>
      </main>
    </>
  )
}
