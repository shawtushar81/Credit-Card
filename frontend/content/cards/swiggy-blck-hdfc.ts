import type { CreditCard } from '@/types'

const KFS_URL = 'https://media-assets.swiggy.com/portal/static-assets/others/key_fact_statement.pdf'
const TNC_URL =
  'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/swiggy-blck-hdfc-bank-credit-card/pdf/combined-tncs-ornge-and-blck-15102026.pdf'
const CHECKED = '2026-12-27'

export const swiggyBlckHdfcCard: CreditCard = {
  id: 'swiggy-blck-hdfc',
  slug: 'swiggy-blck-hdfc',
  name: 'Swiggy BLCK HDFC Bank Credit Card',
  bank: 'HDFC Bank',
  categories: ['cashback', 'dining', 'shopping'],
  networks: ['Mastercard'],
  cardImage: '/images/cards/swiggy-blck-hdfc.png',
  cardImageAlt: 'Swiggy BLCK HDFC Bank Credit Card visual',
  headlineBenefit: '10% Swiggy • 5% Select Online • 1% Others (Separate Cycle Caps)',
  summary:
    'Co-branded HDFC Bank card offering 10% cashback on Swiggy Food, Instamart & Dineout (min ₹249), 5% on select online MCCs/brands (min ₹100), and 1% on other eligible spends (min ₹100). Joining fee is waived on ₹75,000 spend in 90 days; no ₹2,00,000 renewal waiver applies to BLCK.',
  joiningFee: {
    amountInr: 1000,
    gstPercent: 18,
    gstTotalInr: 1180,
    sourceUrl: KFS_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 1000,
    gstPercent: 18,
    gstTotalInr: 1180,
    sourceUrl: TNC_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [
    {
      appliesTo: 'joining',
      spendInr: 75000,
      periodDays: 90,
      periodNote: 'First 90 days (Year 1 only)',
      note: 'Joining fee waived on ₹75,000 spend in the first 90 days. No ₹2,00,000 renewal fee waiver applies to BLCK (Ornge variant carries a ₹1,50,000 renewal waiver).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  cashbackRules: [
    {
      label: 'Swiggy Food, Instamart & Dineout',
      ratePercent: 10,
      channel: 'app',
      merchants: 'Swiggy Food, Instamart, Dineout',
      minTxnInr: 249,
      capType: 'fixedInr',
      capValue: 1500,
      capPeriod: 'statement',
      capNote: 'Max ₹1,500 per billing cycle.',
      calculatorBucket: 'swiggy',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Select Online MCCs / Brands',
      ratePercent: 5,
      channel: 'online',
      minTxnInr: 100,
      capType: 'fixedInr',
      capValue: 1500,
      capPeriod: 'statement',
      capNote: 'Max ₹1,500 per billing cycle.',
      calculatorBucket: 'online',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Other Eligible Spends',
      ratePercent: 1,
      channel: 'any',
      minTxnInr: 100,
      capType: 'fixedInr',
      capValue: 1000,
      capPeriod: 'statement',
      capNote: 'Max ₹1,000 per billing cycle.',
      isBaseRate: true,
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    {
      label: 'Swiggy Money Wallet & Swiggy Liquor',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Prepaid / Gift Cards / Wallet Loads',
      mccCodes: ['6540', '5947'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Rent Payments',
      mccCodes: ['6513'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Government Transactions',
      mccCodes: ['9211–9950'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Digital Gaming',
      mccCodes: ['5816'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Education',
      mccCodes: ['8211–8299'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel',
      mccCodes: ['5172–5983'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Jewelry',
      mccCodes: ['5094', '5944'],
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'SmartPay, SmartBuy, All EMIs, Cash Advances & Forex/Fees',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  charges: [],
  // Age 21–65 was not confirmed in the official KFS or T&C PDF, so age fields stay null.
  eligibility: {
    minAge: null,
    maxAge: null,
    minMonthlyIncomeInr: null,
    notes: 'Subject to HDFC Bank income, credit profile, and location criteria.',
    sourceUrl: TNC_URL,
    lastCheckedAt: CHECKED,
  },
  otherFacts: [
    {
      label: 'Renewal Fee Waiver Difference (BLCK vs Ornge)',
      value: 'BLCK has no ₹2,00,000 renewal fee waiver in the 15 Oct 2026 combined T&Cs (Ornge has a ₹1,50,000 renewal waiver).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    '10% cashback on eligible Swiggy Food, Instamart, and Dineout orders (min ₹249, up to ₹1,500/cycle).',
    'Separate ₹1,500/cycle cap for 5% select online spends and ₹1,000/cycle for 1% other spends.',
    'Joining fee waived on ₹75,000 spend within the first 90 days.',
  ],
  cons: [
    'No annual renewal fee waiver documented for BLCK variant (₹1,000 + 18% GST = ₹1,180 from Year 2 onwards).',
    'Minimum transaction threshold of ₹249 for Swiggy 10% and ₹100 for 5% / 1% tiers.',
    'SmartPay, SmartBuy, wallet loads, Swiggy Liquor, and EMIs are excluded.',
  ],
  faqs: [
    {
      question: 'Does Swiggy BLCK HDFC have a renewal fee waiver?',
      answer:
        'Per the 15 Oct 2026 combined T&Cs (Section 3.1), BLCK offers a Year-1 joining fee waiver on ₹75,000 spend in 90 days, with no ₹2,00,000 renewal waiver for BLCK.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: TNC_URL,
  officialMitcUrl: KFS_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'Swiggy HDFC Key Fact Statement', url: KFS_URL, effectiveDate: '2026-10-15', checkedAt: CHECKED },
    { label: 'HDFC Combined T&Cs (Ornge & BLCK, 15 Oct 2026)', url: TNC_URL, effectiveDate: '2026-10-15', checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'Swiggy BLCK HDFC Credit Card — Fees, Caps & Official Terms | Cashback Credit Card',
    description:
      'Verified Swiggy BLCK HDFC fees (₹1,000 + 18% GST), 10% Swiggy / 5% online / 1% other billing-cycle caps, ₹75,000 joining waiver, and exclusions.',
  },
}
