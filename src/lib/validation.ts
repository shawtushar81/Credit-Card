export const ALLOWED_DATABASES = ['cashbackcreditcard_dev', 'cashbackcreditcard'] as const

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

/**
 * Parses the target database name from DATABASE_URL without connecting to MongoDB.
 */
export function parseDatabaseNameFromUrl(databaseUrl: string): string | null {
  if (!databaseUrl || !databaseUrl.trim()) return null
  try {
    const normalized = databaseUrl
      .trim()
      .replace(/^mongodb\+srv:\/\//i, 'https://')
      .replace(/^mongodb:\/\//i, 'http://')
    const url = new URL(normalized)
    const dbName = url.pathname.replace(/^\/+/, '').split('/')[0]
    return dbName || null
  } catch {
    return null
  }
}

/**
 * Validates DATABASE_URL strictly against the allowed database names.
 * In development or test, allows only cashbackcreditcard_dev.
 */
export function validateDatabaseUrlForEnv(databaseUrl: string, nodeEnv: string | undefined): string {
  const dbName = parseDatabaseNameFromUrl(databaseUrl)
  if (!dbName || !ALLOWED_DATABASES.includes(dbName as (typeof ALLOWED_DATABASES)[number])) {
    throw new Error(
      `Invalid DATABASE_URL database name "${dbName || 'missing'}". Only "cashbackcreditcard_dev" or "cashbackcreditcard" are allowed.`
    )
  }
  if ((nodeEnv === 'development' || nodeEnv === 'test') && dbName !== 'cashbackcreditcard_dev') {
    throw new Error(
      `Unsafe database "${dbName}" for NODE_ENV=${nodeEnv}. Local development and tests must use "cashbackcreditcard_dev" only.`
    )
  }
  return dbName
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
  bankName?: string | null
  status?: string | null
  verificationStatus?: string | null
  lastCheckedAt?: string | Date | null
  officialProductUrl?: string | null
  officialMitcUrl?: string | null
  cardImage?: unknown
  cardImageLicenseVerified?: boolean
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
 * Part 3 Rule 2:
 * Publishing a card requires verificationStatus === 'VERIFIED', card-level lastCheckedAt,
 * and an https:// sourceUrl + lastCheckedAt on EVERY filled fee, waiver, cashback rule,
 * exclusion, charge, eligibility block, and other fact.
 */
export function validateCardCanPublish(card: CardPublishInput): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!card.name?.trim() || !card.slug?.trim() || !card.bankName?.trim()) {
    errors.push('Card name, slug, and issuing bank name are required.')
  }

  if (card.verificationStatus !== 'VERIFIED') {
    errors.push('Cards marked UNVERIFIED cannot be published. Verify against official sources first.')
  }

  if (!isValidIsoDate(card.lastCheckedAt)) {
    errors.push('Card-level lastCheckedAt date is required before publishing.')
  }

  if (card.officialProductUrl && !isValidHttpsUrl(card.officialProductUrl)) {
    errors.push('officialProductUrl must use https://.')
  }

  if (card.officialMitcUrl && !isValidHttpsUrl(card.officialMitcUrl)) {
    errors.push('officialMitcUrl must use https://.')
  }

  if (card.cardImage && card.cardImageLicenseVerified === false) {
    errors.push('Attached cardImage must carry valid bank or affiliate-network licensing metadata.')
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
      const label = typeof item.label === 'string' && item.label.trim() ? item.label.trim() : `${sectionName} #${idx + 1}`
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
    errors.push('At least one verified fee, rule, waiver, exclusion, charge, eligibility, or fact block is required before publishing.')
  }

  return { valid: errors.length === 0, errors }
}

export function validateOfferCanPublish(offer: {
  officialSourceUrl?: string | null
  lastCheckedAt?: string | Date | null
  startsAt?: string | Date | null
  endsAt?: string | Date | null
  status?: string | null
}): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (offer.startsAt && offer.endsAt) {
    const startMs = new Date(offer.startsAt).getTime()
    const endMs = new Date(offer.endsAt).getTime()
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs < startMs) {
      errors.push('Offer endsAt date cannot be earlier than startsAt date.')
    }
  }
  if (offer.status === 'published') {
    if (!isValidHttpsUrl(offer.officialSourceUrl)) {
      errors.push('Published offers require a valid https:// officialSourceUrl.')
    }
    if (!isValidIsoDate(offer.lastCheckedAt)) {
      errors.push('Published offers require a valid lastCheckedAt date.')
    }
  }
  return { valid: errors.length === 0, errors }
}

export function validateGuideCanPublish(guide: {
  officialSources?: Array<{ label?: string | null; url?: string | null }> | null
  lastCheckedAt?: string | Date | null
  status?: string | null
}): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (guide.status === 'published') {
    const sources = Array.isArray(guide.officialSources) ? guide.officialSources : []
    if (sources.length === 0 || sources.some((s) => !isValidHttpsUrl(s?.url))) {
      errors.push('Published guides require at least one official source with a valid https:// URL.')
    }
    if (!isValidIsoDate(guide.lastCheckedAt)) {
      errors.push('Published guides require a valid lastCheckedAt date.')
    }
  }
  return { valid: errors.length === 0, errors }
}
