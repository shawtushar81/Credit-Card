'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { CreditCard } from '@/types'
import { getCardAnnualFeeLabel } from '@/lib/comparison'
import { computeIsLifetimeFree } from '@/lib/validation'

interface FinderState {
  category: string
  benefit: string
  monthlySpend: string
  firstCard: string
  feeComfort: string
}

const INITIAL_STATE: FinderState = {
  category: '',
  benefit: '',
  monthlySpend: '',
  firstCard: '',
  feeComfort: '',
}

export function SmartCardFinder({ cards }: { cards: readonly CreditCard[] }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<FinderState>(INITIAL_STATE)
  const [showResults, setShowResults] = useState(false)

  const questions = [
    {
      key: 'category' as const,
      title: '1. Which category do you spend most on?',
      options: [
        { value: 'shopping', label: 'Online shopping' },
        { value: 'dining', label: 'Food delivery & dining' },
        { value: 'cashback', label: 'Everyday bills & mixed spends' },
        { value: 'lifetime-free', label: 'Low-commitment everyday use' },
      ],
    },
    {
      key: 'benefit' as const,
      title: '2. What benefits do you prefer?',
      options: [
        { value: 'direct-cashback', label: 'Direct statement cashback' },
        { value: 'partner-value', label: 'Partner ecosystem rewards (Amazon / Swiggy / Airtel)' },
        { value: 'zero-fee', label: 'Zero annual fee simplicity' },
      ],
    },
    {
      key: 'monthlySpend' as const,
      title: '3. What is your approximate monthly spending?',
      options: [
        { value: 'low', label: 'Under ₹10,000 / month' },
        { value: 'medium', label: '₹10,000 – ₹25,000 / month' },
        { value: 'high', label: 'Over ₹25,000 / month' },
      ],
    },
    {
      key: 'firstCard' as const,
      title: '4. Is this your first credit card?',
      options: [
        { value: 'yes', label: 'Yes, my first card' },
        { value: 'no', label: 'No, I already hold a card' },
      ],
    },
    {
      key: 'feeComfort' as const,
      title: '5. What annual fee are you comfortable with?',
      options: [
        { value: 'free', label: '₹0 (Lifetime Free only)' },
        { value: 'under-600', label: 'Up to ₹600 + GST' },
        { value: 'any', label: 'Up to ₹1,200 + GST if rewards beat fee' },
      ],
    },
  ]

  const matches = useMemo(() => {
    const scored = cards.map((card) => {
      const reasons: string[] = []
      let score = 0
      const isLtf = computeIsLifetimeFree(card.joiningFee, card.annualFee)
      const annualFee = card.annualFee.amountInr

      if (answers.category) {
        if (card.categories.includes(answers.category as never)) {
          score += 3
          reasons.push(`Matches your "${answers.category}" spend category`)
        }
      }

      if (answers.benefit === 'direct-cashback' && card.slug === 'sbi-cashback') {
        score += 3
        reasons.push('Auto-credits cashback directly to card statement')
      } else if (
        answers.benefit === 'partner-value' &&
        (card.slug === 'swiggy-blck-hdfc' || card.slug === 'airtel-axis' || card.slug === 'amazon-pay-icici')
      ) {
        score += 3
        reasons.push('Focused on high partner-brand cashback rates')
      } else if (answers.benefit === 'zero-fee' && isLtf) {
        score += 3
        reasons.push('₹0 joining and ₹0 annual fee (lifetime free)')
      }

      if (answers.monthlySpend === 'low' && (isLtf || (annualFee !== null && annualFee <= 500))) {
        score += 2
        reasons.push('Low or zero fixed annual fee suits under ₹10,000/mo spend')
      } else if (answers.monthlySpend === 'high' && card.waivers.some((w) => w.appliesTo === 'renewal')) {
        score += 2
        reasons.push('Annual spend over ₹25,000/mo can exceed the renewal waiver milestone')
      } else if (answers.monthlySpend === 'medium') {
        score += 1
        reasons.push('Balance of fee and eligible cashback rates for mid-range monthly spend')
      }

      if (answers.firstCard === 'yes' && (card.categories.includes('beginner') || isLtf)) {
        score += 2
        reasons.push('Listed as a beginner-friendly or lifetime free option')
      }

      if (answers.feeComfort === 'free') {
        if (!isLtf) return { card, score: -1, reasons: [] }
        score += 2
        reasons.push('Fits your ₹0 lifetime free preference')
      } else if (answers.feeComfort === 'under-600') {
        if (annualFee === null || annualFee > 600) return { card, score: -1, reasons: [] }
        score += 2
        reasons.push(`Annual fee (${getCardAnnualFeeLabel(card)}) is within your limit`)
      } else if (answers.feeComfort === 'any' && annualFee !== null) {
        score += 1
      }

      return { card, score, reasons }
    })

    const hasAnyAnswer = Object.values(answers).some(Boolean)
    return scored
      .filter((item) => item.score >= (hasAnyAnswer ? 1 : 0))
      .sort((a, b) => b.score - a.score)
  }, [cards, answers])

  const currentQ = questions[step]

  const selectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.key]: value }))
    if (step < questions.length - 1) {
      setStep((s) => s + 1)
    } else {
      setShowResults(true)
    }
  }

  const skipStep = () => {
    setAnswers((prev) => ({ ...prev, [currentQ.key]: '' }))
    if (step < questions.length - 1) {
      setStep((s) => s + 1)
    } else {
      setShowResults(true)
    }
  }

  const reset = () => {
    setAnswers(INITIAL_STATE)
    setStep(0)
    setShowResults(false)
  }

  return (
    <section id="card-finder" className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Smart Card Finder</h2>
            <p className="text-sm text-[#172033] mt-1">
              Answer up to 5 optional questions to narrow down verified cards. Runs 100% in your browser — nothing is stored.
            </p>
          </div>
          {(showResults || step > 0) && (
            <button
              type="button"
              onClick={reset}
              className="text-xs font-semibold text-[#101D35] underline cursor-pointer"
            >
              Start over
            </button>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-5 sm:p-7 space-y-5">
          {!showResults ? (
            <>
              <div className="flex items-center justify-between text-xs text-[#687386] bg-[#FFFFFF]">
                <span>Question {step + 1} of {questions.length}</span>
                <div className="flex gap-1" aria-hidden="true">
                  {questions.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-6 rounded-full ${i <= step ? 'bg-[#101D35]' : 'bg-[#E5E8ED]'}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-heading font-bold text-lg text-[#101D35]">{currentQ.title}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.key] === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => selectOption(opt.value)}
                      className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition cursor-pointer ${
                        selected
                          ? 'border-[#101D35] bg-[#101D35] text-[#FFFFFF]'
                          : 'border-[#E5E8ED] bg-[#FFFFFF] text-[#172033] hover:border-[#101D35]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E8ED] text-xs">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="px-3 py-2 rounded-md border border-[#E5E8ED] text-[#172033] disabled:opacity-40 cursor-pointer"
                >
                  ← Back
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={skipStep}
                    className="px-3 py-2 rounded-md text-[#101D35] underline font-semibold cursor-pointer"
                  >
                    Skip question
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResults(true)}
                    className="px-4 py-2 rounded-md bg-[#101D35] text-[#FFFFFF] font-semibold cursor-pointer"
                  >
                    See matches
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-lg text-[#101D35]">
                  {matches.length > 0 ? `${matches.length} Matching Card${matches.length === 1 ? '' : 's'}` : 'No exact matches found'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowResults(false)}
                  className="text-xs font-semibold text-[#101D35] underline cursor-pointer"
                >
                  Edit answers
                </button>
              </div>

              {matches.length === 0 ? (
                <div className="border border-[#E5E8ED] rounded-lg p-5 bg-[#F5F6F8] space-y-3 text-sm text-[#172033]">
                  <p>No verified card matched all your selected constraints (especially the annual fee limit).</p>
                  <p className="text-xs text-[#687386] bg-[#F5F6F8]">
                    Try relaxing the annual fee filter, skipping a question, or browsing the full card directory.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={reset}
                      className="px-4 py-2 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Reset filters
                    </button>
                    <Link
                      href="/cards"
                      className="px-4 py-2 rounded-md border border-[#101D35] text-[#101D35] text-xs font-semibold bg-[#FFFFFF]"
                    >
                      Browse all cards
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {matches.map(({ card, reasons }) => (
                    <div
                      key={card.slug}
                      className="border border-[#E5E8ED] rounded-lg p-4 bg-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#687386] bg-[#FFFFFF]">
                          {card.bank} • Annual fee: <strong className="text-[#172033]">{getCardAnnualFeeLabel(card)}</strong>
                        </div>
                        <div className="font-heading font-bold text-base text-[#101D35]">{card.name}</div>
                        <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{card.headlineBenefit}</div>
                        {reasons.length > 0 && (
                          <ul className="list-disc pl-4 text-xs text-[#687386] bg-[#FFFFFF] pt-1 space-y-0.5">
                            {reasons.slice(0, 3).map((r, idx) => (
                              <li key={idx}>{r}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <Link
                          href={`/cards/${card.slug}`}
                          className="px-4 py-2 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold text-center"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/compare?cards=${encodeURIComponent(card.slug)}`}
                          className="px-4 py-2 rounded-md border border-[#E5E8ED] text-[#101D35] text-xs font-semibold text-center hover:border-[#101D35]"
                        >
                          Compare
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[#687386] bg-[#FFFFFF] pt-2 border-t border-[#E5E8ED]">
                Matches are filtered purely on published card features — never a guarantee of approval or credit limit.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
