import Link from 'next/link'
import { isValidHttpsUrl } from '@/lib/validation'

interface ApplyButtonProps {
  bankName: string
  affiliateUrl?: string | null
  officialUrl?: string | null
  className?: string
}

/**
 * Reusable outbound application CTA.
 * - Uses `rel="sponsored nofollow noopener"` for affiliate links with visible disclosure right next to it.
 * - When no affiliateUrl is configured, links transparently to the official bank product URL.
 */
export function ApplyButton({ bankName, affiliateUrl, officialUrl, className = '' }: ApplyButtonProps) {
  const hasAffiliate = isValidHttpsUrl(affiliateUrl)
  const hasOfficial = isValidHttpsUrl(officialUrl)

  if (!hasAffiliate && !hasOfficial) {
    return (
      <p className="text-xs text-[#687386] bg-[#FFFFFF]">
        Official application link: Not available.
      </p>
    )
  }

  const href = hasAffiliate ? (affiliateUrl as string) : (officialUrl as string)
  const label = hasAffiliate ? 'Apply via Partner Link →' : `View on ${bankName} Official Site →`
  const rel = hasAffiliate ? 'sponsored nofollow noopener' : 'noopener noreferrer'

  return (
    <div className={`space-y-2 ${className}`}>
      <a
        href={href}
        target="_blank"
        rel={rel}
        className="inline-flex items-center px-5 py-3 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-sm font-semibold transition"
      >
        {label}
      </a>
      <p className="text-[11px] text-[#687386] bg-[#FFFFFF] leading-relaxed">
        {hasAffiliate ? (
          <>
            Affiliate disclosure: We may earn a referral commission at zero extra cost to you (
            <Link href="/affiliate-disclosure" className="underline text-[#101D35]">
              read disclosure
            </Link>
            ).
          </>
        ) : (
          <>
            Direct official issuer link — no active affiliate link is configured for this card (
            <Link href="/affiliate-disclosure" className="underline text-[#101D35]">
              disclosure
            </Link>
            ).
          </>
        )}{' '}
        Approval and credit limits are decided solely by {bankName}.
      </p>
    </div>
  )
}
