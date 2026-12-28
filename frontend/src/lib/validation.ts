export function isValidHttpsUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'https:' && Boolean(parsed.hostname)
  } catch {
    return false
  }
}

export function isValidIsoDate(value: unknown): boolean {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime())
  }
  if (typeof value !== 'string' || !value.trim()) return false
  if (!/^\d{4}-\d{2}-\d{2}/.test(value.trim())) return false
  const d = new Date(value.trim())
  return !Number.isNaN(d.getTime())
}

export interface FeeGroupInput {
  amountInr?: number | null
  gstPercent?: number | null
  gstTotalInr?: number | null
  sourceUrl?: string | null
  lastCheckedAt?: string | Date | null
}

/**
 * Computes GST total only when both amountInr and gstPercent exist.
 * Never defaults missing values to 0.
 */
export function computeFeeGroupTotal(fee?: FeeGroupInput | null): number | null {
  if (!fee || typeof fee.amountInr !== 'number' || typeof fee.gstPercent !== 'number') {
    return null
  }
  return Math.round(fee.amountInr * (1 + fee.gstPercent / 100) * 100) / 100
}

/**
 * True ONLY when both joiningFee.amountInr and annualFee.amountInr are explicitly 0.
 * Empty/null fees return false.
 */
export function computeIsLifetimeFree(
  joiningFee?: FeeGroupInput | null,
  annualFee?: FeeGroupInput | null
): boolean {
  return joiningFee?.amountInr === 0 && annualFee?.amountInr === 0
}

export interface SourceFieldsInput {
  sourceUrl?: string | null
  lastCheckedAt?: string | Date | null
}

export function hasValidSourceFields(item: SourceFieldsInput | null | undefined): boolean {
  return Boolean(item && isValidHttpsUrl(item.sourceUrl) && isValidIsoDate(item.lastCheckedAt))
}

function hasAnyValue(values: unknown[]): boolean {
  return values.some((v) => {
    if (v === null || v === undefined || v === false) return false
    if (typeof v === 'string') return v.trim().length > 0
    if (Array.isArray(v)) return v.length > 0
    return true
  })
}

export interface CardPublishInput {
  name?: string | null
  slug?: string | null
  bank?: string | null
  status?: string | null
  verificationStatus?: string | null
  lastVerifiedAt?: string | Date | null
  officialUrl?: string | null
  officialMitcUrl?: string | null
  affiliateUrl?: string | null
  joiningFee?: FeeGroupInput | null
  annualFee?: FeeGroupInput | null
  waivers?: Array<Record<string, unknown> & SourceFieldsInput> | null
  cashbackRules?: Array<Record<string, unknown> & SourceFieldsInput> | null
  exclusions?: Array<Record<string, unknown> & SourceFieldsInput> | null
  charges?: Array<Record<string, unknown> & SourceFieldsInput> | null
  eligibility?: (Record<string, unknown> & SourceFieldsInput) | null
  otherFacts?: Array<Record<string, unknown> & SourceFieldsInput> | null
}

/**
 * Verifies a card record meets publication standards:
 * - verificationStatus === 'VERIFIED'
 * - card-level lastVerifiedAt date
 * - valid https:// sourceUrl + lastCheckedAt on every populated fee, rule, waiver,
 *   exclusion, charge, eligibility block, and other fact.
 */
export function validateCardCanPublish(card: CardPublishInput): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!card.name?.trim() || !card.slug?.trim() || !card.bank?.trim()) {
    errors.push('Card name, slug, and issuing bank name are required.')
  }

  if (card.verificationStatus !== 'VERIFIED') {
    errors.push('Cards marked UNVERIFIED cannot be published. Verify against official sources first.')
  }

  if (!isValidIsoDate(card.lastVerifiedAt)) {
    errors.push('Card-level lastVerifiedAt date is required before publishing.')
  }

  if (card.officialUrl && !isValidHttpsUrl(card.officialUrl)) {
    errors.push('officialUrl must use https://.')
  }

  if (card.officialMitcUrl && !isValidHttpsUrl(card.officialMitcUrl)) {
    errors.push('officialMitcUrl must use https://.')
  }

  if (card.affiliateUrl && !isValidHttpsUrl(card.affiliateUrl)) {
    errors.push('affiliateUrl must use https://.')
  }

  let verifiedSectionCount = 0

  const checkFeeGroup = (group: FeeGroupInput | null | undefined, name: string) => {
    if (group && hasAnyValue([group.amountInr, group.gstPercent])) {
      verifiedSectionCount += 1
      if (!hasValidSourceFields(group)) {
        errors.push(`${name} requires a valid https:// sourceUrl and lastCheckedAt date.`)
      }
    }
  }

  checkFeeGroup(card.joiningFee, 'joiningFee')
  checkFeeGroup(card.annualFee, 'annualFee')

  const checkArrayItems = (
    items: Array<Record<string, unknown> & SourceFieldsInput> | null | undefined,
    sectionName: string
  ) => {
    if (!Array.isArray(items)) return
    items.forEach((item, idx) => {
      const label =
        typeof item.label === 'string' && item.label.trim() ? item.label.trim() : `${sectionName} #${idx + 1}`
      verifiedSectionCount += 1
      if (!hasValidSourceFields(item)) {
        errors.push(`${sectionName} item "${label}" requires a valid https:// sourceUrl and lastCheckedAt date.`)
      }
    })
  }

  checkArrayItems(card.waivers, 'waivers')
  checkArrayItems(card.cashbackRules, 'cashbackRules')
  checkArrayItems(card.exclusions, 'exclusions')
  checkArrayItems(card.charges, 'charges')
  checkArrayItems(card.otherFacts, 'otherFacts')

  if (
    card.eligibility &&
    hasAnyValue([
      card.eligibility.minAge,
      card.eligibility.maxAge,
      card.eligibility.minMonthlyIncomeInr,
      card.eligibility.inviteOnly,
      card.eligibility.notes,
    ])
  ) {
    verifiedSectionCount += 1
    if (!hasValidSourceFields(card.eligibility)) {
      errors.push('Filled eligibility block requires a valid https:// sourceUrl and lastCheckedAt date.')
    }
  }

  if (verifiedSectionCount === 0) {
    errors.push(
      'At least one verified fee, rule, waiver, exclusion, charge, eligibility, or fact block is required before publishing.'
    )
  }

  return { valid: errors.length === 0, errors }
}

export function validateGuideCanPublish(guide: {
  officialSources?: Array<{ label?: string | null; url?: string | null }> | null
  lastVerifiedAt?: string | Date | null
  status?: string | null
}): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (guide.status === 'published') {
    const sources = Array.isArray(guide.officialSources) ? guide.officialSources : []
    if (sources.length === 0 || sources.some((s) => !isValidHttpsUrl(s?.url))) {
      errors.push('Published guides require at least one official source with a valid https:// URL.')
    }
    if (!isValidIsoDate(guide.lastVerifiedAt)) {
      errors.push('Published guides require a valid lastVerifiedAt date.')
    }
  }
  return { valid: errors.length === 0, errors }
}
