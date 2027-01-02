'use client'

import Link from 'next/link'
import { trackAffiliateClick, trackNavigationClick } from '@/lib/analytics'

interface TrackedAffiliateLinkProps {
  href: string
  rel: string
  className?: string
  cardId?: string
  cardName?: string
  bankName: string
  ctaLocation: string
  isAffiliate: boolean
  children: React.ReactNode
}

/** Outbound partner/issuer link that logs non-PII `affiliate_click` without blocking navigation. */
export function TrackedAffiliateLink({
  href,
  rel,
  className,
  cardId,
  cardName,
  bankName,
  ctaLocation,
  isAffiliate,
  children,
}: TrackedAffiliateLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel={rel}
      className={className}
      onClick={() => {
        trackAffiliateClick({ cardId, cardName, bankName, ctaLocation, href, isAffiliate })
      }}
    >
      {children}
    </a>
  )
}

interface TrackedNavLinkProps {
  href: string
  label: string
  location: string
  className?: string
  ariaCurrent?: 'page'
  children: React.ReactNode
}

/** Minimal Link wrapper firing `navigation_click` while keeping Header/Footer as Server Components. */
export function TrackedNavLink({
  href,
  label,
  location,
  className,
  ariaCurrent,
  children,
}: TrackedNavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={ariaCurrent}
      className={className}
      onClick={() => {
        trackNavigationClick(label, href, location)
      }}
    >
      {children}
    </Link>
  )
}
