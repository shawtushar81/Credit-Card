'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { MOBILE_NAV_LINKS } from '@/data/site'

export function MobileDrawer({ currentPath }: { currentPath: string }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const closeDrawer = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="flex lg:hidden items-center gap-2 shrink-0">
      <Link
        href="/search"
        aria-label="Search credit cards and guides"
        className="w-11 h-11 inline-flex items-center justify-center rounded-none border border-[#D9DEE5] hover:border-[#111827] text-[#111827] bg-[#FFFFFF] transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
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
        className="w-11 h-11 inline-flex items-center justify-center rounded-none border border-[#111827] text-[#111827] bg-[#FFFFFF] cursor-pointer transition-colors hover:bg-[#111827] hover:text-[#FFFFFF]"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            aria-hidden="true"
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#111827]/60"
          />
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="relative z-10 w-full max-w-[340px] h-full bg-[#F4F3EF] border-l border-[#111827] flex flex-col overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 py-5 bg-[#111827] text-[#F4F3EF] border-b border-[#D9BC80]">
              <div>
                <span className="font-heading font-extrabold text-[15px] tracking-tight block">
                  Navigation
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D9BC80] mt-1 block">
                  Smarter Cards. Better Rewards.
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close menu"
                className="w-11 h-11 inline-flex items-center justify-center rounded-none border border-[#F4F3EF]/30 text-[#FFFFFF] hover:border-[#D9BC80] cursor-pointer transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6">
              <form action="/search" method="get" role="search" className="flex">
                <label htmlFor="mobile-search" className="sr-only">
                  Search cards and guides
                </label>
                <input
                  id="mobile-search"
                  type="search"
                  name="q"
                  placeholder="Search cards or guides..."
                  className="flex-1 min-w-0 px-3.5 py-3 text-sm border border-[#111827] border-r-0 rounded-none bg-[#FFFFFF] text-[#111827] placeholder:text-[#687386]"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-none bg-[#111827] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer hover:bg-[#1F2937] transition-colors"
                >
                  Search
                </button>
              </form>

              <nav aria-label="Mobile links" className="flex flex-col border-t border-[#D9DEE5]">
                {MOBILE_NAV_LINKS.map((item, idx) => {
                  const active = item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href)
                  const indexLabel = String(idx + 1).padStart(2, '0')
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={`py-3.5 px-1 border-b border-[#D9DEE5] flex items-center justify-between text-[15px] transition-colors ${
                        active
                          ? 'font-bold text-[#111827]'
                          : 'font-medium text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      <span className="flex items-center gap-3.5">
                        <span className={`swiss-index ${active ? 'text-[#111827]' : 'text-[#4B5563]'}`}>
                          {indexLabel}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {active && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A602B]">
                          Active
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>

              <div className="mt-auto pt-4 space-y-2.5">
                <Link
                  href="/#card-finder"
                  onClick={() => setOpen(false)}
                  className="swiss-btn-primary w-full py-3.5 px-4 text-sm rounded-none"
                >
                  Find My Card
                </Link>
                <Link
                  href="/calculator"
                  onClick={() => setOpen(false)}
                  className="swiss-btn-secondary w-full py-3 px-4 text-sm rounded-none"
                >
                  Cashback Calculator
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
