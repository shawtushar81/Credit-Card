'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useCompareTray } from '@/components/comparison/CompareTrayProvider'
import { ApplyButton } from '@/components/ui/ApplyButton'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { CARD_CATEGORIES } from '@/data/site'
import { trackEvent } from '@/lib/analytics'
import { getCardAnnualFeeLabel, getCardJoiningFeeLabel } from '@/lib/comparison'
import {
  CARD_TYPE_OPTIONS,
  FEE_PREFERENCE_OPTIONS,
  INITIAL_FINDER_ANSWERS,
  MONTHLY_SPEND_OPTIONS,
  PRIORITY_OPTIONS,
  recommendCards,
  SPEND_CATEGORY_OPTIONS,
  type CardTypePreference,
  type FeePreference,
  type FinderAnswers,
  type MonthlySpendBand,
  type PriorityGoal,
  type SpendCategory,
} from '@/lib/finder'
import { formatDisplayDate } from '@/lib/format'
import type { CreditCard } from '@/types'

const TOTAL_STEPS = 5

const QUICK_START_CHIPS: ReadonlyArray<{
  label: string
  hint: string
  apply: (prev: FinderAnswers) => FinderAnswers
}> = [
  {
    label: 'Online Shopping',
    hint: 'Amazon, Flipkart & web spends',
    apply: (prev) => ({
      ...prev,
      priorities: ['online-shopping'],
      spendCategories: ['amazon-flipkart'],
    }),
  },
  {
    label: 'Swiggy / Groceries',
    hint: 'Food delivery & quick commerce',
    apply: (prev) => ({
      ...prev,
      priorities: ['dining'],
      spendCategories: ['groceries', 'dining'],
    }),
  },
  {
    label: 'Utility Bills',
    hint: 'Electricity, telecom & WiFi',
    apply: (prev) => ({
      ...prev,
      priorities: ['max-cashback'],
      spendCategories: ['utilities'],
    }),
  },
  {
    label: 'Lifetime Free',
    hint: '₹0 joining & ₹0 annual fee',
    apply: (prev) => ({
      ...prev,
      priorities: ['lifetime-free'],
      feePreference: 'free',
    }),
  },
  {
    label: 'Maximum Cashback',
    hint: 'Compare all verified cards',
    apply: (prev) => ({
      ...prev,
      priorities: ['max-cashback'],
    }),
  },
]

function getPrimaryCategoryLabel(card: CreditCard): string {
  const slug = card.categories[0]
  if (!slug) return 'Everyday Cashback'
  return CARD_CATEGORIES.find((c) => c.slug === slug)?.name.replace(' Cards', '') || slug
}

function toggleArray<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export interface FinderSeed {
  priorities: PriorityGoal[]
  spendCategories: SpendCategory[]
  nonce: number
}

/**
 * Interactive 5-Step Smart Card Finder with Step 1 live immediately on the homepage
 * as large tappable chips — zero extra "Start" click required.
 */
