import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ButtonLink } from '@/components/ui/Button'
import { CardProductTile, NeutralCardVisual } from '@/components/ui/CardShell'
import { getPublishedHomeData } from '@/lib/payloadData'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { cards, offers, guides, visibleCategories } = await getPublishedHomeData()

  return (
    <>
      <Navbar currentPath="/" />

      <main id="main-content" className="flex-1 min-w-0">
        {/* Section A: Hero */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-10 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#101D35]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16865B]" aria-hidden="true" />
                India Credit Card Discovery • Official Source Verification
              </div>

              <h1 className="font-heading font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] text-[#101D35] leading-[1.15]">
                Find the Right Credit Card. Make Every Spend Count.
              </h1>

              <p className="text-base text-[#687386] bg-[#FFFFFF] max-w-2xl leading-relaxed">
                Explore, compare and understand credit cards from leading banks. Find rewards, cashback opportunities and benefits that match your lifestyle.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <ButtonLink href="/cards" variant="primary" size="lg">
                  Explore Credit Cards
                </ButtonLink>
                <ButtonLink href="/compare" variant="outline" size="lg">
                  Compare Cards
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <div className="bg-[#F5F6F8] border border-[#E5E8ED] rounded-xl p-5 sm:p-6 space-y-4">
                <NeutralCardVisual
                  cardName="Editorial Card Comparison Standard"
                  bankName="Neutral Card Preview"
                  cardType="Official MITC Backed"
                  feeLabel="Fees include 18% GST"
                />
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                    <div className="text-[#687386] bg-[#FFFFFF]">Missing facts</div>
                    <div className="font-bold text-[#172033] mt-0.5">Shown as Not available</div>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                    <div className="text-[#687386] bg-[#FFFFFF]">Published cards</div>
                    <div className="font-bold text-[#16865B] bg-[#FFFFFF] mt-0.5 tabular-nums">
                      {cards.length > 0 ? `${cards.length} Verified` : 'Verification pending'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section B: Smart Card Finder */}
        <section id="card-finder" className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="max-w-2xl">
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">
                  Not Sure Which Card Is Right for You?
                </h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5">
                  Select preferences below or skip nonessential questions. Answers are used only to filter verified cards and are never stored. Approval and credit limits are never guaranteed.
                </p>
              </div>

              <form action="/cards" method="get" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="finder-spend" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    1. What do you primarily spend on?
                  </label>
                  <select
                    id="finder-spend"
                    name="category"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
                  >
                    <option value="">Skip this question</option>
                    <option value="cashback">Everyday cashback</option>
                    <option value="shopping">Online shopping</option>
                    <option value="dining">Food delivery &amp; dining</option>
                    <option value="travel">Travel</option>
                    <option value="fuel">Fuel</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="finder-benefit" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    2. Preferred benefit type
                  </label>
                  <select
                    id="finder-benefit"
                    name="benefit"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
                  >
                    <option value="">Skip this question</option>
                    <option value="cashback">Direct statement/wallet cashback</option>
                    <option value="ltf">Lifetime Free (₹0 fee)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="finder-monthly" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    3. Approximate monthly spend
                  </label>
                  <select
                    id="finder-monthly"
                    name="monthly"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
                  >
                    <option value="">Skip this question</option>
                    <option value="under-10k">Under ₹10,000 / month</option>
                    <option value="10k-25k">₹10,000 – ₹25,000 / month</option>
                    <option value="above-25k">Above ₹25,000 / month</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="finder-first" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    4. First credit card? (optional)
                  </label>
                  <select
                    id="finder-first"
                    name="firstCard"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
                  >
                    <option value="">Skip this question</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="finder-fee" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    5. Annual fee comfort
                  </label>
                  <select
                    id="finder-fee"
                    name="fee"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
                  >
                    <option value="">Skip this question</option>
                    <option value="0">₹0 Lifetime Free only</option>
                    <option value="600">Up to ₹600 (incl. GST)</option>
                    <option value="1500">Up to ₹1,500 (incl. GST)</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-sm font-semibold transition cursor-pointer"
                  >
                    Filter Matching Cards
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Section C: Popular Credit Cards */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Popular Credit Cards</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                  Only cards whose facts carry official issuer URLs and last-checked dates appear here.
                </p>
              </div>
              <Link href="/cards" className="text-sm font-semibold text-[#101D35] underline">
                Browse all cards
              </Link>
            </div>

            {cards.length === 0 ? (
              <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#172033]">
                  No verified credit cards are published yet.
                </p>
                <p className="text-xs text-[#687386] bg-[#FFFFFF] max-w-xl mx-auto">
                  Draft cards remain hidden from public pages until every shown fee, cap, and exclusion is linked to an official bank source URL and checked date in Payload Admin.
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

        {/* Section D: Explore by Category (Hidden cleanly when zero published categories exist) */}
        {visibleCategories.length > 0 && (
          <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <h2 className="font-heading font-bold text-2xl text-[#101D35] mb-2">Explore by Category</h2>
              <p className="text-sm text-[#172033] mb-6">
                Categories without verified published cards stay hidden automatically.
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

        {/* Section E: Compare Credit Cards */}
        <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-1.5">
              <h2 className="font-heading font-bold text-2xl text-[#101D35]">Compare Credit Cards</h2>
              <p className="text-sm text-[#687386] bg-[#FFFFFF]">
                Compare up to four cards across joining fees, annual fees (+18% GST), cashback rates, caps, waivers, eligibility, and exclusions.
              </p>
            </div>
            <ButtonLink href="/compare" variant="primary" size="lg" className="shrink-0">
              Compare Cards
            </ButtonLink>
          </div>
        </section>

        {/* Section F: Cashback Calculator */}
        <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Cashback Calculator</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF]">
                  Estimate monthly cashback, annual gross savings, and net benefit after 18% GST fees using official billing-cycle caps and exclusions. Theoretical outputs are estimates, not guaranteed earnings.
                </p>
              </div>
              <ButtonLink href="/calculator" variant="outline" size="lg" className="shrink-0">
                Open Cashback Calculator
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Section G: Latest Offers (Hidden or clean empty state when none published) */}
        {offers.length > 0 && (
          <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-heading font-bold text-2xl text-[#101D35]">Latest Offers</h2>
                  <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                    Verified promotions linked to official bank terms.
                  </p>
                </div>
                <Link href="/offers" className="text-sm font-semibold text-[#101D35] underline">
                  All offers
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((offer) => (
                  <article key={offer.id} className="border border-[#E5E8ED] rounded-lg p-5 bg-[#FFFFFF] space-y-2">
                    <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">
                      {offer.bankName} • Valid until {offer.endsAt}
                    </div>
                    <h3 className="font-heading font-bold text-base text-[#101D35]">{offer.title}</h3>
                    <p className="text-xs text-[#687386] bg-[#FFFFFF]">{offer.description}</p>
                    <a
                      href={offer.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-semibold text-[#101D35] underline"
                    >
                      Official source
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section H: Educational Guides */}
        <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6">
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
                No verified educational guides are published yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {guides.map((guide) => (
                  <article
                    key={guide.id}
                    className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                      <h3 className="font-heading font-bold text-base text-[#101D35] mt-1.5">
                        <Link href={`/guides/${guide.slug}`} className="hover:underline">
                          {guide.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-2 leading-relaxed">{guide.summary}</p>
                    </div>
                    <div className="text-xs flex items-center justify-between border-t border-[#E5E8ED] pt-3 bg-[#FFFFFF]">
                      <span className="text-[#687386] bg-[#FFFFFF]">Checked: {guide.lastCheckedAt}</span>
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

        {/* Section I: Trust and Transparency */}
        <section className="bg-[#FFFFFF] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
              <div className="max-w-2xl">
                <h2 className="font-heading font-bold text-2xl text-[#101D35]">Trust and Transparency</h2>
                <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
                  How we verify card terms, calculate comparisons, disclose affiliate links, and protect your privacy.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#687386] bg-[#FFFFFF] leading-relaxed">
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    1. Verified Official Sources Only
                  </h3>
                  Every published fee, cap, and exclusion links to an official issuing bank MITC, Key Fact Statement, or T&amp;C document with a last-checked date. Unverified fields display{' '}
                  <strong className="text-[#172033]">Not available</strong>.
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    2. Transparent Affiliate Disclosure
                  </h3>
                  Application links use <code>rel=&quot;sponsored nofollow noopener&quot;</code> and carry disclosures. Affiliate commissions never alter factual data or calculator outputs.
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                    3. No Sensitive PII Collected
                  </h3>
                  We never request card numbers, CVV, OTPs, banking passwords, PAN, or Aadhaar, and we never promise credit approval or limits.
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-3 border-t border-[#E5E8ED] text-xs font-semibold">
                <Link href="/editorial-method" className="text-[#101D35] underline">
                  Editorial Policy
                </Link>
                <Link href="/affiliate-disclosure" className="text-[#101D35] underline">
                  Affiliate Disclosure
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section J: Footer */}
      <Footer />
    </>
  )
}
