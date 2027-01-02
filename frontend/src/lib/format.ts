const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Formats ISO dates or Date objects strictly as DD MMM YYYY (e.g. 27 Dec 2026).
 * Returns "Not available" when empty or invalid.
 */
export function formatDisplayDate(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Not available'
  const d = value instanceof Date ? value : new Date(String(value).trim())
  if (Number.isNaN(d.getTime())) return 'Not available'

  const day = String(d.getUTCDate()).padStart(2, '0')
  const month = MONTHS[d.getUTCMonth()]
  const year = d.getUTCFullYear()
  return `${day} ${month} ${year}`
}

export interface FeeSummaryInput {
  amountInr?: number | null
  gstPercent?: number | null
  gstTotalInr?: number | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export function formatInrAmount(value: number | null | undefined): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'Not available'
  return `₹${value.toLocaleString('en-IN')}`
}

export function formatFeeSummary(fee: FeeSummaryInput | null | undefined, zeroLabel: string): string {
  if (!fee || typeof fee.amountInr !== 'number') {
    return 'Not available'
  }
  if (fee.amountInr === 0) {
    return zeroLabel
  }
  if (typeof fee.gstTotalInr === 'number') {
    return `₹${fee.amountInr.toLocaleString('en-IN')} + GST (₹${fee.gstTotalInr.toLocaleString('en-IN')})`
  }
  return `₹${fee.amountInr.toLocaleString('en-IN')}`
}

/**
 * Compact rounded effective annual fee for scannable card tiles & sticky bars
 * (e.g. ₹1,179/yr incl. GST instead of ₹1,178.82). Exact paise stay on /cards/[slug]/.
 */
export function formatRoundedEffectiveFee(fee: FeeSummaryInput | null | undefined, zeroLabel = '₹0 Lifetime Free'): string {
  if (!fee || typeof fee.amountInr !== 'number') return 'Not available'
  if (fee.amountInr === 0) return zeroLabel
  if (typeof fee.gstTotalInr === 'number') {
    return `₹${Math.round(fee.gstTotalInr).toLocaleString('en-IN')}/yr incl. GST`
  }
  return `₹${Math.round(fee.amountInr).toLocaleString('en-IN')}/yr`
}
