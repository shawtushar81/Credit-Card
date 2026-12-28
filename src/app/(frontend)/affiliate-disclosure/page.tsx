import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export const metadata: Metadata = {
  title: 'Affiliate Disclosure — Cashback Credit Card',
  description:
    'How Cashback Credit Card discloses affiliate and referral links and separates commercial links from factual card reporting.',
}

export default function AffiliateDisclosurePage() {
  return (
    <>
      <Navbar currentPath="/affiliate-disclosure" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Affiliate Disclosure' },
            ]}
          />

          <header className="space-y-3 border-b border-[#E5E8ED] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Affiliate Disclosure</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] leading-relaxed">
              Transparency on how outbound application links work on Cashback Credit Card (cashbackcreditcard.store).
            </p>
          </header>

          <section className="space-y-4 text-sm text-[#172033] leading-relaxed">
            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                Referral Commissions
              </h2>
              <p>
                Cashback Credit Card may earn a referral commission when a visitor clicks an outbound application link (<code>/go/[slug]</code>) to an affiliate network or issuing bank partner and completes an approved card application. This does not change the fees, cashback rates, or terms offered to you by the bank.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                How Application Links Are Labelled
              </h2>
              <p>
                Every outbound application button includes a visible disclosure beside it and carries <code>rel=&quot;sponsored nofollow noopener&quot;</code>. When an affiliate URL is not configured for a card, <code>/go/[slug]</code> redirects to the card&apos;s verified official bank product URL if available.
              </p>
            </div>

            <div>
              <h2 className="font-heading font-bold text-xl text-[#101D35] mb-1">
                Factual Standards Do Not Depend on Commissions
              </h2>
              <p>
                We publish fees, 18% GST totals, monthly cashback caps, exclusions, and official issuer source links using the same verification rules regardless of whether a card has an active affiliate link. Cards without verified sources are not published.
              </p>
            </div>
          </section>

          <section className="border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-5 space-y-2 text-xs text-[#172033]">
            <h2 className="font-heading font-bold text-sm text-[#101D35]">Legal &amp; Compliance Note</h2>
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
