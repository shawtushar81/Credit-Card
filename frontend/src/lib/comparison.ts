import type { CreditCard } from '@/types'
import { formatFeeSummary, formatInrAmount } from '@/lib/format'
import { computeIsLifetimeFree } from '@/lib/validation'

export const MAX_COMPARE_CARDS = 3

export function getCardAnnualFeeLabel(card: CreditCard): string {
  if (computeIsLifetimeFree(card.joiningFee, card.annualFee)) {
    return '₹0 (Lifetime Free)'
  }
  return formatFeeSummary(card.annualFee, '₹0 (Nil)')
}

export function getCardJoiningFeeLabel(card: CreditCard): string {
  return formatFeeSummary(card.joiningFee, '₹0 (Nil)')
}

export function getCardWaiverSummary(card: CreditCard): string {
  if (card.waivers.length === 0) {
    if (computeIsLifetimeFree(card.joiningFee, card.annualFee)) {
      return 'Not applicable (Lifetime Free)'
    }
    return 'Not verified'
  }
  return card.waivers
    .map((w) => {
      const label = w.appliesTo === 'joining' ? 'Joining' : 'Renewal'
      const spend = w.spendInr != null ? formatInrAmount(w.spendInr) : 'Not available'
      const period = w.periodNote || (w.periodDays ? `within ${w.periodDays} days` : '')
      return `${label}: ${spend}${period ? ` (${period})` : ''}`
    })
    .join(' • ')
}

export function getCardCapSummary(card: CreditCard): string {
  if (card.cashbackRules.length === 0) return 'Not available'
  const rules = card.cashbackRules.map((r) => {
    if (r.capType === 'none') return `${r.label}: Uncapped`
    if (r.capType === 'fixedInr' && r.capValue != null) {
      return `${r.label}: ${formatInrAmount(r.capValue)}/${r.capPeriod === 'calendarMonth' ? 'month' : 'cycle'}`
    }
    if (r.capType === 'multipleOfBaseCashback' && r.capValue != null) {
      return `${r.label}: ${r.capValue}× base cashback`
    }
    if (r.capType === 'percentOfCreditLimit' && r.capValue != null) {
      return `${r.label}: ${r.capValue}% of credit limit`
    }
    return `${r.label}: See T&Cs`
  })
  return rules.join('; ')
}

export function getCardEligibilitySummary(card: CreditCard): string {
  const el = card.eligibility
  if (!el) return 'Not verified'
  const parts: string[] = []
  if (el.minAge != null || el.maxAge != null) {
    parts.push(`Age: ${el.minAge ?? 'Not verified'}–${el.maxAge ?? 'Not verified'}`)
  }
  if (el.minMonthlyIncomeInr != null) {
    parts.push(`Min income: ${formatInrAmount(el.minMonthlyIncomeInr)}/mo`)
  }
  if (el.inviteOnly) {
    parts.push('Invite-only')
  }
  if (parts.length === 0 && el.notes) return el.notes
  return parts.length > 0 ? parts.join(' • ') : 'Not verified'
}

