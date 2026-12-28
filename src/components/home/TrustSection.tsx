import Link from 'next/link'

export function TrustSection() {
  return (
    <section className="bg-[#FFFFFF] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl">
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Trust and Transparency</h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
              How we verify card terms, disclose affiliate relationships, and protect visitor privacy.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#687386] bg-[#FFFFFF] leading-relaxed">
            <div>
              <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                1. Official Issuer Sources Only
              </h3>
              Every published fee, cap, and exclusion links to an official issuing bank MITC, Key Fact Statement, or T&amp;C document with a last-checked date. Missing details are shown as{' '}
              <strong className="text-[#172033]">Not available</strong>.
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                2. Transparent Affiliate Disclosure
              </h3>
              Partner application links are clearly marked and disclosed. Commissions never change which facts or limits we report.
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-[#101D35] mb-1.5">
                3. No Sensitive PII Collected
              </h3>
              We never request card numbers, CVV, OTPs, banking passwords, PAN, or Aadhaar, and we never promise credit approval or limits.
            </div>
          </div>
          <div className="flex flex-wrap gap-4 pt-3 border-t border-[#E5E8ED] text-xs font-semibold">
            <Link href="/about" className="text-[#101D35] underline">
              About Our Verification Standards
            </Link>
            <Link href="/affiliate-disclosure" className="text-[#101D35] underline">
              Affiliate Disclosure
            </Link>
            <Link href="/privacy-policy" className="text-[#101D35] underline">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
