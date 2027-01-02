import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { AnalyticsConsentControls } from '@/components/ui/AnalyticsProvider'
import { JsonLd } from '@/components/ui/JsonLd'
import { SITE_INFO } from '@/data/site'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy — Cashback Credit Card',
  description:
    'Privacy Policy describing what minimal technical data Cashback Credit Card processes and what it never collects.',
  path: '/privacy-policy',
})

export default function PrivacyPolicyPage() {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/privacy-policy" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Privacy Policy' },
            ]}
          />

          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Privacy Policy</h1>
            <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
              Owner / Data Fiduciary: {SITE_INFO.ownerName} &middot; Grievance Contact:{' '}
              <a href={`mailto:${SITE_INFO.email}`} className="text-[#111827] underline">
                {SITE_INFO.email}
              </a>
            </p>
            <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
              Address: {SITE_INFO.address}
            </p>
          </header>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">1. Information We Do Not Collect</h2>
            <p>
              Cashback Credit Card is an informational site for browsing credit card facts and guides. Public visitors do not register accounts, submit contact forms, or upload documents on this site.
            </p>
            <p>
              We <strong>never</strong> collect, ask for, or process credit card numbers, CVV codes, OTPs, banking passwords, PAN details, Aadhaar details, income documents, or bank account credentials.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">2. What Technical Data May Be Processed</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Search and category filters:</strong> When you filter{' '}
                <Link href="/cards" className="text-[#111827] underline">
                  /cards
                </Link>{' '}
                or search via{' '}
                <Link href="/search" className="text-[#111827] underline">
                  /search
                </Link>
                , your query parameter (such as category slug or search keyword) is sent to our server strictly to render matching published cards and guides. Queries are not tied to user profiles.
              </li>
              <li>
                <strong>Outbound application links:</strong> Clicking an apply link takes you directly to the issuing bank or official partner URL listed for that card. We do not store personal tracking profiles on public visitors.
              </li>
              <li>
                <strong>Server access logs:</strong> Standard hosting infrastructure (Hostinger Node.js / HTTP server) may record temporary IP addresses, request paths, HTTP status codes, and user agents for security, rate limiting, and error diagnostics.
              </li>
              <li>
                <strong>Optional Analytics &amp; Consent:</strong> This site supports optional, consent-gated Google Analytics 4 (GA4) when configured via{' '}
                <code className="text-xs bg-[#F4F3EF] px-1 py-0.5 rounded">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>. Analytics scripts <strong>do not load</strong> unless a Measurement ID is configured <em>and</em> you explicitly click <strong>Accept Analytics</strong>. If enabled and accepted, only non-sensitive interaction events are recorded (such as page views, card/guide views, comparison adds/removes, finder step completions, calculator resets, and outbound apply link domain clicks). We <strong>never</strong> send PAN, Aadhaar, income, exact spending amounts, or detailed questionnaire answers to analytics.
              </li>
            </ul>
            <AnalyticsConsentControls />
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">3. External Issuer &amp; Partner Websites</h2>
            <p>
              When you click an external issuer source link or affiliate application link, you leave Cashback Credit Card. Any personal or financial information you share on an issuing bank or partner website is governed solely by that third party&apos;s privacy policy.
            </p>
          </section>

          <section className="border border-[#D9DEE5] rounded-xl bg-[#F4F3EF] p-5 space-y-2 text-xs text-[#4B5563]">
            <h2 className="font-heading font-bold text-sm text-[#111827]">Points Pending Legal Review</h2>
            <ul className="list-disc pl-4 space-y-1">
              <li>Confirm whether grievance turnaround timelines and DPDP Act 2023 notice clauses require expansion for your operational setup.</li>
              <li>Confirm Hostinger server log retention period and jurisdiction wording with qualified legal counsel before public launch.</li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
