'use client'

import Link from 'next/link'
import { useCompareTray } from '@/components/comparison/CompareTrayProvider'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { TrackedAffiliateLink } from '@/components/ui/TrackedLinks'
import { CARD_CATEGORIES } from '@/data/site'
import { formatDisplayDate, formatInrAmount, formatRoundedEffectiveFee } from '@/lib/format'
import { isValidHttpsUrl } from '@/lib/validation'
import type { CreditCard } from '@/types'

function getCategoryLabel(slug?: string): string {
  if (!slug) return 'Cashback'
  return (CARD_CATEGORIES.find((c) => c.slug === slug)?.name || slug).replace(' Cards', '')
}

/**
 * Extracts at most 2 scannable benefit pills (e.g. "5% Online", "1% Offline")
 * strictly from verified cashbackRules.
 */
function getTopBenefitPills(card: CreditCard): string[] {
  const pills: string[] = []
  for (const rule of card.cashbackRules) {
    if (rule.ratePercent == null) continue
    const shortLabel = rule.label
      .replace(/\s*\(.*?\)/g, '')
      .replace('Food, Instamart & Dineout', 'Swiggy')
      .replace('Mobile, Broadband, WiFi & DTH', 'Airtel')
      .replace('Other Eligible Non-Amazon Spends', 'Others')
      .replace('Other Eligible Spends', 'Others')
      .replace('Preferred Partner Instant Value Back', 'Partners')
      .replace('Select Online MCCs / Brands', 'Select Online')
      .replace('Base Rate on Other Eligible Spends', 'Base')
      .replace('Other Utilities', 'Utilities')
      .replace('Online Spends', 'Online')
      .replace('Offline', 'Offline')
      .replace('Amazon.in', 'Amazon')
      .trim()
    if (pills.length < 2) {
      pills.push(`${rule.ratePercent}% ${shortLabel}`)
    }
  }
  return pills
}

/**
 * Returns 1 honest "Catch" pill strictly backed by verified card terms.
 */
function getHonestCatchLabel(card: CreditCard): string {
  if (card.slug === 'sbi-cashback') return '₹2,000/cycle cap'
  if (card.slug === 'swiggy-blck-hdfc') return 'No renewal waiver'
  if (card.slug === 'airtel-axis') return '2×/1× base cap rule'
  if (card.slug === 'amazon-pay-icici') return 'Amazon Pay balance'
  if (card.slug === 'flipkart-sbi') return '₹4k/qtr caps • ₹3.5L waiver'
  if (card.slug === 'hdfc-millennia') return '₹1k/mo cap • ₹50 redeem fee'
  if (card.slug === 'axis-ace') return 'Android GPay only • ₹500 cap'
  if (card.slug === 'bobcard-cashback') return 'No waiver • Min 4 txns/cycle'
  if (card.slug === 'hdfc-moneyback-plus') return '10X = 2.5% (₹0.25/pt)'
  if (card.slug === 'hdfc-freedom') return '10X = 0.75% (₹0.15/pt)'

  const capped = card.cashbackRules.find((r) => r.capType === 'fixedInr' && r.capValue != null)
  if (capped?.capValue != null) return `${formatInrAmount(capped.capValue)}/cycle cap`
  if (card.waivers.length === 0) return 'Check fee waiver T&Cs'
  return 'MCC exclusions apply'
}

/**
 * Returns verified pre-qualification strip facts only — never invents CIBIL scores
 * or unverified income thresholds (AGENTS.md Rule 1).
 */
function getPreQualStrip(card: CreditCard): string {
  const parts: string[] = []
  if (card.eligibility?.minMonthlyIncomeInr != null) {
    parts.push(`Min Income: ₹${Math.round(card.eligibility.minMonthlyIncomeInr / 1000)}k/mo`)
  } else if (card.eligibility?.minAge != null && card.eligibility?.maxAge != null) {
    parts.push(`Age: ${card.eligibility.minAge}–${card.eligibility.maxAge} yrs`)
  } else if (card.eligibility?.minAge != null) {
    parts.push(`Age: ${card.eligibility.minAge}+ yrs`)
  }

  if (card.eligibility?.inviteOnly) {
    parts.push('Invite-only')
  }

  const renewalWaiver = card.waivers.find((w) => w.appliesTo === 'renewal' && w.spendInr != null)
  const joiningWaiver = card.waivers.find((w) => w.appliesTo === 'joining' && w.spendInr != null)
  if (renewalWaiver?.spendInr != null) {
    const lakh = renewalWaiver.spendInr / 100000
    parts.push(`Waiver: ₹${lakh}L/yr`)
  } else if (joiningWaiver?.spendInr != null) {
    parts.push(`Y1 Waiver: ₹${Math.round(joiningWaiver.spendInr / 1000)}k/90d`)
  } else if (card.joiningFee.amountInr === 0 && card.annualFee.amountInr === 0) {
    parts.push('₹0 Annual Fee')
  } else {
    parts.push('No renewal waiver')
  }

  return parts.join(' • ')
}

