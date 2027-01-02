import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { SITE_INFO } from '@/data/site'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Corrections Policy — Cashback Credit Card',
  description:
    'How to report outdated Indian credit card fees, cashback caps, or MCC exclusions and how factual corrections are verified and published.',
  path: '/corrections-policy',
})

export default function CorrectionsPolicyPage() {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Corrections Policy' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/corrections-policy" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Corrections Policy</h1>
            <p className="text-sm sm:text-base text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
              Issuing banks frequently revise credit card terms, fee waivers, and MCC exclusion lists. We welcome factual correction requests backed by official issuer documents.
            </p>
          </header>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">How to Report an Error</h2>
            <p>
              Email{' '}
              <a href={`mailto:${SITE_INFO.email}`} className="underline text-[#111827] font-semibold">
                {SITE_INFO.email}
              </a>{' '}
              with the page URL, the field that needs updating, and a link to the official bank MITC, Key Fact Statement, or revision notice PDF.
            </p>
            <p>
              Never send credit card numbers, CVV, OTPs, PAN, Aadhaar, or bank statements containing personal financial details.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
            <h2 className="font-heading font-bold text-xl text-[#111827]">How Corrections Are Applied</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>We verify the submitted change directly against the issuing bank&apos;s official document before updating the site.</li>
              <li>Once updated, the affected card or guide&apos;s <strong>last verified date</strong> is refreshed to match the check date.</li>
              <li>If a change cannot be verified from official sources, the affected field is marked <strong>Not available</strong> or moved back to draft status.</li>
            </ul>
          </section>

          <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
            See also:{' '}
            <Link href="/editorial-method" className="underline text-[#111827] font-semibold">Editorial Policy</Link> ·{' '}
            <Link href="/how-we-review" className="underline text-[#111827] font-semibold">How We Review Credit Cards</Link> ·{' '}
            <Link href="/contact" className="underline text-[#111827] font-semibold">Contact Us</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
