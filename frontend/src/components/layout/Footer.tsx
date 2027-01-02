import Link from 'next/link'
import {
  FOOTER_COMPANY_LINKS,
  FOOTER_LEGAL_LINKS,
  FOOTER_PLATFORM_LINKS,
  SITE_INFO,
} from '@/data/site'

export function Footer() {
  return (
    <footer className="mt-auto bg-[#111827] text-[#F4F3EF] border-t border-[#D9BC80]">
      <div className="swiss-container py-16 lg:py-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        <div className="sm:col-span-2 lg:col-span-5 space-y-5">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <picture>
              <source srcSet="/images/logo.webp" type="image/webp" />
              <img
                src="/images/logo.png"
                alt="Cashback Credit Card logo"
                width={38}
                height={38}
                className="w-9 h-9 rounded-none bg-[#FFFFFF] p-0.5 object-contain border border-[#D9DEE5]/30"
              />
            </picture>
            <div className="leading-none">
              <span className="block font-heading font-extrabold text-[15px] text-[#FFFFFF] tracking-tight">
                {SITE_INFO.name}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#D9BC80] mt-1">
                {SITE_INFO.domain}
              </span>
            </div>
          </Link>

          <p className="font-heading font-bold text-2xl sm:text-[28px] leading-[1.1] tracking-[-0.03em] text-[#FFFFFF]">
            Smarter Cards. Better Rewards.
          </p>

          <p className="text-[13px] text-[#D1D5DB] leading-relaxed max-w-md">
            Indian credit card discovery and comparison site backed by official issuer documents. {SITE_INFO.name} is not a bank, lender, or financial institution and does not guarantee approval or credit limits.
          </p>

          <p className="text-[12px] text-[#D1D5DB] leading-relaxed max-w-md border-l border-[#D9BC80] pl-3.5">
            <strong className="text-[#FFFFFF] font-semibold">Affiliate Disclosure:</strong> Some outbound application links may earn us a referral commission at no extra cost to you. Commissions do not change the facts, fees, or exclusions we report.
          </p>

          <p className="text-[11px] text-[#D1D5DB]/90 leading-relaxed max-w-md">
            All bank names, logos, and credit card trademarks belong to their respective issuers. {SITE_INFO.domain} is not affiliated with, endorsed by, or a representative of any issuing bank.
          </p>
        </div>

        <div className="lg:col-span-2 lg:col-start-7 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#374151] pb-2.5">
            <span className="swiss-index text-[#D9BC80]">01</span>
            <h2 className="swiss-label text-[#FFFFFF]">Platform</h2>
          </div>
          <ul className="space-y-2.5 text-[13px] text-[#D1D5DB]">
            {FOOTER_PLATFORM_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-0.5 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#374151] pb-2.5">
            <span className="swiss-index text-[#D9BC80]">02</span>
            <h2 className="swiss-label text-[#FFFFFF]">Company</h2>
          </div>
          <ul className="space-y-2.5 text-[13px] text-[#D1D5DB]">
            {FOOTER_COMPANY_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-0.5 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#374151] pb-2.5">
            <span className="swiss-index text-[#D9BC80]">03</span>
            <h2 className="swiss-label text-[#FFFFFF]">Legal</h2>
          </div>
          <ul className="space-y-2.5 text-[13px] text-[#D1D5DB]">
            {FOOTER_LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-0.5 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1F2937] py-5 text-[12px] text-[#D1D5DB]">
        <div className="swiss-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {SITE_INFO.domain}. We never collect card numbers, CVV, OTPs, PAN, or Aadhaar.</span>
          <span>Always confirm current terms on your issuing bank&apos;s official MITC.</span>
        </div>
      </div>
    </footer>
  )
}
