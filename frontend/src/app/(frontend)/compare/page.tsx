import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CompareClient } from '@/components/comparison/CompareClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedCards } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Compare Credit Cards Before You Apply — Cashback Credit Card',
  description:
    'Compare up to 3 verified Indian credit cards side by side: fees with 18% GST, cashback rules, cycle caps, waivers, exclusions, charges, and eligibility.',
  path: '/compare',
})

export default function ComparePage() {
  const cards = getPublishedCards()
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Compare Credit Cards' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/compare" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="swiss-index text-[#7A602B]">03</span>
                <span className="swiss-label text-[#4B5563]">Comparison Lab</span>
              </div>
              <h1 className="swiss-display text-[clamp(2.1rem,4.4vw,3.75rem)] text-[#111827]">
                Compare credit cards before you apply.
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                Understand the differences in fees (incl. 18% GST), cashback caps, waivers, exclusions, and net annual rupee value before choosing your next card.
              </p>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container">
            <Suspense fallback={<div className="text-sm text-[#4B5563]">Loading comparison…</div>}>
              <CompareClient cards={cards} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
