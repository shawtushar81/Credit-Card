import type { GuidePillarSlug } from '@/types'

export interface GuidePillar {
  slug: GuidePillarSlug
  title: string
  shortTitle: string
  description: string
  seoTitle: string
  seoDescription: string
  /** Matches legacy `category` labels when `pillar` is omitted in older guide frontmatter */
  fallbackCategories: readonly string[]
}

export const GUIDE_PILLARS: readonly GuidePillar[] = [
  {
    slug: 'credit-card-reviews',
    title: 'Credit Card Reviews',
    shortTitle: 'Reviews',
    description:
      'In-depth breakdowns of individual card benefits, GST-inclusive fees, reward points, eligibility criteria, and real exclusions.',
    seoTitle: 'Credit Card Reviews & Breakdowns — Cashback Credit Card',
    seoDescription:
      'Read official-source-backed Indian credit card review guides covering fees with 18% GST, cashback caps, waivers, and MCC exclusions.',
    fallbackCategories: ['Credit Card Reviews'],
  },
  {
    slug: 'credit-card-comparisons',
    title: 'Credit Card Comparisons',
    shortTitle: 'Comparisons',
    description:
      'Head-to-head and category comparisons helping you weigh real net rupee return across competing Indian credit cards.',
    seoTitle: 'Credit Card Comparison Guides — Cashback Credit Card',
    seoDescription:
      'Side-by-side Indian credit card comparison guides covering cashback vs reward points, annual fee waivers, and category caps.',
    fallbackCategories: ['Credit Card Comparisons'],
  },
  {
    slug: 'credit-card-benefits',
    title: 'Credit Card Benefits',
    shortTitle: 'Benefits',
    description:
      'Practical explainers on cashback caps, MCC exclusions, reward point redemption values, lounge rules, and welcome benefits.',
    seoTitle: 'Credit Card Cashback, Caps & Benefits Guides — India',
    seoDescription:
      'Understand credit card cashback caps, MCC exclusions, base-spend multipliers, reward point conversions, and benefit rules in India.',
    fallbackCategories: ['Cashback Explained', 'Rewards and Benefits'],
  },
  {
    slug: 'credit-card-how-to',
    title: 'Application & How-To Guides',
    shortTitle: 'How-To Guides',
    description:
      'Step-by-step guides on billing cycles, bill payments, application tracking, limit management, and bank customer support.',
    seoTitle: 'Credit Card How-To Guides: Billing, Status & Support',
    seoDescription:
      'Clear step-by-step Indian credit card guides covering billing cycles, due dates, bill payments, application status, and support.',
    fallbackCategories: ['How-To Guides', 'Credit Card Basics'],
  },
  {
    slug: 'financial-education',
    title: 'Financial Education',
    shortTitle: 'Financial Ed',
    description:
      'Foundational guides on annual fees, 18% GST, interest rates, late payment charges, minimum due, and responsible card usage.',
    seoTitle: 'Credit Card Financial Education: Fees, GST & Charges',
    seoDescription:
      'Learn how Indian credit card fees, 18% GST, finance charges, late payment penalties, and credit utilisation work.',
    fallbackCategories: ['Fees and Charges', 'Credit Score and Eligibility', 'Credit Card Safety'],
  },
] as const

export function getGuidePillarBySlug(slug: string): GuidePillar | null {
  return GUIDE_PILLARS.find((p) => p.slug === slug) || null
}

export function resolveGuidePillarSlug(guide: { pillar?: string; category: string }): GuidePillarSlug {
  if (guide.pillar && GUIDE_PILLARS.some((p) => p.slug === guide.pillar)) {
    return guide.pillar as GuidePillarSlug
  }
  const byCategory = GUIDE_PILLARS.find((p) =>
    p.fallbackCategories.some((c) => c.toLowerCase() === guide.category.toLowerCase())
  )
  return byCategory ? byCategory.slug : 'credit-card-benefits'
}
