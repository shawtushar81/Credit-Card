import React from 'react'

export interface NeutralCardVisualProps {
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
