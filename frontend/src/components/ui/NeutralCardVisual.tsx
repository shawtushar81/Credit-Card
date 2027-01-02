'use client'

import { useState } from 'react'

export interface NeutralCardVisualProps {
  cardName: string
  bankName: string
  cardType?: string
  feeLabel?: string
  imageUrl?: string | null
  imageAlt?: string | null
  compact?: boolean
  priority?: boolean
}

function getStudioPlate(bankName: string): { bg: string; border: string; bar: string; badge: string; label: string; sub: string } {
  const b = bankName.toLowerCase()
  if (b.includes('sbi') || b.includes('amazon')) {
    return {
      bg: 'bg-[#2F4A3E]',
      border: 'border-[#2F4A3E]',
      bar: 'bg-[#D9BC80]',
      badge: 'bg-[#111827] text-[#D9BC80] border-[#D9BC80]/40',
      label: 'text-[#FFFFFF]',
      sub: 'text-[#EEF2EF]',
    }
  }
  if (b.includes('hdfc') || b.includes('axis')) {
    return {
      bg: 'bg-[#111827]',
      border: 'border-[#111827]',
      bar: 'bg-[#D9BC80]',
      badge: 'bg-[#2F4A3E] text-[#FFFFFF] border-[#D9BC80]/35',
      label: 'text-[#FFFFFF]',
      sub: 'text-[#F4F3EF]/80',
    }
  }
  return {
    bg: 'bg-[#EEF2EF]',
    border: 'border-[#2F4A3E]/25',
    bar: 'bg-[#2F4A3E]',
    badge: 'bg-[#FFFFFF] text-[#2F4A3E] border-[#2F4A3E]/25',
    label: 'text-[#111827]',
    sub: 'text-[#2F4A3E]',
  }
}

/**
 * Neutral ISO 7810 ID-1 (1.586:1) Studio card plate:
 * - Renders authorized artwork when `imageUrl` is provided.
 * - Otherwise displays a crisp, trademark-safe flat editorial plate (zero fake logos).
 */
export function NeutralCardVisual({
  cardName,
  bankName,
  cardType = 'Credit Card',
  feeLabel,
  imageUrl,
  imageAlt,
  compact = false,
  priority = false,
}: NeutralCardVisualProps) {
  const [failed, setFailed] = useState(false)
  const theme = getStudioPlate(bankName)

  if (imageUrl && !failed) {
    return (
      <div
        className={`relative w-full aspect-[1.586/1] flex items-center justify-center ${
          compact ? 'max-h-32' : ''
        }`}
      >
        <img
          src={imageUrl}
          alt={imageAlt || `${cardName} issued by ${bankName}`}
          width={1200}
          height={711}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(17,24,39,0.18)]"
        />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={`Neutral card preview for ${cardName}`}
      className={`relative w-full ${
        compact ? 'h-24 p-3.5' : 'aspect-[1.586/1] max-h-44 p-4 sm:p-5'
      } rounded-md ${theme.bg} border ${theme.border} overflow-hidden flex flex-col justify-between`}
    >
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[3px] ${theme.bar}`} />

      <div className="relative z-10 flex items-center justify-between gap-2 pt-0.5">
        <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] truncate ${theme.sub}`}>
          {bankName}
        </span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border shrink-0 ${theme.badge}`}>
          {cardType}
        </span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className={`font-heading font-bold ${compact ? 'text-xs' : 'text-sm sm:text-base'} truncate ${theme.label}`}>
            {cardName}
          </div>
          {feeLabel && <div className={`text-[11px] tabular-nums truncate ${theme.sub}`}>{feeLabel}</div>}
        </div>
        <span aria-hidden="true" className={`text-[9px] font-mono uppercase tracking-wider shrink-0 opacity-70 ${theme.sub}`}>
          Studio
        </span>
      </div>
    </div>
  )
}
