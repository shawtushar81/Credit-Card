import Link from 'next/link'
import { CardProductTile, type CardSummaryData } from '@/components/cards/CardProductTile'

export function PopularCardsSection({ cards }: { cards: CardSummaryData[] }) {
  return (
    <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Popular Credit Cards</h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1">
              Only cards whose facts carry official issuer URLs and last-checked dates appear here.
            </p>
          </div>
          <Link href="/cards" className="text-sm font-semibold text-[#101D35] underline">
            Browse all cards
          </Link>
        </div>

        {cards.length === 0 ? (
          <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#172033]">
              No verified credit cards are published yet.
            </p>
            <p className="text-xs text-[#687386] bg-[#FFFFFF] max-w-xl mx-auto">
              Draft cards remain hidden from public pages until every shown fee, cap, and exclusion is linked to an official bank source URL and checked date in Payload Admin.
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
