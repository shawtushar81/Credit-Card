import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-auto bg-[#101D35] text-[#FFFFFF] border-t border-[#192B49]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <picture>
              <source srcSet="/images/logo.webp" type="image/webp" />
              <img
                src="/images/logo.png"
                alt="Cashback Credit Card logo"
                width={36}
                height={36}
                loading="lazy"
                className="w-9 h-9 rounded bg-[#FFFFFF] p-0.5 object-contain"
              />
            </picture>
            <span className="font-heading font-extrabold text-base text-[#FFFFFF]">
              Cashback Credit Card
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-md">
            Independent Indian credit card discovery and comparison platform. Cashback Credit Card is not a bank, lender, or financial institution and does not guarantee card approval or credit limits.
          </p>
          <p className="text-xs text-slate-300">
            We never ask for or collect card numbers, CVV, OTPs, banking passwords, PAN, or Aadhaar.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-xs">
          <h2 className="font-heading font-bold text-sm text-[#FFFFFF] mb-2">Platform</h2>
          <ul className="space-y-1 text-slate-200">
            <li>
              <Link href="/cards" className="inline-block py-1.5 hover:underline">
                Credit Cards
              </Link>
            </li>
            <li>
              <Link href="/compare" className="inline-block py-1.5 hover:underline">
                Compare Cards
              </Link>
            </li>
            <li>
              <Link href="/guides" className="inline-block py-1.5 hover:underline">
                Financial Guides
              </Link>
            </li>
            <li>
              <Link href="/offers" className="inline-block py-1.5 hover:underline">
                Offers
              </Link>
            </li>
            <li>
              <Link href="/search" className="inline-block py-1.5 hover:underline">
                Site Search
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2 text-xs">
          <h2 className="font-heading font-bold text-sm text-[#FFFFFF] mb-2">Company &amp; Policies</h2>
          <ul className="grid grid-cols-2 gap-y-1 gap-x-4 text-slate-200">
            <li>
              <Link href="/about" className="inline-block py-1.5 hover:underline">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="inline-block py-1.5 hover:underline">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="inline-block py-1.5 hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-block py-1.5 hover:underline">
                Terms and Conditions
              </Link>
            </li>
            <li>
              <Link href="/affiliate-disclosure" className="inline-block py-1.5 hover:underline">
                Affiliate Disclosure
              </Link>
            </li>
            <li>
              <Link href="/disclaimer" className="inline-block py-1.5 hover:underline">
                Disclaimer
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#192B49] py-5 px-4 text-xs text-slate-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>© 2026 cashbackcreditcard.store. Educational information only — not personal financial advice.</span>
          <span>Verify final terms on your issuing bank&apos;s official MITC before applying.</span>
        </div>
      </div>
    </footer>
  )
}
