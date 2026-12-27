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
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value.trim())) {
    return false
  }
  const d = new Date(value.trim())
  return !Number.isNaN(d.getTime())
}

/**
 * Parses the target database name from DATABASE_URL without connecting to MongoDB.
 */
export function parseDatabaseNameFromUrl(databaseUrl: string): string | null {
  if (!databaseUrl || !databaseUrl.trim()) return null
  try {
    const normalized = databaseUrl.trim().replace(/^mongodb\+srv:\/\//i, 'https://').replace(/^mongodb:\/\//i, 'http://')
    const url = new URL(normalized)
    const dbName = url.pathname.replace(/^\/+/, '').split('/')[0]
    return dbName || null
  } catch {
    return null
  }
}

export interface VerifiedFactInput {
  label?: string | null
  value?: string | null
  sourceUrl?: string | null
  lastCheckedAt?: string | null
}

export interface CardPublishInput {
  name?: string | null
  slug?: string | null
  bankName?: string | null
  status?: string | null
  verificationStatus?: string | null
  lastCheckedAt?: string | null
  officialProductUrl?: string | null
  verifiedFacts?: VerifiedFactInput[] | null
  cardImage?: unknown
  cardImageLicenseVerified?: boolean
}

/**
 * Enforces AGENTS.md Rule 1 & Rule 2:
 * - A card cannot be published unless verificationStatus === 'VERIFIED',
 *   card-level lastCheckedAt is present, and every shown concrete fact
 *   carries an official https:// sourceUrl and lastCheckedAt date.
 */
export function validateCardCanPublish(card: CardPublishInput): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!card.name?.trim() || !card.slug?.trim() || !card.bankName?.trim()) {
    errors.push('Card name, slug, and issuing bank name are required.')
  }

  if (card.verificationStatus !== 'VERIFIED') {
    errors.push('Cards marked UNVERIFIED cannot be published. Verify all facts from official bank sources first.')
  }

  if (!isValidIsoDate(card.lastCheckedAt)) {
    errors.push('Card-level Last Checked Date (YYYY-MM-DD) is required before publishing.')
  }

  if (card.officialProductUrl && !isValidHttpsUrl(card.officialProductUrl)) {
    errors.push('Official Product URL must use https://.')
  }

  if (card.cardImage && card.cardImageLicenseVerified === false) {
    errors.push('Attached card image must carry valid bank or affiliate-network licensing metadata (Rule 2).')
  }

  const facts = Array.isArray(card.verifiedFacts) ? card.verifiedFacts : []
  if (facts.length === 0) {
    errors.push('At least one verified fact with an official https:// source URL and last-checked date is required.')
  }

  facts.forEach((fact, idx) => {
    const label = fact?.label?.trim() || `Fact #${idx + 1}`
    const value = (fact?.value || '').trim()
    if (value && value !== 'Not available') {
      if (!isValidHttpsUrl(fact?.sourceUrl)) {
        errors.push(`Fact "${label}" cannot be published without an official https:// source URL.`)
      }
      if (!isValidIsoDate(fact?.lastCheckedAt)) {
        errors.push(`Fact "${label}" cannot be published without a last-checked date (YYYY-MM-DD).`)
      }
    }
  })

  return { valid: errors.length === 0, errors }
}
