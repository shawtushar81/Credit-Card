import Link from 'next/link'
import type { PublicOffer } from '@/lib/data/payload'

export function OffersSection({ offers }: { offers: PublicOffer[] }) {
  if (offers.length === 0) return null

  return (
    <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Latest Offers</h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
              Verified promotions linked to official bank terms.
            </p>
          </div>
          <Link href="/offers" className="text-sm font-semibold text-[#101D35] underline">
            All offers
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <article key={offer.id} className="border border-[#E5E8ED] rounded-lg p-5 bg-[#FFFFFF] space-y-2">
              <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">
                {offer.bankName} • Valid until {offer.endsAt}
              </div>
              <h3 className="font-heading font-bold text-base text-[#101D35]">{offer.title}</h3>
              <p className="text-xs text-[#687386] bg-[#FFFFFF]">{offer.description}</p>
              <a
                href={offer.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-[#101D35] underline"
              >
                Official source
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
