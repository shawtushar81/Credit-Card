import type { CreditCard } from '@/types'

const PRODUCT_URL = 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card'
const MITC_URL =
  'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/mitc-cc-gk-t.pdf'
const TNC_URL =
  'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/tc-for-amazon-pay-credit-card.pdf'
const CHECKED = '2026-12-27'

export const amazonPayIciciCard: CreditCard = {
  id: 'amazon-pay-icici',
  slug: 'amazon-pay-icici',
  name: 'Amazon Pay ICICI Bank Credit Card',
  bank: 'ICICI Bank',
  categories: ['lifetime-free', 'cashback', 'shopping', 'beginner'],
  networks: ['Visa'],
  cardImage: '/images/cards/amazon-pay-icici.png',
  cardImageAlt: 'Amazon Pay ICICI Bank Credit Card visual',
  headlineBenefit: '5% Amazon (Prime) • 3% Non-Prime • 2% Partners • 1% Others (Uncapped)',
  summary:
    'Lifetime free card (₹0 joining and ₹0 annual fee) offering uncapped cashback as Amazon Pay balance: 5% on Amazon.in for Prime members, 3% for non-Prime, 2% across 100+ Amazon Pay partner merchants, and 1% on other eligible spends. Forex markup is 1.99% + 18% GST.',
  joiningFee: {
    amountInr: 0,
    gstPercent: 0,
    gstTotalInr: 0,
    sourceUrl: MITC_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 0,
    gstPercent: 0,
    gstTotalInr: 0,
    sourceUrl: MITC_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [],
  cashbackRules: [
    {
      label: 'Amazon.in (Prime Members)',
      ratePercent: 5,
      channel: 'online',
      merchants: 'Amazon.in',
      condition: 'Active Amazon Prime membership required',
      capType: 'none',
      capNote: 'Uncapped; credited as Amazon Pay balance.',
      calculatorBucket: 'amazon',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Amazon.in (Non-Prime Members)',
      ratePercent: 3,
      channel: 'online',
      merchants: 'Amazon.in',
      condition: 'Non-Prime Amazon accounts',
      capType: 'none',
      capNote: 'Uncapped; credited as Amazon Pay balance.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Amazon Pay Partner Merchants (100+)',
      ratePercent: 2,
      channel: 'partner',
      merchants: 'Login & Pay with Amazon merchants and physical gift cards',
      capType: 'none',
      capNote: 'Uncapped; credited as Amazon Pay balance.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Other Eligible Non-Amazon Spends',
      ratePercent: 1,
      channel: 'any',
      capType: 'none',
      capNote: 'Uncapped; credited as Amazon Pay balance.',
      isBaseRate: true,
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    { label: 'Education Spends', effectiveFrom: '2025-10-11', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'International Transactions (0% Rewards)', effectiveFrom: '2025-10-11', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Utility Transactions Outside Amazon', effectiveFrom: '2025-10-11', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Rent Payments', effectiveFrom: '2024-06-18', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Fuel', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Gold / Silver / Precious Metals & Gold Coins on Amazon Pay', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Tax Payments', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'EMI / No-Cost EMI Transactions', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Cash Advances & Card Fees', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
  ],
  charges: [
    {
      label: 'Foreign Currency Markup',
      ratePercent: 1.99,
      gstPercent: 18,
      note: '1.99% + 18% GST on international spends. International transactions earn 0% rewards w.e.f. 11 Oct 2025.',
      sourceUrl: PRODUCT_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  eligibility: {
    minAge: 18,
    maxAge: null,
    minMonthlyIncomeInr: 30000,
    inviteOnly: true,
    notes: 'Indian citizen; invite-only program via Amazon App. Minimum monthly income ₹30,000 (salaried or self-employed).',
    sourceUrl: PRODUCT_URL,
    lastCheckedAt: CHECKED,
  },
  otherFacts: [
    {
      label: 'Cashback Redemption Format',
      value: 'Credited as Amazon Pay balance (not direct bank statement credit).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Airport Lounge Access',
      value: 'Not included — Amazon Pay ICICI Bank Credit Card does not carry complimentary domestic or international airport lounge access.',
      sourceUrl: PRODUCT_URL,
      lastCheckedAt: '2027-01-02',
    },
  ],
  pros: [
    '₹0 joining and ₹0 annual fee (lifetime free).',
    'Uncapped cashback across 5% Prime, 3% non-Prime, 2% partner, and 1% base tiers.',
    'Lower 1.99% (+ 18% GST) forex markup compared to standard ~3.5% cards.',
  ],
  cons: [
    'Rewards are credited as Amazon Pay balance rather than statement cash.',
    'No complimentary domestic or international airport lounge access.',
    'Invite-only application via the Amazon app.',
    'International, education, and outside-Amazon utility spends earn 0% rewards (w.e.f. 11 Oct 2025).',
  ],
  faqs: [
    {
      question: 'Is Amazon Pay ICICI Credit Card truly lifetime free?',
      answer:
        'Yes. Per ICICI Bank MITC (Section 1, checked 2026-12-27), both the joining fee and annual renewal fee are NIL (₹0).',
      sourceUrl: MITC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'Does Amazon Pay ICICI Credit Card offer airport lounge access?',
      answer:
        'No. Amazon Pay ICICI Bank Credit Card does not include complimentary domestic or international airport lounge access under ICICI Bank\'s card features and lounge access terms (checked 2027-01-02). It is structured as a lifetime-free cashback card rather than a travel/lounge card.',
      sourceUrl: PRODUCT_URL,
      lastCheckedAt: '2027-01-02',
    },
    {
      question: 'Do international spends earn cashback?',
      answer:
        'No. Effective 11 Oct 2025, international transactions earn 0% rewards, although the forex markup is 1.99% + 18% GST.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: PRODUCT_URL,
  officialMitcUrl: MITC_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'ICICI Bank Amazon Pay Product Page', url: PRODUCT_URL, checkedAt: CHECKED },
    { label: 'ICICI Bank Credit Card MITC', url: MITC_URL, effectiveDate: '2026-07-10', checkedAt: CHECKED },
    { label: 'Amazon Pay ICICI Card T&Cs', url: TNC_URL, effectiveDate: '2026-10-12', checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'Amazon Pay ICICI Credit Card — Lifetime Free, 5% Cashback & Exclusions',
    description:
      'Verified Amazon Pay ICICI Bank Credit Card: ₹0 joining/annual fee, uncapped 5%/3%/2%/1% Amazon Pay cashback, 1.99% forex markup, and exclusions.',
  },
}
