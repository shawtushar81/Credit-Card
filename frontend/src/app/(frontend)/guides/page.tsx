import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { GuidesClient } from '@/components/guides/GuidesClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { GUIDE_PILLARS } from '@/data/guidePillars'
import { getPublishedGuides, getPublishedGuidesByPillar, toGuideSummary } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Credit Card Guides & Financial Education — Cashback Credit Card',
  description:
    'Explore practical, official-source-backed guides to Indian credit card cashback caps, 18% GST annual fees, fee waivers, and MCC exclusions.',
  path: '/guides',
})

export default function GuidesPage() {
  const guides = getPublishedGuides().map(toGuideSummary)
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Guides' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/guides" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">05</span>
                <span className="swiss-label text-[#4B5563]">The Money Journal</span>
              </div>
              <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827]">
                Know more. Spend smarter.
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                Explore practical guides to cashback caps, 18% GST annual fees, fee waivers, MCC exclusions, and everyday credit card usage.
              </p>
            </header>

            <nav aria-label="Content pillars" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t border-l border-[#D9DEE5] text-xs">
              {GUIDE_PILLARS.map((pillar) => {
                const count = getPublishedGuidesByPillar(pillar.slug).length
                return (
                  <Link
                    key={pillar.slug}
                    href={`/guides/${pillar.slug}`}
                    className="border-r border-b border-[#D9DEE5] bg-[#FFFFFF] hover:bg-[#111827] hover:text-[#FFFFFF] p-3.5 transition-colors group"
                  >
                    <span className="block font-heading font-bold text-[#111827] group-hover:text-[#FFFFFF]">
                      {pillar.shortTitle}
                    </span>
                    <span className="block font-mono text-[10px] text-[#4B5563] group-hover:text-[#D9BC80] mt-1">
                      {count > 0 ? `${count} published` : 'Coming soon'}
                    </span>
                  </Link>
                )
              })}
            </nav>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container space-y-12">
            <GuidesClient guides={guides} />

            <section className="border-t border-[#D9DEE5] pt-6 flex flex-wrap gap-6 text-xs font-semibold uppercase tracking-[0.08em]">
              <Link href="/editorial-method" className="text-[#111827] underline underline-offset-4">Editorial Policy</Link>
              <Link href="/how-we-review" className="text-[#111827] underline underline-offset-4">How We Review Cards</Link>
              <Link href="/corrections-policy" className="text-[#111827] underline underline-offset-4">Corrections Policy</Link>
              <Link href="/affiliate-disclosure" className="text-[#111827] underline underline-offset-4">Affiliate Disclosure</Link>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
