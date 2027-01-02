import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { getActiveOffers } from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Credit Card Offers — Cashback Credit Card',
  description:
    'Manually verified, time-limited Indian credit card offers with official terms and expiry dates. Expired offers are automatically hidden.',
  path: '/offers',
})

export default function OffersPage() {
  const offers = getActiveOffers()
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Offers' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/offers" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Active Credit Card Offers</h1>
            <p className="text-sm text-[#4B5563] bg-[#FFFFFF] mt-1.5 max-w-2xl">
              Only active offers backed by official issuer terms appear here. Offers automatically drop off once their expiry date passes.
            </p>
          </div>

          {offers.length === 0 ? (
            <div className="border border-[#D9DEE5] rounded-xl bg-[#F4F3EF] p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-[#4B5563]">No active limited-time offers right now.</p>
              <p className="text-xs text-[#4B5563] bg-[#F4F3EF] max-w-xl mx-auto">
                We only publish offers after verifying official terms and expiry dates. You can still browse ongoing verified cashback rates across our card directory.
              </p>
              <Link
                href="/cards"
                className="inline-block px-4 py-2 rounded-md bg-[#111827] text-[#FFFFFF] text-xs font-semibold"
              >
                Explore Verified Cards
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {offers.map((offer) => (
                <article key={offer.id} className="border border-[#D9DEE5] rounded-xl p-6 bg-[#FFFFFF] space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#2F4A3E] bg-[#FFFFFF]">{offer.bank}</span>
                    <span className="text-[#4B5563] bg-[#FFFFFF]">
                      Expires: <strong className="text-[#4B5563]">{formatDisplayDate(offer.expiresAt)}</strong>
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-xl text-[#111827]">{offer.title}</h2>
                  <p className="text-sm text-[#4B5563]">{offer.details}</p>
                  {offer.terms.length > 0 && (
                    <ul className="list-disc pl-4 text-xs text-[#4B5563] bg-[#FFFFFF] space-y-1">
                      {offer.terms.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  )}
                  <div className="pt-3 border-t border-[#D9DEE5] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#4B5563] bg-[#FFFFFF]">
                      Start: {formatDisplayDate(offer.startsAt)} • Checked: {formatDisplayDate(offer.lastVerifiedAt)}
                    </span>
                    <a
                      href={offer.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-[#111827]"
                    >
                      Official Terms
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
