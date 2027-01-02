'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ApplyButton } from '@/components/ui/ApplyButton'
import { CARD_CATEGORIES } from '@/data/site'
import { trackEvent } from '@/lib/analytics'
import {
  calculateAdvancedCardCashback,
  calculateCustomCashback,
  calculateOptimalTwoCardCombo,
  calculateVerifiedCardPresets,
  DEFAULT_MONTHLY_SPEND,
  getTotalMonthlySpend,
  SPEND_PERSONA_PRESETS,
  ZERO_MONTHLY_SPEND,
  type MonthlyCategorySpend,
  type SpendPersonaPreset,
} from '@/lib/calculator'
import { getCardAnnualFeeLabel, MAX_COMPARE_CARDS } from '@/lib/comparison'
import { formatInrAmount } from '@/lib/format'
import { filterCardsByQuery } from '@/lib/search'
import type { CreditCard } from '@/types'

function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '')
  const n = Number(cleaned)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

const SPEND_FIELDS: ReadonlyArray<{ key: keyof MonthlyCategorySpend; label: string; hint?: string }> = [
  { key: 'onlineShoppingInr', label: 'Online shopping', hint: 'Amazon / Flipkart / retail' },
  { key: 'groceriesInr', label: 'Groceries', hint: 'Instamart / online grocery' },
  { key: 'diningInr', label: 'Dining & food delivery', hint: 'Swiggy / Zomato / dining' },
  { key: 'fuelInr', label: 'Fuel', hint: 'Usually excluded from cashback' },
  { key: 'travelInr', label: 'Travel & hotels', hint: 'Domestic flights / stays' },
  { key: 'utilitiesInr', label: 'Utility payments', hint: 'Bills / broadband / DTH' },
  { key: 'offlineShoppingInr', label: 'Offline shopping', hint: 'Retail POS stores' },
  { key: 'upiInr', label: 'UPI transactions', hint: 'RuPay UPI QR spends' },
  { key: 'otherEligibleInr', label: 'Other eligible spending', hint: 'Misc non-excluded spends' },
]

function getCategoryLabel(card: CreditCard): string {
  const slug = card.categories[0]
  return CARD_CATEGORIES.find((c) => c.slug === slug)?.name.replace(' Cards', '') || 'Cashback'
}

