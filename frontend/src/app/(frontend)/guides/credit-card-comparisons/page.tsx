import type { Metadata } from 'next'
import { PillarHubView } from '@/components/guides/PillarHubView'
import { getGuidePillarBySlug } from '@/data/guidePillars'
import { getPublishedGuidesByPillar, toGuideSummary } from '@/lib/content'
import { buildPageMetadata } from '@/lib/seo'

const PILLAR = getGuidePillarBySlug('credit-card-comparisons')!

export function generateMetadata(): Metadata {
  const count = getPublishedGuidesByPillar(PILLAR.slug).length
  return {
    ...buildPageMetadata({
      title: PILLAR.seoTitle,
      description: PILLAR.seoDescription,
      path: `/guides/${PILLAR.slug}`,
    }),
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
  }
}

export default function CreditCardComparisonsPillarPage() {
  const guides = getPublishedGuidesByPillar(PILLAR.slug).map(toGuideSummary)
  return <PillarHubView pillar={PILLAR} guides={guides} />
}
