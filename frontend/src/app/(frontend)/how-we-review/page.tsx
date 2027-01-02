import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'How We Review Credit Cards — Cashback Credit Card',
  description:
    'Learn the exact official-document checklist used to evaluate fees, 18% GST, cashback caps, waivers, and MCC exclusions on cashbackcreditcard.in.',
  path: '/how-we-review',
})

export default function HowWeReviewPage() {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'How We Review Credit Cards' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/how-we-review" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">How We Review Credit Cards</h1>
            <p className="text-sm sm:text-base text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
              Every card profile follows the same objective documentation checklist — no star ratings, no fake testing claims, and no commission-driven rankings.
            </p>
          </header>

          <ol className="space-y-4 text-sm text-[#4B5563] leading-relaxed list-decimal pl-5">
            <li><strong>Official source collection:</strong> Gather the issuing bank&apos;s Key Fact Statement (KFS), MITC PDF, revision notices, and product page.</li>
            <li><strong>Fee &amp; GST verification:</strong> Record joining fee, annual/renewal fee, and 18% GST-inclusive billed amounts separately. Distinguish true lifetime-free cards from conditional spend waivers.</li>
            <li><strong>Cashback caps &amp; exclusions:</strong> Record earning rates alongside billing-cycle caps, minimum transaction values, base-spend multipliers, and excluded MCCs.</li>
            <li><strong>Missing data transparency:</strong> Leave unconfirmed values empty and display <strong>Not available</strong> or <strong>Not verified</strong>. Cards whose primary bank MITCs cannot be opened stay in draft status.</li>
            <li><strong>Affiliate separation:</strong> Outbound partner links carry <code>rel=&quot;sponsored nofollow noopener&quot;</code> with visible disclosure beside them and never change reported facts or bank terms.</li>
          </ol>

          <p className="text-xs text-[#4B5563] bg-[#FFFFFF]">
            See also:{' '}
            <Link href="/editorial-method" className="underline text-[#111827] font-semibold">Editorial Policy</Link> ·{' '}
            <Link href="/corrections-policy" className="underline text-[#111827] font-semibold">Corrections Policy</Link> ·{' '}
            <Link href="/affiliate-disclosure" className="underline text-[#111827] font-semibold">Affiliate Disclosure</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
