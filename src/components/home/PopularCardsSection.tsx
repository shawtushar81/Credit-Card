import Link from 'next/link'
import { CardProductTile, type CardSummaryData } from '@/components/cards/CardProductTile'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'

export function PopularCardsSection({
  cards,
  dbStatus,
}: {
  cards: CardSummaryData[]
  dbStatus: 'ok' | 'unconfigured' | 'error'
}) {
  return (
    <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Popular Credit Cards</h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
              Every listed card carries official bank source links and checked dates.
            </p>
          </div>
          <Link href="/cards" className="text-sm font-semibold text-[#101D35] underline">
            Browse all cards
          </Link>
        </div>

        {dbStatus !== 'ok' ? (
          <DataErrorBanner status={dbStatus} />
        ) : cards.length === 0 ? (
          <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#172033]">
              No credit cards are published yet.
            </p>
            <p className="text-xs text-[#687386] bg-[#FFFFFF] max-w-xl mx-auto">
              Verified cards will appear here once their fees, caps, and exclusions are reviewed against official issuer terms.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cards.map((card) => (
              <CardProductTile key={card.slug} card={card} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
