import type { CardOffer } from '@/types'

/**
 * Manually managed limited-time card offers.
 * Leave empty until official issuer offer terms and expiry dates are verified.
 * Offers with `expiresAt` in the past are automatically hidden from active listings.
 */
export const ALL_OFFERS: readonly CardOffer[] = []
