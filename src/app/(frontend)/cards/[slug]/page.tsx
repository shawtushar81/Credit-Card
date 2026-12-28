import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'
import { getPublishedCardBySlug } from '@/lib/data/payload'
import { formatDisplayDate, formatFeeSummary, formatInrAmount } from '@/lib/format'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { card } = await getPublishedCardBySlug(slug)
  if (!card) {
    return { title: 'Credit Card Details — Cashback Credit Card' }
  }
  return {
    title: card.seo?.title || `${card.name} — Fees, Cashback Rules & Terms`,
    description: card.seo?.description || card.summary,
  }
}

function SourceCitation({ url, checkedAt }: { url?: string | null; checkedAt?: string | null }) {
  return (
    <div className="text-[11px] text-[#687386] bg-[#FFFFFF] mt-1">
      Checked: {formatDisplayDate(checkedAt)}
      {url ? (
        <>
          {' • '}
          <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-[#101D35]">
            Official source
          </a>
        </>
      ) : null}
    </div>
  )
}

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { dbStatus, card } = await getPublishedCardBySlug(slug)

  if (dbStatus === 'ok' && !card) {
    notFound()
  }

  if (dbStatus !== 'ok' || !card) {
    return (
      <>
        <Navbar currentPath="/cards" />
        <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <DataErrorBanner status={dbStatus === 'unconfigured' ? 'unconfigured' : 'error'} />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const imageObj = typeof card.cardImage === 'object' && card.cardImage ? card.cardImage : null
  const joiningLabel = formatFeeSummary(card.joiningFee, '₹0 (Nil)')
  const annualLabel = card.isLifetimeFree
    ? '₹0 (Lifetime Free)'
    : formatFeeSummary(card.annualFee, '₹0 (Nil)')

  const eligibility = card.eligibility
  const hasEligibility = Boolean(
    eligibility &&
      (eligibility.minAge != null ||
        eligibility.maxAge != null ||
        eligibility.minMonthlyIncomeInr != null ||
        eligibility.inviteOnly ||
        eligibility.notes)
  )

  return (
    <>
      <Navbar currentPath="/cards" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Credit Cards', href: '/cards' },
              { label: card.name },
            ]}
          />

          {/* Above the fold */}
          <section className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <NeutralCardVisual
                cardName={card.name}
                bankName={card.bankName}
                cardType={card.categories?.[0] || 'Cashback'}
                feeLabel={annualLabel}
                imageUrl={imageObj?.url}
                imageAlt={imageObj?.alt}
              />
              <div className="text-xs text-[#687386] bg-[#FFFFFF]">
                Network: <strong className="text-[#172033] uppercase">{card.network?.join(', ') || 'Not available'}</strong>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded border border-[#16865B] bg-[#FFFFFF] text-[#16865B] font-semibold">
                  Official Source Verified
                </span>
                <span className="text-[#687386] bg-[#FFFFFF]">
                  Last checked: <strong className="text-[#172033]">{formatDisplayDate(card.lastCheckedAt)}</strong>
                </span>
                <span className="text-[#687386] bg-[#FFFFFF]">
                  • Issuer: <strong className="text-[#172033]">{card.bankName}</strong>
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#101D35]">
                {card.name}
              </h1>
              <p className="text-sm text-[#687386] bg-[#FFFFFF]">{card.summary}</p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-b border-[#E5E8ED] py-4 text-xs tabular-nums">
                <div>
                  <dt className="text-[#687386] bg-[#FFFFFF]">Joining Fee</dt>
                  <dd className="font-bold text-sm text-[#172033] mt-0.5">{joiningLabel}</dd>
                  <SourceCitation url={card.joiningFee?.sourceUrl} checkedAt={card.joiningFee?.lastCheckedAt} />
                </div>
                <div>
                  <dt className="text-[#687386] bg-[#FFFFFF]">Annual Fee</dt>
                  <dd className="font-bold text-sm text-[#172033] mt-0.5">{annualLabel}</dd>
                  <SourceCitation url={card.annualFee?.sourceUrl} checkedAt={card.annualFee?.lastCheckedAt} />
                </div>
                <div className="col-span-2">
                  <dt className="text-[#687386] bg-[#FFFFFF]">Headline Benefit</dt>
                  <dd className="font-bold text-sm text-[#16865B] bg-[#FFFFFF] mt-0.5">{card.headlineBenefit}</dd>
                </div>
              </dl>

              <div className="pt-1 space-y-2">
                <a
                  href={`/go/${encodeURIComponent(card.slug)}`}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  className="inline-flex items-center px-5 py-3 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-sm font-semibold transition"
                >
                  Apply via Official Partner →
                </a>
                <p className="text-[11px] text-[#687386] bg-[#FFFFFF]">
                  Affiliate Disclosure: Clicking this link may earn us a referral commission at zero extra cost to you (
                  <Link href="/affiliate-disclosure" className="underline text-[#101D35]">
                    read disclosure
                  </Link>
                  ). Approval and credit limits are decided solely by {card.bankName}.
                </p>
              </div>
            </div>
          </section>

          {/* Detailed verified sections */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8 text-sm">
              <section className="space-y-3">
                <h2 className="font-heading font-bold text-xl text-[#101D35]">Cashback &amp; Reward Rules</h2>
                {!card.cashbackRules || card.cashbackRules.length === 0 ? (
                  <p className="text-xs text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <div className="space-y-3">
                    {card.cashbackRules.map((rule, idx) => (
                      <div key={idx} className="border border-[#E5E8ED] rounded-lg p-4 bg-[#FFFFFF] space-y-1 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#101D35] text-sm">{rule.label}</span>
                          <span className="font-bold text-[#16865B] bg-[#FFFFFF] tabular-nums">
                            {typeof rule.ratePercent === 'number' ? `${rule.ratePercent}%` : 'Not available'}
                          </span>
                        </div>
                        <div className="text-[#687386] bg-[#FFFFFF] grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                          <span>Channel: {rule.channel || 'Not available'}</span>
                          <span>Min transaction: {formatInrAmount(rule.minTxnInr)}</span>
                          <span>Cap type: {rule.capType || 'Not available'}</span>
                          <span>Cap value: {rule.capValue != null ? rule.capValue.toLocaleString('en-IN') : 'Not available'}</span>
                          {rule.condition ? <span>Condition: {rule.condition}</span> : null}
                          {rule.merchants ? <span>Merchants: {rule.merchants}</span> : null}
                        </div>
                        <SourceCitation url={rule.sourceUrl} checkedAt={rule.lastCheckedAt} />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-3 border-t border-[#E5E8ED] pt-6">
                <h2 className="font-heading font-bold text-xl text-[#101D35]">Fee Waiver Conditions</h2>
                {!card.waivers || card.waivers.length === 0 ? (
                  <p className="text-xs text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <div className="space-y-3">
                    {card.waivers.map((w, idx) => (
                      <div key={idx} className="border border-[#E5E8ED] rounded-lg p-4 bg-[#FFFFFF] text-xs space-y-1">
                        <div className="font-bold text-[#101D35] capitalize">{w.appliesTo} fee waiver</div>
                        <div className="text-[#172033]">
                          Spend threshold: {formatInrAmount(w.spendInr)}
                          {w.periodDays ? ` within ${w.periodDays} days` : ''}
                        </div>
                        <div className="text-[#687386] bg-[#FFFFFF]">
                          Excluded spends: {w.excludedSpends || 'Not available'}
                        </div>
                        <SourceCitation url={w.sourceUrl} checkedAt={w.lastCheckedAt} />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-3 border-t border-[#E5E8ED] pt-6">
                <h2 className="font-heading font-bold text-xl text-[#101D35]">Excluded Categories</h2>
                {!card.exclusions || card.exclusions.length === 0 ? (
                  <p className="text-xs text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {card.exclusions.map((ex, idx) => (
                      <li key={idx} className="border border-[#E5E8ED] rounded-lg p-3.5 bg-[#FFFFFF]">
                        <div className="font-semibold text-[#172033]">{ex.label}</div>
                        {ex.mccCodes && ex.mccCodes.length > 0 && (
                          <div className="text-[#687386] bg-[#FFFFFF] mt-0.5">MCCs: {ex.mccCodes.join(', ')}</div>
                        )}
                        <SourceCitation url={ex.sourceUrl} checkedAt={ex.lastCheckedAt} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-3 border-t border-[#E5E8ED] pt-6">
                <h2 className="font-heading font-bold text-xl text-[#101D35]">Charges &amp; Surcharges</h2>
                {!card.charges || card.charges.length === 0 ? (
                  <p className="text-xs text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {card.charges.map((ch, idx) => (
                      <div key={idx} className="border border-[#E5E8ED] rounded-lg p-3.5 bg-[#FFFFFF]">
                        <div className="font-semibold text-[#172033]">{ch.label}</div>
                        <div className="text-[#687386] bg-[#FFFFFF] mt-0.5">
                          Rate: {ch.ratePercent != null ? `${ch.ratePercent}%` : 'Not available'} • Flat fee:{' '}
                          {formatInrAmount(ch.flatInr)} • GST: {ch.gstPercent != null ? `${ch.gstPercent}%` : 'Not available'}
                        </div>
                        <SourceCitation url={ch.sourceUrl} checkedAt={ch.lastCheckedAt} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="lg:col-span-4 space-y-6 text-xs">
              <div className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] space-y-3">
                <h2 className="font-heading font-bold text-base text-[#101D35]">Eligibility Criteria</h2>
                {!hasEligibility ? (
                  <p className="text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-[#687386] bg-[#FFFFFF]">Age Range</dt>
                      <dd className="font-semibold text-[#172033]">
                        {eligibility?.minAge != null || eligibility?.maxAge != null
                          ? `${eligibility?.minAge ?? 'Not available'} – ${eligibility?.maxAge ?? 'Not available'} years`
                          : 'Not available'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#687386] bg-[#FFFFFF]">Minimum Monthly Income</dt>
                      <dd className="font-semibold text-[#172033]">{formatInrAmount(eligibility?.minMonthlyIncomeInr)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#687386] bg-[#FFFFFF]">Invite Only</dt>
                      <dd className="font-semibold text-[#172033]">{eligibility?.inviteOnly ? 'Yes' : 'Not available'}</dd>
                    </div>
                    {eligibility?.notes && (
                      <div>
                        <dt className="text-[#687386] bg-[#FFFFFF]">Notes</dt>
                        <dd className="text-[#172033]">{eligibility.notes}</dd>
                      </div>
                    )}
                    <SourceCitation url={eligibility?.sourceUrl} checkedAt={eligibility?.lastCheckedAt} />
                  </dl>
                )}
              </div>

              <div className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] space-y-3">
                <h2 className="font-heading font-bold text-base text-[#101D35]">Other Verified Facts</h2>
                {!card.otherFacts || card.otherFacts.length === 0 ? (
                  <p className="text-[#687386] bg-[#FFFFFF]">Not available.</p>
                ) : (
                  <div className="space-y-3">
                    {card.otherFacts.map((fact, idx) => (
                      <div key={idx} className="border-t border-[#E5E8ED] pt-2.5 first:border-t-0 first:pt-0">
                        <div className="font-semibold text-[#172033]">{fact.label}</div>
                        <div className="text-[#687386] bg-[#FFFFFF] mt-0.5">{fact.value || 'Not available'}</div>
                        <SourceCitation url={fact.sourceUrl} checkedAt={fact.lastCheckedAt} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] space-y-2">
                <h2 className="font-heading font-bold text-base text-[#101D35]">Official Bank Documents</h2>
                <div>
                  {card.officialProductUrl ? (
                    <a href={card.officialProductUrl} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-[#101D35]">
                      Official Product Page
                    </a>
                  ) : (
                    <span className="text-[#687386] bg-[#FFFFFF]">Official Product Page: Not available</span>
                  )}
                </div>
                <div>
                  {card.officialMitcUrl ? (
                    <a href={card.officialMitcUrl} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-[#101D35]">
                      Official MITC / Key Fact Statement
                    </a>
                  ) : (
                    <span className="text-[#687386] bg-[#FFFFFF]">Official MITC: Not available</span>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
