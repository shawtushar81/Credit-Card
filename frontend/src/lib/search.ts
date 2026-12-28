import type { CreditCard } from '@/types'
import type { GuideSummary } from '@/lib/content'

export interface SearchResult {
  cards: CreditCard[]
  guides: GuideSummary[]
}

export function filterCardsByQuery(cards: readonly CreditCard[], rawQuery: string): CreditCard[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return [...cards]

  return cards.filter((card) => {
    const haystack = [
      card.name,
      card.bank,
      card.headlineBenefit,
      card.summary,
      ...card.categories,
      ...card.networks,
      ...card.cashbackRules.map((r) => `${r.label} ${r.merchants || ''}`),
      ...card.pros,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(query)
  })
}

export function filterGuidesByQuery(guides: readonly GuideSummary[], rawQuery: string): GuideSummary[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return [...guides]

  return guides.filter((guide) => {
    const haystack = [guide.title, guide.description, guide.category, guide.author]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function searchCatalog(
  cards: readonly CreditCard[],
  guides: readonly GuideSummary[],
  rawQuery: string
): SearchResult {
  const query = rawQuery.trim()
  if (query.length < 2) {
    return { cards: [], guides: [] }
  }
  return {
    cards: filterCardsByQuery(cards, query),
    guides: filterGuidesByQuery(guides, query),
  }
}
