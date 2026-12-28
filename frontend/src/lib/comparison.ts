import type { CreditCard } from '@/types'
import { formatFeeSummary, formatInrAmount } from '@/lib/format'
import { computeIsLifetimeFree } from '@/lib/validation'

export const MAX_COMPARE_CARDS = 4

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
      return 'Not required (Lifetime Free)'
    }
    return 'Not available'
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
      return `${r.label}: ${formatInrAmount(r.capValue)}/${r.capPeriod || 'cycle'}`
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
  if (!el) return 'Not available'
  const parts: string[] = []
  if (el.minAge != null || el.maxAge != null) {
    parts.push(`Age: ${el.minAge ?? 'Not available'}–${el.maxAge ?? 'Not available'}`)
  }
  if (el.minMonthlyIncomeInr != null) {
    parts.push(`Min income: ${formatInrAmount(el.minMonthlyIncomeInr)}/mo`)
  }
  if (el.inviteOnly) {
    parts.push('Invite-only')
  }
  if (parts.length === 0 && el.notes) return el.notes
  return parts.length > 0 ? parts.join(' • ') : 'Not available'
}
