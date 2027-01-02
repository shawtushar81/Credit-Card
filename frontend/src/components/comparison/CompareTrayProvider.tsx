'use client'

import Link from 'next/link'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { trackEvent } from '@/lib/analytics'

const MAX_COMPARE = 3
const COMPARE_STORAGE_KEY = 'cc_compare_selection'

export interface CompareTrayItem {
  slug: string
  name: string
  bank: string
}

interface CompareTrayContextValue {
  items: CompareTrayItem[]
  limitNotice: string
  dismissNotice: () => void
  isInCompare: (slug: string) => boolean
  toggleCompare: (item: CompareTrayItem, location?: string) => void
  clearCompare: () => void
}

const CompareTrayContext = createContext<CompareTrayContextValue | null>(null)

export function useCompareTray(): CompareTrayContextValue {
  const ctx = useContext(CompareTrayContext)
  if (!ctx) {
    throw new Error('useCompareTray must be used inside CompareTrayProvider')
  }
  return ctx
}

/**
 * Global client-side comparison tray (max 3 cards, slugs/names/banks only in sessionStorage).
 * Eliminates duplicate per-page compare bars and prevents clicking "+ Compare" on a single card
 * from prematurely jumping away from the browsing page.
 */
export function CompareTrayProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareTrayItem[]>([])
  const [limitNotice, setLimitNotice] = useState('')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(COMPARE_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          const valid: CompareTrayItem[] = parsed
            .filter(
              (x): x is CompareTrayItem =>
                Boolean(x) &&
                typeof x === 'object' &&
                typeof (x as CompareTrayItem).slug === 'string' &&
                typeof (x as CompareTrayItem).name === 'string'
            )
            .slice(0, MAX_COMPARE)
          setItems(valid)
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage access errors
    }
  }, [items, hydrated])

  const isInCompare = useCallback((slug: string) => items.some((i) => i.slug === slug), [items])

  const toggleCompare = useCallback((item: CompareTrayItem, location = 'card_tile') => {
    setItems((prev) => {
      if (prev.some((i) => i.slug === item.slug)) {
        setLimitNotice('')
        trackEvent('card_compare_removed', {
          card_id: item.slug,
          card_name: item.name,
          bank_name: item.bank,
          cta_location: location,
        })
        return prev.filter((i) => i.slug !== item.slug)
      }
      if (prev.length >= MAX_COMPARE) {
        setLimitNotice(`You can compare up to ${MAX_COMPARE} cards at once. Remove a card first to add another.`)
        return prev
      }
      setLimitNotice('')
      trackEvent('card_compare_added', {
        card_id: item.slug,
        card_name: item.name,
        bank_name: item.bank,
        cta_location: location,
      })
      return [...prev, item]
    })
  }, [])

  const clearCompare = useCallback(() => {
    setItems([])
    setLimitNotice('')
  }, [])

  const dismissNotice = useCallback(() => setLimitNotice(''), [])

  const compareHref = `/compare/?cards=${encodeURIComponent(items.map((i) => i.slug).join(','))}`

  return (
    <CompareTrayContext.Provider
      value={{ items, limitNotice, dismissNotice, isInCompare, toggleCompare, clearCompare }}
    >
      {children}

      {/* Floating Bottom Compare Tray */}
      {hydrated && (items.length > 0 || limitNotice) && (
        <div
          data-nosnippet
          role="region"
          aria-label="Selected cards for comparison"
          className="fixed bottom-0 inset-x-0 z-40 bg-[#111827] text-[#F4F3EF] border-t border-[#D9BC80] py-3"
        >
          <div className="swiss-container space-y-2">
            {limitNotice && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 text-xs text-[#F4F3EF] bg-[#1F2937] border border-[#D9BC80]/60 px-3 py-1.5"
              >
                <span>{limitNotice}</span>
                <button
                  type="button"
                  aria-label="Dismiss limit notice"
                  onClick={dismissNotice}
                  className="font-bold cursor-pointer shrink-0 px-1"
                >
                  ×
                </button>
              </div>
            )}

            {items.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] font-semibold text-[#D9BC80] shrink-0 tabular-nums uppercase tracking-[0.08em]">
                    {items.length} / {MAX_COMPARE} Selected
                  </span>
                  {items.map((item) => (
                    <span
                      key={item.slug}
                      className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#1F2937] border border-[#4B5563] text-xs font-medium max-w-[210px] text-[#FFFFFF]"
                    >
                      <span className="truncate">{item.name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from comparison`}
                        onClick={() => toggleCompare(item, 'compare_tray')}
                        className="text-[#D1D5DB] hover:text-[#FFFFFF] cursor-pointer shrink-0"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-xs underline underline-offset-4 text-[#D1D5DB] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    Clear
                  </button>
                  <Link
                    href={compareHref}
                    className="inline-flex items-center justify-center min-h-[38px] px-5 py-2 rounded-none bg-[#FFFFFF] text-[#111827] hover:bg-[#F4F3EF] text-xs font-bold uppercase tracking-[0.06em] whitespace-nowrap transition-colors"
                  >
                    Compare Now →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </CompareTrayContext.Provider>
  )
}
