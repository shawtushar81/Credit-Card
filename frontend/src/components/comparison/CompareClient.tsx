'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ApplyButton } from '@/components/ui/ApplyButton'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { CARD_CATEGORIES } from '@/data/site'
import { trackEvent } from '@/lib/analytics'
import { calculateVerifiedCardPresets, SPEND_PERSONA_PRESETS } from '@/lib/calculator'
import {
  FEATURED_COMPARE_PAIRS,
  getAlternativeCards,
  getCanonicalPairSlug,
  getCardAnnualFeeLabel,
  getCardCapSummary,
  getCardJoiningFeeLabel,
  getCardWaiverSummary,
  getComparisonInsights,
  MAX_COMPARE_CARDS,
  parseCompareParam,
} from '@/lib/comparison'
import { formatDisplayDate, formatInrAmount, formatRoundedEffectiveFee } from '@/lib/format'
import { filterCardsByQuery } from '@/lib/search'
import type { CreditCard } from '@/types'

function getCategoryLabel(slug: string): string {
  return CARD_CATEGORIES.find((c) => c.slug === slug)?.name.replace(' Cards', '') || slug
}

interface ComparisonRow {
  id: string
  label: string
  getValueText: (card: CreditCard) => string
  getWinnerSlugs?: (cards: readonly CreditCard[]) => string[]
}

interface ComparisonSection {
  id: string
  title: string
  shortLabel: string
  rows: ComparisonRow[]
}

function getBaseCashbackText(card: CreditCard): string {
  const base = card.cashbackRules.find((r) => r.isBaseRate)
  if (!base || base.ratePercent == null) return 'Not available'
  return `${base.ratePercent}% (${base.label})`
}

function getCategoryRatesText(card: CreditCard): string {
  if (card.cashbackRules.length === 0) return 'Not available'
  return card.cashbackRules
    .map((r) => `${r.ratePercent != null ? `${r.ratePercent}%` : 'Not verified'} ${r.label}`)
    .join(' • ')
}

function getRedemptionText(card: CreditCard): string {
  const fact = card.otherFacts.find((f) => /credit|redemption|timing|value/i.test(f.label))
  return fact ? fact.value : 'Not verified'
}

function getForexRateNum(card: CreditCard): number | null {
  const ch = card.charges.find((item) => /forex|foreign currency/i.test(item.label))
  return ch && ch.ratePercent != null ? ch.ratePercent : null
}

function getForexText(card: CreditCard): string {
  const ch = card.charges.find((item) => /forex|foreign currency/i.test(item.label))
  if (!ch) return 'Not verified'
  return `${ch.ratePercent != null ? `${ch.ratePercent}%` : 'Not verified'}${ch.gstPercent != null ? ` + ${ch.gstPercent}% GST` : ''}`
}

function getFuelWaiverText(card: CreditCard): string {
  const fact = card.otherFacts.find((f) => /fuel surcharge waiver/i.test(f.label))
  return fact ? fact.value : 'Not verified'
}

function getOtherFeaturesText(card: CreditCard): string {
  const others = card.otherFacts.filter(
    (f) => !/fuel surcharge waiver|credit|redemption|timing|value/i.test(f.label)
  )
  return others.length > 0 ? others.map((f) => `${f.label}: ${f.value}`).join(' • ') : 'Not available'
}

function getAnnualFeeNum(card: CreditCard): number | null {
  return card.annualFee.gstTotalInr ?? card.annualFee.amountInr
}

function getWaiverSpendNum(card: CreditCard): number | null {
  if (card.joiningFee.amountInr === 0 && card.annualFee.amountInr === 0) return 0
  const rw = card.waivers.find((w) => w.appliesTo === 'renewal' && w.spendInr != null)
  return rw?.spendInr ?? null
}

