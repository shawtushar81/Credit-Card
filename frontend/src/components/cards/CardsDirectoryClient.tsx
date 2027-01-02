'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CardProductTile } from '@/components/cards/CardProductTile'
import { useCompareTray } from '@/components/comparison/CompareTrayProvider'
import type { CardCategory } from '@/data/site'
import { trackEvent } from '@/lib/analytics'
import { filterCardsByQuery } from '@/lib/search'
import { computeIsLifetimeFree } from '@/lib/validation'
import type { CreditCard } from '@/types'

type FeeBucketId = 'free' | 'under-500' | '500-1000' | '1000-2500' | 'above-2500'

const FEE_BUCKETS: ReadonlyArray<{ id: FeeBucketId; label: string; matches: (c: CreditCard) => boolean }> = [
  { id: 'free', label: 'Lifetime Free (₹0)', matches: (c) => computeIsLifetimeFree(c.joiningFee, c.annualFee) },
  {
    id: 'under-500',
    label: 'Under ₹500',
    matches: (c) => !computeIsLifetimeFree(c.joiningFee, c.annualFee) && c.annualFee.amountInr !== null && c.annualFee.amountInr < 500,
  },
  {
    id: '500-1000',
    label: '₹500–₹1,000',
    matches: (c) => c.annualFee.amountInr !== null && c.annualFee.amountInr >= 500 && c.annualFee.amountInr <= 1000,
  },
  {
    id: '1000-2500',
    label: '₹1,000–₹2,500',
    matches: (c) => c.annualFee.amountInr !== null && c.annualFee.amountInr > 1000 && c.annualFee.amountInr <= 2500,
  },
  {
    id: 'above-2500',
    label: 'Above ₹2,500',
    matches: (c) => c.annualFee.amountInr !== null && c.annualFee.amountInr > 2500,
  },
]

interface BenefitFilterDef {
  id: string
  label: string
  matches: (card: CreditCard) => boolean
}

