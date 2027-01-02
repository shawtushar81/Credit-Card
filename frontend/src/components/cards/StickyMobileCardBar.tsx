'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useCompareTray } from '@/components/comparison/CompareTrayProvider'
import { TrackedAffiliateLink } from '@/components/ui/TrackedLinks'
import { isValidHttpsUrl } from '@/lib/validation'

interface StickyMobileCardBarProps {
  cardId: string
  cardName: string
  bankName: string
  effectiveFeeLabel: string
  href: string
  isAffiliate: boolean
}

/**
 * Slim 56px mobile sticky action bar that reveals smoothly once the user scrolls past 20%
 * of an individual card review page so mobile readers never need to scroll back up.
 */
export function StickyMobileCardBar({
  cardId,
  cardName,
  bankName,
  effectiveFeeLabel,
  href,
  isAffiliate,
}: StickyMobileCardBarProps) {
  const [visible, setVisible] = useState(false)
  const { items: compareItems } = useCompareTray()

  useEffect(() => {
    const checkScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setVisible(false)
        return
      }
      setVisible(window.scrollY / scrollable >= 0.2)
    }

    checkScroll()
    window.addEventListener('scroll', checkScroll, { passive: true })
    return () => window.removeEventListener('scroll', checkScroll)
  }, [])

  if (!visible || !isValidHttpsUrl(href) || compareItems.length > 0) return null

  return (
    <div
      data-nosnippet
      role="region"
      aria-label="Quick apply action"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 min-h-14 bg-[#F4F3EF] border-t border-[#111827] px-4 py-2 flex items-center justify-between gap-3"
    >
      <div className="min-w-0 leading-tight">
        <div className="font-mono font-bold text-xs text-[#111827] truncate tabular-nums">
          Fee: {effectiveFeeLabel}
        </div>
        <div className="text-[11px] text-[#4B5563] truncate">
          {isAffiliate ? 'Affiliate · ' : 'Official · '}
          <Link href="/affiliate-disclosure" className="underline underline-offset-2 text-[#111827]">
            Disclosure
          </Link>
        </div>
      </div>

      <TrackedAffiliateLink
        href={href}
        rel={isAffiliate ? 'sponsored nofollow noopener' : 'noopener noreferrer'}
        cardId={cardId}
        cardName={cardName}
        bankName={bankName}
        ctaLocation="card_detail_mobile_sticky"
        isAffiliate={isAffiliate}
        className="shrink-0 swiss-btn-primary min-h-[40px] px-4 py-2 text-xs rounded-none whitespace-nowrap"
      >
        Apply →
      </TrackedAffiliateLink>
    </div>
  )
}