const SECTIONS: readonly ComparisonSection[] = [
  {
    id: 'basic',
    title: 'A. Basic Information & Fees',
    shortLabel: 'Fees',
    rows: [
      { id: 'bank', label: 'Bank', getValueText: (c) => c.bank },
      {
        id: 'category',
        label: 'Card Category',
        getValueText: (c) => c.categories.map(getCategoryLabel).join(', ') || 'Not available',
      },
      { id: 'joining-fee', label: 'Joining Fee', getValueText: (c) => getCardJoiningFeeLabel(c) },
      {
        id: 'annual-fee',
        label: 'Annual / Renewal Fee',
        getValueText: (c) => formatRoundedEffectiveFee(c.annualFee),
        getWinnerSlugs: (list) => {
          const valid = list.filter((c) => getAnnualFeeNum(c) !== null)
          if (valid.length < 2) return []
          const min = Math.min(...valid.map((c) => getAnnualFeeNum(c) as number))
          const winners = valid.filter((c) => getAnnualFeeNum(c) === min).map((c) => c.slug)
          return winners.length < list.length ? winners : []
        },
      },
      {
        id: 'waiver',
        label: 'Fee Waiver Conditions',
        getValueText: (c) =>
          c.joiningFee.amountInr === 0 && c.annualFee.amountInr === 0
            ? 'Lifetime Free (₹0)'
            : getCardWaiverSummary(c),
        getWinnerSlugs: (list) => {
          const waivable = list.filter((c) => getWaiverSpendNum(c) !== null)
          if (waivable.length === 0) return []
          const min = Math.min(...waivable.map((c) => getWaiverSpendNum(c) as number))
          const winners = waivable.filter((c) => getWaiverSpendNum(c) === min).map((c) => c.slug)
          return winners.length < list.length ? winners : []
        },
      },
    ],
  },
  {
    id: 'cashback',
    title: 'B. Cashback & Rewards',
    shortLabel: 'Cashback',
    rows: [
      {
        id: 'base-cb',
        label: 'Base Cashback Rate',
        getValueText: getBaseCashbackText,
        getWinnerSlugs: (list) => {
          const withBase = list
            .map((c) => ({ slug: c.slug, rate: c.cashbackRules.find((r) => r.isBaseRate)?.ratePercent ?? null }))
            .filter((x): x is { slug: string; rate: number } => x.rate !== null)
          if (withBase.length < 2) return []
          const max = Math.max(...withBase.map((x) => x.rate))
          const winners = withBase.filter((x) => x.rate === max).map((x) => x.slug)
          return winners.length < list.length ? winners : []
        },
      },
      { id: 'cat-cb', label: 'Category-Specific Rates', getValueText: getCategoryRatesText },
      {
        id: 'cap',
        label: 'Monthly / Cycle Cashback Cap',
        getValueText: (c) => getCardCapSummary(c),
        getWinnerSlugs: (list) => {
          const uncapped = list
            .filter((c) => c.cashbackRules.some((r) => r.capType === 'none'))
            .map((c) => c.slug)
          return uncapped.length > 0 && uncapped.length < list.length ? uncapped : []
        },
      },
      { id: 'redemption', label: 'Redemption / Crediting', getValueText: getRedemptionText },
      {
        id: 'exclusions',
        label: 'Cashback Exclusions',
        getValueText: (c) =>
          c.exclusions.length > 0
            ? c.exclusions.slice(0, 6).map((e) => e.label).join('; ') +
              (c.exclusions.length > 6 ? ` (+${c.exclusions.length - 6} more)` : '')
            : 'Not verified',
      },
    ],
  },
  {
    id: 'charges',
    title: 'C. Other Charges & Forex',
    shortLabel: 'Charges',
    rows: [
      {
        id: 'forex',
        label: 'Forex Markup',
        getValueText: getForexText,
        getWinnerSlugs: (list) => {
          const withFx = list
            .map((c) => ({ slug: c.slug, rate: getForexRateNum(c) }))
            .filter((x): x is { slug: string; rate: number } => x.rate !== null)
          if (withFx.length < 2) return []
          const min = Math.min(...withFx.map((x) => x.rate))
          const winners = withFx.filter((x) => x.rate === min).map((x) => x.slug)
          return winners.length < list.length ? winners : []
        },
      },
      { id: 'gst', label: 'GST Applicability', getValueText: () => '18% GST on applicable bank fees' },
      {
        id: 'apr',
        label: 'Finance Charges (APR)',
        getValueText: (c) => {
          const apr = c.charges.find((ch) => /finance|apr/i.test(ch.label))
          return apr?.note || 'Not verified (see MITC)'
        },
      },
    ],
  },
  {
    id: 'eligibility',
    title: 'D. Eligibility & Features',
    shortLabel: 'Eligibility',
    rows: [
      {
        id: 'min-age',
        label: 'Minimum / Maximum Age',
        getValueText: (c) =>
          c.eligibility?.minAge != null || c.eligibility?.maxAge != null
            ? `${c.eligibility?.minAge ?? 'Not verified'} – ${c.eligibility?.maxAge ?? 'Not verified'} years`
            : 'Not verified',
      },
      {
        id: 'income',
        label: 'Verified Income Criteria',
        getValueText: (c) =>
          c.eligibility?.minMonthlyIncomeInr != null
            ? `${formatInrAmount(c.eligibility.minMonthlyIncomeInr)} / month`
            : 'Not verified',
      },
      { id: 'fuel-waiver', label: 'Fuel Surcharge Waiver', getValueText: getFuelWaiverText },
      { id: 'other-features', label: 'Other Card-Specific Facts', getValueText: getOtherFeaturesText },
      { id: 'verified-at', label: 'Last Verified', getValueText: (c) => formatDisplayDate(c.lastVerifiedAt) },
    ],
  },
]

