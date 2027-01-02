import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Affiliate Disclosure — Cashback Credit Card',
  description:
    'How Cashback Credit Card discloses affiliate and referral links and separates commercial links from factual card reporting.',
  path: '/affiliate-disclosure',
})

export default function AffiliateDisclosurePage() {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Affiliate Disclosure' }]
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/affiliate-disclosure" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Affiliate Disclosure' },
            ]}
          />

          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Affiliate Disclosure</h1>
            <p className="text-sm text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
              Transparency on how outbound application links work on Cashback Credit Card (cashbackcreditcard.in).
            </p>
          </header>

          <section className="space-y-4 text-sm text-[#4B5563] leading-relaxed">
            <div>
              <h2 className="font-heading font-bold text-xl text-[#111827] mb-1">
                Referral Commissions
              </h2>
              <p>
                Cashback Credit Card may earn a referral commission when a visitor clicks an outbound application link to an affiliate network or issuing bank partner and completes an approved card application. This does not change the fees, cashback rates, or terms offered to you by the bank.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#111827] mb-1">
                How Application Links Are Labelled
              </h2>
              <p>
                Every outbound application button includes a visible disclosure beside it and carries <code>rel=&quot;sponsored nofollow noopener&quot;</code>. When an affiliate URL is not configured for a card, the button links directly to the card&apos;s verified official bank product URL if available.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#111827] mb-1">
                Factual Standards Do Not Depend on Commissions
              </h2>
              <p>
                We publish fees, 18% GST totals, monthly cashback caps, exclusions, and official issuer source links using the same verification rules regardless of whether a card has an active affiliate link. Cards without verified sources are not published.
              </p>
            </div>
          </section>

          <section className="border border-[#D9DEE5] rounded-xl bg-[#F4F3EF] p-5 space-y-2 text-xs text-[#4B5563]">
            <h2 className="font-heading font-bold text-sm text-[#111827]">Legal &amp; Compliance Note</h2>
            <p>
              Owner/counsel to confirm whether any additional ASCI (Advertising Standards Council of India) influencer/affiliate disclosure wording or partner-specific disclaimers are required once affiliate network agreements are active.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
