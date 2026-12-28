import Link from 'next/link'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { getCardAnnualFeeLabel, getCardJoiningFeeLabel } from '@/lib/comparison'
import { formatDisplayDate } from '@/lib/format'
import type { CreditCard } from '@/types'

export function CardProductTile({ card }: { card: CreditCard }) {
  const joiningLabel = getCardJoiningFeeLabel(card)
  const annualLabel = getCardAnnualFeeLabel(card)

  return (
    <article className="border border-[#E5E8ED] hover:border-[#192B49] rounded-xl bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4 transition">
      <div className="space-y-4">
        <NeutralCardVisual
          cardName={card.name}
          bankName={card.bank}
          cardType={card.categories[0] || 'Cashback'}
          feeLabel={annualLabel}
          imageUrl={card.cardImage}
          imageAlt={card.cardImageAlt}
        />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs text-[#687386] bg-[#FFFFFF] font-medium">
              {card.bank} • Checked {formatDisplayDate(card.lastVerifiedAt)}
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

      <div className="pt-3 border-t border-[#E5E8ED] flex flex-wrap items-center gap-2">
        <Link
          href={`/cards/${card.slug}`}
          className="inline-flex items-center px-4 py-2 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-xs font-semibold transition"
        >
          View Details
        </Link>
        <Link
          href={`/compare?cards=${encodeURIComponent(card.slug)}`}
          className="inline-flex items-center px-3.5 py-2 rounded-md border border-[#E5E8ED] hover:border-[#101D35] bg-[#FFFFFF] text-[#101D35] text-xs font-semibold transition"
        >
          Compare
        </Link>
      </div>
    </article>
  )
}
