import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { ApplyButton } from '@/components/ui/ApplyButton'
import { StickyMobileCardBar } from '@/components/cards/StickyMobileCardBar'
import { TrackView } from '@/components/ui/TrackView'
import { JsonLd } from '@/components/ui/JsonLd'
import { CARD_CATEGORIES } from '@/data/site'
import {
  getCardAnnualFeeLabel,
  getCardEligibilitySummary,
  getCardJoiningFeeLabel,
  getCardWaiverSummary,
} from '@/lib/comparison'
import { getPublishedCardBySlug, getPublishedCards, getPublishedGuidesForCard } from '@/lib/content'
import { formatDisplayDate, formatInrAmount, formatRoundedEffectiveFee } from '@/lib/format'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'
import { computeIsLifetimeFree, isValidHttpsUrl } from '@/lib/validation'
import type { CreditCard } from '@/types'

export function generateStaticParams() {
  return getPublishedCards().map((card) => ({ slug: card.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const card = getPublishedCardBySlug(slug)
  if (!card) {
    return { title: 'Credit Card Not Found — Cashback Credit Card' }
  }
  return buildPageMetadata({
    title: card.seo.title || `${card.name} — Fees, Cashback Rules & Terms`,
    description: card.seo.description || card.summary,
    path: `/cards/${card.slug}`,
  })
}

function getCategoryLabel(slug: string): string {
  return CARD_CATEGORIES.find((c) => c.slug === slug)?.name || slug
}

function SourceCitation({ url, checkedAt }: { url?: string | null; checkedAt?: string | null }) {
  return (
    <div className="font-mono text-[10px] tracking-[0.04em] text-[#4B5563] mt-1.5">
      Checked {formatDisplayDate(checkedAt)}
      {url ? (
        <>
          {' · '}
          <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-[#111827]">
            Official source
          </a>
        </>
      ) : null}
    </div>
  )
}

function SectionHeading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div className="border-b border-[#111827] pb-4 space-y-2">
      <div className="flex items-center gap-3">
        <span className="swiss-index text-[#7A602B]">{index}</span>
        <span className="swiss-label text-[#4B5563]">{label}</span>
      </div>
      <h2 className="font-heading font-extrabold text-2xl sm:text-[28px] tracking-[-0.03em] text-[#111827]">
        {title}
      </h2>
    </div>
  )
}

function getSimilarCards(card: CreditCard, allCards: readonly CreditCard[]): CreditCard[] {
  return allCards
    .filter((other) => other.slug !== card.slug)
    .map((other) => ({
      card: other,
      overlap: other.categories.filter((cat) => card.categories.includes(cat)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap || a.card.name.localeCompare(b.card.name))
    .slice(0, 3)
    .map((item) => item.card)
}

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const card = getPublishedCardBySlug(slug)
  if (!card) notFound()

  const allCards = getPublishedCards()
  const similarCards = getSimilarCards(card, allCards)
  const relatedGuides = getPublishedGuidesForCard(card.slug, 4)
  const isLifetimeFree = computeIsLifetimeFree(card.joiningFee, card.annualFee)
  const joiningLabel = getCardJoiningFeeLabel(card)
  const annualLabel = getCardAnnualFeeLabel(card)
  const waiverSummary = getCardWaiverSummary(card)
  const eligibilitySummary = getCardEligibilitySummary(card)
  const primaryCategorySlug = card.categories[0]
  const primaryCategoryName = primaryCategorySlug ? getCategoryLabel(primaryCategorySlug) : 'Credit Cards'

  const forexCharge = card.charges.find((ch) => /forex|foreign currency/i.test(ch.label))
  const financeCharge = card.charges.find((ch) => /finance|interest|apr/i.test(ch.label))
  const forexSummary = forexCharge
    ? `${forexCharge.ratePercent != null ? `${forexCharge.ratePercent}%` : 'Not verified'}${forexCharge.gstPercent != null ? ` + ${forexCharge.gstPercent}% GST` : ''}`
    : 'Not verified'
  const financeSummary = financeCharge
    ? `${financeCharge.ratePercent != null ? `${financeCharge.ratePercent}% p.m.` : 'See note'}${financeCharge.note ? ` (${financeCharge.note})` : ''}`
    : 'Not verified'

  const feeStructureType = isLifetimeFree
    ? 'Lifetime Free (₹0 joining & ₹0 annual fee)'
    : card.waivers.length > 0
      ? 'Paid card with conditional fee waiver'
      : 'Paid card (no renewal waiver verified)'

  const creditingFact = card.otherFacts.find((f) => /credit|redemption|timing/i.test(f.label))
  const hasAffiliate = isValidHttpsUrl(card.affiliateUrl)
  const stickyHref = hasAffiliate ? card.affiliateUrl : card.officialUrl
  const roundedEffectiveFee = formatRoundedEffectiveFee(card.annualFee, '₹0 Lifetime Free')

  const eligibility = card.eligibility
  const hasEligibility = Boolean(
    eligibility &&
      (eligibility.minAge != null ||
        eligibility.maxAge != null ||
        eligibility.minMonthlyIncomeInr != null ||
        eligibility.inviteOnly ||
        eligibility.notes)
  )

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Credit Cards', href: '/cards' },
    { label: card.name },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FinancialProduct',
          name: card.name,
          description: card.summary,
          provider: {
            '@type': 'BankOrCreditUnion',
            name: card.bank,
          },
          feesAndCommissionsSpecification: `Joining Fee: ${joiningLabel}. Annual Fee: ${annualLabel}. Waiver: ${waiverSummary}.`,
        }}
      />
      {card.faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: card.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          }}
        />
      )}

      <Navbar currentPath="/cards" />

      <main id="main-content" className="flex-1 bg-[#FFFFFF] pb-24 lg:pb-16">
        {/* 00 — Above-the-Fold Editorial Card Masthead */}
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-8">
            <Breadcrumb items={breadcrumbs} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start border-t border-[#111827] pt-8">
              <div className="lg:col-span-4 space-y-5">
                <NeutralCardVisual
                  cardName={card.name}
                  bankName={card.bank}
                  cardType={primaryCategoryName}
                  feeLabel={annualLabel}
                  imageUrl={card.cardImage}
                  imageAlt={card.cardImageAlt}
                  priority
                />
                <div className="flex flex-wrap gap-2 text-xs pt-1">
                  {card.categories.map((cat) => (
                    <Link
                      key={cat}
                      href={`/cards?category=${encodeURIComponent(cat)}`}
                      className="px-2.5 py-1 bg-[#FFFFFF] border border-[#D9DEE5] hover:border-[#111827] text-[#111827] font-mono text-[11px] uppercase tracking-[0.06em] transition-colors"
                    >
                      {getCategoryLabel(cat).replace(' Cards', '')}
                    </Link>
                  ))}
                </div>
                <div className="text-xs text-[#4B5563] border-t border-[#D9DEE5] pt-3">
                  Network: <strong className="text-[#111827]">{card.networks.join(', ') || 'Not available'}</strong>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <span className="ledger-stamp">Official Source Verified</span>
                  <span className="font-mono text-[11px] text-[#4B5563]">
                    Issuer: <strong className="text-[#111827]">{card.bank}</strong>
                  </span>
                  <span className="font-mono text-[11px] text-[#4B5563]">
                    Verified: <strong className="text-[#111827]">{formatDisplayDate(card.lastVerifiedAt)}</strong>
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="swiss-display text-[clamp(2rem,4.4vw,3.75rem)] text-[#111827]">
                    {card.name}
                  </h1>
                  <p className="text-[15px] sm:text-base text-[#4B5563] leading-relaxed max-w-2xl">
                    {card.summary}
                  </p>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-b border-[#D9DEE5] py-5 text-xs tabular-nums">
                  <div>
                    <dt className="swiss-label text-[#4B5563]">Joining Fee</dt>
                    <dd className="font-mono font-bold text-sm text-[#111827] mt-1.5">{joiningLabel}</dd>
                    <SourceCitation url={card.joiningFee.sourceUrl} checkedAt={card.joiningFee.lastCheckedAt} />
                  </div>
                  <div>
                    <dt className="swiss-label text-[#4B5563]">Annual Fee</dt>
                    <dd className="font-mono font-bold text-sm text-[#111827] mt-1.5">{annualLabel}</dd>
                    <SourceCitation url={card.annualFee.sourceUrl} checkedAt={card.annualFee.lastCheckedAt} />
                  </div>
                  <div>
                    <dt className="swiss-label text-[#4B5563]">Best Suited For</dt>
                    <dd className="font-heading font-bold text-sm text-[#111827] mt-1.5">
                      {primaryCategoryName.replace(' Cards', '')}
                    </dd>
                  </div>
                  <div>
                    <dt className="swiss-label text-[#4B5563]">Fee Type</dt>
                    <dd className="font-heading font-bold text-sm text-[#2F4A3E] mt-1.5">
                      {isLifetimeFree ? 'Lifetime Free' : card.waivers.length > 0 ? 'Waivable' : 'Standard Paid'}
                    </dd>
                  </div>
                </dl>

                <div className="bg-[#FFFFFF] border-l-2 border-[#2F4A3E] border-t border-r border-b border-t-[#D9DEE5] border-r-[#D9DEE5] border-b-[#D9DEE5] px-5 py-3.5 text-[13px] sm:text-sm">
                  <span className="swiss-label text-[#4B5563] mr-2">Key Benefit</span>
                  <span className="font-heading font-bold text-[#2F4A3E]">{card.headlineBenefit}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <TrackView
                    event="card_view"
                    params={{
                      card_id: card.slug,
                      card_name: card.name,
                      bank_name: card.bank,
                      category: card.categories[0] || 'cashback',
                    }}
                  />
                  <ApplyButton
                    bankName={card.bank}
                    cardId={card.slug}
                    cardName={card.name}
                    ctaLocation="card_detail_hero"
                    affiliateUrl={card.affiliateUrl}
                    officialUrl={card.officialUrl}
                    primaryLabel="Apply on Official Website →"
                  />
                  <Link
                    href={`/compare?cards=${encodeURIComponent(card.slug)}`}
                    className="swiss-btn-secondary px-5 py-3 text-sm rounded-none shrink-0"
                  >
                    Compare This Card
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Grid + Sticky Swiss Summary Rail */}
        <section className="py-12 sm:py-16">
          <div className="swiss-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-14 text-sm min-w-0">
              {/* 01 — Cashback & Reward Benefits */}
              <section className="space-y-5">
                <SectionHeading
                  index="01"
                  label="Earn Structure"
                  title="Cashback and Reward Benefits"
                />
                <p className="text-[13px] text-[#4B5563]">
                  Category-wise breakdown with minimum transaction rules, cycle caps, and official citations. Headline rates apply only to eligible MCCs.
                </p>

                {card.cashbackRules.length === 0 ? (
                  <p className="text-xs text-[#4B5563]">Not verified.</p>
                ) : (
                  <div className="overflow-x-auto border-t border-b border-[#D9DEE5] bg-[#FFFFFF]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#F4F3EF] border-b border-[#111827]">
                        <tr>
                          <th className="px-4 py-3 swiss-label text-[#111827]">Category / Tier</th>
                          <th className="px-4 py-3 swiss-label text-[#111827]">Rate</th>
                          <th className="px-4 py-3 swiss-label text-[#111827]">Cap &amp; Conditions</th>
                          <th className="px-4 py-3 swiss-label text-[#111827]">Source</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D9DEE5]">
                        {card.cashbackRules.map((rule, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-4 align-top">
                              <div className="font-heading font-bold text-[13px] text-[#111827]">{rule.label}</div>
                              <div className="text-[#4B5563] mt-1 capitalize">
                                Channel: {rule.channel}
                                {rule.merchants ? ` · ${rule.merchants}` : ''}
                              </div>
                            </td>
                            <td className="px-4 py-4 align-top font-mono font-bold text-sm text-[#2F4A3E] tabular-nums whitespace-nowrap">
                              {typeof rule.ratePercent === 'number' ? `${rule.ratePercent}%` : 'Not verified'}
                            </td>
                            <td className="px-4 py-4 align-top text-[#4B5563] space-y-1">
                              <div>{rule.capNote || (rule.capType === 'none' ? 'Uncapped on eligible spends' : 'See official T&Cs')}</div>
                              {rule.minTxnInr != null && (
                                <div className="font-mono text-[11px] text-[#111827]">
                                  Min txn: {formatInrAmount(rule.minTxnInr)}
                                </div>
                              )}
                              {rule.condition && <div>Condition: {rule.condition}</div>}
                            </td>
                            <td className="px-4 py-4 align-top whitespace-nowrap">
                              <SourceCitation url={rule.sourceUrl} checkedAt={rule.lastCheckedAt} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {creditingFact && (
                  <div className="border-l-2 border-[#D9BC80] bg-[#F4F3EF] px-5 py-4 text-xs text-[#4B5563] space-y-1">
                    <div className="font-heading font-bold text-[#111827]">{creditingFact.label}</div>
                    <p>{creditingFact.value}</p>
                    <SourceCitation url={creditingFact.sourceUrl} checkedAt={creditingFact.lastCheckedAt} />
                  </div>
                )}

                <p className="text-xs text-[#4B5563]">
                  Want to estimate net benefit after caps and 18% GST? Try our{' '}
                  <Link href="/calculator" className="underline underline-offset-4 text-[#111827] font-semibold">
                    Cashback Calculator →
                  </Link>
                </p>
              </section>

              {/* 02 — Who Should Consider This Card? */}
              <section className="space-y-5">
                <SectionHeading
                  index="02"
                  label="Fit Assessment"
                  title="Who Should Consider This Card?"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                  <div className="border-r border-b border-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-3">
                    <h3 className="swiss-label text-[#2F4A3E]">May Suit You If</h3>
                    <ul className="list-disc pl-4 space-y-2 text-[13px] text-[#111827] leading-relaxed">
                      <li>Your regular spending fits <strong>{card.categories.map(getCategoryLabel).join(', ')}</strong>.</li>
                      {card.pros.slice(0, 3).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-r border-b border-[#D9DEE5] p-6 bg-[#FFFFFF] space-y-3">
                    <h3 className="swiss-label text-[#9A3412]">May Not Suit You If</h3>
                    <ul className="list-disc pl-4 space-y-2 text-[13px] text-[#4B5563] leading-relaxed">
                      {card.cons.length > 0 ? (
                        card.cons.map((item, i) => <li key={i}>{item}</li>)
                      ) : (
                        <li>Review official exclusions and renewal fee terms before applying.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 03 — Fees and Charges */}
              <section className="space-y-5">
                <SectionHeading
                  index="03"
                  label="Cost Schedule"
                  title="Credit Card Fees and Charges"
                />
                <div className="overflow-x-auto border-t border-b border-[#D9DEE5] bg-[#FFFFFF]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-[#F4F3EF] border-b border-[#111827]">
                      <tr>
                        <th className="px-4 py-3 swiss-label text-[#111827]">Fee / Charge</th>
                        <th className="px-4 py-3 swiss-label text-[#111827]">Verified Value</th>
                        <th className="px-4 py-3 swiss-label text-[#111827]">Notes &amp; Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D9DEE5]">
                      <tr>
                        <td className="px-4 py-3.5 font-semibold text-[#111827]">Joining Fee</td>
                        <td className="px-4 py-3.5 font-mono tabular-nums text-[#111827]">{joiningLabel}</td>
                        <td className="px-4 py-3.5"><SourceCitation url={card.joiningFee.sourceUrl} checkedAt={card.joiningFee.lastCheckedAt} /></td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 font-semibold text-[#111827]">Annual / Renewal Fee</td>
                        <td className="px-4 py-3.5 font-mono tabular-nums text-[#111827]">{annualLabel}</td>
                        <td className="px-4 py-3.5">
                          <div className="text-[#4B5563]">{feeStructureType}</div>
                          <SourceCitation url={card.annualFee.sourceUrl} checkedAt={card.annualFee.lastCheckedAt} />
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 font-semibold text-[#111827]">Fee Waiver Condition</td>
                        <td className="px-4 py-3.5 text-[#111827]">{waiverSummary}</td>
                        <td className="px-4 py-3.5 text-[#4B5563]">
                          {card.waivers[0]?.note || (isLifetimeFree ? 'No waiver needed.' : 'Check official MITC.')}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 font-semibold text-[#111827]">Foreign Currency Markup</td>
                        <td className="px-4 py-3.5 font-mono text-[#111827]">{forexSummary}</td>
                        <td className="px-4 py-3.5 text-[#4B5563]">
                          {forexCharge?.note || 'Refer to bank MITC.'}
                        </td>
                      </tr>
                      {card.charges
                        .filter((ch) => ch !== forexCharge)
                        .map((ch, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-3.5 font-semibold text-[#111827]">{ch.label}</td>
                            <td className="px-4 py-3.5 font-mono tabular-nums text-[#111827]">
                              {ch.ratePercent != null ? `${ch.ratePercent}%` : ch.flatInr != null ? formatInrAmount(ch.flatInr) : 'See note'}
                              {ch.gstPercent != null ? ` + ${ch.gstPercent}% GST` : ''}
                            </td>
                            <td className="px-4 py-3.5">
                              {ch.note && <div className="text-[#4B5563]">{ch.note}</div>}
                              <SourceCitation url={ch.sourceUrl} checkedAt={ch.lastCheckedAt} />
                            </td>
                          </tr>
                        ))}
                      <tr>
                        <td className="px-4 py-3.5 font-semibold text-[#111827]">GST Applicability</td>
                        <td className="px-4 py-3.5 text-[#111827]">18% (where taxes apply)</td>
                        <td className="px-4 py-3.5 text-[#4B5563]">As per applicable Indian GST rules on bank fees.</td>
                      </tr>
                      {!financeCharge && (
                        <tr>
                          <td className="px-4 py-3.5 font-semibold text-[#111827]">Finance / Late Payment / Cash Advance Charges</td>
                          <td className="px-4 py-3.5 text-[#4B5563]">Not verified</td>
                          <td className="px-4 py-3.5 text-[#4B5563]">
                            {card.officialMitcUrl ? (
                              <a href={card.officialMitcUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-[#111827]">
                                Check official MITC / KFS PDF
                              </a>
                            ) : (
                              'Check official bank MITC.'
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs text-[#4B5563] bg-[#F4F3EF] border-l-2 border-[#D9BC80] px-4 py-3">
                  Credit card fees and terms can change. Always verify the latest official bank documentation before applying.
                </p>
              </section>

              {/* 04 — Additional Verified Terms */}
              {card.otherFacts.length > 0 && (
                <section className="space-y-5">
                  <SectionHeading
                    index="04"
                    label="Fine Print"
                    title="Additional Verified Terms"
                  />
                  <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5] text-xs">
                    {card.otherFacts.map((fact, idx) => (
                      <div key={idx} className="border-r border-b border-[#D9DEE5] p-5 bg-[#F4F3EF] space-y-1.5">
                        <dt className="font-heading font-bold text-[13px] text-[#111827]">{fact.label}</dt>
                        <dd className="text-[#4B5563] leading-relaxed">{fact.value}</dd>
                        <SourceCitation url={fact.sourceUrl} checkedAt={fact.lastCheckedAt} />
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* 05 — Excluded Categories */}
              <section className="space-y-5">
                <SectionHeading
                  index="05"
                  label="Zero-Earn MCCs"
                  title="Excluded Transaction Categories"
                />
                {card.exclusions.length === 0 ? (
                  <p className="text-xs text-[#4B5563]">Not verified.</p>
                ) : (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5] text-xs">
                    {card.exclusions.map((ex, idx) => (
                      <li key={idx} className="border-r border-b border-[#D9DEE5] p-5 bg-[#FFFFFF] space-y-1">
                        <div className="font-heading font-bold text-[13px] text-[#111827]">{ex.label}</div>
                        {ex.mccCodes && ex.mccCodes.length > 0 && (
                          <div className="font-mono text-[11px] text-[#9A3412]">MCCs: {ex.mccCodes.join(', ')}</div>
                        )}
                        {ex.effectiveFrom && (
                          <div className="text-[#4B5563]">Effective: {formatDisplayDate(ex.effectiveFrom)}</div>
                        )}
                        {ex.note && <div className="text-[#4B5563]">{ex.note}</div>}
                        <SourceCitation url={ex.sourceUrl} checkedAt={ex.lastCheckedAt} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 06 — Advantages and Limitations */}
              {(card.pros.length > 0 || card.cons.length > 0) && (
                <section className="space-y-5">
                  <SectionHeading
                    index="06"
                    label="Balanced View"
                    title="Advantages and Limitations"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                    <div className="border-r border-b border-[#D9DEE5] p-6 bg-[#EEF2EF] space-y-3">
                      <h3 className="swiss-label text-[#2F4A3E]">Advantages</h3>
                      <ul className="list-disc pl-4 space-y-2 text-[13px] text-[#111827] leading-relaxed">
                        {card.pros.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                    <div className="border-r border-b border-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-3">
                      <h3 className="swiss-label text-[#9A3412]">Limitations</h3>
                      <ul className="list-disc pl-4 space-y-2 text-[13px] text-[#4B5563] leading-relaxed">
                        {card.cons.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {/* 07 — Eligibility & Application Process */}
              <section className="space-y-5">
                <SectionHeading
                  index="07"
                  label="Application Guide"
                  title="Eligibility and Application Process"
                />

                <div className="border border-[#D9DEE5] p-6 bg-[#FFFFFF] space-y-3 text-xs">
                  <h3 className="swiss-label text-[#111827]">Verified Eligibility Criteria</h3>
                  {!hasEligibility ? (
                    <p className="text-[#4B5563] leading-relaxed">
                      Not verified (criteria were not available in the official KFS/MITC PDFs reviewed). Check the issuing bank&apos;s official product page.
                    </p>
                  ) : (
                    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                      <div>
                        <dt className="swiss-label text-[#4B5563]">Age Range</dt>
                        <dd className="font-mono font-semibold text-[#111827] mt-1">
                          {eligibility?.minAge != null || eligibility?.maxAge != null
                            ? `${eligibility?.minAge ?? 'Not verified'} – ${eligibility?.maxAge ?? 'Not verified'} years`
                            : 'Not verified'}
                        </dd>
                      </div>
                      <div>
                        <dt className="swiss-label text-[#4B5563]">Min Monthly Income</dt>
                        <dd className="font-mono font-semibold text-[#111827] mt-1">
                          {eligibility?.minMonthlyIncomeInr != null
                            ? formatInrAmount(eligibility.minMonthlyIncomeInr)
                            : 'Not verified'}
                        </dd>
                      </div>
                      <div>
                        <dt className="swiss-label text-[#4B5563]">Application Channel</dt>
                        <dd className="font-semibold text-[#111827] mt-1">
                          {eligibility?.inviteOnly ? 'Invite-only' : 'Official issuer portal'}
                        </dd>
                      </div>
                      {eligibility?.notes && (
                        <div className="sm:col-span-3 text-[#4B5563] pt-2 border-t border-[#D9DEE5]">
                          <strong className="text-[#111827]">Additional notes: </strong>{eligibility.notes}
                        </div>
                      )}
                    </dl>
                  )}
                  {eligibility?.sourceUrl && (
                    <SourceCitation url={eligibility.sourceUrl} checkedAt={eligibility.lastCheckedAt} />
                  )}
                </div>

                <ol className="grid grid-cols-1 sm:grid-cols-5 border-t border-l border-[#D9DEE5] text-xs">
                  {[
                    ['01', 'Review card features'],
                    ['02', 'Check eligibility'],
                    ['03', 'Visit bank page'],
                    ['04', 'Submit application'],
                    ['05', 'Await bank decision'],
                  ].map(([num, label]) => (
                    <li
                      key={num}
                      className="border-r border-b border-[#D9DEE5] p-4 bg-[#F4F3EF] space-y-2"
                    >
                      <span className="swiss-index text-[#7A602B] block">{num}</span>
                      <span className="font-medium text-[#111827] block">{label}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-[11px] text-[#4B5563]">
                  We do not run an application form or collect PAN, Aadhaar, OTPs, CVV, or card numbers on this website.
                </p>
              </section>

              {/* 08 — Similar Cards Comparison */}
              {similarCards.length > 0 && (
                <section className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#111827] pb-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="swiss-index text-[#7A602B]">08</span>
                        <span className="swiss-label text-[#4B5563]">Alternatives</span>
                      </div>
                      <h2 className="font-heading font-extrabold text-2xl sm:text-[28px] tracking-[-0.03em] text-[#111827]">
                        Compare With Similar Cards
                      </h2>
                    </div>
                    <Link href="/cards" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#111827] underline underline-offset-4">
                      Browse all →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-[#D9DEE5]">
                    {similarCards.map((alt) => (
                      <div
                        key={alt.slug}
                        className="border-r border-b border-[#D9DEE5] p-5 bg-[#FFFFFF] flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2 text-xs">
                          <div className="swiss-label text-[#4B5563]">{alt.bank}</div>
                          <div className="font-heading font-bold text-[15px] text-[#111827] leading-snug">{alt.name}</div>
                          <div className="font-mono text-[#111827] tabular-nums">
                            {formatRoundedEffectiveFee(alt.annualFee)}
                          </div>
                          <div className="text-[#2F4A3E] font-medium leading-snug">{alt.headlineBenefit}</div>
                        </div>
                        <div className="flex flex-col gap-2 pt-3 border-t border-[#D9DEE5] text-xs">
                          <Link
                            href={`/cards/${alt.slug}`}
                            className="swiss-btn-primary py-2.5 text-xs rounded-none"
                          >
                            View Details
                          </Link>
                          <Link
                            href={`/compare?cards=${encodeURIComponent(`${card.slug},${alt.slug}`)}`}
                            className="swiss-btn-secondary py-2 text-xs rounded-none"
                          >
                            Compare vs This
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 08b — Related Guides (Bidirectional Topic Cluster) */}
              {relatedGuides.length > 0 && (
                <section className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#111827] pb-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="swiss-index text-[#7A602B]">09</span>
                        <span className="swiss-label text-[#4B5563]">Deep Dives</span>
                      </div>
                      <h2 className="font-heading font-extrabold text-2xl sm:text-[28px] tracking-[-0.03em] text-[#111827]">
                        Related Guides for This Card
                      </h2>
                    </div>
                    <Link href="/guides" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#111827] underline underline-offset-4">
                      All guides →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                    {relatedGuides.map((rg) => (
                      <Link
                        key={rg.slug}
                        href={`/guides/${rg.slug}`}
                        className="border-r border-b border-[#D9DEE5] p-5 bg-[#FFFFFF] hover:bg-[#F4F3EF] transition-colors flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <span className="swiss-label text-[#2F4A3E]">{rg.category}</span>
                          <h3 className="font-heading font-bold text-[15px] text-[#111827] leading-snug">
                            {rg.title}
                          </h3>
                          <p className="text-xs text-[#4B5563] leading-relaxed">{rg.description}</p>
                        </div>
                        <span className="font-mono text-[10px] text-[#4B5563]">
                          {rg.readingTimeMinutes} min read · Read →
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* 09 — FAQs */}
              {card.faqs.length > 0 && (
                <section className="space-y-5">
                  <SectionHeading
                    index={relatedGuides.length > 0 ? '10' : '09'}
                    label="Questions"
                    title="Frequently Asked Questions"
                  />
                  <div className="border-t border-[#D9DEE5] divide-y divide-[#D9DEE5]">
                    {card.faqs.map((faq, idx) => (
                      <details key={idx} className="group py-5">
                        <summary className="font-heading font-bold text-[15px] text-[#111827] cursor-pointer list-none flex items-center justify-between gap-4">
                          <span>{faq.question}</span>
                          <span aria-hidden="true" className="font-mono text-[#4B5563] group-open:rotate-45 transition-transform text-xl leading-none shrink-0">+</span>
                        </summary>
                        <p className="text-[13px] sm:text-sm text-[#4B5563] mt-3 leading-relaxed max-w-2xl">{faq.answer}</p>
                        <SourceCitation url={faq.sourceUrl} checkedAt={faq.lastCheckedAt} />
                      </details>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sticky Desktop Swiss Sidebar */}
            <aside className="lg:col-span-4 space-y-6 text-xs lg:sticky lg:top-24">
              {/* Quick Card Summary */}
              <div className="border border-[#111827] p-6 bg-[#FFFFFF] space-y-4">
                <h2 className="swiss-label text-[#111827] border-b border-[#D9DEE5] pb-3">
                  Quick Card Summary
                </h2>
                <dl className="divide-y divide-[#D9DEE5] text-xs">
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4B5563]">Joining Fee</dt>
                    <dd className="font-mono font-semibold text-[#111827] text-right">{joiningLabel}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4B5563]">Annual / Renewal Fee</dt>
                    <dd className="font-mono font-semibold text-[#111827] text-right">{annualLabel}</dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#4B5563]">Fee Waiver</dt>
                    <dd className="font-semibold text-[#111827]">{waiverSummary}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4B5563]">Forex Markup</dt>
                    <dd className="font-mono font-semibold text-[#111827] text-right">{forexSummary}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4B5563]">Finance / Interest Rate</dt>
                    <dd className="font-mono font-semibold text-[#111827] text-right">{financeSummary}</dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#4B5563]">Eligibility</dt>
                    <dd className="font-semibold text-[#111827]">{eligibilitySummary}</dd>
                  </div>
                </dl>

                <div className="pt-2 space-y-2.5">
                  <ApplyButton
                    bankName={card.bank}
                    affiliateUrl={card.affiliateUrl}
                    officialUrl={card.officialUrl}
                    primaryLabel="Apply on Official Website →"
                    className="w-full"
                  />
                  <Link
                    href={`/compare?cards=${encodeURIComponent(card.slug)}`}
                    className="swiss-btn-secondary w-full py-2.5 text-xs rounded-none"
                  >
                    Compare This Card
                  </Link>
                </div>
              </div>

              {/* Verification & Official Sources */}
              <div className="border border-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-4">
                <h2 className="swiss-label text-[#111827] border-b border-[#D9DEE5] pb-3">
                  Verification &amp; Sources
                </h2>
                <div className="space-y-1 text-[#4B5563]">
                  <div>Status: <strong className="text-[#2F4A3E]">Verified against official PDFs</strong></div>
                  <div>Last verified: <strong className="font-mono text-[#111827]">{formatDisplayDate(card.lastVerifiedAt)}</strong></div>
                </div>
                <ul className="space-y-2.5 border-t border-[#D9DEE5] pt-3">
                  {card.officialSources.map((src, idx) => (
                    <li key={idx}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 font-semibold text-[#111827]">
                        {src.label}
                      </a>
                      <div className="font-mono text-[10px] text-[#4B5563] mt-0.5">
                        Checked {formatDisplayDate(src.checkedAt)}
                        {src.effectiveDate ? ` · Effective ${formatDisplayDate(src.effectiveDate)}` : ''}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-[#D9DEE5] flex flex-wrap gap-4 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <Link href="/editorial-method" className="text-[#111827] underline underline-offset-4">
                    Editorial Policy
                  </Link>
                  <Link href="/calculator" className="text-[#111827] underline underline-offset-4">
                    Calculator
                  </Link>
                  <Link href="/guides" className="text-[#111827] underline underline-offset-4">
                    Guides
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom CTA (reveals after 20% scroll) */}
      <StickyMobileCardBar
        cardId={card.slug}
        cardName={card.name}
        bankName={card.bank}
        effectiveFeeLabel={roundedEffectiveFee}
        href={stickyHref}
        isAffiliate={hasAffiliate}
      />

      <Footer />
    </>
  )
}