export interface CardProductTileProps {
  card: CreditCard
  /** Optional override for listing page compare integration; falls back to global CompareTray. */
  showCap?: boolean
  isInCompare?: boolean
  onToggleCompare?: (slug: string) => void
}

/**
 * Clean 5-row scannable Card Tile (eliminates 3× repeated bank/name/fee text):
 * 1. Issuer-differentiated visual strip (no copyrighted bank artwork/logos)
 * 2. Card Name + Single Rounded Effective Fee Pill
 * 3. Top 2 Benefit Pills + 1 Honest "Catch" Pill
 * 4. Verified Pre-Qualification Micro-Strip
 * 5. Primary "View Full Math" + Secondary "+ Compare" toggle
 */
export function CardProductTile({
  card,
  showCap = false,
  isInCompare: controlledInCompare,
  onToggleCompare,
}: CardProductTileProps) {
  const tray = useCompareTray()
  const inCompare = controlledInCompare ?? tray.isInCompare(card.slug)
  const roundedFeeLabel = formatRoundedEffectiveFee(card.annualFee)
  const primaryCategoryLabel = getCategoryLabel(card.categories[0])
  const benefitPills = getTopBenefitPills(card)
  const catchPill = getHonestCatchLabel(card)
  const preQualText = getPreQualStrip(card)
  const hasAffiliate = isValidHttpsUrl(card.affiliateUrl)

  const handleCompareClick = () => {
    if (onToggleCompare) {
      onToggleCompare(card.slug)
    } else {
      tray.toggleCompare({ slug: card.slug, name: card.name, bank: card.bank }, 'card_tile')
    }
  }

  return (
    <article
      className={`h-full border bg-[#FFFFFF] p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors ${
        inCompare ? 'border-[#111827] ring-1 ring-[#111827]' : 'border-[#D9DEE5] hover:border-[#111827]'
      }`}
    >
      <div className="space-y-4">
        {/* Row 1: Visual Card Strip (subtle issuer color theme, zero bank logos) */}
        <Link href={`/cards/${card.slug}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]">
          <NeutralCardVisual
            cardName={card.name}
            bankName={card.bank}
            cardType={primaryCategoryLabel}
            imageUrl={card.cardImage}
            imageAlt={card.cardImageAlt}
            compact
          />
        </Link>

        {/* Row 2: Card Name + Single Effective Fee */}
        <div className="flex items-start justify-between gap-3 border-b border-[#D9DEE5] pb-3.5">
          <div className="min-w-0">
            <h3 className="font-heading font-bold text-[17px] text-[#111827] tracking-[-0.02em] leading-snug">
              <Link href={`/cards/${card.slug}`} className="hover:underline underline-offset-4">
                {card.name}
              </Link>
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4B5563] mt-1 block">
              {card.bank} · Verified {formatDisplayDate(card.lastVerifiedAt)}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[11px] font-bold px-2.5 py-1 bg-[#F4F3EF] border border-[#D9DEE5] text-[#111827] tabular-nums whitespace-nowrap">
            {roundedFeeLabel}
          </span>
        </div>

        {/* Row 3: Top 2 Benefit Labels + 1 Honest Catch */}
        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
          {benefitPills.map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center px-2.5 py-1 bg-[#EEF2EF] border border-[#89958D]/50 text-[#2F4A3E]"
            >
              {pill}
            </span>
          ))}
          <span className="inline-flex items-center px-2.5 py-1 bg-[#FFF6ED] border border-[#F4D2B5] text-[#9A3412]">
            Catch: {catchPill}
          </span>
        </div>

        {/* Row 4: Pre-Qualification Micro-Strip (verified facts only) */}
        <div className="border-t border-[#D9DEE5] pt-3 text-[12px] text-[#4B5563] font-medium">
          {preQualText}
        </div>
      </div>

      {/* Row 5: Clear Button Hierarchy */}
      <div className="pt-1 space-y-2.5">
        <div className="flex items-center gap-2">
          <Link
            href={`/cards/${card.slug}`}
            className="swiss-btn-primary flex-1 px-4 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none whitespace-nowrap"
          >
            View Full Math
          </Link>
          <button
            type="button"
            onClick={handleCompareClick}
            aria-pressed={inCompare}
            className={`shrink-0 inline-flex items-center justify-center px-3.5 py-2.5 border text-xs font-semibold rounded-none transition-colors cursor-pointer whitespace-nowrap ${
              inCompare
                ? 'bg-[#2F4A3E] border-[#2F4A3E] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border-[#D9DEE5] hover:border-[#111827] text-[#111827]'
            }`}
          >
            {inCompare ? '✓ Added' : '+ Compare'}
          </button>
        </div>

        {hasAffiliate && showCap && (
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B5563] pt-1">
            <TrackedAffiliateLink
              href={card.affiliateUrl}
              rel="sponsored nofollow noopener"
              cardId={card.slug}
              cardName={card.name}
              bankName={card.bank}
              ctaLocation="card_listing_tile"
              isAffiliate
              className="font-semibold text-[#111827] underline underline-offset-4"
            >
              Apply via Partner ↗
            </TrackedAffiliateLink>
            <Link href="/affiliate-disclosure" className="underline underline-offset-4">
              Affiliate disclosure
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}