export function parseCompareParam(
  param: string,
  allCards: readonly CreditCard[]
): { validSlugs: string[]; invalidSlugs: string[]; truncated: boolean } {
  if (!param.trim()) {
    return { validSlugs: [], invalidSlugs: [], truncated: false }
  }
  const tokens = Array.from(
    new Set(
      param
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  )
  const known = new Set(allCards.map((c) => c.slug))
  const validAll = tokens.filter((t) => known.has(t))
  const invalidSlugs = tokens.filter((t) => !known.has(t))

  return {
    validSlugs: validAll.slice(0, MAX_COMPARE_CARDS),
    invalidSlugs,
    truncated: validAll.length > MAX_COMPARE_CARDS,
  }
}

export interface ComparisonInsight {
  label: string
  value: string
  note: string
}

/**
 * Generates factual comparison highlights strictly when underlying verified data supports them.
 * Never picks a single universal "best card" winner or uses affiliate commission.
 */
export function getComparisonInsights(cards: readonly CreditCard[]): ComparisonInsight[] {
  if (cards.length < 2) return []
  const insights: ComparisonInsight[] = []

  // Lowest verified annual fee
  const withAnnualFee = cards.filter((c) => c.annualFee.amountInr !== null)
  if (withAnnualFee.length >= 2) {
    const minFee = Math.min(...withAnnualFee.map((c) => c.annualFee.amountInr as number))
    const lowest = withAnnualFee.filter((c) => c.annualFee.amountInr === minFee)
    insights.push({
      label: 'Lowest Annual Fee',
      value: lowest.map((c) => c.name).join(', '),
      note:
        minFee === 0
          ? '₹0 annual fee (lifetime free where joining fee is also ₹0).'
          : `${formatInrAmount(minFee)} + applicable GST before any spend-based waiver.`,
    })
  }

  // Uncapped cashback tier check
  const uncapped = cards.filter((c) => c.cashbackRules.some((r) => r.capType === 'none'))
  if (uncapped.length > 0 && uncapped.length < cards.length) {
    insights.push({
      label: 'Uncapped Eligible Cashback Tier',
      value: uncapped.map((c) => c.name).join(', '),
      note: 'Includes at least one tier without a fixed monthly cap — exclusions and merchant rules still apply.',
    })
  }

  // Lowest verified forex markup
  const withForex = cards
    .map((c) => {
      const ch = c.charges.find((item) => /forex|foreign currency/i.test(item.label))
      return ch && ch.ratePercent != null ? { card: c, rate: ch.ratePercent } : null
    })
    .filter((x): x is { card: CreditCard; rate: number } => Boolean(x))
  if (withForex.length >= 1) {
    const best = withForex.sort((a, b) => a.rate - b.rate)[0]
    insights.push({
      label: 'Lowest Verified Forex Markup',
      value: `${best.card.name} (${best.rate}% + GST)`,
      note:
        withForex.length < cards.length
          ? 'Other selected cards did not have verified forex markup in the reviewed docs.'
          : 'Based on verified foreign currency markup rates.',
    })
  }

  // Conditional fee waiver availability
  const waivable = cards.filter((c) => c.waivers.some((w) => w.appliesTo === 'renewal'))
  if (waivable.length > 0 && waivable.length < cards.length) {
    insights.push({
      label: 'Renewal Fee Waiver Available',
      value: waivable.map((c) => c.name).join(', '),
      note: 'Check annual spend threshold and excluded spends (e.g., rent/wallet) before relying on a waiver.',
    })
  }

  return insights
}

export function getAlternativeCards(
  selectedCards: readonly CreditCard[],
  allCards: readonly CreditCard[]
): CreditCard[] {
  if (selectedCards.length === 0) return []
  const selectedSlugs = new Set(selectedCards.map((c) => c.slug))
  const selectedCats = new Set(selectedCards.flatMap((c) => c.categories))

  return allCards
    .filter((c) => !selectedSlugs.has(c.slug))
    .map((c) => ({
      card: c,
      overlap: c.categories.filter((cat) => selectedCats.has(cat)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap || a.card.name.localeCompare(b.card.name))
    .slice(0, 3)
    .map((x) => x.card)
}

/**
 * Curated alphabetical head-to-head SEO comparison pairs pre-generated at build time.
 * Dynamic `?cards=` permutations are never added to the sitemap.
 */
export const FEATURED_COMPARE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['airtel-axis', 'axis-ace'],
  ['amazon-pay-icici', 'flipkart-sbi'],
  ['amazon-pay-icici', 'sbi-cashback'],
  ['bobcard-cashback', 'sbi-cashback'],
  ['flipkart-sbi', 'sbi-cashback'],
  ['hdfc-millennia', 'hdfc-moneyback-plus'],
  ['hdfc-millennia', 'sbi-cashback'],
  ['sbi-cashback', 'swiggy-blck-hdfc'],
]

export function getCanonicalPairSlug(slugA: string, slugB: string): string {
  return [slugA, slugB].sort().join('-vs-')
}

export function parseComparePairSlug(
  pair: string,
  allCards: readonly CreditCard[]
): { cardA: CreditCard; cardB: CreditCard; canonicalPair: string } | null {
  const parts = pair.split('-vs-')
  if (parts.length !== 2) return null
  const [slugA, slugB] = parts
  if (!slugA || !slugB || slugA === slugB) return null
  const cardA = allCards.find((c) => c.slug === slugA)
  const cardB = allCards.find((c) => c.slug === slugB)
  if (!cardA || !cardB) return null
  return {
    cardA,
    cardB,
    canonicalPair: getCanonicalPairSlug(cardA.slug, cardB.slug),
  }
}
