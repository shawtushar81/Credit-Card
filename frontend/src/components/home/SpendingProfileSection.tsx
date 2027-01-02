'use client'

import { useState } from 'react'
import { SmartCardFinder, type FinderSeed } from '@/components/cards/SmartCardFinder'
import type { PriorityGoal, SpendCategory } from '@/lib/finder'
import type { CreditCard } from '@/types'

interface ProfileTile {
  index: string
  label: string
  note: string
  priority?: PriorityGoal
  spendCategory?: SpendCategory
  span: string
}

const PROFILE_TILES: readonly ProfileTile[] = [
  {
    index: '01',
    label: 'Shopping',
    note: 'Online marketplaces & retail',
    priority: 'online-shopping',
    spendCategory: 'amazon-flipkart',
    span: 'lg:col-span-4',
  },
  {
    index: '02',
    label: 'Groceries',
    note: 'Supermarkets & quick delivery',
    spendCategory: 'groceries',
    span: 'lg:col-span-4',
  },
  {
    index: '03',
    label: 'Dining',
    note: 'Restaurants & food delivery',
    priority: 'dining',
    spendCategory: 'dining',
    span: 'lg:col-span-4',
  },
  {
    index: '04',
    label: 'Travel',
    note: 'Flights, hotels & transit',
    priority: 'travel',
    spendCategory: 'travel',
    span: 'lg:col-span-3',
  },
  {
    index: '05',
    label: 'Fuel',
    note: 'Fuel & surcharge waivers',
    priority: 'fuel',
    spendCategory: 'fuel',
    span: 'lg:col-span-3',
  },
  {
    index: '06',
    label: 'Utilities',
    note: 'Bills, broadband & telecom',
    priority: 'max-cashback',
    spendCategory: 'utilities',
    span: 'lg:col-span-3',
  },
  {
    index: '07',
    label: 'UPI',
    note: 'QR & RuPay merchant spends',
    spendCategory: 'upi',
    span: 'lg:col-span-3',
  },
  {
    index: '08',
    label: 'Everyday spending',
    note: 'Offline POS & simple flat cashback',
    priority: 'max-cashback',
    spendCategory: 'offline',
    span: 'lg:col-span-12',
  },
]

function ProfileIcon({ index }: { index: string }) {
  const cls = 'w-5 h-5 shrink-0'
  switch (index) {
    case '01':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M6 7h12l1 12H5L6 7Z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
      )
    case '02':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M3 5h2l2.4 9.5A2 2 0 0 0 9.3 16h8.4a2 2 0 0 0 1.9-1.4L21 8H6" />
          <circle cx="10" cy="20" r="1" />
          <circle cx="18" cy="20" r="1" />
        </svg>
      )
    case '03':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M5 3v7a3 3 0 0 0 3 3v8M8 3v7M11 3v7M17 3v18M17 3c2 1.5 2.5 4 2.5 7H17" />
        </svg>
      )
    case '04':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.7l-.3.8 6.2 3.8-2.5 2.5-2.6-.6-.7.7 2.8 2.1 2.1 2.8.7-.7-.6-2.6 2.5-2.5 3.8 6.2.8-.3c.5-.2.8-.6.7-1.1Z" />
        </svg>
      )
    case '05':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M2 20h15M7 8h5M15 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0v-6l-3-3" />
        </svg>
      )
    case '06':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
      )
    case '07':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="4" y="4" width="6" height="6" />
          <rect x="14" y="4" width="6" height="6" />
          <rect x="4" y="14" width="6" height="6" />
          <path d="M14 14h6v6h-6z" />
        </svg>
      )
    default:
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="1" />
          <path d="M3 10h18M7 15h4" />
        </svg>
      )
  }
}

export function SpendingProfileSection({ cards }: { cards: readonly CreditCard[] }) {
  const [selected, setSelected] = useState<string[]>([])
  const [seed, setSeed] = useState<FinderSeed | null>(null)

  const toggle = (index: string) => {
    setSelected((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    )
  }

  const buildProfile = () => {
    const priorities: PriorityGoal[] = []
    const spendCategories: SpendCategory[] = []
    for (const idx of selected) {
      const tile = PROFILE_TILES.find((t) => t.index === idx)
      if (!tile) continue
      if (tile.priority && !priorities.includes(tile.priority)) priorities.push(tile.priority)
      if (tile.spendCategory && !spendCategories.includes(tile.spendCategory)) {
        spendCategories.push(tile.spendCategory)
      }
    }
    setSeed({ priorities, spendCategories, nonce: Date.now() })
    document.getElementById('card-finder')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <section className="bg-[#FFFFFF] border-b border-[#D9DEE5] py-16 sm:py-24">
        <div className="swiss-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#111827]">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">01</span>
                <span className="swiss-label text-[#4B5563]">Spending Profile</span>
              </div>
              <h2 className="swiss-display text-[clamp(2rem,4vw,3.5rem)] text-[#111827]">
                What does your spending look like?
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right space-y-3">
              <p className="text-[14px] text-[#4B5563] leading-relaxed">
                Select one or more categories below, then launch the private 5-step matcher.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 border-l border-[#D9DEE5]">
            {PROFILE_TILES.map((tile) => {
              const active = selected.includes(tile.index)
              const isWide = tile.index === '08'
              return (
                <button
                  key={tile.index}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(tile.index)}
                  className={`${tile.span} group text-left border-r border-b border-[#D9DEE5] p-6 sm:p-7 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111827] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] text-[#111827] hover:bg-[#F4F3EF]'
                  } ${isWide ? 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4' : 'flex flex-col justify-between gap-8'}`}
                >
                  <div className={`flex items-center justify-between gap-3 ${isWide ? 'sm:gap-8' : ''}`}>
                    <span
                      className={`font-heading font-extrabold tabular-nums tracking-[-0.04em] leading-none ${
                        isWide ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
                      } ${active ? 'text-[#D9BC80]' : 'text-[#111827]'}`}
                    >
                      {tile.index}
                    </span>
                    <span className={active ? 'text-[#D9BC80]' : 'text-[#4B5563] group-hover:text-[#111827]'}>
                      <ProfileIcon index={tile.index} />
                    </span>
                  </div>
                  <div className={isWide ? 'sm:flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6' : 'space-y-1'}>
                    <span className="block font-heading font-bold text-lg sm:text-xl tracking-[-0.02em]">
                      {tile.label}
                    </span>
                    <span
                      className={`block text-[13px] ${
                        active ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                      }`}
                    >
                      {tile.note}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#4B5563]">
              {selected.length === 0
                ? 'Select categories or skip straight to questionnaire'
                : `${selected.length} ${selected.length === 1 ? 'category' : 'categories'} selected`}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563] hover:text-[#111827] underline underline-offset-4 cursor-pointer px-2 py-2"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={buildProfile}
                className="swiss-btn-primary px-6 py-3.5 text-sm rounded-none cursor-pointer"
              >
                Build My Card Profile →
              </button>
            </div>
          </div>
        </div>
      </section>

      <SmartCardFinder cards={cards} externalSeed={seed} />
    </>
  )
}
