import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { GuidesClient } from '@/components/guides/GuidesClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { getPublishedGuides, toGuideSummary } from '@/lib/content'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Financial Guides — Cashback Credit Card',
  description:
    'Plain-English educational guides explaining Indian cashback credit card rules, 18% GST fees, caps, and official excluded spends.',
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
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />

          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Educational Guides</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              Official-source explanations of credit card fees, cashback caps, and merchant category exclusions.
            </p>
          </div>

          <GuidesClient guides={guides} />
        </div>
      </main>
      <Footer />
    </>
  )
}
