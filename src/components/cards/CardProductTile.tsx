import Link from 'next/link'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'

export interface CardFeeData {
  amountInr?: number | null
  gstPercent?: number | null
  gstTotalInr?: number | null
}

export interface CardSummaryData {
  slug: string
  name: string
  bankName: string
  joiningFee?: CardFeeData | null
  annualFee?: CardFeeData | null
  isLifetimeFree?: boolean | null
  headlineBenefit: string
  summary: string
  lastCheckedAt?: string | null
  categories?: string[] | null
  cardImage?: { url?: string | null; alt?: string | null } | string | null
}

function formatFeeLabel(fee: CardFeeData | null | undefined, zeroLabel: string): string {
  if (!fee || typeof fee.amountInr !== 'number') {
    return 'Not available'
  }
  if (fee.amountInr === 0) {
    return zeroLabel
  }
  if (typeof fee.gstTotalInr === 'number') {
    return `₹${fee.amountInr.toLocaleString('en-IN')} + GST (₹${fee.gstTotalInr.toLocaleString('en-IN')})`
  }
  return `₹${fee.amountInr.toLocaleString('en-IN')}`
}

function formatDateOnly(value?: string | null): string {
  if (!value) return 'Not available'
  return String(value).slice(0, 10)
}

export function CardProductTile({ card }: { card: CardSummaryData }) {
  const imageObj = typeof card.cardImage === 'object' && card.cardImage ? card.cardImage : null
  const joiningLabel = formatFeeLabel(card.joiningFee, '₹0 (Nil)')
  const annualLabel = card.isLifetimeFree
    ? '₹0 (Lifetime Free)'
    : formatFeeLabel(card.annualFee, '₹0 (Nil)')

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
              {card.bankName} • Checked {formatDateOnly(card.lastCheckedAt)}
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