export function CalculatorClient({
  compact = false,
  cards = [],
}: {
  compact?: boolean
  cards?: readonly CreditCard[]
}) {
  const hasFullMode = !compact && cards.length > 0
  const [mode, setMode] = useState<'cards' | 'custom'>('cards')

  // Full Phase 6 card-selector state (max 3 cards)
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => cards.slice(0, 2).map((c) => c.slug))
  const [selectorQuery, setSelectorQuery] = useState('')
  const [selectorOpen, setSelectorOpen] = useState(false)
  const [limitNotice, setLimitNotice] = useState('')
  const [spend, setSpend] = useState<MonthlyCategorySpend>(DEFAULT_MONTHLY_SPEND)
  const [isAmazonPrime, setIsAmazonPrime] = useState(true)
  const startedRef = useRef(false)

  const markStarted = () => {
    if (startedRef.current) return
    startedRef.current = true
    trackEvent('calculator_started', { cta_location: compact ? 'homepage_preview' : 'calculator_page' })
  }

  // Debounced non-sensitive completion event (card count only — NO spending amounts)
  useEffect(() => {
    if (!hasFullMode || !startedRef.current || selectedSlugs.length === 0) return
    const timer = window.setTimeout(() => {
      trackEvent('calculator_completed', { card_count: selectedSlugs.length })
    }, 900)
    return () => window.clearTimeout(timer)
  }, [hasFullMode, spend, selectedSlugs.length, isAmazonPrime])

  // Compact homepage preset state (kept for Phase 1 homepage compatibility)
  const [presetOnline, setPresetOnline] = useState('14000')
  const [presetOffline, setPresetOffline] = useState('5000')
  const [presetSwiggy, setPresetSwiggy] = useState('4000')
  const [presetAirtel, setPresetAirtel] = useState('1000')
  const [presetUtils, setPresetUtils] = useState('3000')
  const [presetAmazon, setPresetAmazon] = useState('5000')
  const [presetExcl, setPresetExcl] = useState('3000')
  const [activePersona, setActivePersona] = useState<SpendPersonaPreset['id'] | ''>('salaried')
  const [ltfOnly, setLtfOnly] = useState(false)

  // Custom rule inputs
  const [customSpend, setCustomSpend] = useState('20000')
  const [customExcluded, setCustomExcluded] = useState('3000')
  const [customRate, setCustomRate] = useState('5')
  const [customCap, setCustomCap] = useState('2000')
  const [customAnnualFee, setCustomAnnualFee] = useState('999')
  const [customGst, setCustomGst] = useState('18')

  const totalMonthlySpend = useMemo(() => getTotalMonthlySpend(spend), [spend])

  const selectedCards = useMemo(
    () =>
      selectedSlugs
        .map((slug) => cards.find((c) => c.slug === slug))
        .filter((c): c is CreditCard => Boolean(c)),
    [cards, selectedSlugs]
  )

  const dropdownCards = useMemo(() => filterCardsByQuery(cards, selectorQuery), [cards, selectorQuery])

  const advancedResults = useMemo(
    () => selectedCards.map((card) => calculateAdvancedCardCashback(card, spend, { isAmazonPrime })),
    [selectedCards, spend, isAmazonPrime]
  )

  const completeResults = advancedResults.filter((r) => r.isCompleteEstimate && r.netAnnualBenefitInr !== null)
  const highestForScenario =
    completeResults.length >= 2
      ? [...completeResults].sort((a, b) => (b.netAnnualBenefitInr as number) - (a.netAnnualBenefitInr as number))[0]
      : null

  const compactInput = useMemo(
    () => ({
      onlineInr: parseNumber(presetOnline),
      offlineInr: parseNumber(presetOffline),
      swiggyInr: parseNumber(presetSwiggy),
      airtelBillsInr: parseNumber(presetAirtel),
      utilitiesInr: parseNumber(presetUtils),
      amazonInr: parseNumber(presetAmazon),
      excludedInr: parseNumber(presetExcl),
      isAmazonPrime,
    }),
    [presetOnline, presetOffline, presetSwiggy, presetAirtel, presetUtils, presetAmazon, presetExcl, isAmazonPrime]
  )

  const presetResults = useMemo(() => {
    const all = calculateVerifiedCardPresets(compactInput)
    return ltfOnly ? all.filter((r) => r.isLifetimeFree) : all
  }, [compactInput, ltfOnly])

  const optimalCombo = useMemo(
    () => (ltfOnly ? null : calculateOptimalTwoCardCombo(compactInput)),
    [compactInput, ltfOnly]
  )

  const applyCompactPersona = (persona: SpendPersonaPreset) => {
    markStarted()
    setActivePersona(persona.id)
    setPresetOnline(String(persona.compactSpend.onlineInr))
    setPresetAmazon(String(persona.compactSpend.amazonInr))
    setPresetSwiggy(String(persona.compactSpend.swiggyInr))
    setPresetOffline(String(persona.compactSpend.offlineInr))
    setPresetAirtel(String(persona.compactSpend.airtelBillsInr))
    setPresetUtils(String(persona.compactSpend.utilitiesInr))
    setPresetExcl(String(persona.compactSpend.excludedInr))
  }

  const applyAdvancedPersona = (persona: SpendPersonaPreset) => {
    markStarted()
    setActivePersona(persona.id)
    setSpend(persona.advancedSpend)
  }

  const customResult = useMemo(
    () =>
      calculateCustomCashback({
        monthlySpendInr: parseNumber(customSpend),
        excludedSpendInr: parseNumber(customExcluded),
        cashbackRatePercent: parseNumber(customRate),
        monthlyCapInr: customCap.trim() === '' ? null : parseNumber(customCap),
        annualFeeInr: parseNumber(customAnnualFee),
        gstPercent: parseNumber(customGst),
      }),
    [customSpend, customExcluded, customRate, customCap, customAnnualFee, customGst]
  )

  const toggleCard = (slug: string) => {
    markStarted()
    const card = cards.find((c) => c.slug === slug)
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        setLimitNotice('')
        return prev.filter((s) => s !== slug)
      }
      if (prev.length >= MAX_COMPARE_CARDS) {
        setLimitNotice(`You can compare up to ${MAX_COMPARE_CARDS} cards at once. Remove a card first to add another.`)
        return prev
      }
      setLimitNotice('')
      trackEvent('calculator_card_selected', {
        card_id: slug,
        card_name: card?.name || slug,
        bank_name: card?.bank || '',
      })
      return [...prev, slug]
    })
  }

  const updateSpend = (key: keyof MonthlyCategorySpend, raw: string) => {
    markStarted()
    setSpend((prev) => ({ ...prev, [key]: parseNumber(raw) }))
  }

  const resetCalculator = () => {
    setSpend(DEFAULT_MONTHLY_SPEND)
    setSelectedSlugs(cards.slice(0, 2).map((c) => c.slug))
    setIsAmazonPrime(true)
    setLimitNotice('')
    setSelectorQuery('')
    trackEvent('calculator_reset', { cta_location: 'calculator_page' })
  }

  /* --------------------------- Compact Homepage Mode --------------------------- */
  if (!hasFullMode) {
    const compactFields = [
      { id: 'calc-online', label: 'Other Online Shopping', max: 50000, step: 500, value: presetOnline, set: setPresetOnline },
      { id: 'calc-amazon', label: 'Amazon.in', max: 40000, step: 500, value: presetAmazon, set: setPresetAmazon },
      { id: 'calc-swiggy', label: 'Swiggy Food / Instamart', max: 20000, step: 250, value: presetSwiggy, set: setPresetSwiggy },
      { id: 'calc-offline', label: 'Offline POS Spends', max: 40000, step: 500, value: presetOffline, set: setPresetOffline },
      { id: 'calc-airtel', label: 'Airtel Bills (Thanks App)', max: 10000, step: 250, value: presetAirtel, set: setPresetAirtel },
      { id: 'calc-utils', label: 'Other Utilities (Thanks)', max: 20000, step: 250, value: presetUtils, set: setPresetUtils },
      { id: 'calc-excl', label: 'Excluded (Rent/Fuel/Wallet)', max: 30000, step: 500, value: presetExcl, set: setPresetExcl },
    ]

    return (
      <div className="space-y-5">
        {/* 1-Tap Persona Presets + LTF Toggle */}
        <div data-nosnippet className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9DEE5]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="swiss-label text-[#4B5563]">Presets:</span>
            {SPEND_PERSONA_PRESETS.map((persona) => {
              const active = activePersona === persona.id
              return (
                <button
                  key={persona.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyCompactPersona(persona)}
                  className={`px-3 py-1.5 rounded-none border text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111827] border-[#111827] text-[#FFFFFF]'
                      : 'bg-[#F4F3EF] border-[#D9DEE5] text-[#111827] hover:border-[#111827]'
                  }`}
                >
                  {persona.label} ({persona.monthlyTotalLabel})
                </button>
              )
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
            <input
              type="checkbox"
              checked={ltfOnly}
              onChange={(e) => setLtfOnly(e.target.checked)}
              className="rounded-none border-[#B8C1CE] accent-[#111827]"
            />
            <span>Lifetime Free Only</span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div data-nosnippet className="lg:col-span-5 border border-[#D9DEE5] bg-[#F4F3EF] p-5 space-y-4">
            <h3 className="swiss-label text-[#111827] border-b border-[#D9DEE5] pb-2">Monthly Spend (₹)</h3>
            <div className="space-y-3 text-xs">
              {compactFields.map((field) => (
                <div key={field.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={field.id} className="font-semibold text-[#111827]">
                      {field.label}
                    </label>
                    <input
                      id={field.id}
                      type="number"
                      min="0"
                      step={field.step}
                      value={field.value}
                      onChange={(e) => {
                        setActivePersona('')
                        field.set(e.target.value)
                      }}
                      className="w-24 px-2 py-1 text-right font-mono text-xs font-semibold border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label={`${field.label} slider`}
                    min="0"
                    max={field.max}
                    step={field.step}
                    value={Math.min(field.max, parseNumber(field.value))}
                    onChange={(e) => {
                      markStarted()
                      setActivePersona('')
                      field.set(e.target.value)
                    }}
                    className="w-full accent-[#111827] cursor-pointer"
                  />
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-[#4B5563] pt-2 border-t border-[#D9DEE5] cursor-pointer">
              <input
                type="checkbox"
                checked={isAmazonPrime}
                onChange={(e) => setIsAmazonPrime(e.target.checked)}
                className="rounded-none border-[#B8C1CE] accent-[#111827]"
              />
              <span>Active Amazon Prime (5% vs 3% on Amazon Pay ICICI)</span>
            </label>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {optimalCombo && (
              <div className="border-t-2 border-[#2F4A3E] border-b border-l border-r border-[#D9DEE5] p-4 bg-[#EEF2EF] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#2F4A3E]">
                    Optimal 2-Card Combo (+{formatInrAmount(Math.round(optimalCombo.advantageOverBestSingleInr))}/yr vs best single)
                  </span>
                  <span className="font-heading font-extrabold text-base text-[#111827] tabular-nums">
                    {formatInrAmount(Math.round(optimalCombo.netAnnualBenefitInr))}/yr net
                  </span>
                </div>
                <div className="text-xs font-bold text-[#111827]">
                  {optimalCombo.cardAName} + {optimalCombo.cardBName}
                </div>
                <p className="text-[11px] text-[#4B5563]">{optimalCombo.splitSummary}</p>
                <Link
                  href={`/compare/?cards=${encodeURIComponent(`${optimalCombo.cardASlug},${optimalCombo.cardBSlug}`)}`}
                  className="inline-block text-xs font-bold text-[#111827] underline underline-offset-4 pt-0.5"
                >
                  Compare This Combo →
                </Link>
              </div>
            )}

            <div className="border-t border-l border-[#D9DEE5]">
              {presetResults.map((res, idx) => (
                <div
                  key={res.cardSlug}
                  className={`border-r border-b border-[#D9DEE5] p-4 bg-[#FFFFFF] space-y-2.5 ${
                    idx === 0 ? 'border-l-2 border-l-[#2F4A3E]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#4B5563]">{res.bank}</div>
                      <Link href={`/cards/${res.cardSlug}`} className="font-heading font-bold text-[15px] text-[#111827] hover:underline underline-offset-4">
                        {res.cardName}
                      </Link>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-[#EEF2EF] text-[#2F4A3E] border border-[#89958D]/40">
                        {res.effectiveYieldPercent}% Yield
                      </span>
                      <div className={`font-heading font-extrabold text-lg mt-0.5 ${res.netAnnualBenefitInr >= 0 ? 'text-[#2F4A3E]' : 'text-[#9A3412]'}`}>
                        {formatInrAmount(Math.round(res.netAnnualBenefitInr))}/yr
                      </div>
                    </div>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-xs border-t border-[#D9DEE5] pt-2 tabular-nums">
                    <div>
                      <dt className="text-[#4B5563]">Monthly CB</dt>
                      <dd className="font-mono font-bold text-[#111827]">{formatInrAmount(Math.round(res.monthlyCashbackInr))}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Annual CB</dt>
                      <dd className="font-mono font-bold text-[#111827]">{formatInrAmount(Math.round(res.annualCashbackInr))}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Annual Fee</dt>
                      <dd className="font-mono font-bold text-[#111827]">
                        {res.feeWaived ? '₹0 (Waived)' : formatInrAmount(Math.round(res.annualFeeWithGstInr))}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#D9DEE5]">
                    <span className="text-[11px] text-[#4B5563] truncate">{res.waiverNote}</span>
                    <Link
                      href={`/cards/${res.cardSlug}`}
                      className="shrink-0 text-xs font-semibold text-[#111827] underline underline-offset-4"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* --------------------------- Full Phase 6 Mode --------------------------- */
  return (
    <div className="space-y-8">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9DEE5] pb-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Calculator mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cards'}
            onClick={() => setMode('cards')}
            className={`px-5 py-2.5 rounded-none text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
              mode === 'cards'
                ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                : 'bg-[#FFFFFF] text-[#4B5563] border-[#D9DEE5] hover:border-[#111827] hover:text-[#111827]'
            }`}
          >
            Compare Verified Cards
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'custom'}
            onClick={() => setMode('custom')}
            className={`px-5 py-2.5 rounded-none text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
              mode === 'custom'
                ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                : 'bg-[#FFFFFF] text-[#4B5563] border-[#D9DEE5] hover:border-[#111827] hover:text-[#111827]'
            }`}
          >
            Custom Rule Calculator
          </button>
        </div>

        {mode === 'cards' && (
          <button
            type="button"
            onClick={resetCalculator}
            className="text-xs font-semibold text-[#111827] underline underline-offset-4 cursor-pointer"
          >
            Reset Calculator
          </button>
        )}
      </div>

      {mode === 'cards' ? (
        <div className="space-y-8">
          {/* Card Selection (searchable dropdown, up to 3 cards) */}
          <section className="border border-[#D9DEE5] bg-[#F4F3EF] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading font-bold text-base text-[#111827]">
                  01. Select Credit Cards ({selectedCards.length} / {MAX_COMPARE_CARDS})
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Search and pick up to 3 verified cards to calculate and compare side by side.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectorOpen((v) => !v)}
                className="swiss-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
              >
                {selectorOpen ? 'Close Card List' : 'Change / Add Cards'}
              </button>
            </div>

            {selectedCards.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedCards.map((card) => (
                  <span
                    key={card.slug}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFFFFF] border border-[#111827] text-xs font-semibold text-[#111827]"
                  >
                    <span>{card.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${card.name}`}
                      onClick={() => toggleCard(card.slug)}
                      className="text-[#4B5563] hover:text-[#111827] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {limitNotice && (
              <div role="alert" className="text-xs text-[#9A3412] font-medium bg-[#FFF6ED] border-l-2 border-[#9A3412] px-3.5 py-2.5">
                {limitNotice}
              </div>
            )}

            {selectorOpen && (
              <div className="border border-[#D9DEE5] bg-[#FFFFFF] p-4 space-y-3">
                <input
                  type="search"
                  aria-label="Search credit cards to calculate"
                  value={selectorQuery}
                  onChange={(e) => setSelectorQuery(e.target.value)}
                  placeholder="Search card name or bank..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                  {dropdownCards.length === 0 ? (
                    <p className="text-xs text-[#4B5563] p-4">No matching cards found.</p>
                  ) : (
                    dropdownCards.map((card) => {
                      const active = selectedSlugs.includes(card.slug)
                      return (
                        <button
                          key={card.slug}
                          type="button"
                          onClick={() => toggleCard(card.slug)}
                          aria-pressed={active}
                          className={`text-left border-r border-b border-[#D9DEE5] p-3.5 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EEF2EF] text-[#111827]'
                              : 'bg-[#FFFFFF] hover:bg-[#F4F3EF]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-heading font-bold text-[#111827] truncate">{card.name}</div>
                            <div className="text-[#4B5563] mt-0.5">
                              {card.bank} · {getCategoryLabel(card)} · {getCardAnnualFeeLabel(card)}
                            </div>
                          </div>
                          <span className={`shrink-0 font-bold ${active ? 'text-[#2F4A3E]' : 'text-[#111827]'}`}>
                            {active ? 'Selected ✓' : '+ Select'}
                          </span>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 9-Category Monthly Spending Inputs */}
          <section data-nosnippet id="spend-inputs" className="border border-[#D9DEE5] bg-[#FFFFFF] p-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#111827] pb-4">
              <div>
                <h2 className="font-heading font-bold text-base text-[#111827]">
                  02. Enter Your Monthly Spending (₹)
                </h2>
                <p className="text-xs text-[#4B5563] mt-1">
                  Total monthly spend: <strong className="font-mono text-[#111827] tabular-nums">{formatInrAmount(totalMonthlySpend)}</strong>{' '}
                  (<span className="font-mono tabular-nums">₹{(totalMonthlySpend * 12).toLocaleString('en-IN')}/year</span>)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {SPEND_PERSONA_PRESETS.map((persona) => (
                  <button
                    key={persona.id}
                    type="button"
                    aria-pressed={activePersona === persona.id}
                    onClick={() => applyAdvancedPersona(persona)}
                    className={`px-3 py-1.5 rounded-none border text-xs font-semibold cursor-pointer transition-colors ${
                      activePersona === persona.id
                        ? 'bg-[#111827] border-[#111827] text-[#FFFFFF]'
                        : 'bg-[#F4F3EF] border-[#D9DEE5] text-[#111827] hover:border-[#111827]'
                    }`}
                  >
                    {persona.label} ({persona.monthlyTotalLabel})
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setActivePersona('')
                    setSpend(ZERO_MONTHLY_SPEND)
                  }}
                  className="px-3.5 py-1.5 rounded-none border border-[#D9DEE5] hover:border-[#111827] text-xs font-semibold text-[#111827] cursor-pointer"
                >
                  Reset Spending
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
              {SPEND_FIELDS.map((field) => (
                <div key={field.key}>
                  <label htmlFor={`adv-${field.key}`} className="block font-semibold text-[#111827] mb-1.5">
                    {field.label}
                  </label>
                  <div className="relative">
                    <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563] font-mono font-semibold">
                      ₹
                    </span>
                    <input
                      id={`adv-${field.key}`}
                      type="number"
                      min="0"
                      step="100"
                      value={spend[field.key]}
                      onChange={(e) => updateSpend(field.key, e.target.value)}
                      className="w-full pl-7 pr-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
                    />
                  </div>
                  {field.hint && <span className="block text-[11px] text-[#4B5563] mt-1">{field.hint}</span>}
                </div>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#4B5563] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isAmazonPrime}
                onChange={(e) => setIsAmazonPrime(e.target.checked)}
                className="rounded-none border-[#B8C1CE] accent-[#111827]"
              />
              <span>I have Amazon Prime (models 5% vs 3% on Amazon Pay ICICI)</span>
            </label>
          </section>

          {/* Results Dashboard */}
          {selectedCards.length === 0 ? (
            <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-10 text-center space-y-4">
              <p className="text-sm font-semibold text-[#111827]">Select at least 1 credit card above to see estimates.</p>
              <button
                type="button"
                onClick={() => setSelectorOpen(true)}
                className="swiss-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
              >
                Select Credit Card
              </button>
            </div>
          ) : (
            <section className="space-y-6">
              {highestForScenario && (
                <div className="border-t-2 border-[#2F4A3E] border-b border-l border-r border-[#D9DEE5] bg-[#EEF2EF] px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <div>
                    <span className="font-semibold text-[#111827]">Highest estimated net annual benefit for this spending pattern: </span>
                    <strong className="text-[#2F4A3E]">{highestForScenario.card.name}</strong>{' '}
                    <span className="font-mono">({formatInrAmount(highestForScenario.netAnnualBenefitInr)}/yr estimate)</span>
                  </div>
                  <span className="text-[11px] text-[#4B5563]">Scenario-specific only — not a universal best card.</span>
                </div>
              )}

              <div className={`grid grid-cols-1 border-t border-l border-[#D9DEE5] ${advancedResults.length === 2 ? 'lg:grid-cols-2' : advancedResults.length === 3 ? 'lg:grid-cols-3' : ''}`}>
                {advancedResults.map((res) => {
                  const maxCatCb = Math.max(...res.breakdown.map((b) => b.estimatedCashbackInr), 1)
                  return (
                    <article
                      key={res.card.slug}
                      className="border-r border-b border-[#D9DEE5] bg-[#FFFFFF] p-6 flex flex-col justify-between gap-6"
                    >
                      <div className="space-y-5">
                        <div className="border-b border-[#111827] pb-4 space-y-1">
                          <div className="swiss-label text-[#4B5563]">{res.card.bank}</div>
                          <h3 className="font-heading font-bold text-xl text-[#111827] tracking-[-0.02em]">{res.card.name}</h3>
                          {!res.isCompleteEstimate && (
                            <span className="inline-block text-[11px] font-semibold text-[#9A3412]">
                              Partial estimate — incomplete verified rule data
                            </span>
                          )}
                        </div>

                        {/* Monthly Summary */}
                        <div className="space-y-2.5">
                          <h4 className="swiss-label text-[#4B5563]">Monthly Summary</h4>
                          <dl className="grid grid-cols-2 border-t border-l border-[#D9DEE5] text-xs tabular-nums">
                            <div className="border-r border-b border-[#D9DEE5] p-3">
                              <dt className="text-[#4B5563]">Total Spend</dt>
                              <dd className="font-mono font-bold text-sm text-[#111827] mt-0.5">{formatInrAmount(res.totalMonthlySpendInr)}</dd>
                            </div>
                            <div className="border-r border-b border-[#D9DEE5] p-3">
                              <dt className="text-[#4B5563]">Eligible Spend</dt>
                              <dd className="font-mono font-bold text-sm text-[#111827] mt-0.5">{formatInrAmount(res.eligibleMonthlySpendInr)}</dd>
                            </div>
                            <div className="border-r border-b border-[#D9DEE5] p-3">
                              <dt className="text-[#4B5563]">Est. Cashback</dt>
                              <dd className="font-mono font-bold text-sm text-[#2F4A3E] mt-0.5">{formatInrAmount(res.monthlyCashbackInr)}</dd>
                            </div>
                            <div className="border-r border-b border-[#D9DEE5] p-3">
                              <dt className="text-[#4B5563]">Reward Points Value</dt>
                              <dd className="font-semibold text-xs text-[#4B5563] mt-1">
                                {res.monthlyRewardValueInr != null ? formatInrAmount(res.monthlyRewardValueInr) : 'Not applicable'}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        {/* Annual Summary */}
                        <div className="space-y-2.5">
                          <h4 className="swiss-label text-[#4B5563]">Annual Summary</h4>
                          <dl className="divide-y divide-[#D9DEE5] text-xs border border-[#D9DEE5] px-4 tabular-nums bg-[#F4F3EF]">
                            <div className="py-2.5 flex justify-between gap-2">
                              <dt className="text-[#4B5563]">Est. Annual Cashback</dt>
                              <dd className="font-mono font-semibold text-[#111827]">{formatInrAmount(res.annualCashbackInr)}</dd>
                            </div>
                            <div className="py-2.5 flex justify-between gap-2">
                              <dt className="text-[#4B5563]">Annual Fee (incl. GST)</dt>
                              <dd className="font-mono font-semibold text-[#111827]">
                                {res.annualFeeWithGstInr === null
                                  ? 'Not verified'
                                  : res.feeWaived
                                    ? '₹0 (Waived / LTF)'
                                    : formatInrAmount(res.annualFeeWithGstInr)}
                              </dd>
                            </div>
                            <div className="py-3 flex justify-between gap-2 items-center border-t border-[#111827]">
                              <dt className="font-heading font-bold text-[#111827]">Est. Net Annual Benefit</dt>
                              <dd className={`font-heading font-extrabold text-xl ${
                                res.netAnnualBenefitInr === null
                                  ? 'text-[#4B5563]'
                                  : res.netAnnualBenefitInr >= 0
                                    ? 'text-[#2F4A3E]'
                                    : 'text-[#9A3412]'
                              }`}>
                                {res.netAnnualBenefitInr === null ? 'Incomplete' : formatInrAmount(res.netAnnualBenefitInr)}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        {/* Visual Category Breakdown Bar Chart */}
                        <div className="space-y-2.5">
                          <h4 className="swiss-label text-[#4B5563]">Category-Wise Cashback Breakdown</h4>
                          <div className="space-y-2.5 text-[11px]">
                            {res.breakdown
                              .filter((row) => row.spendInr > 0)
                              .map((row) => {
                                const widthPct = row.estimatedCashbackInr > 0 ? Math.max(4, Math.round((row.estimatedCashbackInr / maxCatCb) * 100)) : 0
                                return (
                                  <div key={row.id} className="space-y-1">
                                    <div className="flex justify-between gap-2">
                                      <span className="font-medium text-[#4B5563] truncate">{row.label}</span>
                                      <span className="font-mono font-semibold text-[#111827] tabular-nums shrink-0">
                                        {formatInrAmount(row.estimatedCashbackInr)}
                                        {row.capApplied ? ' (capped)' : row.excluded ? ' (excl.)' : ''}
                                      </span>
                                    </div>
                                    <div className="h-1.5 bg-[#EAE8E1] overflow-hidden" aria-hidden="true">
                                      <div
                                        className={`h-full ${row.excluded ? 'bg-[#D9DEE5]' : 'bg-[#111827]'}`}
                                        style={{ width: `${widthPct}%` }}
                                      />
                                    </div>
                                  </div>
                                )
                              })}
                            {res.totalMonthlySpendInr === 0 && (
                              <p className="text-[#4B5563]">Enter monthly spending above to view breakdown.</p>
                            )}
                          </div>
                        </div>

                        <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#4B5563]">
                          {res.notes.slice(0, 3).map((n, i) => <li key={i}>{n}</li>)}
                        </ul>
                      </div>

                      <div className="space-y-2.5 pt-4 border-t border-[#D9DEE5]">
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href={`/cards/${res.card.slug}`}
                            className="swiss-btn-primary px-3 py-2.5 text-xs rounded-none text-center"
                          >
                            Card Details
                          </Link>
                          <Link
                            href={`/compare?cards=${encodeURIComponent(selectedSlugs.join(','))}`}
                            className="swiss-btn-secondary px-3 py-2.5 text-xs rounded-none text-center"
                          >
                            Compare
                          </Link>
                        </div>
                        <ApplyButton
                          bankName={res.card.bank}
                          cardId={res.card.slug}
                          cardName={res.card.name}
                          ctaLocation="calculator_result"
                          affiliateUrl={res.card.affiliateUrl}
                          officialUrl={res.card.officialUrl}
                          primaryLabel="Apply Now →"
                          compact
                        />
                        <p className="text-[11px] text-[#4B5563]">
                          {res.card.affiliateUrl ? 'Affiliate link · ' : 'Official issuer link · '}
                          <Link href="/affiliate-disclosure" className="underline underline-offset-2 text-[#111827]">Disclosure</Link>
                        </p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Custom Rule Calculator (preserved) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 border border-[#D9DEE5] bg-[#F4F3EF] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="custom-spend" className="block font-semibold text-[#111827] mb-1.5">
                Total Monthly Spend (₹)
              </label>
              <input
                id="custom-spend"
                type="number"
                min="0"
                value={customSpend}
                onChange={(e) => setCustomSpend(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-excluded" className="block font-semibold text-[#111827] mb-1.5">
                Excluded Monthly Spend (₹)
              </label>
              <input
                id="custom-excluded"
                type="number"
                min="0"
                value={customExcluded}
                onChange={(e) => setCustomExcluded(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-rate" className="block font-semibold text-[#111827] mb-1.5">
                Cashback Rate (%)
              </label>
              <input
                id="custom-rate"
                type="number"
                min="0"
                max="100"
                step="0.25"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-cap" className="block font-semibold text-[#111827] mb-1.5">
                Monthly Cap (₹, blank = none)
              </label>
              <input
                id="custom-cap"
                type="number"
                min="0"
                value={customCap}
                onChange={(e) => setCustomCap(e.target.value)}
                placeholder="Uncapped"
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-fee" className="block font-semibold text-[#111827] mb-1.5">
                Annual Fee before GST (₹)
              </label>
              <input
                id="custom-fee"
                type="number"
                min="0"
                value={customAnnualFee}
                onChange={(e) => setCustomAnnualFee(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-gst" className="block font-semibold text-[#111827] mb-1.5">
                GST on Fee (%)
              </label>
              <input
                id="custom-gst"
                type="number"
                min="0"
                max="100"
                value={customGst}
                onChange={(e) => setCustomGst(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] tabular-nums"
              />
            </div>
          </div>

          <div className="lg:col-span-6 border border-[#111827] bg-[#FFFFFF] p-6 space-y-5">
            <h3 className="swiss-label text-[#111827] border-b border-[#D9DEE5] pb-2.5">Estimated Results</h3>
            <dl className="grid grid-cols-2 border-t border-l border-[#D9DEE5] text-xs tabular-nums">
              <div className="border-r border-b border-[#D9DEE5] p-3.5">
                <dt className="text-[#4B5563]">Eligible Monthly Spend</dt>
                <dd className="font-mono font-bold text-base text-[#111827] mt-0.5">{formatInrAmount(customResult.eligibleMonthlySpendInr)}</dd>
              </div>
              <div className="border-r border-b border-[#D9DEE5] p-3.5">
                <dt className="text-[#4B5563]">Est. Monthly Cashback</dt>
                <dd className="font-mono font-bold text-base text-[#2F4A3E] mt-0.5">{formatInrAmount(customResult.monthlyCashbackInr)}</dd>
              </div>
              <div className="border-r border-b border-[#D9DEE5] p-3.5">
                <dt className="text-[#4B5563]">Est. Annual Cashback</dt>
                <dd className="font-mono font-bold text-base text-[#111827] mt-0.5">{formatInrAmount(customResult.annualCashbackInr)}</dd>
              </div>
              <div className="border-r border-b border-[#D9DEE5] p-3.5">
                <dt className="text-[#4B5563]">Annual Fee incl. GST</dt>
                <dd className="font-mono font-bold text-base text-[#111827] mt-0.5">{formatInrAmount(customResult.annualFeeWithGstInr)}</dd>
              </div>
            </dl>
            <div className="border-t border-[#111827] pt-4 flex items-center justify-between tabular-nums">
              <span className="text-sm font-heading font-bold text-[#111827]">Est. Net Annual Benefit</span>
              <span className={`font-heading font-extrabold text-2xl ${customResult.netAnnualBenefitInr >= 0 ? 'text-[#2F4A3E]' : 'text-[#9A3412]'}`}>
                {formatInrAmount(customResult.netAnnualBenefitInr)}
              </span>
            </div>
            <ul className="list-disc pl-4 text-xs text-[#4B5563] space-y-1">
              {customResult.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[#4B5563] leading-relaxed border-t border-[#D9DEE5] pt-4">
        <strong className="text-[#111827]">Assumptions &amp; Limitations:</strong> All figures are illustrative estimates only — cashback is never guaranteed. Actual earnings depend on merchant MCC coding, minimum transaction values, bank exclusions, fee waivers, and current issuer MITCs. Runs 100% locally in your browser; no spending data is stored or sent anywhere.
      </p>
    </div>
  )
}
