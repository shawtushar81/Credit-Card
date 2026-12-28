import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export const metadata: Metadata = {
  title: 'Disclaimer — Cashback Credit Card',
  description:
    'Financial, educational, and issuer independence disclaimer for Cashback Credit Card (cashbackcreditcard.store).',
}

export default function DisclaimerPage() {
  return (
    <>
      <Navbar currentPath="/disclaimer" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Disclaimer' },
            ]}
          />

          <header className="space-y-3 border-b border-[#E5E8ED] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Disclaimer</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] leading-relaxed">
              Important disclosures regarding financial education, credit card terms, and issuer independence.
            </p>
          </header>

          <section className="space-y-4 text-sm text-[#172033] leading-relaxed">
            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                Educational Content — Not Financial Advice
              </h2>
              <p>
                All card summaries, cashback explanations, and guides on Cashback Credit Card are strictly educational. Eligibility, fees, GST, credit limits, and approval depend solely on the issuing bank&apos;s underwriting policies and your individual financial profile.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                Not a Bank, Lender, or Card Issuer
              </h2>
              <p>
                Cashback Credit Card is an independent comparison website and is not affiliated with, endorsed by, or acting as an official agent of SBI Card, HDFC Bank, Axis Bank, ICICI Bank, Yes Bank, or any other financial institution unless explicitly documented.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                Verify Current Terms on Official Bank Websites
              </h2>
              <p>
                Credit card reward rules, monthly caps, MCC exclusions, and renewal fee waiver conditions change periodically. Where official data could not be verified, fields show <span className="font-semibold">Not available</span>. Always check the official Key Fact Statement (KFS) and Most Important Terms and Conditions (MITC) provided by the issuer before applying.
              </p>
            </div>
          </section>

          <p className="text-xs text-[#687386] bg-[#FFFFFF]">
            See also:{' '}
            <Link href="/affiliate-disclosure" className="text-[#101D35] underline">
              Affiliate Disclosure
            </Link>{' '}
            &middot;{' '}
            <Link href="/terms" className="text-[#101D35] underline">
              Terms and Conditions
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
