'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CardProductTile } from '@/components/cards/CardProductTile'
import type { GuideSummary } from '@/lib/content'
import { searchCatalog } from '@/lib/search'
import type { CreditCard } from '@/types'

export function SearchClient({
  cards,
  guides,
  initialQuery = '',
}: {
  cards: readonly CreditCard[]
  guides: readonly GuideSummary[]
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const trimmed = query.trim()

  const result = useMemo(() => searchCatalog(cards, guides, trimmed), [cards, guides, trimmed])

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => e.preventDefault()}
        role="search"
        className="flex flex-col sm:flex-row gap-3"
      >
        <label htmlFor="site-search-input" className="sr-only">
          Search keyword
        </label>
        <input
          id="site-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try SBI, Swiggy, Airtel, Amazon, lifetime free..."
          className="flex-1 px-4 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-4 py-2.5 rounded-md border border-[#E5E8ED] text-[#101D35] text-sm font-semibold cursor-pointer"
          >
            Clear
          </button>
        )}
      </form>

      {trimmed.length === 0 ? (
        <div className="border border-[#E5E8ED] rounded-xl p-6 bg-[#F5F6F8] text-sm text-[#172033] space-y-2">
          <p className="font-semibold text-[#101D35]">Start typing to search verified cards and guides.</p>
          <p className="text-xs text-[#687386] bg-[#F5F6F8]">
            Search runs locally in your browser across card names, issuing banks, categories, benefits, and guide titles.
          </p>
        </div>
      ) : trimmed.length < 2 ? (
        <div className="border border-[#E5E8ED] rounded-xl p-6 bg-[#FFFFFF] text-sm text-[#687386]">
          Enter at least 2 characters to see results.
        </div>
      ) : result.cards.length === 0 && result.guides.length === 0 ? (
        <div className="border border-[#E5E8ED] rounded-xl p-6 text-sm text-[#687386] bg-[#FFFFFF]">
          No published credit cards or guides matched &quot;<strong className="text-[#172033]">{trimmed}</strong>&quot;.
        </div>
      ) : (
        <div className="space-y-8">
          {result.cards.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading font-bold text-xl text-[#101D35]">
                Matching Cards ({result.cards.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.cards.map((card) => (
                  <CardProductTile key={card.slug} card={card} />
                ))}
              </div>
            </section>
          )}

          {result.guides.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading font-bold text-xl text-[#101D35]">
                Matching Guides ({result.guides.length})
              </h2>
              <div className="space-y-3">
                {result.guides.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/guides/${guide.slug}`}
                    className="block border border-[#E5E8ED] rounded-lg p-4 hover:border-[#101D35] bg-[#FFFFFF]"
                  >
                    <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                    <div className="font-heading font-bold text-sm text-[#101D35] mt-0.5">{guide.title}</div>
                    <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-1">{guide.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
