'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { getCardCapSummary, getCardWaiverSummary } from '@/lib/comparison'
import { formatRoundedEffectiveFee } from '@/lib/format'
import type { CreditCard } from '@/types'

function getTopRate(card: CreditCard): number {
  return card.cashbackRules.reduce((max, r) => Math.max(max, r.ratePercent ?? 0), 0)
}

function getEffectiveFeeNum(card: CreditCard): number {
  return card.annualFee.gstTotalInr ?? card.annualFee.amountInr ?? Number.MAX_SAFE_INTEGER
}

function hasRenewalWaiver(card: CreditCard): boolean {
  if (card.joiningFee.amountInr === 0 && card.annualFee.amountInr === 0) return true
  return card.waivers.some((w) => w.appliesTo === 'renewal' && w.spendInr != null)
}

/**
 * Interactive Homepage Compare Preview — replaces the blank "Card A | Card B" skeleton
 * with a live matchup (default: CASHBACK SBI Card vs Swiggy BLCK HDFC), swappable dropdowns,
 * and WCAG-compliant green (#2F4A3E) winner pills on comparable rows.
 */
export function HomeComparePreview({ cards }: { cards: readonly CreditCard[] }) {
  const defaultA = cards.find((c) => c.slug === 'sbi-cashback')?.slug || cards[0]?.slug || ''
  const defaultB =
    cards.find((c) => c.slug === 'swiggy-blck-hdfc')?.slug ||
    cards.find((c) => c.slug !== defaultA)?.slug ||
    ''

  const [slugA, setSlugA] = useState(defaultA)
  const [slugB, setSlugB] = useState(defaultB)

  const cardA = useMemo(() => cards.find((c) => c.slug === slugA) || cards[0], [cards, slugA])
  const cardB = useMemo(() => cards.find((c) => c.slug === slugB) || cards[1] || cards[0], [cards, slugB])

  if (!cardA || !cardB) return null

  const feeA = getEffectiveFeeNum(cardA)
  const feeB = getEffectiveFeeNum(cardB)
  const feeWinner: 'A' | 'B' | null = feeA === feeB ? null : feeA < feeB ? 'A' : 'B'

  const waiverA = hasRenewalWaiver(cardA)
  const waiverB = hasRenewalWaiver(cardB)
  const waiverWinner: 'A' | 'B' | null = waiverA === waiverB ? null : waiverA ? 'A' : 'B'

  const rateA = getTopRate(cardA)
  const rateB = getTopRate(cardB)
  const rateWinner: 'A' | 'B' | null = rateA === rateB ? null : rateA > rateB ? 'A' : 'B'

  const compareHref = `/compare/?cards=${encodeURIComponent(`${cardA.slug},${cardB.slug}`)}`

  const rows: Array<{
    label: string
    valA: string
    valB: string
    winner: 'A' | 'B' | null
  }> = [
    {
      label: 'Effective Annual Fee',
      valA: formatRoundedEffectiveFee(cardA.annualFee),
      valB: formatRoundedEffectiveFee(cardB.annualFee),
      winner: feeWinner,
    },
    {
      label: 'Renewal Waiver',
      valA: cardA.annualFee.amountInr === 0 ? 'Lifetime Free' : getCardWaiverSummary(cardA).replace('Not available', 'No renewal waiver'),
      valB: cardB.annualFee.amountInr === 0 ? 'Lifetime Free' : getCardWaiverSummary(cardB).replace('Not available', 'No renewal waiver'),
      winner: waiverWinner,
    },
    {
      label: 'Peak Cashback Rate',
      valA: `${rateA}% (capped/excl. apply)`,
      valB: `${rateB}% (capped/excl. apply)`,
      winner: rateWinner,
    },
    {
      label: 'Primary Cycle Cap',
      valA: getCardCapSummary(cardA).split(';')[0] || 'See T&Cs',
      valB: getCardCapSummary(cardB).split(';')[0] || 'See T&Cs',
      winner: null,
    },
  ]

  return (
    <div className="bg-[#111827] text-[#F4F3EF] border-t border-[#D9BC80] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center gap-3">
          <span className="swiss-index text-[#D9BC80]">03</span>
          <span className="swiss-label text-[#D1D5DB]">Comparison Lab</span>
        </div>
        <h2 className="swiss-display text-[clamp(2rem,3.6vw,3rem)] text-[#FFFFFF]">
          Two cards. One smarter decision.
        </h2>
        <p className="text-[14px] text-[#D1D5DB] leading-relaxed max-w-md">
          Swap either card to inspect effective annual fees (incl. 18% GST), renewal waivers, peak cashback rates, and cycle caps side by side.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 pt-1">
          <label className="space-y-1.5">
            <span className="swiss-label text-[#D9BC80] block">Card A</span>
            <select
              value={cardA.slug}
              onChange={(e) => setSlugA(e.target.value)}
              className="w-full px-3.5 py-3 rounded-none bg-[#2F4A3E] border border-[#4B5563] text-[#FFFFFF] text-[13px] font-medium focus:border-[#D9BC80]"
            >
              {cards.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="swiss-label text-[#D9BC80] block">Card B</span>
            <select
              value={cardB.slug}
              onChange={(e) => setSlugB(e.target.value)}
              className="w-full px-3.5 py-3 rounded-none bg-[#2F4A3E] border border-[#4B5563] text-[#FFFFFF] text-[13px] font-medium focus:border-[#D9BC80]"
            >
              {cards.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pt-2">
          <Link
            href={compareHref}
            className="inline-flex items-center justify-center rounded-none font-semibold transition bg-[#FFFFFF] text-[#111827] border border-[#FFFFFF] hover:bg-[#F4F3EF] px-6 py-3.5 text-sm"
          >
            Open Full Comparison →
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7 overflow-x-auto">
        <table className="w-full border-collapse text-[13px] border border-[#374151]">
          <thead>
            <tr className="border-b border-[#374151] bg-[#2F4A3E] text-left">
              <th className="p-3.5 sm:p-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#D1D5DB] w-36 sm:w-44">
                Metric
              </th>
              <th className="p-3.5 sm:p-4 font-heading font-bold text-[#FFFFFF] border-l border-[#374151]">
                {cardA.name}
              </th>
              <th className="p-3.5 sm:p-4 font-heading font-bold text-[#FFFFFF] border-l border-[#374151]">
                {cardB.name}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#374151]">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="p-3.5 sm:p-4 font-medium text-[#D1D5DB] text-left align-top">
                  {row.label}
                </th>
                <td className="p-3.5 sm:p-4 align-top border-l border-[#374151] tabular-nums">
                  <span
                    className={`inline-block leading-snug ${
                      row.winner === 'A'
                        ? 'px-2 py-0.5 bg-[#2F4A3E] text-[#FFFFFF] font-semibold border border-[#758579]/50'
                        : 'text-[#F4F3EF]'
                    }`}
                  >
                    {row.valA}
                  </span>
                </td>
                <td className="p-3.5 sm:p-4 align-top border-l border-[#374151] tabular-nums">
                  <span
                    className={`inline-block leading-snug ${
                      row.winner === 'B'
                        ? 'px-2 py-0.5 bg-[#2F4A3E] text-[#FFFFFF] font-semibold border border-[#758579]/50'
                        : 'text-[#F4F3EF]'
                    }`}
                  >
                    {row.valB}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