const BENEFIT_FILTERS: readonly BenefitFilterDef[] = [
  {
    id: 'online-shopping',
    label: 'Online shopping',
    matches: (c) =>
      c.categories.includes('shopping') ||
      c.cashbackRules.some((r) => r.channel === 'online' || /online|amazon/i.test(`${r.label} ${r.merchants || ''}`)),
  },
  {
    id: 'grocery',
    label: 'Grocery & quick commerce',
    matches: (c) => c.cashbackRules.some((r) => /instamart|blinkit|grocery/i.test(`${r.label} ${r.merchants || ''}`)),
  },
  {
    id: 'dining',
    label: 'Dining & food delivery',
    matches: (c) =>
      c.categories.includes('dining') ||
      c.cashbackRules.some((r) => /swiggy|zomato|dine|food/i.test(`${r.label} ${r.merchants || ''}`)),
  },
  {
    id: 'fuel',
    label: 'Fuel benefits',
    matches: (c) =>
      c.categories.includes('fuel') ||
      c.otherFacts.some((f) => /fuel surcharge waiver/i.test(f.label)),
  },
  {
    id: 'travel',
    label: 'Travel & forex',
    matches: (c) =>
      c.categories.includes('travel') ||
      c.charges.some((ch) => /forex|foreign currency/i.test(ch.label)),
  },
  {
    id: 'utility',
    label: 'Utility payments',
    matches: (c) =>
      c.cashbackRules.some((r) => /utility|utilities|airtel|broadband|dth/i.test(`${r.label} ${r.merchants || ''}`)),
  },
  {
    id: 'upi',
    label: 'UPI transactions',
    matches: (c) =>
      c.categories.includes('upi') ||
      c.cashbackRules.some((r) => r.channel === 'upi'),
  },
]

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function CardsDirectoryClient({
  cards,
  categories,
  banks,
}: {
  cards: readonly CreditCard[]
  categories: readonly CardCategory[]
  banks: readonly string[]
}) {
  const searchParams = useSearchParams()
  const urlCategory = searchParams.get('category') || ''

  const [query, setQuery] = useState('')
  const [selectedBanks, setSelectedBanks] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => (urlCategory ? [urlCategory] : []))
  const [selectedFees, setSelectedFees] = useState<FeeBucketId[]>([])
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'recommended' | 'fee-asc' | 'fee-desc' | 'updated'>('recommended')

  const tray = useCompareTray()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const filterBtnRef = useRef<HTMLButtonElement | null>(null)
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null)
  const lastSearchRef = useRef('')

  // Debounced non-PII search analytics event
  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2 || trimmed === lastSearchRef.current) return
    const timer = window.setTimeout(() => {
      lastSearchRef.current = trimmed
      trackEvent('search_used', { search_location: 'cards_directory', query_length: trimmed.length })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [query])

  // Sync URL category param changes
  useEffect(() => {
    setSelectedCategories(urlCategory ? [urlCategory] : [])
  }, [urlCategory])

  // Accessible mobile drawer focus + Escape handling
  useEffect(() => {
    if (!drawerOpen) return
    drawerCloseRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        filterBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  // Show only fee buckets and benefits that actually exist in published data
  const activeFeeBuckets = useMemo(
    () =>
      FEE_BUCKETS.map((b) => ({ ...b, count: cards.filter(b.matches).length })).filter(
        (b) => b.count > 0
      ),
    [cards]
  )

  const activeBenefits = useMemo(
    () =>
      BENEFIT_FILTERS.map((b) => ({ ...b, count: cards.filter(b.matches).length })).filter(
        (b) => b.count > 0
      ),
    [cards]
  )

  const filtered = useMemo(() => {
    let list = filterCardsByQuery(cards, query)

    if (selectedBanks.length > 0) {
      list = list.filter((c) => selectedBanks.includes(c.bank))
    }

    if (selectedCategories.length > 0) {
      list = list.filter((c) => selectedCategories.some((cat) => c.categories.includes(cat as never)))
    }

    if (selectedFees.length > 0) {
      list = list.filter((c) =>
        selectedFees.some((bucketId) => FEE_BUCKETS.find((b) => b.id === bucketId)?.matches(c))
      )
    }

    if (selectedBenefits.length > 0) {
      list = list.filter((c) =>
        selectedBenefits.every((benId) => BENEFIT_FILTERS.find((b) => b.id === benId)?.matches(c))
      )
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'fee-asc') {
        return (a.annualFee.amountInr ?? Number.MAX_SAFE_INTEGER) - (b.annualFee.amountInr ?? Number.MAX_SAFE_INTEGER)
      }
      if (sortBy === 'fee-desc') {
        return (b.annualFee.amountInr ?? -1) - (a.annualFee.amountInr ?? -1)
      }
      if (sortBy === 'updated') {
        return b.lastVerifiedAt.localeCompare(a.lastVerifiedAt)
      }
      // Recommended: neutral editorial order (all published cards are verified; not commission-ranked)
      return 0
    })
  }, [cards, query, selectedBanks, selectedCategories, selectedFees, selectedBenefits, sortBy])

  const activeFilterCount =
    selectedBanks.length +
    selectedCategories.length +
    selectedFees.length +
    selectedBenefits.length

  const hasAnyFilter = activeFilterCount > 0 || query.trim().length > 0

  const clearAllFilters = () => {
    setQuery('')
    setSelectedBanks([])
    setSelectedCategories([])
    setSelectedFees([])
    setSelectedBenefits([])
    setSortBy('recommended')
  }

  const toggleCompare = (slug: string) => {
    const card = cards.find((c) => c.slug === slug)
    if (!card) return
    tray.toggleCompare({ slug: card.slug, name: card.name, bank: card.bank }, 'cards_directory')
  }

  const filterPanel = (
    <div className="space-y-6 text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-[#111827]">
        <span className="swiss-label text-[#111827]">
          Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#111827] underline underline-offset-4 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Bank */}
      {banks.length > 0 && (
        <fieldset className="space-y-2.5">
          <legend className="font-heading font-bold text-xs text-[#111827] mb-1.5">Bank</legend>
          {banks.map((bank) => {
            const count = cards.filter((c) => c.bank === bank).length
            return (
              <label key={bank} className="flex items-center justify-between gap-2 text-[#4B5563] hover:text-[#111827] cursor-pointer py-0.5">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedBanks.includes(bank)}
                    onChange={() => setSelectedBanks((prev) => toggleInList(prev, bank))}
                    className="rounded-none border-[#B8C1CE] accent-[#111827]"
                  />
                  <span>{bank}</span>
                </span>
                <span className="font-mono text-[11px] text-[#4B5563] tabular-nums">{count}</span>
              </label>
            )
          })}
        </fieldset>
      )}

      {/* Annual Fee */}
      {activeFeeBuckets.length > 0 && (
        <fieldset className="space-y-2.5 border-t border-[#D9DEE5] pt-4">
          <legend className="font-heading font-bold text-xs text-[#111827] mb-1.5">Annual Fee</legend>
          {activeFeeBuckets.map((bucket) => (
            <label key={bucket.id} className="flex items-center justify-between gap-2 text-[#4B5563] hover:text-[#111827] cursor-pointer py-0.5">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedFees.includes(bucket.id)}
                  onChange={() =>
                    setSelectedFees((prev) =>
                      prev.includes(bucket.id) ? prev.filter((id) => id !== bucket.id) : [...prev, bucket.id]
                    )
                  }
                  className="rounded-none border-[#B8C1CE] accent-[#111827]"
                />
                <span>{bucket.label}</span>
              </span>
              <span className="font-mono text-[11px] text-[#4B5563] tabular-nums">{bucket.count}</span>
            </label>
          ))}
        </fieldset>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <fieldset className="space-y-2.5 border-t border-[#D9DEE5] pt-4">
          <legend className="font-heading font-bold text-xs text-[#111827] mb-1.5">Card Category</legend>
          {categories.map((cat) => {
            const count = cards.filter((c) => c.categories.includes(cat.slug)).length
            return (
              <label key={cat.slug} className="flex items-center justify-between gap-2 text-[#4B5563] hover:text-[#111827] cursor-pointer py-0.5">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.slug)}
                    onChange={() => {
                      const adding = !selectedCategories.includes(cat.slug)
                      setSelectedCategories((prev) => toggleInList(prev, cat.slug))
                      if (adding) {
                        trackEvent('category_selected', { category_slug: cat.slug, cta_location: 'cards_directory_filter' })
                      }
                    }}
                    className="rounded-none border-[#B8C1CE] accent-[#111827]"
                  />
                  <span>{cat.name.replace(' Cards', '')}</span>
                </span>
                <span className="font-mono text-[11px] text-[#4B5563] tabular-nums">{count}</span>
              </label>
            )
          })}
        </fieldset>
      )}

      {/* Benefits */}
      {activeBenefits.length > 0 && (
        <fieldset className="space-y-2.5 border-t border-[#D9DEE5] pt-4">
          <legend className="font-heading font-bold text-xs text-[#111827] mb-1.5">Benefits</legend>
          {activeBenefits.map((benefit) => (
            <label key={benefit.id} className="flex items-center justify-between gap-2 text-[#4B5563] hover:text-[#111827] cursor-pointer py-0.5">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedBenefits.includes(benefit.id)}
                  onChange={() => setSelectedBenefits((prev) => toggleInList(prev, benefit.id))}
                  className="rounded-none border-[#B8C1CE] accent-[#111827]"
                />
                <span>{benefit.label}</span>
              </span>
              <span className="font-mono text-[11px] text-[#4B5563] tabular-nums">{benefit.count}</span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )

  if (cards.length === 0) {
    return (
      <div className="border border-[#D9DEE5] bg-[#FFFFFF] p-10 text-center space-y-2">
        <p className="text-sm font-semibold text-[#111827]">No published credit cards available yet.</p>
        <p className="text-xs text-[#4B5563]">
          Verified cards will appear here once checked against official issuing bank documents.
        </p>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${tray.items.length > 0 ? 'pb-24' : ''}`}>
      {/* Desktop two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Filter credit cards"
          className="hidden lg:block sticky top-24 border border-[#D9DEE5] bg-[#F4F3EF] p-6"
        >
          {filterPanel}
        </aside>

        {/* Main Column */}
        <div className="space-y-6 min-w-0">
          {/* Search + Sort + Mobile Filter button */}
          <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <label htmlFor="cards-search" className="sr-only">
                  Search credit cards
                </label>
                <input
                  id="cards-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search card name, bank, category, or benefit..."
                  className="w-full pl-3.5 pr-9 py-2.5 text-sm border border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] placeholder:text-[#687386]"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  ref={filterBtnRef}
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-none border border-[#111827] bg-[#FFFFFF] text-[#111827] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </button>

                <label htmlFor="cards-sort" className="sr-only">
                  Sort credit cards
                </label>
                <select
                  id="cards-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="flex-1 sm:flex-none px-3.5 py-2.5 text-xs sm:text-sm border border-[#D9DEE5] focus:border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] font-medium"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="fee-asc">Annual fee: Low to High</option>
                  <option value="fee-desc">Annual fee: High to Low</option>
                  <option value="updated">Recently updated</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#4B5563] tabular-nums">
                Showing <strong className="text-[#111827]">{filtered.length}</strong> of {cards.length} verified cards
              </span>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="font-semibold text-[#111827] underline underline-offset-4 cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#4B5563] border-t border-[#D9DEE5] pt-2.5">
              Note: Cards are not ranked by a single universal cashback rate because caps, MCC exclusions, and partner rules vary by card. Recommended order is neutral and not commission-driven.
            </p>
          </div>

          {/* Card Grid */}
          {filtered.length === 0 ? (
            <div className="border border-[#D9DEE5] bg-[#FFFFFF] p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#111827]">
                {query.trim()
                  ? `No verified cards matched "${query.trim()}" with your current filters.`
                  : 'No verified cards matched your selected filters.'}
              </p>
              <p className="text-xs text-[#4B5563]">
                Try removing a filter or searching by card name, bank, or category.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="swiss-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {filtered.map((card) => (
                <CardProductTile
                  key={card.slug}
                  card={card}
                  showCap
                  isInCompare={tray.isInCompare(card.slug)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter credit cards"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-[#111827]/55"
            aria-hidden="true"
            onClick={() => {
              setDrawerOpen(false)
              filterBtnRef.current?.focus()
            }}
          />
          <div className="relative ml-auto w-full max-w-xs h-full bg-[#F4F3EF] border-l border-[#111827] p-6 overflow-y-auto flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#111827]">
                <span className="font-heading font-bold text-base text-[#111827]">Filter Cards</span>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  aria-label="Close filters"
                  onClick={() => {
                    setDrawerOpen(false)
                    filterBtnRef.current?.focus()
                  }}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-none border border-[#111827] text-[#111827] bg-[#FFFFFF] cursor-pointer"
                >
                  ×
                </button>
              </div>
              {filterPanel}
            </div>

            <div className="flex gap-2 pt-4 border-t border-[#D9DEE5]">
              <button
                type="button"
                onClick={clearAllFilters}
                className="swiss-btn-secondary flex-1 py-2.5 text-xs rounded-none cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  filterBtnRef.current?.focus()
                }}
                className="swiss-btn-primary flex-1 py-2.5 text-xs rounded-none cursor-pointer"
              >
                Show {filtered.length} Card{filtered.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
