import type { CreditCard } from '@/types'

const PRODUCT_URL = 'https://gokiwi.in/rupay-credit-card/'
const REWARDS_URL = 'https://gokiwi.in/rewards-policy-v2/'
const CHECKED = '2026-12-27'

/**
 * Kept as DRAFT because underlying issuing-bank MITCs (YES Bank Klick, AU KOSMO,
 * PNB Kiwi, Axis KWIK) were unreachable/blocked during official verification.
 */
export const kiwiRupayCard: CreditCard = {
  id: 'kiwi-rupay',
  slug: 'kiwi-rupay',
  name: 'Kiwi RuPay Credit Card',
  bank: 'YES Bank / AU Bank / PNB / Axis Bank',
  categories: ['cashback', 'lifetime-free', 'beginner'],
  networks: ['RuPay'],
  cardImage: null,
  cardImageAlt: null,
  headlineBenefit: '1.5% UPI Scan & Pay • 0.5% Online (Draft — Pending Bank MITC)',
  summary:
    'Draft record held back from public pages because issuing-bank MITCs (YES Bank Klick, AU KOSMO, PNB Kiwi, Axis KWIK) could not be opened during verification.',
  joiningFee: {
    amountInr: null,
    gstPercent: null,
    gstTotalInr: null,
  },
  annualFee: {
    amountInr: null,
    gstPercent: null,
    gstTotalInr: null,
  },
  waivers: [],
  cashbackRules: [
    {
      label: 'UPI Scan & Pay (in multiples of ₹100)',
      ratePercent: 1.5,
      channel: 'upi',
      minTxnInr: 100,
      earnStepInr: 100,
      capType: 'percentOfCreditLimit',
      capValue: 1,
      capPeriod: 'calendarMonth',
      capNote: '6 Kiwis per ₹100 (1 Kiwi = ₹0.25). Max monthly cap: 1% of total credit limit.',
      effectiveFrom: '2025-06-01',
      calculatorBucket: 'upi',
      sourceUrl: REWARDS_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [],
  charges: [],
  eligibility: null,
  otherFacts: [],
  pros: [],
  cons: [],
  faqs: [],
  officialUrl: PRODUCT_URL,
  officialMitcUrl: null,
  affiliateUrl: '',
  officialSources: [
    { label: 'GoKiwi RuPay Card Page', url: PRODUCT_URL, checkedAt: CHECKED },
    { label: 'GoKiwi Rewards Policy v2', url: REWARDS_URL, effectiveDate: '2025-06-01', checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'UNVERIFIED',
  status: 'draft',
  seo: {
    title: 'Kiwi RuPay Credit Card (Draft)',
    description: 'Draft card record awaiting issuing bank MITC verification.',
  },
}
