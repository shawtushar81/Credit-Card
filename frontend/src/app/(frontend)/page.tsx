import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CalculatorClient } from '@/components/calculator/CalculatorClient'
import { CompareToggleInline } from '@/components/cards/CompareToggleInline'
import { HomeComparePreview } from '@/components/comparison/HomeComparePreview'
import { HeroCardStack } from '@/components/home/HeroCardStack'
import { HeroRupeeReceipt } from '@/components/home/HeroRupeeReceipt'
import { SpendingProfileSection } from '@/components/home/SpendingProfileSection'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { getCardCapSummary, getCardWaiverSummary } from '@/lib/comparison'
import {
  getActiveOffers,
  getPublishedCards,
  getPublishedGuides,
  toGuideSummary,
} from '@/lib/content'
import { formatDisplayDate, formatRoundedEffectiveFee } from '@/lib/format'
import { buildPageMetadata } from '@/lib/seo'
import type { CreditCard } from '@/types'

export const metadata: Metadata = buildPageMetadata({
  title: "Cashback Credit Card — Compare India's Credit Cards",
  description:
    'Compare credit cards in India, understand cashback benefits, joining and annual fees with 18% GST, monthly caps, and official exclusions.',
  path: '/',
})

const RECENT_RULE_CHANGES = [
  {
    index: '01',
    cardSlug: 'sbi-cashback',
    cardName: 'CASHBACK SBI Card',
    effective: 'w.e.f. 1 Apr 2026',
    change:
      'Online & offline POS caps revised to ₹2,000 per statement cycle each; gaming, tolls/FASTag & govt MCCs excluded.',
  },
  {
    index: '02',
    cardSlug: 'airtel-axis',
    cardName: 'Airtel Axis Bank Credit Card',
    effective: 'w.e.f. 12 Apr 2026',
    change:
      '25% Airtel capped at 2× base (1%) cashback and 10% utility at 1× base cashback in the same cycle (₹0 base = ₹0 bonus).',
  },
  {
    index: '03',
    cardSlug: 'swiggy-blck-hdfc',
    cardName: 'Swiggy BLCK HDFC Bank Credit Card',
    effective: '15 Oct 2026 T&Cs',
    change:
      'Joining fee waived on ₹75,000 spend in 90 days; no ₹2,00,000 renewal fee waiver applies to BLCK.',
  },
] as const

function getHeadlineBenefit(card: CreditCard): string {
  const top = [...card.cashbackRules].sort((a, b) => (b.ratePercent ?? 0) - (a.ratePercent ?? 0))[0]
  if (!top) return 'See official T&Cs'
  return `${top.ratePercent ?? 0}% ${top.label}`
}

function getKeyCatch(card: CreditCard): string {
  const cap = getCardCapSummary(card).split(';')[0]?.trim()
  if (cap && cap !== 'Not available') return cap
  const waiver = getCardWaiverSummary(card)
  if (waiver && waiver !== 'Not available') return waiver
  return 'Check official exclusions & MITC'
}

