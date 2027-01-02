import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { SITE_INFO } from '@/data/site'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms and Conditions — Cashback Credit Card',
  description:
    'Terms governing use of Cashback Credit Card (cashbackcreditcard.in) informational pages and external links.',
  path: '/terms',
})

export default function TermsPage() {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Terms and Conditions' }]
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/terms" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Terms and Conditions' },
            ]}
          />

          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Terms and Conditions</h1>
            <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
              Operator: {SITE_INFO.ownerName} &middot; Contact:{' '}
              <a href={`mailto:${SITE_INFO.email}`} className="text-[#111827] underline">
                {SITE_INFO.email}
              </a>
            </p>
            <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
              Registered Address: {SITE_INFO.address}
            </p>
          </header>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">1. Informational Use Only</h2>
            <p>
              Cashback Credit Card provides general educational information about Indian credit cards, fee structures, cashback caps, and exclusions. Nothing on this site is personal financial, tax, credit, or legal advice.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">2. No Guarantee of Accuracy or Approval</h2>
            <p>
              Issuing banks may update fees, GST rules, reward caps, exclusions, or eligibility criteria at any time. While we record a last-checked date and link to official issuer documents, you must verify final terms on the issuing bank&apos;s website before applying.
            </p>
            <p>
              We do not issue credit cards, review credit applications, or guarantee card approval or credit limits.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">3. Third-Party Links</h2>
            <p>
              Outbound links lead to third-party issuing banks and partner platforms. We are not responsible for the availability, security, terms, or privacy practices of external websites.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">4. Governing Law &amp; Jurisdiction</h2>
            <p>
              These Terms and Conditions are governed by the laws of India, with jurisdiction in New Town, Kolkata, West Bengal, India.
            </p>
          </section>

          <section className="border border-[#D9DEE5] rounded-xl bg-[#F4F3EF] p-5 space-y-2 text-xs text-[#4B5563]">
            <h2 className="font-heading font-bold text-sm text-[#111827]">Points Pending Legal Review</h2>
            <ul className="list-disc pl-4 space-y-1">
              <li>Review limitation of liability, intellectual property, and dispute resolution wording with qualified legal counsel before public launch.</li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
