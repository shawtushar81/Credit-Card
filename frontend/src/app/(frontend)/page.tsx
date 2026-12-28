import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CardProductTile } from '@/components/cards/CardProductTile'
import { SmartCardFinder } from '@/components/cards/SmartCardFinder'
import { CalculatorClient } from '@/components/calculator/CalculatorClient'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import {
  getActiveOffers,
  getPublishedCards,
  getPublishedGuides,
  getVisibleCategories,
  toGuideSummary,
} from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: "Cashback Credit Card — Compare India's Credit Cards",
  description:
    'Explore, compare, and understand verified Indian credit cards, joining and annual fees with 18% GST, monthly caps, and official exclusions.',
  path: '/',
})

export default function HomePage() {
  const cards = getPublishedCards()
  const visibleCategories = getVisibleCategories(cards)
  const guides = getPublishedGuides().slice(0, 6).map(toGuideSummary)
  const offers = getActiveOffers()

  return (
    <>
      <Navbar currentPath="/" />

      <main id="main-content" className="flex-1 min-w-0">
        {/* Hero */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-10 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#101D35]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16865B]" aria-hidden="true" />
                Indian Credit Card Discovery • Official Issuer Terms
              </div>

              <h1 className="font-heading font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] text-[#101D35] leading-[1.15]">
                Find the Right Credit Card. Make Every Spend Count.
              </h1>

              <p className="text-base text-[#687386] bg-[#FFFFFF] max-w-2xl leading-relaxed">
                Explore and compare credit card fees, cashback rules, monthly caps, and exclusions using official issuing bank documents.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/cards"
                  className="inline-flex items-center justify-center rounded-md font-semibold transition bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] border border-[#101D35] px-5 py-3 text-sm"
                >
                  Explore Credit Cards
                </Link>
                <Link
                  href="/compare"
                  className="inline-flex items-center justify-center rounded-md font-semibold transition bg-[#FFFFFF] hover:bg-[#F5F6F8] text-[#101D35] border border-[#101D35] px-5 py-3 text-sm"
                >
                  Compare Cards
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <div className="bg-[#F5F6F8] border border-[#E5E8ED] rounded-xl p-5 sm:p-6 space-y-4">
                <NeutralCardVisual
                  cardName="Official Source Standard"
                  bankName="Neutral Card Preview"
                  cardType="MITC & KFS Backed"
                  feeLabel="Fees include 18% GST"
                />
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                    <div className="text-[#687386] bg-[#FFFFFF]">Missing facts</div>
                    <div className="font-bold text-[#172033] mt-0.5">Shown as Not available</div>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                    <div className="text-[#687386] bg-[#FFFFFF]">Verified catalog</div>
                    <div className="font-bold text-[#16865B] bg-[#FFFFFF] mt-0.5 tabular-nums">
                      {cards.length} Published Card{cards.length === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SmartCardFinder cards={cards} />

        {/* Popular Credit Cards */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Popular Credit Cards</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                  Every listed card carries official bank source links and last-verified dates.
                </p>
              </div>
              <Link href="/cards" className="text-sm font-semibold text-[#101D35] underline">
                Browse all cards
              </Link>
            </div>

            {cards.length === 0 ? (
              <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#172033]">No credit cards are published yet.</p>
                <p className="text-xs text-[#687386] bg-[#FFFFFF] max-w-xl mx-auto">
                  Verified cards will appear here once their fees, caps, and exclusions are checked against official issuer terms.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cards.map((card) => (
                  <CardProductTile key={card.slug} card={card} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Explore by Category */}
        {visibleCategories.length > 0 && (
          <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <h2 className="font-heading font-bold text-2xl text-[#101D35] mb-2">Explore by Category</h2>
              <p className="text-sm text-[#172033] mb-6">
                Browse credit cards grouped by primary spending category.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/cards?category=${encodeURIComponent(cat.slug)}`}
                    className="bg-[#FFFFFF] border border-[#E5E8ED] hover:border-[#101D35] rounded-lg p-5 transition block"
                  >
                    <h3 className="font-heading font-bold text-base text-[#101D35]">{cat.name}</h3>
                    <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Compare Banner */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="border border-[#E5E8ED] rounded-xl bg-[#101D35] text-[#FFFFFF] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 gold-accent-rule">
              <div className="space-y-2 max-w-2xl">
                <h2 className="font-heading font-bold text-2xl text-[#FFFFFF]">Compare Credit Cards Side by Side</h2>
                <p className="text-sm text-slate-200 leading-relaxed">
                  Put up to 4 verified cards next to each other to inspect joining fees, 18% GST renewal totals, fee waiver milestones, cashback caps, and exclusions.
                </p>
              </div>
              <Link
                href="/compare"
                className="inline-flex items-center justify-center rounded-md font-semibold transition shrink-0 bg-[#FFFFFF] text-[#101D35] border border-[#FFFFFF] hover:bg-slate-100 px-5 py-3 text-sm"
              >
                Open Comparison Tool →
              </Link>
            </div>
          </div>
        </section>

        {/* Cashback Calculator Preview */}
        <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Cashback Calculator</h2>
                <p className="text-sm text-[#172033] mt-1">
                  Estimate monthly cashback, cycle caps, annual fees with 18% GST, and net yearly benefit.
                </p>
              </div>
              <Link href="/calculator" className="text-sm font-semibold text-[#101D35] underline">
                Open full calculator
              </Link>
            </div>
            <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-5 sm:p-6">
              <CalculatorClient compact />
            </div>
          </div>
        </section>

        {/* Latest Offers */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Latest Verified Offers</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                  Limited-time issuer offers with official terms. Expired offers are removed automatically.
                </p>
              </div>
              <Link href="/offers" className="text-sm font-semibold text-[#101D35] underline">
                View all offers
              </Link>
            </div>

            {offers.length === 0 ? (
              <div className="border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-6 text-sm text-[#172033]">
                No active time-limited offers are listed right now. Ongoing card rewards and caps are documented directly on each card page.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {offers.slice(0, 3).map((offer) => (
                  <article key={offer.id} className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] space-y-2">
                    <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{offer.bank}</div>
                    <h3 className="font-heading font-bold text-base text-[#101D35]">{offer.title}</h3>
                    <p className="text-xs text-[#687386] bg-[#FFFFFF]">{offer.summary}</p>
                    <div className="text-[11px] text-[#687386] bg-[#FFFFFF] pt-2 border-t border-[#E5E8ED]">
                      Valid until: <strong className="text-[#172033]">{formatDisplayDate(offer.expiresAt)}</strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Educational Guides */}
        <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Educational Guides</h2>
                <p className="text-sm text-[#172033] mt-1">
                  Plain-English explainers on cashback caps, GST fee math, credit scores, and card exclusions.
                </p>
              </div>
              <Link href="/guides" className="text-sm font-semibold text-[#101D35] underline">
                Read all guides
              </Link>
            </div>

            {guides.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 text-sm text-[#687386]">
                No educational guides are published yet. Draft guides stay unpublished until reviewed against official issuer documents.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {guides.map((guide) => (
                  <article
                    key={guide.slug}
                    className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                      <h3 className="font-heading font-bold text-base text-[#101D35] mt-1.5">
                        <Link href={`/guides/${guide.slug}`} className="hover:underline">
                          {guide.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-2 leading-relaxed">{guide.description}</p>
                    </div>
                    <div className="text-xs flex items-center justify-between border-t border-[#E5E8ED] pt-3 bg-[#FFFFFF]">
                      <span className="text-[#687386] bg-[#FFFFFF]">Checked: {formatDisplayDate(guide.lastVerifiedAt)}</span>
                      <Link href={`/guides/${guide.slug}`} className="font-semibold text-[#101D35] underline">
                        Read guide
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Trust and Transparency */}
        <section className="bg-[#FFFFFF] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
              <div className="max-w-2xl">
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Trust and Transparency</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                  How we verify card terms, disclose affiliate relationships, and protect visitor privacy.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#687386] bg-[#FFFFFF] leading-relaxed">
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    1. Official Issuer Sources Only
                  </h3>
                  Every published fee, cap, and exclusion links to an official issuing bank MITC, Key Fact Statement, or T&amp;C document with a last-checked date. Missing details are shown as{' '}
                  <strong className="text-[#172033]">Not available</strong>.
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    2. Transparent Affiliate Disclosure
                  </h3>
                  Partner application links are clearly marked and disclosed. Commissions never change which facts or limits we report.
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    3. No Sensitive PII Collected
                  </h3>
                  We never request card numbers, CVV, OTPs, banking passwords, PAN, or Aadhaar, and we never promise credit approval or limits.
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-3 border-t border-[#E5E8ED] text-xs font-semibold">
                <Link href="/about" className="text-[#101D35] underline">
                  About Our Verification Standards
                </Link>
                <Link href="/affiliate-disclosure" className="text-[#101D35] underline">
                  Affiliate Disclosure
                </Link>
                <Link href="/privacy-policy" className="text-[#101D35] underline">
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