export function SmartCardFinder({
  cards,
  externalSeed = null,
}: {
  cards: readonly CreditCard[]
  externalSeed?: FinderSeed | null
}) {
  const tray = useCompareTray()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<FinderAnswers>(INITIAL_FINDER_ANSWERS)
  const [showResults, setShowResults] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  useEffect(() => {
    if (!externalSeed) return
    setAnswers((prev) => ({
      ...prev,
      priorities: externalSeed.priorities,
      spendCategories: externalSeed.spendCategories,
    }))
    setShowResults(false)
    setShowAll(false)
    if (externalSeed.priorities.length > 0 || externalSeed.spendCategories.length > 0) {
      if (!hasInteracted) {
        setHasInteracted(true)
        trackEvent('finder_started', { cta_location: 'homepage_spending_profile' })
      }
      setStep(2)
    } else {
      setStep(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSeed?.nonce])

  const recommendations = useMemo(() => recommendCards(cards, answers), [cards, answers])
  const visibleRecommendations = showAll ? recommendations : recommendations.slice(0, 3)

  const handleQuickStart = (chip: (typeof QUICK_START_CHIPS)[number]) => {
    if (!hasInteracted) {
      setHasInteracted(true)
      trackEvent('finder_started', { cta_location: 'homepage_finder_chip' })
    }
    setAnswers((prev) => chip.apply(prev))
    trackEvent('finder_question_answered', { step_number: 1, skipped: false })
    setStep(1)
  }

  const goNext = (skipped = false) => {
    if (!hasInteracted) {
      setHasInteracted(true)
      trackEvent('finder_started', { cta_location: 'homepage_finder' })
    }
    trackEvent('finder_question_answered', { step_number: step + 1, skipped })
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
    } else {
      setShowAll(false)
      setShowResults(true)
      trackEvent('finder_completed', { result_count: recommendations.length })
      trackEvent('finder_recommendation_viewed', { result_count: recommendations.length })
    }
  }

  const skipStep = () => {
    if (step === 0) setAnswers((p) => ({ ...p, priorities: [] }))
    else if (step === 1) setAnswers((p) => ({ ...p, spendCategories: [] }))
    else if (step === 2) setAnswers((p) => ({ ...p, monthlySpend: '' }))
    else if (step === 3) setAnswers((p) => ({ ...p, feePreference: '' }))
    else if (step === 4) setAnswers((p) => ({ ...p, cardType: '' }))
    goNext(true)
  }

  const restart = () => {
    setAnswers(INITIAL_FINDER_ANSWERS)
    setStep(0)
    setShowResults(false)
    setShowAll(false)
    setHasInteracted(false)
  }

  return (
    <section id="card-finder" className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-12 sm:py-16 scroll-mt-20">
      <div className="swiss-container">
        <div className="bg-[#FFFFFF] border border-[#D9DEE5] p-6 sm:p-8 lg:p-10">
          {!showResults ? (
            <div className="space-y-6">
              {/* Header + Live Progress Bar */}
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#111827] pb-4">
                <div className="space-y-1.5">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2F4A3E]">
                    Step {step + 1} of {TOTAL_STEPS} · Instant Private Matching
                  </div>
                  <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#111827] tracking-[-0.025em]">
                    {step === 0 && 'Where do you want the most cashback?'}
                    {step === 1 && 'Where do you spend the most?'}
                    {step === 2 && 'Approximate monthly spending'}
                    {step === 3 && 'What annual fee are you comfortable with?'}
                    {step === 4 && 'Which type of card do you prefer?'}
                  </h2>
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={restart}
                    className="text-xs font-semibold text-[#111827] underline underline-offset-4 cursor-pointer"
                  >
                    Start Over
                  </button>
                )}
              </div>

              <div
                className="h-1 w-full bg-[#EAE8E1] overflow-hidden"
                role="progressbar"
                aria-valuenow={step + 1}
                aria-valuemin={1}
                aria-valuemax={TOTAL_STEPS}
                aria-label="Finder progress"
              >
                <div
                  className="h-full bg-[#111827] transition-all duration-300"
                  style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                />
              </div>

              {/* Step 1 — LIVE immediately on homepage */}
              {step === 0 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#D9DEE5]">
                    {QUICK_START_CHIPS.map((chip, idx) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleQuickStart(chip)}
                        className="group min-h-[104px] p-5 border-r border-b border-[#D9DEE5] hover:bg-[#111827] bg-[#FFFFFF] text-left transition-colors cursor-pointer flex flex-col justify-between gap-4"
                      >
                        <span className="swiss-index text-[#7A602B] group-hover:text-[#D9BC80]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="space-y-1">
                          <span className="block font-heading font-bold text-sm text-[#111827] group-hover:text-[#FFFFFF]">
                            {chip.label} →
                          </span>
                          <span className="block text-[12px] text-[#4B5563] group-hover:text-[#D1D5DB] leading-snug">
                            {chip.hint}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Multi-select option drawer for power users */}
                  <details className="text-xs">
                    <summary className="font-semibold text-[#111827] underline underline-offset-4 cursor-pointer">
                      Or pick multiple priorities first
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D9DEE5] mt-3">
                      {PRIORITY_OPTIONS.map((opt) => {
                        const selected = answers.priorities.includes(opt.value)
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                priorities: toggleArray<PriorityGoal>(prev.priorities, opt.value),
                              }))
                            }
                            className={`px-4 py-3 border-r border-b border-[#D9DEE5] text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#111827] text-[#FFFFFF]'
                                : 'bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F4F3EF] hover:text-[#111827]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected && <span aria-hidden="true" className="text-[#D9BC80]">✓</span>}
                          </button>
                        )
                      })}
                    </div>
                  </details>
                </div>
              )}

              {/* Step 2 — Spending Categories */}
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D9DEE5]">
                  {SPEND_CATEGORY_OPTIONS.map((opt) => {
                    const selected = answers.spendCategories.includes(opt.value)
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            spendCategories: toggleArray<SpendCategory>(prev.spendCategories, opt.value),
                          }))
                        }
                        className={`min-h-[56px] px-4 py-3.5 border-r border-b border-[#D9DEE5] text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#111827] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F4F3EF] hover:text-[#111827]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <span aria-hidden="true" className="text-[#D9BC80]">✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Step 3 — Monthly Spend */}
              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
                  {MONTHLY_SPEND_OPTIONS.map((opt) => {
                    const selected = answers.monthlySpend === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            monthlySpend: (selected ? '' : opt.value) as MonthlySpendBand,
                          }))
                        }
                        className={`min-h-[56px] px-4 py-3.5 border-r border-b border-[#D9DEE5] text-left text-sm font-medium tabular-nums flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#111827] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F4F3EF] hover:text-[#111827]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <span aria-hidden="true" className="text-[#D9BC80]">✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Step 4 — Fee Comfort */}
              {step === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
                  {FEE_PREFERENCE_OPTIONS.map((opt) => {
                    const selected = answers.feePreference === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            feePreference: (selected ? '' : opt.value) as FeePreference,
                          }))
                        }
                        className={`min-h-[56px] px-4 py-3.5 border-r border-b border-[#D9DEE5] text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#111827] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F4F3EF] hover:text-[#111827]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <span aria-hidden="true" className="text-[#D9BC80]">✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Step 5 — Card Type */}
              {step === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
                  {CARD_TYPE_OPTIONS.map((opt) => {
                    const selected = answers.cardType === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            cardType: (selected ? '' : opt.value) as CardTypePreference,
                          }))
                        }
                        className={`min-h-[56px] px-4 py-3.5 border-r border-b border-[#D9DEE5] text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#111827] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F4F3EF] hover:text-[#111827]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <span aria-hidden="true" className="text-[#D9BC80]">✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D9DEE5]">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="px-4 py-2.5 rounded-none border border-[#D9DEE5] hover:border-[#111827] text-xs font-semibold text-[#111827] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  ← Back
                </button>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={skipStep}
                    className="px-2 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] underline underline-offset-4 cursor-pointer"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    onClick={() => goNext(false)}
                    className="swiss-btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
                  >
                    {step === TOTAL_STEPS - 1 ? 'Show Recommendations →' : 'Continue →'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Results View */
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111827] pb-4">
                <div>
                  <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#111827] tracking-[-0.025em]">
                    Your Recommended Credit Cards
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                    {recommendations.length > 0
                      ? `Showing ${visibleRecommendations.length} of ${recommendations.length} verified match${recommendations.length === 1 ? '' : 'es'} ranked on your preferences — never commission.`
                      : 'No verified cards matched all of your selected criteria.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setShowResults(false)}
                    className="swiss-btn-secondary px-4 py-2 text-xs rounded-none cursor-pointer"
                  >
                    Modify Answers
                  </button>
                  <button
                    type="button"
                    onClick={restart}
                    className="px-3 py-2 text-[#111827] underline underline-offset-4 cursor-pointer"
                  >
                    Start Over
                  </button>
                </div>
              </div>

              {recommendations.length === 0 ? (
                <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-10 text-center space-y-4">
                  <p className="text-sm font-semibold text-[#111827]">
                    No verified cards matched your current preferences.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3)
                      setShowResults(false)
                    }}
                    className="swiss-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
                  >
                    Adjust Fee Preference
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-l border-[#D9DEE5] items-stretch">
                    {visibleRecommendations.map(({ card, matchReasons, limitations }, idx) => {
                      const inCompare = tray.isInCompare(card.slug)
                      return (
                        <article
                          key={card.slug}
                          className="border-r border-b border-[#D9DEE5] p-6 bg-[#FFFFFF] flex flex-col justify-between gap-5"
                        >
                          <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2 text-xs border-b border-[#D9DEE5] pb-3">
                              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A602B]">
                                {String(idx + 1).padStart(2, '0')} · {getPrimaryCategoryLabel(card)}
                              </span>
                              <span className="font-mono text-[10px] text-[#4B5563] tabular-nums">
                                {formatDisplayDate(card.lastVerifiedAt)}
                              </span>
                            </div>

                            <NeutralCardVisual
                              cardName={card.name}
                              bankName={card.bank}
                              cardType={getPrimaryCategoryLabel(card)}
                              imageUrl={card.cardImage}
                              imageAlt={card.cardImageAlt}
                              compact
                            />

                            <div>
                              <h3 className="font-heading font-bold text-lg text-[#111827] tracking-[-0.02em]">
                                <Link href={`/cards/${card.slug}`} className="hover:underline underline-offset-4">
                                  {card.name}
                                </Link>
                              </h3>
                              <p className="text-xs font-semibold text-[#2F4A3E] mt-1">
                                {card.headlineBenefit}
                              </p>
                            </div>

                            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-b border-[#D9DEE5] py-3 tabular-nums">
                              <div>
                                <dt className="swiss-label text-[#4B5563]">Joining Fee</dt>
                                <dd className="font-mono font-bold text-[#111827] mt-1">{getCardJoiningFeeLabel(card)}</dd>
                              </div>
                              <div>
                                <dt className="swiss-label text-[#4B5563]">Annual Fee</dt>
                                <dd className="font-mono font-bold text-[#111827] mt-1">{getCardAnnualFeeLabel(card)}</dd>
                              </div>
                            </dl>

                            <ul className="list-disc pl-4 space-y-1 text-xs text-[#4B5563]">
                              {matchReasons.slice(0, 3).map((r, i) => (
                                <li key={i}>{r}</li>
                              ))}
                            </ul>

                            {limitations.length > 0 && (
                              <div className="text-[11px] text-[#9A3412] bg-[#FFF6ED] border-l-2 border-[#9A3412] px-3 py-2">
                                <strong>Catch:</strong> {limitations[0]}
                              </div>
                            )}
                          </div>

                          <div className="space-y-2.5 pt-3 border-t border-[#D9DEE5]">
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                href={`/cards/${card.slug}`}
                                onClick={() =>
                                  trackEvent('finder_card_selected', {
                                    card_id: card.slug,
                                    card_name: card.name,
                                    bank_name: card.bank,
                                    cta_location: 'finder_result',
                                  })
                                }
                                className="swiss-btn-primary px-3 py-2.5 text-xs rounded-none text-center"
                              >
                                Full Math
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  tray.toggleCompare(
                                    { slug: card.slug, name: card.name, bank: card.bank },
                                    'finder_result'
                                  )
                                }
                                className={`inline-flex items-center justify-center px-3 py-2.5 border text-xs font-semibold rounded-none cursor-pointer transition-colors ${
                                  inCompare
                                    ? 'bg-[#2F4A3E] border-[#2F4A3E] text-[#FFFFFF]'
                                    : 'bg-[#FFFFFF] border-[#D9DEE5] hover:border-[#111827] text-[#111827]'
                                }`}
                              >
                                {inCompare ? '✓ Added' : '+ Compare'}
                              </button>
                            </div>
                            <ApplyButton
                              bankName={card.bank}
                              cardId={card.slug}
                              cardName={card.name}
                              ctaLocation="finder_result"
                              affiliateUrl={card.affiliateUrl}
                              officialUrl={card.officialUrl}
                              primaryLabel="Apply Now →"
                              compact
                              className="w-full"
                            />
                          </div>
                        </article>
                      )
                    })}
                  </div>

                  {recommendations.length > 3 && (
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAll((v) => !v)}
                        className="swiss-btn-secondary px-6 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
                      >
                        {showAll
                          ? 'Show top 3 only'
                          : `Explore ${recommendations.length - 3} more matching card${recommendations.length - 3 === 1 ? '' : 's'}`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
