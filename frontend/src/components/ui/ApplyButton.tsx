'use client'

import Link from 'next/link'
import { trackAffiliateClick } from '@/lib/analytics'
import { isValidHttpsUrl } from '@/lib/validation'

interface ApplyButtonProps {
  bankName: string
  cardId?: string
  cardName?: string
  ctaLocation?: string
  affiliateUrl?: string | null
  officialUrl?: string | null
  primaryLabel?: string
  compact?: boolean
  className?: string
}

/**
 * Reusable outbound application CTA.
 * - Uses `rel="sponsored nofollow noopener"` for affiliate links with visible disclosure adjacent.
 * - When no affiliateUrl is configured, links transparently to the official bank product URL.
 * - Logs non-PII `affiliate_click` event safely without ever blocking navigation.
 */
export function ApplyButton({
  bankName,
  cardId,
  cardName,
  ctaLocation = 'apply_button',
  affiliateUrl,
  officialUrl,
  primaryLabel,
  compact = false,
  className = '',
}: ApplyButtonProps) {
  const hasAffiliate = isValidHttpsUrl(affiliateUrl)
  const hasOfficial = isValidHttpsUrl(officialUrl)

  if (!hasAffiliate && !hasOfficial) {
    return (
      <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
        Official application link: Not available.
      </p>
    )
  }

  const href = hasAffiliate ? (affiliateUrl as string) : (officialUrl as string)
  const label = primaryLabel || 'Apply on Official Website →'
  const rel = hasAffiliate ? 'sponsored nofollow noopener' : 'noopener noreferrer'

  return (
    <div className={`space-y-1.5 ${className}`}>
      <a
        href={href}
        target="_blank"
        rel={rel}
        onClick={() => {
          trackAffiliateClick({
            cardId,
            cardName,
            bankName,
            ctaLocation,
            href,
            isAffiliate: hasAffiliate,
          })
        }}
        className={`inline-flex items-center justify-center rounded-md bg-[#111827] hover:bg-[#2F4A3E] text-[#FFFFFF] font-semibold transition ${
          compact ? 'px-4 py-2 text-xs whitespace-nowrap' : 'px-5 py-3 text-sm'
        }`}
      >
        {label}
      </a>
      {!compact && (
        <p className="text-[11px] text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
          {hasAffiliate ? (
            <>
              Affiliate disclosure: We may earn a referral commission at zero extra cost to you (
              <Link href="/affiliate-disclosure" className="underline text-[#111827]">
                read disclosure
              </Link>
              ).
            </>
          ) : (
            <>
              Direct official issuer link — no active affiliate link configured for this card (
              <Link href="/affiliate-disclosure" className="underline text-[#111827]">
                disclosure
              </Link>
              ).
            </>
          )}{' '}
          Applying does not guarantee approval; credit decisions are made solely by {bankName}.
        </p>
      )}
    </div>
  )
}
