/**
 * Privacy-first, optional, consent-gated analytics utility (Phase 10).
 *
 * - Reads GA4 Measurement ID solely from `NEXT_PUBLIC_GA_MEASUREMENT_ID` (no hardcoded IDs).
 * - Never sends sensitive financial data, PII, exact spending amounts, or questionnaire answers.
 * - Fails safely when analytics is unconfigured, declined, blocked, or throws.
 * - Pure TypeScript with zero Next.js imports so it stays unit-testable under `node --test`.
 */

export const CONSENT_STORAGE_KEY = 'cc_analytics_consent'
export const CONSENT_CHANGE_EVENT = 'cc-analytics-consent-change'

export type AnalyticsConsentState = 'granted' | 'denied' | null

export const ALL_ANALYTICS_EVENTS = [
  // General
  'page_view',
  'navigation_click',
  'search_used',
  'category_selected',
  // Credit Cards & Affiliate
  'card_view',
  'card_compare_added',
  'card_compare_removed',
  'card_details_clicked',
  'affiliate_click',
  // Smart Card Finder
  'finder_started',
  'finder_question_answered',
  'finder_completed',
  'finder_recommendation_viewed',
  'finder_card_selected',
  // Cashback Calculator
  'calculator_started',
  'calculator_card_selected',
  'calculator_completed',
  'calculator_reset',
  // Guides & Content
  'guide_view',
  'guide_category_selected',
  'guide_search',
  'related_guide_clicked',
] as const

export type AnalyticsEventName = (typeof ALL_ANALYTICS_EVENTS)[number]

export type AnalyticsParamValue = string | number | boolean
export type AnalyticsParams = Record<string, AnalyticsParamValue | null | undefined>

const BLOCKED_PARAM_PATTERN =
  /(pan|aadhaar|aadhar|otp|cvv|password|secret|token|income|salary|spend|amount|email|phone|mobile|account|card_number|answers)/i

const EMAIL_VALUE_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/
const PAN_VALUE_PATTERN = /\b[A-Z]{5}\d{4}[A-Z]\b/i
const LONG_DIGITS_PATTERN = /\d{9,}/

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const VALID_GA4_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/i

/** Returns the configured GA4 Measurement ID if present and syntactically valid, else empty string. */
export function getGaMeasurementId(): string {
  const raw =
    typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || '' : ''
  return VALID_GA4_ID_PATTERN.test(raw) ? raw : ''
}

export function isAnalyticsConfigured(): boolean {
  return Boolean(getGaMeasurementId())
}

/** Extracts just the hostname from an outbound URL for safe non-PII reporting. */
export function getOutboundDomain(url?: string | null): string {
  if (!url || typeof url !== 'string') return ''
  try {
    const parsed = new URL(url)
    return parsed.hostname.toLowerCase()
  } catch {
    return ''
  }
}

/**
 * Strips any blocked sensitive parameter keys and drops string values that resemble
 * emails, PAN numbers, or long numeric identifiers (such as card/phone/account numbers).
 */
export function sanitizeAnalyticsParams(params?: AnalyticsParams): Record<string, AnalyticsParamValue> {
  const clean: Record<string, AnalyticsParamValue> = {}
  if (!params) return clean

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    if (BLOCKED_PARAM_PATTERN.test(key)) continue

    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (!trimmed) continue
      if (
        EMAIL_VALUE_PATTERN.test(trimmed) ||
        PAN_VALUE_PATTERN.test(trimmed) ||
        LONG_DIGITS_PATTERN.test(trimmed.replace(/[\s-]/g, ''))
      ) {
        continue
      }
      clean[key] = trimmed.slice(0, 120)
    } else if (typeof value === 'number') {
      if (Number.isFinite(value)) clean[key] = value
    } else if (typeof value === 'boolean') {
      clean[key] = value
    }
  }

  return clean
}

export function readAnalyticsConsent(): AnalyticsConsentState {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (raw === 'granted' || raw === 'denied') return raw
    return null
  } catch {
    return null
  }
}

export function writeAnalyticsConsent(state: 'granted' | 'denied'): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state)
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: state }))
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearAnalyticsConsent(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY)
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: null }))
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Safely dispatches an event to GA4 only when:
 * 1. Running in a browser
 * 2. Measurement ID is configured
 * 3. Visitor explicitly granted consent
 * 4. `window.gtag` is available
 */
export function trackEvent(event: AnalyticsEventName, params?: AnalyticsParams): boolean {
  if (typeof window === 'undefined') return false
  if (!isAnalyticsConfigured()) return false
  if (readAnalyticsConsent() !== 'granted') return false
  if (typeof window.gtag !== 'function') return false

  try {
    const cleanParams = sanitizeAnalyticsParams(params)
    window.gtag('event', event, cleanParams)
    return true
  } catch {
    return false
  }
}

export function trackPageView(pagePath: string, pageTitle?: string): boolean {
  return trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
  })
}

export function trackAffiliateClick(payload: {
  cardId?: string
  cardName?: string
  bankName: string
  ctaLocation: string
  href: string
  isAffiliate: boolean
}): boolean {
  const sourcePage = typeof window !== 'undefined' ? window.location.pathname : ''
  return trackEvent('affiliate_click', {
    card_id: payload.cardId || '',
    card_name: payload.cardName || '',
    bank_name: payload.bankName,
    source_page: sourcePage,
    cta_location: payload.ctaLocation,
    affiliate_domain: getOutboundDomain(payload.href),
    link_type: payload.isAffiliate ? 'affiliate' : 'official',
  })
}

export function trackNavigationClick(label: string, destination: string, location = 'navbar'): boolean {
  return trackEvent('navigation_click', {
    nav_label: label,
    nav_destination: destination,
    cta_location: location,
  })
}
