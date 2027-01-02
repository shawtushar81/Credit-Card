import Link from 'next/link'
import { TrackedNavLink } from '@/components/ui/TrackedLinks'
import { PRIMARY_NAV_LINKS } from '@/data/site'
import { MobileDrawer } from './MobileDrawer'

export function Navbar({ currentPath = '/' }: { currentPath?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-[#F4F3EF] border-b border-[#D9DEE5]">
      <div
        data-nosnippet
        className="bg-[#111827] text-[#F4F3EF] text-[11px] py-1.5"
      >
        <div className="swiss-container flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="tracking-[0.06em] uppercase font-medium text-[#F4F3EF]">
            Smarter Cards. Better Rewards.
            <span className="hidden sm:inline text-[#D9DEE5] normal-case tracking-normal ml-2">
              — Independent Indian credit card research
            </span>
          </span>
          <Link
            href="/affiliate-disclosure"
            className="underline underline-offset-2 font-medium text-[#D9BC80] hover:text-[#FFFFFF] transition-colors shrink-0"
          >
            Affiliate Disclosure
          </Link>
        </div>
      </div>

      <div className="swiss-container h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 min-w-0 shrink-0 group">
          <picture className="shrink-0">
            <source srcSet="/images/logo.webp" type="image/webp" />
            <img
              src="/images/logo.png"
              alt="Cashback Credit Card logo"
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-none border border-[#111827] object-contain bg-[#FFFFFF]"
            />
          </picture>
          <div className="leading-none min-w-0">
            <span className="block font-heading font-extrabold text-[#111827] text-[14px] sm:text-[15px] tracking-[-0.025em] truncate">
              Cashback Credit Card
            </span>
            <span className="hidden sm:block lg:hidden xl:block mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4B5563] truncate">
              cashbackcreditcard.in
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-[#4B5563] shrink-0"
        >
          {PRIMARY_NAV_LINKS.map((item) => {
            const active = item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href)
            return (
              <TrackedNavLink
                key={item.href}
                href={item.href}
                label={item.label}
                location="desktop_navbar"
                ariaCurrent={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#111827] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-[19px] after:h-[2px] after:bg-[#111827]'
                    : 'hover:text-[#111827]'
                }`}
              >
                {item.label}
              </TrackedNavLink>
            )
          })}

          <div className="flex items-center gap-2.5 pl-3 border-l border-[#D9DEE5]">
            <Link
              href="/search"
              aria-label="Search credit cards and guides"
              className="w-9 h-9 inline-flex items-center justify-center rounded-none border border-[#D9DEE5] hover:border-[#111827] text-[#111827] bg-[#FFFFFF] transition-colors shrink-0"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Link>

            <TrackedNavLink
              href="/#card-finder"
              label="Find My Card"
              location="desktop_navbar_cta"
              className="swiss-btn-primary h-9 px-4 text-[13px] whitespace-nowrap rounded-none"
            >
              Find My Card
            </TrackedNavLink>
          </div>
        </nav>

        <MobileDrawer currentPath={currentPath} />
      </div>
    </header>
  )
}
