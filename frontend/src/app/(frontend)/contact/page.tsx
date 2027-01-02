import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { SITE_INFO } from '@/data/site'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us — Cashback Credit Card',
  description:
    'Contact details and correction reporting guidelines for Cashback Credit Card (cashbackcreditcard.in).',
  path: '/contact',
})

export default function ContactPage() {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Contact Us' }]
  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/contact" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Contact Us' },
            ]}
          />

          <header className="space-y-3 border-b border-[#D9DEE5] pb-6">
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Contact Us</h1>
            <p className="text-sm sm:text-base text-[#4B5563] bg-[#FFFFFF] leading-relaxed">
              Use the official contact channels below for factual corrections, updated issuer MITC/KFS links, privacy inquiries, or policy questions.
            </p>
          </header>

          <section className="border border-[#D9DEE5] rounded-xl bg-[#FFFFFF] overflow-hidden">
            <dl className="divide-y divide-[#D9DEE5] text-sm">
              <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="font-semibold text-[#111827]">Owner / Publisher</dt>
                <dd className="text-[#4B5563]">{SITE_INFO.ownerName}</dd>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="font-semibold text-[#111827]">Support &amp; Corrections Email</dt>
                <dd className="text-[#4B5563]">
                  <a href={`mailto:${SITE_INFO.email}`} className="text-[#111827] underline">
                    {SITE_INFO.email}
                  </a>
                </dd>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="font-semibold text-[#111827]">Privacy / Grievance Contact (DPDP Act 2023)</dt>
                <dd className="text-[#4B5563]">
                  <a href={`mailto:${SITE_INFO.email}`} className="text-[#111827] underline">
                    {SITE_INFO.email}
                  </a>
                </dd>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                <dt className="font-semibold text-[#111827] shrink-0">Registered Address</dt>
                <dd className="text-[#4B5563] sm:text-right">
                  {SITE_INFO.address}
                </dd>
              </div>
            </dl>
          </section>

          <section className="border border-[#9A3412]/40 bg-[#FFFFFF] rounded-xl p-5 space-y-2">
            <h2 className="font-heading font-bold text-base text-[#9A3412]">
              Never Share Sensitive Financial Information
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Do not send credit card numbers, CVV codes, OTPs, banking passwords, PAN numbers, Aadhaar numbers, or income documents. We never collect or request personal banking credentials and cannot check credit card application status on behalf of any bank.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
