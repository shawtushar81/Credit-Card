'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CardProductTile } from '@/components/cards/CardProductTile'
import type { CardCategory } from '@/data/site'
import { MAX_COMPARE_CARDS } from '@/lib/comparison'
import { filterCardsByQuery } from '@/lib/search'
import { computeIsLifetimeFree } from '@/lib/validation'
import type { CreditCard } from '@/types'

export function CardsDirectoryClient({
  cards,
  categories,
  banks,
  initialCategory = '',
}: {
  cards: readonly CreditCard[]
  categories: readonly CardCategory[]
  banks: readonly string[]
  initialCategory?: string
}) {
  const [query, setQuery] = useState('')
  const [selectedBank, setSelectedBank] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedFee, setSelectedFee] = useState('')
  const [selectedNetwork, setSelectedNetwork] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'fee-asc' | 'fee-desc' | 'verified'>('name')
  const [compareSlugs, setCompareSlugs] = useState<string[]>([])

  const networks = useMemo(
    () => Array.from(new Set(cards.flatMap((c) => c.networks))).sort(),
    [cards]
  )

  const filtered = useMemo(() => {
    let list = filterCardsByQuery(cards, query)

    if (selectedBank) list = list.filter((c) => c.bank === selectedBank)
    if (selectedCategory) list = list.filter((c) => c.categories.includes(selectedCategory as never))
    if (selectedNetwork) list = list.filter((c) => c.networks.includes(selectedNetwork as never))

    if (selectedFee === 'free') {
      list = list.filter((c) => computeIsLifetimeFree(c.joiningFee, c.annualFee))
    } else if (selectedFee === 'under-600') {
      list = list.filter((c) => c.annualFee.amountInr !== null && c.annualFee.amountInr <= 600)
    } else if (selectedFee === 'above-600') {
      list = list.filter((c) => c.annualFee.amountInr !== null && c.annualFee.amountInr > 600)
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'fee-asc') {
        return (a.annualFee.amountInr ?? Number.MAX_SAFE_INTEGER) - (b.annualFee.amountInr ?? Number.MAX_SAFE_INTEGER)
      }
      if (sortBy === 'fee-desc') {
        return (b.annualFee.amountInr ?? -1) - (a.annualFee.amountInr ?? -1)
      }
      if (sortBy === 'verified') {
        return b.lastVerifiedAt.localeCompare(a.lastVerifiedAt)
      }
      return a.name.localeCompare(b.name)
    })
  }, [cards, query, selectedBank, selectedCategory, selectedFee, selectedNetwork, sortBy])

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug)
      if (prev.length >= MAX_COMPARE_CARDS) return prev
      return [...prev, slug]
    })
  }

  const clearFilters = () => {
    setQuery('')
    setSelectedBank('')
    setSelectedCategory('')
    setSelectedFee('')
    setSelectedNetwork('')
    setSortBy('name')
  }

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="cards-search" className="block text-xs font-semibold text-[#101D35] mb-1">
              Search cards
            </label>
            <input
              id="cards-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, bank, merchant..."
              className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            />
          </div>

          <div>
            <label htmlFor="cards-bank" className="block text-xs font-semibold text-[#101D35] mb-1">
              Bank
            </label>
            <select
              id="cards-bank"
              value={selectedBank}
              onChange={(e) => setSelectedBank(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            >
              <option value="">All banks</option>
              {banks.map((bank) => (
                <option key={bank} value={bank}>{bank}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cards-fee" className="block text-xs font-semibold text-[#101D35] mb-1">
              Annual fee
            </label>
            <select
              id="cards-fee"
              value={selectedFee}
              onChange={(e) => setSelectedFee(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            >
              <option value="">Any fee</option>
              <option value="free">Lifetime Free (₹0)</option>
              <option value="under-600">Up to ₹600 + GST</option>
              <option value="above-600">Above ₹600 + GST</option>
            </select>
          </div>

          <div>
            <label htmlFor="cards-sort" className="block text-xs font-semibold text-[#101D35] mb-1">
              Sort by
            </label>
            <select
              id="cards-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            >
              <option value="name">Card name (A–Z)</option>
              <option value="fee-asc">Annual fee: Low to High</option>
              <option value="fee-desc">Annual fee: High to Low</option>
              <option value="verified">Recently verified</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`px-3 py-1.5 rounded-md border font-semibold cursor-pointer ${
                !selectedCategory
                  ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
                  : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-md border font-semibold cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
                    : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
                }`}
              >
                {cat.name}
              </button>
            ))}
            {networks.length > 1 && (
              <select
                aria-label="Filter by network"
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
                className="px-3 py-1.5 rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#172033] font-semibold"
              >
                <option value="">All Networks</option>
                {networks.map((net) => (
                  <option key={net} value={net}>{net}</option>
                ))}
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[#101D35] underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Compare tray */}
      {compareSlugs.length > 0 && (
        <div className="sticky bottom-3 z-30 border border-[#101D35] bg-[#101D35] text-[#FFFFFF] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm">
            <strong>{compareSlugs.length}</strong> of {MAX_COMPARE_CARDS} cards selected for comparison.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareSlugs([])}
              className="text-xs underline text-slate-200 cursor-pointer"
            >
              Clear
            </button>
            <Link
              href={`/compare?cards=${encodeURIComponent(compareSlugs.join(','))}`}
              className="px-4 py-2 rounded-md bg-[#FFFFFF] text-[#101D35] text-xs font-bold"
            >
              Compare Selected →
            </Link>
          </div>
        </div>
      )}

      <div className="text-xs text-[#687386] bg-[#FFFFFF]">
        Showing <strong className="text-[#172033]">{filtered.length}</strong> of {cards.length} verified cards.
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#172033]">No verified cards matched your filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((card) => {
            const inCompare = compareSlugs.includes(card.slug)
            const full = !inCompare && compareSlugs.length >= MAX_COMPARE_CARDS
            return (
              <div key={card.slug} className="flex flex-col gap-2">
                <CardProductTile card={card} />
                <button
                  type="button"
                  disabled={full}
                  onClick={() => toggleCompare(card.slug)}
                  className={`w-full py-2 rounded-md border text-xs font-semibold transition cursor-pointer disabled:opacity-40 ${
                    inCompare
                      ? 'bg-[#16865B] border-[#16865B] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] border-[#E5E8ED] text-[#101D35] hover:border-[#101D35]'
                  }`}
                >
                  {inCompare ? '✓ Added to Compare' : full ? 'Max 4 cards selected' : '+ Add to Compare'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
