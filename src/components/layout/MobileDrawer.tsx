'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const MOBILE_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/cards', label: 'Credit Cards' },
  { href: '/compare', label: 'Compare Cards' },
  { href: '/best', label: 'Best Cards' },
  { href: '/offers', label: 'Offers' },
  { href: '/guides', label: 'Guides' },
  { href: '/design-system', label: 'Design System' },
]

export function MobileDrawer({ currentPath }: { currentPath: string }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="flex lg:hidden items-center gap-2 shrink-0">
      <Link
        href="/search"
        aria-label="Search credit cards and guides"
        className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#E5E8ED] text-[#101D35] bg-[#FFFFFF]"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </Link>

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => setOpen((v) => !v)}
        className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#E5E8ED] text-[#101D35] bg-[#FFFFFF] cursor-pointer"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {open && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 bg-[#FFFFFF] flex flex-col p-4 overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E8ED]">
            <span className="font-heading font-extrabold text-base text-[#101D35]">Menu</span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => {
                setOpen(false)
                triggerRef.current?.focus()
              }}
              aria-label="Close menu"
              className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#E5E8ED] text-[#101D35] cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form action="/search" method="get" role="search" className="my-4 flex gap-2">
            <label htmlFor="mobile-search" className="sr-only">
              Search cards and guides
            </label>
            <input
              id="mobile-search"
              type="search"
              name="q"
              placeholder="Search cards or guides..."
              className="flex-1 px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold"
            >
              Search
            </button>
          </form>

          <nav aria-label="Mobile links" className="flex flex-col space-y-1 text-base font-medium text-[#172033]">
            {MOBILE_LINKS.map((item) => {
              const active = currentPath === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`py-3 px-3 rounded-md ${
                    active ? 'bg-[#F5F6F8] font-bold text-[#101D35]' : 'hover:bg-[#F5F6F8]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              href="/#card-finder"
              onClick={() => setOpen(false)}
              className="mt-4 py-3 px-4 rounded-md bg-[#101D35] text-[#FFFFFF] text-center text-sm font-semibold"
            >
              Find Your Card
            </Link>
          </nav>
        </div>
      )}
    </div>
  )
}
