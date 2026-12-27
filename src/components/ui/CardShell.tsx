import React from 'react'
import Link from 'next/link'

interface NeutralCardVisualProps {
  cardName: string
  bankName: string
  cardType?: string
  feeLabel?: string
  imageUrl?: string | null
  imageAlt?: string | null
}

/**
 * Displays licensed card artwork only when provided; otherwise renders a neutral placeholder
 * with the card name and no bank logos (AGENTS.md Rule 2).
 */
export function NeutralCardVisual({
  cardName,
  bankName,
  cardType = 'Credit Card',
  feeLabel = 'See MITC',
  imageUrl,
  imageAlt,
}: NeutralCardVisualProps) {
  if (imageUrl) {
    return (
      <div className="w-full h-36 rounded-lg border border-[#E5E8ED] bg-[#F5F6F8] p-3 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={imageAlt || `${cardName} card artwork`}
          width={320}
          height={180}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={`Neutral placeholder for ${cardName}`}
      className="w-full h-36 rounded-lg bg-[#101D35] border border-[#192B49] p-4 flex flex-col justify-between text-[#FFFFFF] gold-accent-rule"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-200 truncate">
          {bankName}
        </span>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#192B49] text-slate-100 border border-slate-600 shrink-0">
          {cardType}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div
          aria-hidden="true"
          className="w-9 h-6 rounded border border-[#C7A45C] bg-[#192B49] flex items-center justify-center shrink-0"
        >
          <span className="w-5 h-3 border border-[#C7A45C]/60 rounded-[2px] block" />
        </div>
        <div className="text-right min-w-0">
          <div className="font-heading font-bold text-sm text-[#FFFFFF] truncate">{cardName}</div>
          <div className="text-[11px] text-slate-300 tabular-nums">{feeLabel}</div>
        </div>
      </div>
    </div>
  )
}

export interface CardSummaryData {
  slug: string
  name: string
  bankName: string
  joiningFeeInr?: number | null
  joiningFeeGstInr?: number | null
  annualFeeInr?: number | null
  annualFeeGstInr?: number | null
  isLifetimeFree?: boolean | null
  headlineBenefit: string
  summary: string
  lastCheckedAt?: string | null
  categories?: string[] | null
  cardImage?: { url?: string | null; alt?: string | null } | string | null
}

export function CardProductTile({ card }: { card: CardSummaryData }) {
  const imageObj = typeof card.cardImage === 'object' && card.cardImage ? card.cardImage : null
  const annualLabel = card.isLifetimeFree
    ? '₹0 (Lifetime Free)'
    : typeof card.annualFeeInr === 'number'
      ? `₹${card.annualFeeInr.toLocaleString('en-IN')} + GST`
      : 'Not available'
  const joiningLabel =
    card.joiningFeeGstInr === 0
      ? '₹0 (Nil)'
      : typeof card.joiningFeeInr === 'number'
        ? `₹${card.joiningFeeInr.toLocaleString('en-IN')} + GST`
        : 'Not available'

  return (
    <article className="border border-[#E5E8ED] hover:border-[#192B49] rounded-xl bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4 transition">
      <div className="space-y-4">
        <NeutralCardVisual
          cardName={card.name}
          bankName={card.bankName}
          cardType={card.categories?.[0] || 'Cashback'}
          feeLabel={annualLabel}
          imageUrl={imageObj?.url}
          imageAlt={imageObj?.alt}
        />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs text-[#687386] bg-[#FFFFFF] font-medium">
              {card.bankName} • Checked {card.lastCheckedAt || 'Not available'}
            </div>
            <h3 className="font-heading font-bold text-lg text-[#101D35] mt-0.5">
              <Link href={`/cards/${card.slug}`} className="hover:underline">
                {card.name}
              </Link>
            </h3>
          </div>
          <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded border border-[#16865B] bg-[#FFFFFF] text-[#16865B]">
            Verified
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-4 text-xs border-t border-b border-[#E5E8ED] py-3 tabular-nums bg-[#FFFFFF]">
          <div>
            <dt className="text-[#687386]">Joining Fee</dt>
            <dd className="font-bold text-sm text-[#172033] mt-0.5">{joiningLabel}</dd>
          </div>
          <div>
            <dt className="text-[#687386]">Annual Fee</dt>
            <dd className="font-bold text-sm text-[#172033] mt-0.5">{annualLabel}</dd>
          </div>
        </dl>

        <div className="space-y-1 bg-[#FFFFFF]">
          <p className="text-xs font-bold text-[#16865B] bg-[#FFFFFF]">{card.headlineBenefit}</p>
          <p className="text-xs text-[#687386] bg-[#FFFFFF] leading-relaxed">{card.summary}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5E8ED]">
        <Link
          href={`/cards/${card.slug}`}
          className="px-4 py-2 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-xs font-semibold transition"
        >
          View Details
        </Link>
        <Link
          href={`/compare?cards=${encodeURIComponent(card.slug)}`}
          className="text-xs font-semibold text-[#101D35] hover:underline"
        >
          + Compare
        </Link>
      </div>
    </article>
  )
}
