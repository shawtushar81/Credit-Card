import Link from 'next/link'
import { PRIMARY_NAV_LINKS } from '@/data/site'
import { MobileDrawer } from './MobileDrawer'

export function Navbar({ currentPath = '/' }: { currentPath?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#E5E8ED]">
      <div className="bg-[#101D35] text-[#FFFFFF] text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="text-slate-100">
            Independent Indian credit card discovery backed by official issuer documents.
          </span>
          <Link href="/affiliate-disclosure" className="underline text-slate-100 hover:text-[#FFFFFF] shrink-0">
            Affiliate Disclosure
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <picture className="shrink-0">
            <source srcSet="/images/logo.webp" type="image/webp" />
            <img
              src="/images/logo.png"
              alt="Cashback Credit Card logo"
              width={40}
              height={40}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5E8ED] object-contain bg-[#FFFFFF]"
            />
          </picture>
          <div className="leading-tight min-w-0">
            <span className="block font-heading font-extrabold text-[#101D35] text-sm sm:text-base tracking-tight truncate">
              Cashback Credit Card
            </span>
            <span className="block text-[11px] text-[#687386] bg-[#FFFFFF] truncate">
              cashbackcreditcard.store
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#172033] shrink-0">
          {PRIMARY_NAV_LINKS.map((item) => {
            const active = currentPath.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`hover:text-[#101D35] whitespace-nowrap ${
                  active ? 'font-bold text-[#101D35] underline underline-offset-4' : ''
                }`}
              >
                {item.label}
              </Link>
            )
          })}

          <form action="/search" method="get" role="search" className="relative">
            <label htmlFor="desktop-nav-search" className="sr-only">
              Search cards and guides
            </label>
            <input
              id="desktop-nav-search"
              type="search"
              name="q"
              placeholder="Search cards..."
              className="w-36 xl:w-48 pl-3 pr-8 py-1.5 text-xs rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#172033] placeholder:text-[#687386]"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#687386] cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </form>
        </nav>

        <MobileDrawer currentPath={currentPath} />
      </div>
    </header>
  )
}
