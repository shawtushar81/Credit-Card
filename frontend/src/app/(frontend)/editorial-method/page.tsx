import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Editorial Method — Cashback Credit Card',
  description:
    'How Cashback Credit Card checks Indian credit card fees, cashback caps, exclusions, and issuer terms strictly from official bank documents.',
  path: '/editorial-method',
})

export default function EditorialMethodPage() {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Editorial Method' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/editorial-method" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />

          <header className="space-y-3 border-b border-[#E5E8ED] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Editorial Method</h1>
            <p className="text-sm sm:text-base text-[#687386] bg-[#FFFFFF] leading-relaxed">
              Every published credit card fact on cashbackcreditcard.store passes a file-level verification check before it can appear on a public page.
            </p>
          </header>

          <section className="space-y-3 text-sm text-[#172033] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">1. Official Issuer Sources Only</h2>
            <p>
              We do not use third-party blogs or aggregator sites as proof of card terms. Each fee, waiver, cashback rate, cycle cap, exclusion MCC, and charge links directly to an official bank Key Fact Statement (KFS), Most Important Terms and Conditions (MITC), revision notice PDF, or issuer product page.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#172033] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">2. Missing Data Stays Missing</h2>
            <p>
              If an eligibility requirement, fee, or bank MITC PDF cannot be confirmed, we keep the field empty in our repository data and display <strong>Not available</strong> on the site. Unverified cards remain in <code>draft</code> status and never appear publicly.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#172033] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">3. Separation of Commercial Links</h2>
            <p>
              Affiliate links are manually configured inside individual card files, always carry <code>rel=&quot;sponsored nofollow noopener&quot;</code>, and include a visible disclosure beside the button. Commercial availability never alters reported fees, exclusions, or caps. See our{' '}
              <Link href="/affiliate-disclosure" className="underline text-[#101D35] font-medium">
                Affiliate Disclosure
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#172033] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">4. Corrections &amp; Updates</h2>
            <p>
              Spotted a new bank circular or outdated fee? Email details and the official bank link via our{' '}
              <Link href="/contact" className="underline text-[#101D35] font-medium">
                Contact page
              </Link>
              . Please never send sensitive personal or banking information.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
