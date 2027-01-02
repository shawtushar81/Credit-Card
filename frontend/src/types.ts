export type CardStatus = 'draft' | 'published'
export type VerificationStatus = 'VERIFIED' | 'UNVERIFIED'
export type CardNetwork = 'Visa' | 'Mastercard' | 'RuPay' | 'Amex' | 'Diners'

export type CardCategorySlug =
  | 'cashback'
  | 'lifetime-free'
  | 'shopping'
  | 'travel'
  | 'fuel'
  | 'dining'
  | 'premium'
  | 'beginner'
  | 'upi'

export interface SourceRef {
  sourceUrl: string
  lastCheckedAt: string
}

export interface CardFee extends Partial<SourceRef> {
  amountInr: number | null
  gstPercent: number | null
  gstTotalInr?: number | null
}

export interface CardWaiver extends SourceRef {
  appliesTo: 'joining' | 'renewal'
  spendInr: number | null
  periodDays: number | null
  periodNote?: string | null
  excludedSpends?: string | null
  note?: string | null
}

export type CashbackChannel = 'online' | 'offline' | 'upi' | 'app' | 'partner' | 'any'
export type CapType = 'none' | 'fixedInr' | 'multipleOfBaseCashback' | 'percentOfCreditLimit'
export type CapPeriod = 'statement' | 'calendarMonth' | 'year'

export interface CardCashbackRule extends SourceRef {
  label: string
  ratePercent: number | null
  channel: CashbackChannel
  merchants?: string | null
  mccCodes?: string | null
  condition?: string | null
  minTxnInr?: number | null
  earnStepInr?: number | null
  capType: CapType
  capValue?: number | null
  capNote?: string | null
  capPeriod?: CapPeriod | null
  isBaseRate?: boolean
  effectiveFrom?: string | null
  calculatorBucket?: 'online' | 'offline' | 'upi' | 'swiggy' | 'airtel' | 'utilities' | 'amazon' | 'partnerFood' | null
}

export interface CardExclusion extends SourceRef {
  label: string
  mccCodes?: string[]
  effectiveFrom?: string | null
  note?: string | null
}

export interface CardCharge extends SourceRef {
  label: string
  ratePercent?: number | null
  flatInr?: number | null
  thresholdInr?: number | null
  gstPercent?: number | null
  note?: string | null
}

export interface CardEligibility extends Partial<SourceRef> {
  minAge?: number | null
  maxAge?: number | null
  minMonthlyIncomeInr?: number | null
  inviteOnly?: boolean | null
  notes?: string | null
}

export interface CardOtherFact extends SourceRef {
  label: string
  value: string
}

export interface CardFaq {
  question: string
  answer: string
  sourceUrl: string
  lastCheckedAt: string
}

export interface OfficialSourceLink {
  label: string
  url: string
  effectiveDate?: string | null
  checkedAt: string
}

export interface CreditCard {
  id: string
  slug: string
  name: string
  bank: string
  categories: CardCategorySlug[]
  networks: CardNetwork[]
  /** Optional licensed card image URL (leave empty to show neutral placeholder). Never use bank logos. */
  cardImage?: string | null
  cardImageAlt?: string | null
  cardImageLicenseNote?: string | null
  headlineBenefit: string
  summary: string
  joiningFee: CardFee
  annualFee: CardFee
  waivers: CardWaiver[]
  cashbackRules: CardCashbackRule[]
  exclusions: CardExclusion[]
  charges: CardCharge[]
  eligibility: CardEligibility | null
  otherFacts: CardOtherFact[]
  pros: string[]
  cons: string[]
  faqs: CardFaq[]
  officialUrl: string
  officialMitcUrl?: string | null
  /** Manually managed affiliate application URL. Leave empty when no affiliate link is active. */
  affiliateUrl: string
  officialSources: OfficialSourceLink[]
  lastVerifiedAt: string
  verificationStatus: VerificationStatus
  status: CardStatus
  seo: {
    title: string
    description: string
  }
}

export type GuideStatus = 'draft' | 'published'

export type GuidePillarSlug =
  | 'credit-card-reviews'
  | 'credit-card-comparisons'
  | 'credit-card-benefits'
  | 'credit-card-how-to'
  | 'financial-education'

export interface GuideFaqItem {
  question: string
  answer: string
}

export interface GuideSource {
  label: string
  url: string
}

export interface GuideFrontmatter {
  title: string
  slug: string
  description: string
  category: string
  pillar?: GuidePillarSlug
  primaryKeyword?: string
  secondaryKeywords?: string[]
  searchIntent?: 'informational' | 'commercial' | 'navigational' | 'transactional'
  quickAnswer?: string
  publishedAt: string
  updatedAt: string
  lastVerifiedAt: string
  author: string
  coverImage?: string
  coverImageAlt?: string
  featured?: boolean
  popular?: boolean
  tags?: string[]
  seoTitle?: string
  seoDescription?: string
  status: GuideStatus
  officialSources: GuideSource[]
  faqs?: GuideFaqItem[]
  relatedCardSlugs?: string[]
  relatedGuideSlugs?: string[]
}

export interface GuideTocItem {
  id: string
  text: string
  level: 2 | 3
}

export interface Guide extends GuideFrontmatter {
  readingTimeMinutes: number
  body: string
  toc: GuideTocItem[]
}

export interface CardOffer {
  id: string
  title: string
  bank: string
  eligibleCardSlugs: string[]
  summary: string
  details: string
  startsAt: string
  expiresAt: string
  officialSourceUrl: string
  terms: string[]
  lastVerifiedAt: string
  status: 'draft' | 'published'
}