export default function HomePage() {
  const cards = getPublishedCards()
  const guides = getPublishedGuides().slice(0, 6).map(toGuideSummary)
  const offers = getActiveOffers()

  const featuredCard = cards[0]
  const secondaryCards = cards.slice(1, 4)
  const indexCards = cards.slice(4)

  const leadGuide = guides[0]
  const indexGuides = guides.slice(1)

  return (
    <>
      <Navbar currentPath="/" />

      <main id="main-content" className="flex-1 min-w-0">
        {/* EDITORIAL HERO */}
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-14 sm:py-20 lg:py-24">
          <div className="swiss-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 min-w-0">
              <p className="swiss-label text-[#2F4A3E] tracking-[0.14em]">
                Smarter Cards. Better Rewards.
              </p>

              <div className="space-y-2">
                <h1 className="swiss-display text-[clamp(2.5rem,5.4vw,4.75rem)] text-[#111827]">
                  Not all cards are created equal.
                </h1>
                <p className="font-heading font-semibold text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.2] tracking-[-0.025em] text-[#4B5563]">
                  Find the one that works for you.
                </p>
              </div>

              <p className="text-[16px] sm:text-[17px] text-[#4B5563] max-w-xl leading-relaxed">
                Discover credit cards that match your spending habits, preferences and lifestyle — with every fee, 18% GST total, cap, and exclusion verified against official bank documents.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/cards"
                  className="swiss-btn-primary px-7 py-3.5 text-sm rounded-none"
                >
                  Explore Credit Cards
                </Link>
                <Link
                  href="/#card-finder"
                  className="swiss-btn-secondary px-7 py-3.5 text-sm rounded-none"
                >
                  Find My Card
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <HeroCardStack cards={cards} />
            </div>
          </div>
        </section>

        {/* 01 — DISCOVER YOUR SPENDING PROFILE + LIVE SMART CARD FINDER */}
        <SpendingProfileSection cards={cards} />

        {/* 02 — THE CARD GALLERY */}
        <section className="bg-[#FFFFFF] border-b border-[#D9DEE5] py-16 sm:py-24">
          <div className="swiss-container space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#111827]">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="swiss-index text-[#2F4A3E]">02</span>
                  <span className="swiss-label text-[#4B5563]">The Card Gallery</span>
                </div>
                <h2 className="swiss-display text-[clamp(2rem,4vw,3.5rem)] text-[#111827]">
                  Explore the collection.
                </h2>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <Link
                  href="/cards"
                  className="swiss-btn-secondary px-5 py-3 text-xs uppercase tracking-[0.08em] rounded-none"
                >
                  View All {cards.length} Cards →
                </Link>
              </div>
            </div>

            {/* Asymmetric Featured Spotlight Card */}
            {featuredCard && (
              <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border border-[#D9DEE5] bg-[#F4F3EF] p-6 sm:p-10">
                <div className="lg:col-span-5">
                  <Link href={`/cards/${featuredCard.slug}`} className="block">
                    <NeutralCardVisual
                      cardName={featuredCard.name}
                      bankName={featuredCard.bank}
                      cardType="Spotlight"
                      feeLabel={formatRoundedEffectiveFee(featuredCard.annualFee)}
                      imageUrl={featuredCard.cardImage}
                      imageAlt={featuredCard.cardImageAlt}
                    />
                  </Link>
                </div>

                <div className="lg:col-span-7 space-y-5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9DEE5] pb-3">
                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#4B5563]">
                      01 · {featuredCard.bank}
                    </span>
                    <span className="font-mono text-xs text-[#2F4A3E]">
                      Verified {formatDisplayDate(featuredCard.lastVerifiedAt)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-[#111827]">
                      <Link href={`/cards/${featuredCard.slug}`} className="hover:underline underline-offset-4">
                        {featuredCard.name}
                      </Link>
                    </h3>
                    <p className="text-[14px] text-[#4B5563] leading-relaxed max-w-xl">
                      {featuredCard.summary}
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-[#D9DEE5] py-4 text-xs">
                    <div>
                      <dt className="swiss-label text-[#4B5563]">Annual Fee</dt>
                      <dd className="font-mono font-semibold text-[#111827] mt-1 tabular-nums">
                        {formatRoundedEffectiveFee(featuredCard.annualFee)}
                      </dd>
                    </div>
                    <div>
                      <dt className="swiss-label text-[#4B5563]">Key Benefit</dt>
                      <dd className="font-semibold text-[#2F4A3E] mt-1">
                        {getHeadlineBenefit(featuredCard)}
                      </dd>
                    </div>
                    <div>
                      <dt className="swiss-label text-[#4B5563]">Key Condition</dt>
                      <dd className="font-medium text-[#9A3412] mt-1">
                        {getKeyCatch(featuredCard)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/cards/${featuredCard.slug}`}
                      className="swiss-btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none"
                    >
                      View Details →
                    </Link>
                    <CompareToggleInline slug={featuredCard.slug} name={featuredCard.name} bank={featuredCard.bank} />
                  </div>
                </div>
              </article>
            )}

            {/* 3-Column Editorial Supporting Showcase */}
            {secondaryCards.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-l border-[#D9DEE5]">
                {secondaryCards.map((card, i) => (
                  <article
                    key={card.slug}
                    className="border-r border-b border-[#D9DEE5] p-6 flex flex-col justify-between gap-6 bg-[#FFFFFF]"
                  >
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.08em] text-[#4B5563]">
                        <span>{String(i + 2).padStart(2, '0')} · {card.bank}</span>
                        <span className="tabular-nums text-[#111827] font-semibold">
                          {formatRoundedEffectiveFee(card.annualFee)}
                        </span>
                      </div>

                      <Link href={`/cards/${card.slug}`} className="block">
                        <NeutralCardVisual
                          cardName={card.name}
                          bankName={card.bank}
                          cardType={card.categories[0] || 'Cashback'}
                          feeLabel={formatRoundedEffectiveFee(card.joiningFee)}
                          imageUrl={card.cardImage}
                          imageAlt={card.cardImageAlt}
                          compact
                        />
                      </Link>

                      <div className="space-y-1.5">
                        <h3 className="font-heading font-bold text-lg text-[#111827] tracking-[-0.02em] leading-snug">
                          <Link href={`/cards/${card.slug}`} className="hover:underline underline-offset-4">
                            {card.name}
                          </Link>
                        </h3>
                        <p className="text-[13px] font-semibold text-[#2F4A3E]">
                          {getHeadlineBenefit(card)}
                        </p>
                        <p className="text-[12px] text-[#4B5563] leading-relaxed">
                          {getKeyCatch(card)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#D9DEE5]">
                      <Link
                        href={`/cards/${card.slug}`}
                        className="swiss-btn-primary px-4 py-2.5 text-xs rounded-none flex-1"
                      >
                        View Details
                      </Link>
                      <CompareToggleInline slug={card.slug} name={card.name} bank={card.bank} className="px-3 py-2.5" />
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Architectural Ledger Index for remaining published cards */}
            {indexCards.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2">
                  <span className="swiss-label text-[#4B5563]">Complete Published Index</span>
                  <span className="font-mono text-[11px] text-[#4B5563] tabular-nums">
                    05 – {String(cards.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="border-t border-[#111827] divide-y divide-[#D9DEE5]">
                  {indexCards.map((card, i) => (
                    <div
                      key={card.slug}
                      className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-[#F4F3EF]/70 px-2 transition-colors"
                    >
                      <div className="md:col-span-4 flex items-baseline gap-3.5 min-w-0">
                        <span className="swiss-index text-[#2F4A3E] shrink-0">
                          {String(i + 5).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/cards/${card.slug}`}
                            className="font-heading font-bold text-[15px] text-[#111827] hover:underline underline-offset-4 block truncate"
                          >
                            {card.name}
                          </Link>
                          <span className="text-[12px] text-[#4B5563]">{card.bank}</span>
                        </div>
                      </div>
                      <div className="md:col-span-2 font-mono text-[12px] font-semibold text-[#111827] tabular-nums">
                        {formatRoundedEffectiveFee(card.annualFee)}
                      </div>
                      <div className="md:col-span-3 text-[13px] font-medium text-[#2F4A3E]">
                        {getHeadlineBenefit(card)}
                      </div>
                      <div className="md:col-span-3 flex items-center md:justify-end gap-3">
                        <CompareToggleInline slug={card.slug} name={card.name} bank={card.bank} className="px-3 py-1.5" />
                        <Link
                          href={`/cards/${card.slug}`}
                          className="text-xs font-semibold text-[#111827] underline underline-offset-4 whitespace-nowrap"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 03 — THE COMPARISON LAB */}
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-16 sm:py-24">
          <div className="swiss-container">
            <HomeComparePreview cards={cards} />
          </div>
        </section>

        {/* 04 — THE CASHBACK LAB */}
        <section className="bg-[#FFFFFF] border-b border-[#D9DEE5] py-16 sm:py-24">
          <div className="swiss-container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#111827]">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="swiss-index text-[#2F4A3E]">04</span>
                  <span className="swiss-label text-[#4B5563]">The Cashback Lab</span>
                </div>
                <h2 className="swiss-display text-[clamp(2rem,4vw,3.5rem)] text-[#111827]">
                  Make every spend count.
                </h2>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <Link
                  href="/calculator"
                  className="swiss-btn-primary px-6 py-3 text-xs uppercase tracking-[0.08em] rounded-none"
                >
                  Open Full Calculator →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 border border-[#D9DEE5] bg-[#FFFFFF] p-5 sm:p-7 min-w-0">
                <CalculatorClient compact />
              </div>
              <div className="lg:col-span-4 min-w-0">
                <HeroRupeeReceipt />
              </div>
            </div>
          </div>
        </section>

        {/* 05 — THE MONEY JOURNAL */}
        {guides.length > 0 && (
          <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-16 sm:py-24">
            <div className="swiss-container space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#111827]">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="swiss-index text-[#2F4A3E]">05</span>
                    <span className="swiss-label text-[#4B5563]">The Money Journal</span>
                  </div>
                  <h2 className="swiss-display text-[clamp(2rem,4vw,3.5rem)] text-[#111827]">
                    Know more. Spend smarter.
                  </h2>
                </div>
                <div className="lg:col-span-4 lg:text-right">
                  <Link
                    href="/guides"
                    className="swiss-btn-secondary px-5 py-3 text-xs uppercase tracking-[0.08em] rounded-none"
                  >
                    Browse All Guides →
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Featured Lead Article */}
                {leadGuide && (
                  <article className="lg:col-span-6 bg-[#111827] text-[#F4F3EF] p-7 sm:p-10 flex flex-col justify-between gap-8 border-t border-[#D9BC80]">
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="swiss-label text-[#D9BC80]">{leadGuide.category}</span>
                        <span className="font-mono text-[11px] text-[#D1D5DB]">Lead Essay</span>
                      </div>
                      <h3 className="font-heading font-extrabold text-2xl sm:text-3xl leading-[1.12] tracking-[-0.03em] text-[#FFFFFF]">
                        <Link href={`/guides/${leadGuide.slug}`} className="hover:underline underline-offset-4">
                          {leadGuide.title}
                        </Link>
                      </h3>
                      <p className="text-[14px] sm:text-[15px] text-[#D1D5DB] leading-relaxed">
                        {leadGuide.description}
                      </p>
                    </div>
                    <div className="pt-5 border-t border-[#374151] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-[#D1D5DB]">
                        {leadGuide.readingTimeMinutes} min read · {formatDisplayDate(leadGuide.lastVerifiedAt)}
                      </span>
                      <Link
                        href={`/guides/${leadGuide.slug}`}
                        className="font-semibold text-[#D9BC80] hover:text-[#FFFFFF] underline underline-offset-4"
                      >
                        Read Article →
                      </Link>
                    </div>
                  </article>
                )}

                {/* Editorial Article Index */}
                <div className="lg:col-span-6 border-t border-[#111827] divide-y divide-[#D9DEE5]">
                  {indexGuides.map((guide, i) => (
                    <article
                      key={guide.slug}
                      className="py-5 grid grid-cols-12 gap-4 items-start group"
                    >
                      <span className="col-span-2 sm:col-span-1 swiss-index text-[#2F4A3E] pt-1">
                        {String(i + 2).padStart(2, '0')}
                      </span>
                      <div className="col-span-10 sm:col-span-11 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="swiss-label text-[#2F4A3E]">{guide.category}</span>
                          <span className="font-mono text-[#4B5563]">
                            {guide.readingTimeMinutes} min · {formatDisplayDate(guide.lastVerifiedAt)}
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-lg text-[#111827] leading-snug tracking-[-0.02em]">
                          <Link href={`/guides/${guide.slug}`} className="group-hover:underline underline-offset-4">
                            {guide.title}
                          </Link>
                        </h3>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">
                          {guide.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active Verified Offers OR Recent 2026–2027 Rule Changes (never shows empty box) */}
        <section className="bg-[#FFFFFF] border-b border-[#D9DEE5] py-14 sm:py-16">
          <div className="swiss-container space-y-8">
            {offers.length > 0 ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D9DEE5] pb-4">
                  <div>
                    <h2 className="font-heading font-extrabold text-2xl text-[#111827]">
                      Latest Verified Offers
                    </h2>
                    <p className="text-sm text-[#4B5563] mt-1">
                      Published, non-expired offers backed by official issuer terms.
                    </p>
                  </div>
                  <Link href="/offers" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#111827] underline underline-offset-4">
                    View all offers →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D9DEE5]">
                  {offers.slice(0, 3).map((offer) => (
                    <article
                      key={offer.id}
                      className="border-r border-b border-[#D9DEE5] p-6 bg-[#FFFFFF] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="swiss-label text-[#2F4A3E]">{offer.bank}</div>
                        <h3 className="font-heading font-bold text-base text-[#111827]">{offer.title}</h3>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{offer.summary}</p>
                      </div>
                      <div className="pt-3 border-t border-[#D9DEE5] flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#4B5563] font-mono">
                          Until {formatDisplayDate(offer.expiresAt)}
                        </span>
                        <Link href="/offers" className="font-semibold text-[#111827] underline underline-offset-4">
                          View →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D9DEE5] pb-4">
                  <div>
                    <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">
                      Recent 2026–2027 Rule Changes
                    </h2>
                    <p className="text-sm text-[#4B5563] mt-1">
                      Cap revisions and waiver updates sourced directly from official issuer notices.
                    </p>
                  </div>
                  <Link href="/guides" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#111827] underline underline-offset-4">
                    Read breakdown guides →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D9DEE5]">
                  {RECENT_RULE_CHANGES.map((item) => (
                    <article
                      key={item.cardSlug}
                      className="border-r border-b border-[#D9DEE5] p-6 bg-[#F4F3EF] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="swiss-index text-[#2F4A3E]">{item.index}</span>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 bg-[#FFF6ED] text-[#9A3412] border border-[#F4D2B5]">
                            {item.effective}
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-base text-[#111827]">
                          {item.cardName}
                        </h3>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">{item.change}</p>
                      </div>
                      <Link
                        href={`/cards/${item.cardSlug}`}
                        className="text-xs font-semibold text-[#111827] underline underline-offset-4 pt-3 border-t border-[#D9DEE5]"
                      >
                        See Updated Terms →
                      </Link>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* EDITORIAL INTEGRITY BAR */}
        <section className="bg-[#F4F3EF] py-12">
          <div className="swiss-container space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-b border-[#D9DEE5] py-8">
              <div className="space-y-1.5">
                <h2 className="font-heading font-bold text-sm text-[#111827]">MITC-Linked Facts</h2>
                <p className="text-[13px] text-[#4B5563] leading-relaxed">
                  Every published fee, cap, and MCC exclusion cites an official issuer document with a last-checked date.
                </p>
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading font-bold text-sm text-[#111827]">18% GST Math</h2>
                <p className="text-[13px] text-[#4B5563] leading-relaxed">
                  We include GST in effective annual fee totals and waiver thresholds so returns stay realistic.
                </p>
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading font-bold text-sm text-[#111827]">Zero PII Collected</h2>
                <p className="text-[13px] text-[#4B5563] leading-relaxed">
                  No accounts, forms, spam calls, or sensitive financial documents are ever requested here.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-semibold uppercase tracking-[0.08em]">
              <Link href="/editorial-method" className="text-[#111827] hover:underline underline-offset-4">
                Editorial Policy
              </Link>
              <Link href="/affiliate-disclosure" className="text-[#111827] hover:underline underline-offset-4">
                Affiliate Disclosure
              </Link>
              <Link href="/about" className="text-[#111827] hover:underline underline-offset-4">
                About Us
              </Link>
              <Link href="/contact" className="text-[#111827] hover:underline underline-offset-4">
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
