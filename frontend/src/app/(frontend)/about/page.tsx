import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { SITE_INFO } from '@/data/site'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'About Us — Cashback Credit Card',
  description:
    'Learn how Cashback Credit Card verifies Indian credit card fees, cashback rates, caps, and exclusions using official bank documents.',
  path: '/about',
})

export default function AboutPage() {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'About Us' }]
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/about" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'About Us' },
            ]}
          />

          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">
              About Cashback Credit Card
            </h1>
            <p className="text-sm sm:text-base text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
              Cashback Credit Card (cashbackcreditcard.in) is an independent Indian credit card discovery and educational platform designed to make card fees, cashback caps, and exclusions transparent.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="font-heading font-bold text-xl text-[#111827]">How We Verify Card Facts</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-[#4B5563] leading-relaxed">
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
            <h2 className="font-heading font-bold text-xl text-[#111827]">Publisher &amp; Editorial Details</h2>
            <div className="border border-[#D9DEE5] rounded-xl bg-[#FFFFFF] overflow-hidden">
              <dl className="divide-y divide-[#D9DEE5] text-sm">
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#111827]">Legal Entity / Owner Name</dt>
                  <dd className="text-[#4B5563]">{SITE_INFO.ownerName}</dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#111827]">Lead Editor / Author</dt>
                  <dd className="text-[#4B5563]">{SITE_INFO.ownerName}</dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                  <dt className="font-semibold text-[#111827] shrink-0">Registered Address</dt>
                  <dd className="text-[#4B5563] sm:text-right">
                    {SITE_INFO.address}
                  </dd>
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="font-semibold text-[#111827]">Editorial Contact</dt>
                  <dd className="text-[#4B5563]">
                    <a href={`mailto:${SITE_INFO.email}`} className="text-[#111827] underline">
                      {SITE_INFO.email}
                    </a>{' '}
                    (<Link href="/contact" className="text-[#111827] underline">Contact Us</Link>)
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="border border-[#D9DEE5] rounded-xl bg-[#F4F3EF] p-5 space-y-2 text-xs text-[#4B5563]">
            <h2 className="font-heading font-bold text-sm text-[#111827]">Independence Notice</h2>
            <p className="leading-relaxed">
              Cashback Credit Card is not a bank, lender, NBFC, or official representative of any card issuer. Content is provided strictly for general educational purposes and does not constitute personalised financial advice. Read our{' '}
              <Link href="/affiliate-disclosure" className="text-[#111827] underline font-medium">
                Affiliate Disclosure
              </Link>{' '}
              and{' '}
              <Link href="/disclaimer" className="text-[#111827] underline font-medium">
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
