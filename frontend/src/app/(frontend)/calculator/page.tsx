import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { CalculatorClient } from '@/components/calculator/CalculatorClient'
import { JsonLd } from '@/components/ui/JsonLd'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Credit Card Cashback Calculator (India) — Cashback Credit Card',
  description:
    'Calculate estimated monthly cashback, cycle caps, excluded spends, 18% GST annual fee totals, and net annual benefit for verified Indian credit cards.',
  path: '/calculator',
})

export default function CalculatorPage() {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Cashback Calculator' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/calculator" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Cashback Calculator</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              Model monthly cashback caps, fee waivers, excluded spends, and 18% GST fees using official card schedules or your own custom rules.
            </p>
          </div>
          <CalculatorClient />
        </div>
      </main>
      <Footer />
    </>
  )
}
