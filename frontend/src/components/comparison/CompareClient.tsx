'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ApplyButton } from '@/components/ui/ApplyButton'
import {
  getCardAnnualFeeLabel,
  getCardCapSummary,
  getCardEligibilitySummary,
  getCardJoiningFeeLabel,
  getCardWaiverSummary,
  MAX_COMPARE_CARDS,
} from '@/lib/comparison'
import { formatDisplayDate } from '@/lib/format'
import type { CreditCard } from '@/types'

export function CompareClient({
  cards,
  initialSlugs = [],
}: {
  cards: readonly CreditCard[]
  initialSlugs?: string[]
}) {
  const validInitial = initialSlugs
    .filter((s) => cards.some((c) => c.slug === s))
    .slice(0, MAX_COMPARE_CARDS)

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    validInitial.length > 0 ? validInitial : cards.slice(0, 2).map((c) => c.slug)
  )

  const selectedCards = useMemo(
    () =>
      selectedSlugs
        .map((slug) => cards.find((c) => c.slug === slug))
        .filter((c): c is CreditCard => Boolean(c)),
    [cards, selectedSlugs]
  )

  const addCard = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= MAX_COMPARE_CARDS) return
    setSelectedSlugs((prev) => [...prev, slug])
  }

  const removeCard = (slug: string) => {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug))
  }

  const availableCards = cards.filter((c) => !selectedSlugs.includes(c.slug))

  const rows: Array<{ label: string; render: (card: CreditCard) => React.ReactNode }> = [
    { label: 'Issuer Bank', render: (c) => c.bank },
    { label: 'Joining Fee', render: (c) => getCardJoiningFeeLabel(c) },
    { label: 'Annual Fee', render: (c) => getCardAnnualFeeLabel(c) },
    { label: 'Fee Waiver', render: (c) => getCardWaiverSummary(c) },
    { label: 'Headline Benefit', render: (c) => <span className="font-semibold text-[#16865B] bg-[#FFFFFF]">{c.headlineBenefit}</span> },
    { label: 'Cashback Caps & Rules', render: (c) => getCardCapSummary(c) },
    { label: 'Categories', render: (c) => c.categories.join(', ') || 'Not available' },
    { label: 'Network', render: (c) => c.networks.join(', ') || 'Not available' },
    {
      label: 'Key Exclusions',
      render: (c) =>
        c.exclusions.length > 0
          ? c.exclusions.slice(0, 5).map((e) => e.label).join('; ') +
            (c.exclusions.length > 5 ? ` (+${c.exclusions.length - 5} more)` : '')
          : 'Not available',
    },
    { label: 'Eligibility', render: (c) => getCardEligibilitySummary(c) },
    { label: 'Last Verified', render: (c) => formatDisplayDate(c.lastVerifiedAt) },
    {
      label: 'Apply / Official Link',
      render: (c) => (
        <ApplyButton
          bankName={c.bank}
          affiliateUrl={c.affiliateUrl}
          officialUrl={c.officialUrl}
        />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Selector bar */}
      <div className="border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#101D35]">
            Selected Cards ({selectedCards.length} / {MAX_COMPARE_CARDS})
          </div>
          {selectedCards.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedSlugs([])}
              className="text-xs font-semibold text-[#101D35] underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedCards.map((card) => (
            <span
              key={card.slug}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold"
            >
              {card.name}
              <button
                type="button"
                aria-label={`Remove ${card.name}`}
                onClick={() => removeCard(card.slug)}
                className="hover:text-slate-300 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}

          {availableCards.length > 0 && selectedCards.length < MAX_COMPARE_CARDS && (
            <select
              aria-label="Add a card to compare"
              value=""
              onChange={(e) => addCard(e.target.value)}
              className="px-3 py-1.5 text-xs border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] font-medium"
            >
              <option value="">+ Add card...</option>
              {availableCards.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name} ({c.bank})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {selectedCards.length === 0 ? (
        <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#172033]">Select at least 1 card above to start comparing.</p>
          <p className="text-xs text-[#687386] bg-[#FFFFFF]">You can compare up to 4 verified cards side by side.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto border border-[#E5E8ED] rounded-xl bg-[#FFFFFF]">
            <table className="w-full border-collapse text-xs text-left">
              <thead>
                <tr className="bg-[#F5F6F8] border-b border-[#E5E8ED]">
                  <th className="p-4 font-heading font-bold text-sm text-[#101D35] w-48 align-top">Feature</th>
                  {selectedCards.map((card) => (
                    <th key={card.slug} className="p-4 align-top border-l border-[#E5E8ED] min-w-[210px]">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/cards/${card.slug}`} className="font-heading font-bold text-sm text-[#101D35] hover:underline">
                          {card.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCard(card.slug)}
                          aria-label={`Remove ${card.name}`}
                          className="text-[#687386] hover:text-[#101D35] font-bold cursor-pointer shrink-0"
                        >
                          ×
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8ED]">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="p-4 font-semibold text-[#101D35] bg-[#F5F6F8]/60 align-top">
                      {row.label}
                    </th>
                    {selectedCards.map((card) => (
                      <td key={card.slug} className="p-4 text-[#172033] align-top border-l border-[#E5E8ED] bg-[#FFFFFF] leading-relaxed">
                        {row.render(card)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked view */}
          <div className="md:hidden space-y-4">
            {selectedCards.map((card) => (
              <div key={card.slug} className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] overflow-hidden">
                <div className="bg-[#101D35] text-[#FFFFFF] px-4 py-3 flex items-center justify-between gap-2">
                  <Link href={`/cards/${card.slug}`} className="font-heading font-bold text-sm hover:underline">
                    {card.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeCard(card.slug)}
                    aria-label={`Remove ${card.name}`}
                    className="text-slate-200 hover:text-[#FFFFFF] text-sm font-bold cursor-pointer"
                  >
                    ×
                  </button>
                </div>
                <dl className="divide-y divide-[#E5E8ED] text-xs">
                  {rows.map((row) => (
                    <div key={row.label} className="p-3.5 space-y-1">
                      <dt className="font-semibold text-[#687386] bg-[#FFFFFF]">{row.label}</dt>
                      <dd className="text-[#172033] leading-relaxed">{row.render(card)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