export function CompareClient({
  cards,
  initialSlugs,
  lockUrlSync = false,
}: {
  cards: readonly CreditCard[]
  initialSlugs?: readonly string[]
  lockUrlSync?: boolean
}) {
  if (lockUrlSync) {
    return <CompareMatrix cards={cards} initialSlugs={initialSlugs} lockUrlSync />
  }
  return <CompareHubWithParams cards={cards} initialSlugs={initialSlugs} />
}

function CompareHubWithParams({
  cards,
  initialSlugs,
}: {
  cards: readonly CreditCard[]
  initialSlugs?: readonly string[]
}) {
  const searchParams = useSearchParams()
  const cardsParam = searchParams.get('cards') || ''
  return <CompareMatrix cards={cards} initialSlugs={initialSlugs} cardsParam={cardsParam} lockUrlSync={false} />
}

export function CompareMatrix({
  cards,
  initialSlugs,
  cardsParam = '',
  lockUrlSync = false,
}: {
  cards: readonly CreditCard[]
  initialSlugs?: readonly string[]
  cardsParam?: string
  lockUrlSync?: boolean
}) {

  const defaultSlugs = useMemo(() => {
    if (initialSlugs && initialSlugs.length >= 2) {
      return initialSlugs.filter((s) => cards.some((c) => c.slug === s)).slice(0, MAX_COMPARE_CARDS)
    }
    return ['sbi-cashback', 'swiggy-blck-hdfc'].filter((s) => cards.some((c) => c.slug === s))
  }, [initialSlugs, cards])

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(defaultSlugs)
  const [notice, setNotice] = useState('')
  const [diffOnly, setDiffOnly] = useState(false)
  const [highlightDiff, setHighlightDiff] = useState(false)
  const [presetIdx, setPresetIdx] = useState(1) // Salaried ₹35k/mo
  const [copied, setCopied] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')
  const [pickerCategory, setPickerCategory] = useState('')

  const addBtnRef = useRef<HTMLButtonElement | null>(null)
  const pickerCloseRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (lockUrlSync) return
    if (!cardsParam) {
      setSelectedSlugs(defaultSlugs)
      return
    }
    const parsed = parseCompareParam(cardsParam, cards)
    setSelectedSlugs(parsed.validSlugs)
    const warnings: string[] = []
    if (parsed.invalidSlugs.length > 0) {
      warnings.push(`Ignored unavailable card ID${parsed.invalidSlugs.length > 1 ? 's' : ''}: ${parsed.invalidSlugs.join(', ')}.`)
    }
    if (parsed.truncated) {
      warnings.push(`Comparison is limited to ${MAX_COMPARE_CARDS} cards; extra cards were omitted.`)
    }
    setNotice(warnings.join(' '))
  }, [cardsParam, cards, lockUrlSync, defaultSlugs])

  useEffect(() => {
    if (!pickerOpen) return
    pickerCloseRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPickerOpen(false)
        addBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pickerOpen])

  const selectedCards = useMemo(
    () =>
      selectedSlugs
        .map((slug) => cards.find((c) => c.slug === slug))
        .filter((c): c is CreditCard => Boolean(c)),
    [cards, selectedSlugs]
  )

  // Live "Winner for Your Budget" calculation across verified presets
  const activePreset = SPEND_PERSONA_PRESETS[presetIdx]
  const budgetResults = useMemo(() => {
    const all = calculateVerifiedCardPresets({ ...activePreset.compactSpend, isAmazonPrime: true })
    return selectedCards
      .map((c) => all.find((r) => r.cardSlug === c.slug))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .sort((a, b) => b.netAnnualBenefitInr - a.netAnnualBenefitInr)
  }, [selectedCards, activePreset])

  const topWinner = budgetResults[0]
  const runnerUp = budgetResults[1]

  const insights = useMemo(() => getComparisonInsights(selectedCards), [selectedCards])
  const alternatives = useMemo(() => getAlternativeCards(selectedCards, cards), [selectedCards, cards])

  const pickerCategories = useMemo(
    () => CARD_CATEGORIES.filter((cat) => cards.some((c) => c.categories.includes(cat.slug))),
    [cards]
  )

  const pickerResults = useMemo(() => {
    let list = filterCardsByQuery(cards, pickerQuery)
    if (pickerCategory) {
      list = list.filter((c) => c.categories.includes(pickerCategory as never))
    }
    return list
  }, [cards, pickerQuery, pickerCategory])

  const addCard = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug)) {
      setNotice('That card is already in your comparison.')
      return
    }
    if (selectedSlugs.length >= MAX_COMPARE_CARDS) {
      setNotice(`You can compare a maximum of ${MAX_COMPARE_CARDS} cards at a time. Remove a card first to add another.`)
      return
    }
    setNotice('')
    const card = cards.find((c) => c.slug === slug)
    trackEvent('card_compare_added', {
      card_id: slug,
      card_name: card?.name || slug,
      bank_name: card?.bank || '',
      cta_location: 'compare_page',
    })
    setSelectedSlugs((prev) => [...prev, slug])
  }

  const swapCardAt = (index: number, newSlug: string) => {
    if (!newSlug || selectedSlugs.includes(newSlug)) return
    setSelectedSlugs((prev) => {
      const next = [...prev]
      next[index] = newSlug
      return next
    })
  }

  const removeCard = (slug: string) => {
    setNotice('')
    const card = cards.find((c) => c.slug === slug)
    trackEvent('card_compare_removed', {
      card_id: slug,
      card_name: card?.name || slug,
      bank_name: card?.bank || '',
      cta_location: 'compare_page',
    })
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug))
  }

  const copyShareUrl = async () => {
    const shareUrl = `${window.location.origin}/compare/?cards=${encodeURIComponent(selectedSlugs.join(','))}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setNotice(`Copy this comparison link: ${shareUrl}`)
    }
  }

  const rowDiffers = (row: ComparisonRow): boolean => {
    if (selectedCards.length < 2) return false
    return new Set(selectedCards.map((c) => row.getValueText(c))).size > 1
  }

  return (
    <div className="space-y-8">
      {/* Winner for Your Budget Verdict Card */}
      {selectedCards.length >= 2 && topWinner && (
        <section className="border-t-2 border-[#2F4A3E] border-b border-l border-r border-[#D9DEE5] bg-[#F4F3EF] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D9DEE5] pb-4">
            <div className="space-y-1">
              <span className="swiss-label text-[#2F4A3E]">
                Winner for Your Budget · {activePreset.label} ({activePreset.monthlyTotalLabel})
              </span>
              <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#111827] tracking-[-0.02em]">
                {topWinner.cardName} estimates {formatInrAmount(Math.round(topWinner.netAnnualBenefitInr))}/yr net
                {runnerUp && topWinner.netAnnualBenefitInr > runnerUp.netAnnualBenefitInr
                  ? ` (+${formatInrAmount(Math.round(topWinner.netAnnualBenefitInr - runnerUp.netAnnualBenefitInr))} vs ${runnerUp.cardName})`
                  : ''}
              </h2>
            </div>

            <div data-nosnippet className="flex flex-wrap items-center gap-1.5">
              {SPEND_PERSONA_PRESETS.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={presetIdx === i}
                  onClick={() => setPresetIdx(i)}
                  className={`px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors rounded-none border ${
                    presetIdx === i
                      ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                      : 'bg-[#FFFFFF] text-[#4B5563] border-[#D9DEE5] hover:border-[#111827] hover:text-[#111827]'
                  }`}
                >
                  {p.label} ({p.monthlyTotalLabel})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
            {budgetResults.map((res, idx) => (
              <div
                key={res.cardSlug}
                className="bg-[#FFFFFF] border-r border-b border-[#D9DEE5] p-4 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className={`font-mono text-[10px] uppercase tracking-[0.06em] font-semibold ${idx === 0 ? 'text-[#2F4A3E]' : 'text-[#4B5563]'}`}>
                    {idx === 0 ? 'Highest Est. Net' : `Rank #${idx + 1}`} · {res.effectiveYieldPercent}% Yield
                  </div>
                  <div className="font-heading font-bold text-sm text-[#111827] truncate">{res.cardName}</div>
                  <div className="text-[#4B5563] tabular-nums">
                    {formatInrAmount(Math.round(res.netAnnualBenefitInr))}/yr net · {res.waiverNote}
                  </div>
                </div>
                <Link
                  href={`/cards/${res.cardSlug}`}
                  className={`shrink-0 px-3.5 py-2 rounded-none font-semibold text-[#FFFFFF] whitespace-nowrap transition-colors ${
                    idx === 0 ? 'bg-[#2F4A3E] hover:bg-[#21362D]' : 'bg-[#111827] hover:bg-[#1F2937]'
                  }`}
                >
                  Details →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Control Bar */}
      <div data-nosnippet className="border border-[#D9DEE5] bg-[#FFFFFF] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs uppercase tracking-[0.08em] font-semibold text-[#111827]">
            Selected Cards: <span className="tabular-nums">{selectedCards.length} / {MAX_COMPARE_CARDS}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              ref={addBtnRef}
              type="button"
              onClick={() => setPickerOpen(true)}
              className="swiss-btn-primary px-4 py-2 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
            >
              + Add Card
            </button>

            {selectedCards.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="px-4 py-2 rounded-none border border-[#D9DEE5] bg-[#FFFFFF] hover:border-[#111827] text-[#111827] text-xs font-semibold cursor-pointer transition-colors"
                >
                  {copied ? '✓ URL Copied' : 'Copy Comparison URL'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSlugs([])
                    setNotice('')
                  }}
                  className="px-3 py-2 text-xs font-semibold text-[#111827] underline underline-offset-4 cursor-pointer"
                >
                  Clear All
                </button>
              </>
            )}
          </div>
        </div>

        {selectedCards.length >= 2 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D9DEE5] text-xs">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-[#111827] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={diffOnly}
                  onChange={(e) => setDiffOnly(e.target.checked)}
                  className="rounded-none border-[#B8C1CE] accent-[#2F4A3E]"
                />
                <span>Show Differences Only</span>
              </label>

              <label className="inline-flex items-center gap-2 text-[#4B5563] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={highlightDiff}
                  onChange={(e) => setHighlightDiff(e.target.checked)}
                  className="rounded-none border-[#B8C1CE] accent-[#111827]"
                />
                <span>Highlight Differing Rows</span>
              </label>
            </div>

            <nav aria-label="Jump to comparison section" className="flex flex-wrap gap-2">
              {SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#compare-${sec.id}`}
                  className="px-3 py-1.5 bg-[#F4F3EF] border border-[#D9DEE5] hover:border-[#111827] text-[#111827] font-mono text-[11px] uppercase tracking-[0.06em]"
                >
                  {sec.shortLabel}
                </a>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Notices */}
      {notice && (
        <div
          role="alert"
          className="border-l-2 border-[#9A3412] bg-[#FFF6ED] border-t border-r border-b border-t-[#F4D2B5] border-r-[#F4D2B5] border-b-[#F4D2B5] px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#9A3412] font-medium"
        >
          <span>{notice}</span>
          <button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')} className="font-bold cursor-pointer shrink-0">
            ×
          </button>
        </div>
      )}

      {/* Empty States */}
      {selectedCards.length === 0 ? (
        <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-10 text-center space-y-4">
          <h2 className="font-heading font-bold text-xl text-[#111827]">No cards selected for comparison</h2>
          <p className="text-sm text-[#4B5563] max-w-md mx-auto">
            Add up to {MAX_COMPARE_CARDS} verified credit cards to compare fees, cashback caps, exclusions, and eligibility side by side.
          </p>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="swiss-btn-primary px-6 py-3 text-sm rounded-none cursor-pointer"
          >
            + Add Cards
          </button>
        </div>
      ) : (
        <>
          {/* Responsive Side-by-Side Comparison Matrix (mobile-safe sticky label column) */}
          <div className="overflow-x-auto border border-[#D9DEE5] bg-[#FFFFFF]">
            <table className="w-full min-w-[520px] sm:min-w-[640px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-20 bg-[#FFFFFF] border-b border-[#111827]">
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-30 w-28 sm:w-44 md:w-52 bg-[#F4F3EF] p-3 sm:p-4 swiss-label text-[#111827] align-bottom"
                  >
                    Attribute
                  </th>
                  {selectedCards.map((card, idx) => (
                    <th key={card.slug} scope="col" className="min-w-[165px] sm:min-w-[200px] p-3 sm:p-4 align-top border-l border-[#D9DEE5]">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4B5563] truncate">
                          {card.bank}
                        </span>
                        {selectedCards.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeCard(card.slug)}
                            aria-label={`Remove ${card.name}`}
                            className="text-xs font-bold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </div>

                      <select
                        aria-label={`Swap card ${idx + 1}`}
                        value={card.slug}
                        onChange={(e) => swapCardAt(idx, e.target.value)}
                        className="w-full rounded-none border border-[#D9DEE5] bg-[#F4F3EF] px-2.5 py-2 text-xs font-bold text-[#111827] mb-3 focus:border-[#111827]"
                      >
                        {cards.map((opt) => (
                          <option
                            key={opt.slug}
                            value={opt.slug}
                            disabled={selectedSlugs.includes(opt.slug) && opt.slug !== card.slug}
                          >
                            {opt.name}
                          </option>
                        ))}
                      </select>

                      <div className="hidden sm:block mb-3">
                        <NeutralCardVisual
                          cardName={card.name}
                          bankName={card.bank}
                          cardType={card.categories[0] ? getCategoryLabel(card.categories[0]) : 'Cashback'}
                          feeLabel={formatRoundedEffectiveFee(card.annualFee)}
                          imageUrl={card.cardImage}
                          imageAlt={card.cardImageAlt}
                          compact
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/cards/${card.slug}`}
                          className="swiss-btn-primary flex-1 py-2 px-2.5 text-[11px] rounded-none whitespace-nowrap"
                        >
                          Full Math
                        </Link>
                        <ApplyButton
                          bankName={card.bank}
                          cardId={card.slug}
                          cardName={card.name}
                          ctaLocation="compare_sticky_header"
                          affiliateUrl={card.affiliateUrl}
                          officialUrl={card.officialUrl}
                          primaryLabel="Apply →"
                          compact
                        />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#D9DEE5]">
                {/* Dynamic Net Profit Row */}
                {budgetResults.length > 0 && (
                  <tr className="bg-[#EEF2EF]/60">
                    <th scope="row" className="sticky left-0 z-10 bg-[#EEF2EF] p-3.5 sm:p-4 font-heading font-bold text-[#111827]">
                      Est. Net Profit ({activePreset.monthlyTotalLabel})
                    </th>
                    {selectedCards.map((card) => {
                      const calc = budgetResults.find((b) => b.cardSlug === card.slug)
                      const isWinner = topWinner && calc && calc.netAnnualBenefitInr === topWinner.netAnnualBenefitInr
                      return (
                        <td
                          key={card.slug}
                          className={`p-3.5 sm:p-4 border-l border-[#D9DEE5] align-top tabular-nums ${
                            isWinner ? 'bg-[#EEF2EF] text-[#2F4A3E] font-bold' : 'text-[#4B5563]'
                          }`}
                        >
                          {calc ? (
                            <>
                              <div className="font-mono text-sm font-extrabold">
                                {isWinner && <span className="mr-1">✓</span>}
                                {formatInrAmount(Math.round(calc.netAnnualBenefitInr))}/yr
                              </div>
                              <div className="text-[11px] font-normal text-[#4B5563] mt-0.5">
                                {calc.effectiveYieldPercent}% Yield · {calc.waiverNote}
                              </div>
                            </>
                          ) : (
                            'Not available'
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )}

                {SECTIONS.map((section) => {
                  const visibleRows = diffOnly ? section.rows.filter(rowDiffers) : section.rows
                  if (visibleRows.length === 0) return null
                  return (
                    <tr key={`hdr-${section.id}`} id={`compare-${section.id}`} className="bg-[#F4F3EF] scroll-mt-24">
                      <th
                        colSpan={selectedCards.length + 1}
                        className="p-3 px-4 font-mono font-bold text-[11px] text-[#111827] uppercase tracking-[0.1em] border-t border-[#111827]/20"
                      >
                        {section.title}
                      </th>
                    </tr>
                  )
                }).flatMap((headerRow, sIdx) => {
                  if (!headerRow) return []
                  const section = SECTIONS[sIdx]
                  const visibleRows = diffOnly ? section.rows.filter(rowDiffers) : section.rows
                  return [
                    headerRow,
                    ...visibleRows.map((row) => {
                      const differs = rowDiffers(row)
                      const winners = row.getWinnerSlugs ? row.getWinnerSlugs(selectedCards) : []
                      return (
                        <tr
                          key={row.id}
                          className={
                            highlightDiff && differs
                              ? 'bg-[#F4F3EF]'
                              : highlightDiff && !differs
                                ? 'opacity-55'
                                : ''
                          }
                        >
                          <th scope="row" className="sticky left-0 z-10 bg-[#F4F3EF] p-3.5 sm:p-4 font-semibold text-[#111827] align-top">
                            {row.label}
                          </th>
                          {selectedCards.map((card) => {
                            const isWinner = winners.includes(card.slug)
                            return (
                              <td
                                key={card.slug}
                                className={`p-3.5 sm:p-4 align-top border-l border-[#D9DEE5] leading-relaxed ${
                                  isWinner
                                    ? 'bg-[#EEF2EF] font-semibold text-[#2F4A3E]'
                                    : 'text-[#4B5563]'
                                }`}
                              >
                                {isWinner && <span className="mr-1 font-bold" aria-label="Best in row">✓</span>}
                                {row.getValueText(card)}
                              </td>
                            )
                          })}
                        </tr>
                      )
                    }),
                  ]
                })}
              </tbody>
            </table>
          </div>

          {/* Comparison Insights */}
          {insights.length > 0 && (
            <section className="border-t border-[#111827] pt-8 space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">Comparison Insights</h2>
                <p className="text-[13px] text-[#4B5563] mt-1">
                  Factual highlights derived solely from verified card data. No single universal winner is declared because cards serve different spend profiles.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5] text-xs">
                {insights.map((ins) => (
                  <div key={ins.label} className="border-r border-b border-[#D9DEE5] bg-[#F4F3EF] p-5 space-y-1.5">
                    <div className="swiss-label text-[#4B5563]">{ins.label}</div>
                    <div className="font-heading font-bold text-base text-[#111827]">{ins.value}</div>
                    <p className="text-[#4B5563] leading-relaxed">{ins.note}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Featured Head-to-Head Comparisons (Crawlable Links to Static SEO Pairs) */}
          <section className="border-t border-[#111827] pt-8 space-y-5">
            <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">
              Popular Head-to-Head Comparisons
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5] text-xs">
              {FEATURED_COMPARE_PAIRS.map(([a, b]) => {
                const cardA = cards.find((c) => c.slug === a)
                const cardB = cards.find((c) => c.slug === b)
                if (!cardA || !cardB) return null
                const pairSlug = getCanonicalPairSlug(a, b)
                return (
                  <Link
                    key={pairSlug}
                    href={`/compare/${pairSlug}/`}
                    className="border-r border-b border-[#D9DEE5] hover:bg-[#F4F3EF] p-4 bg-[#FFFFFF] font-semibold text-[#111827] flex items-center justify-between gap-2 transition-colors"
                  >
                    <span>
                      {cardA.name.replace(' Credit Card', '').replace(' Bank', '')} vs{' '}
                      {cardB.name.replace(' Credit Card', '').replace(' Bank', '')}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )
              })}
            </div>
          </section>

          {/* Recommended Alternatives */}
          {alternatives.length > 0 && (
            <section className="border-t border-[#111827] pt-8 space-y-5">
              <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">
                Recommended Alternatives
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-[#D9DEE5]">
                {alternatives.map((alt) => (
                  <div key={alt.slug} className="border-r border-b border-[#D9DEE5] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4 text-xs">
                    <div className="space-y-1.5">
                      <div className="swiss-label text-[#4B5563]">{alt.bank}</div>
                      <div className="font-heading font-bold text-base text-[#111827]">{alt.name}</div>
                      <div className="font-mono text-[#111827] tabular-nums">{formatRoundedEffectiveFee(alt.annualFee)}</div>
                      <div className="font-medium text-[#2F4A3E] leading-snug">{alt.headlineBenefit}</div>
                    </div>
                    <div className="flex flex-col gap-2 pt-3 border-t border-[#D9DEE5]">
                      <Link href={`/cards/${alt.slug}`} className="swiss-btn-primary py-2.5 text-xs rounded-none">
                        View Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => addCard(alt.slug)}
                        className="swiss-btn-secondary py-2 text-xs rounded-none cursor-pointer"
                      >
                        + Add to Compare
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Add Card Modal Picker */}
      {pickerOpen && (
        <div role="dialog" aria-modal="true" aria-label="Add card to comparison" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111827]/55"
            aria-hidden="true"
            onClick={() => {
              setPickerOpen(false)
              addBtnRef.current?.focus()
            }}
          />
          <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-[#F4F3EF] border border-[#111827] p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#111827]">
              <h2 className="font-heading font-bold text-lg text-[#111827]">Add Card to Compare</h2>
              <button
                ref={pickerCloseRef}
                type="button"
                aria-label="Close card picker"
                onClick={() => {
                  setPickerOpen(false)
                  addBtnRef.current?.focus()
                }}
                className="w-9 h-9 inline-flex items-center justify-center border border-[#111827] bg-[#FFFFFF] text-[#111827] cursor-pointer"
              >
                ×
              </button>
            </div>

            <input
              type="search"
              aria-label="Search cards to add"
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
              placeholder="Search by card name or bank..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827]"
            />

            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setPickerCategory('')}
                className={`px-3 py-1.5 border font-semibold cursor-pointer rounded-none ${
                  !pickerCategory ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]' : 'bg-[#FFFFFF] border-[#D9DEE5] text-[#4B5563]'
                }`}
              >
                All
              </button>
              {pickerCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setPickerCategory(cat.slug)}
                  className={`px-3 py-1.5 border font-semibold cursor-pointer rounded-none ${
                    pickerCategory === cat.slug
                      ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                      : 'bg-[#FFFFFF] border-[#D9DEE5] text-[#4B5563]'
                  }`}
                >
                  {cat.name.replace(' Cards', '')}
                </button>
              ))}
            </div>

            <div className="border-t border-[#D9DEE5] divide-y divide-[#D9DEE5]">
              {pickerResults.length === 0 ? (
                <p className="text-xs text-[#4B5563] py-6 text-center">No matching cards found.</p>
              ) : (
                pickerResults.map((card) => {
                  const alreadyAdded = selectedSlugs.includes(card.slug)
                  return (
                    <div
                      key={card.slug}
                      className="py-3 flex items-center justify-between gap-3 text-xs bg-transparent"
                    >
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-[#111827] truncate">{card.name}</div>
                        <div className="text-[#4B5563]">
                          {card.bank} · {getCardAnnualFeeLabel(card)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (alreadyAdded) {
                            removeCard(card.slug)
                          } else {
                            addCard(card.slug)
                            if (selectedSlugs.length + 1 >= MAX_COMPARE_CARDS) {
                              setPickerOpen(false)
                            }
                          }
                        }}
                        className={`shrink-0 px-3.5 py-2 border font-semibold rounded-none cursor-pointer transition-colors ${
                          alreadyAdded
                            ? 'bg-[#2F4A3E] border-[#2F4A3E] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {alreadyAdded ? 'Added ✓' : '+ Add'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
