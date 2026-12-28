import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { SITE_INFO } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'About Us — Cashback Credit Card',
  description:
    'Learn how Cashback Credit Card verifies Indian credit card fees, cashback rates, caps, and exclusions using official bank documents.',
}

export default function AboutPage() {
  return (
    <>
      <Navbar currentPath="/about" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'About Us' },
            ]}
          />

          <header className="space-y-3 border-b border-[#E5E8ED] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">
              About Cashback Credit Card
            </h1>
            <p className="text-sm sm:text-base text-[#687386] bg-[#FFFFFF] leading-relaxed">
              Cashback Credit Card (cashbackcreditcard.store) is an independent Indian credit card discovery and educational platform designed to make card fees, cashback caps, and exclusions transparent.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">How We Verify Card Facts</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-[#172033] leading-relaxed">
              <li>
                <strong>Official issuer documents first:</strong> Every fee, GST calculation, cashback rate, monthly cap, fee waiver milestone, and excluded merchant category must reference an official bank product page, Key Fact Statement (KFS), or Most Important Terms and Conditions (MITC).
              </li>
              <li>
                <strong>Last-checked dates on every entry:</strong> Each card and educational guide displays when its facts were last checked against issuer sources. Where an official document could not be confirmed, the field displays <span className="font-semibold">Not available</span>.
              </li>
              <li>
                <strong>Clear separation of facts and summaries:</strong> Official terms are linked directly so you can review bank schedules before deciding whether to apply.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">Publisher &amp; Editorial Details</h2>
            <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] overflow-hidden">
              <dl className="divide-y divide-[#E5E8ED] text-sm">
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#101D35]">Legal Entity / Owner Name</dt>
                  <dd className="text-[#172033]">{SITE_INFO.ownerName}</dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#101D35]">Lead Editor / Author</dt>
                  <dd className="text-[#172033]">{SITE_INFO.ownerName}</dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                  <dt className="font-semibold text-[#101D35] shrink-0">Registered Address</dt>
                  <dd className="text-[#172033] sm:text-right">
                    {SITE_INFO.address}
                  </dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#101D35]">Editorial Contact</dt>
                  <dd className="text-[#172033]">
                    <a href={`mailto:${SITE_INFO.email}`} className="text-[#101D35] underline">
                      {SITE_INFO.email}
                    </a>{' '}
                    (<Link href="/contact" className="text-[#101D35] underline">Contact Us</Link>)
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-5 space-y-2 text-xs text-[#172033]">
            <h2 className="font-heading font-bold text-sm text-[#101D35]">Independence Notice</h2>
            <p className="leading-relaxed">
              Cashback Credit Card is not a bank, lender, NBFC, or official representative of any card issuer. Content is provided strictly for general educational purposes and does not constitute personalised financial advice. Read our{' '}
              <Link href="/affiliate-disclosure" className="text-[#101D35] underline font-medium">
                Affiliate Disclosure
              </Link>{' '}
              and{' '}
              <Link href="/disclaimer" className="text-[#101D35] underline font-medium">
                Disclaimer
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
