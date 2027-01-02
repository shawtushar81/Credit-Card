import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CalculatorClient } from '@/components/calculator/CalculatorClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Credit Card Cashback Calculator India — Monthly & Annual Estimates',
  description:
    'Calculate your credit card cashback in India across 9 spending categories with verified cycle caps, excluded transactions, 18% GST annual fees, and multi-card comparison.',
  path: '/calculator',
})

export default function CalculatorPage() {
  const cards = getPublishedCards()
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Cashback Calculator' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/calculator" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">04</span>
                <span className="swiss-label text-[#4B5563]">The Cashback Lab</span>
              </div>
              <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827]">
                Make every spend count.
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                Calculate your credit card cashback across 9 spending categories with verified cycle caps, excluded transactions, 18% GST annual fees, and multi-card comparison.
              </p>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container space-y-14">
            <CalculatorClient cards={cards} />

            {/* Educational Explanation Section */}
            <section className="border-t border-[#111827] pt-10 space-y-8">
              <div className="max-w-2xl space-y-2">
                <span className="swiss-label text-[#7A602B]">Methodology</span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-[-0.025em] text-[#111827]">
                  How Credit Card Cashback Really Works
                </h2>
                <p className="text-sm text-[#4B5563]">
                  Key rules that explain why real statement cashback can differ from a headline percentage.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5] text-[13px] text-[#4B5563] leading-relaxed">
                {[
                  ['01', 'How Cashback Is Calculated', 'Banks apply the earning rate separately to each eligible transaction category after checking minimum spend thresholds and merchant category codes (MCCs).'],
                  ['02', 'Why Cashback Caps Matter', 'Monthly or statement-cycle caps limit maximum cashback even if you spend more. Once you hit the cap, extra spend in that tier earns ₹0 additional bonus cashback.'],
                  ['03', 'Why Transactions Are Excluded', 'Categories like fuel, rent, wallet loads, education, insurance, government payments, and EMIs are commonly excluded and often attract extra bank fees instead of cashback.'],
                  ['04', 'Cashback vs Reward Points', 'Cashback credits directly in rupees (statement credit or partner balance like Amazon Pay). Reward points fluctuate in value by redemption option, so we never invent rupee conversions.'],
                  ['05', 'Annual Fees & 18% GST', 'A ₹999 annual fee actually costs ₹1,178.82 with 18% GST unless waived. Your real net value is total annual cashback minus the GST-inclusive fee you pay.'],
                  ['06', 'Why Actual Benefits Vary', 'Merchant MCC coding, refunds, EMI conversions, late payment charges, and mid-year bank policy updates can change what posts on your actual statement.'],
                ].map(([num, title, body]) => (
                  <div key={num} className="border-r border-b border-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-2">
                    <span className="swiss-index text-[#7A602B] block">{num}</span>
                    <h3 className="font-heading font-bold text-sm text-[#111827]">{title}</h3>
                    <p>{body}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-6 text-xs font-semibold uppercase tracking-[0.08em]">
                <Link href="/cards" className="text-[#111827] underline underline-offset-4">Browse Credit Cards →</Link>
                <Link href="/compare" className="text-[#111827] underline underline-offset-4">Compare Cards →</Link>
                <Link href="/guides" className="text-[#111827] underline underline-offset-4">Read Guides →</Link>
              </div>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
