import type { CreditCard } from '@/types'

const MITC_URL = 'https://www.axis.bank.in/docs/default-source/default-document-library/mitc-credit-cards.pdf'
const TNC_URL =
  'https://www.axis.bank.in/docs/default-source/default-document-library/axis-bank-ace-credit-card-tncs.pdf?sfvrsn=a3effc42_6'
const REVISION_URL =
  'https://www.axis.bank.in/docs/default-source/default-document-library/credit-cards/terms-and-conditions-axis-bank-ace-credit-card.pdf?sfvrsn=1109dfe1_2'
const CHECKED = '2027-01-01'

export const axisAceCard: CreditCard = {
  id: 'axis-ace',
  slug: 'axis-ace',
  name: 'Axis Bank ACE Credit Card',
  bank: 'Axis Bank',
  categories: ['cashback', 'dining'],
  networks: ['Visa'],
  cardImage: '/images/cards/axis-ace.png',
  cardImageAlt: 'Axis Bank ACE Credit Card visual',
  headlineBenefit: '5% GPay Bills (Android) • 4% Swiggy/Zomato/Ola • 1.5% Unlimited Base',
  summary:
    'Earns 5% on utility/DTH/mobile bills via Google Pay (Android-only) and 4% on Swiggy, Zomato & Ola — sharing a combined ₹500/statement cycle cap — plus unlimited 1.5% on other eligible spends. Joining fee waived on ₹10,000 in 45 days; renewal waived at ₹2,00,000/yr.',
  joiningFee: {
    amountInr: 499,
    gstPercent: 18,
    gstTotalInr: 588.82,
    sourceUrl: MITC_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 499,
    gstPercent: 18,
    gstTotalInr: 588.82,
    sourceUrl: MITC_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [
    {
      appliesTo: 'joining',
      spendInr: 10000,
      periodDays: 45,
      periodNote: 'First 45 days of card set-up',
      note: 'Joining fee waived on spends of ₹10,000 within 45 days of card set-up (MITC p.3).',
      sourceUrl: MITC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      appliesTo: 'renewal',
      spendInr: 200000,
      periodDays: 365,
      periodNote: 'Preceding card anniversary year',
      excludedSpends: 'Rent and wallet load (w.e.f. 20 Jun 2025)',
      note: 'Renewal fee waived on spends of ₹2,00,000 in the preceding card anniversary year.',
      sourceUrl: MITC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  cashbackRules: [
    {
      label: 'Utility Bills, DTH & Mobile Recharge (Google Pay Android)',
      ratePercent: 5,
      channel: 'app',
      merchants: 'Google Pay (Android users only)',
      capType: 'fixedInr',
      capValue: 500,
      capPeriod: 'statement',
      capNote: 'Combined ₹500/statement cycle cap shared across 5% GPay bills and 4% Swiggy/Zomato/Ola (w.e.f. 15 Jun 2023).',
      effectiveFrom: '2023-06-15',
      calculatorBucket: 'utilities',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Swiggy, Zomato & Ola',
      ratePercent: 4,
      channel: 'partner',
      merchants: 'Swiggy, Zomato, Ola',
      capType: 'fixedInr',
      capValue: 500,
      capPeriod: 'statement',
      capNote: 'Shares the ₹500/statement cycle combined accelerated cap with 5% Google Pay utilities.',
      effectiveFrom: '2023-06-15',
      calculatorBucket: 'swiggy',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'All Other Eligible Retail Spends',
      ratePercent: 1.5,
      channel: 'any',
      capType: 'none',
      capPeriod: 'statement',
      capNote: 'Unlimited 1.5% base cashback; standard rounding per transaction (e.g. ₹17.25 → ₹17, ₹18.75 → ₹19).',
      isBaseRate: true,
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    { label: 'Utility & Telecom Outside Google Pay', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Education', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Rent Payments', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Wallet Loads', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Government Services', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Insurance', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Gold & Jewellery', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Fuel', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'Financial Institutions, Cash Advances & Repayments', effectiveFrom: '2025-06-20', sourceUrl: REVISION_URL, lastCheckedAt: CHECKED },
    { label: 'EMI Transactions & Post-Facto EMI Conversions', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
  ],
  charges: [
    {
      label: 'Foreign Currency Markup',
      ratePercent: 3.5,
      gstPercent: 18,
      note: '3.5% + 18% GST on international transactions (Axis Bank MITC pp.20–21).',
      sourceUrl: MITC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Finance Charges (APR)',
      ratePercent: 3.75,
      gstPercent: 18,
      note: '3.75% per month (55.55% p.a.) per Axis Bank MITC pp.13–14.',
      sourceUrl: MITC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  eligibility: null,
  otherFacts: [
    {
      label: 'Platform Restriction',
      value: '5% utility cashback applies ONLY when paid on Google Pay using an Android device.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Spend-Based Fee Waiver Exclusions',
      value: 'Rent and wallet load transactions are excluded from the ₹2,00,000 renewal waiver calculation (w.e.f. 20 Jun 2025).',
      sourceUrl: REVISION_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    'Unlimited 1.5% base cashback on eligible offline and general online spends (higher than standard 1% cards).',
    'Easy joining fee waiver (₹10,000 spend within first 45 days).',
    '5% on utility/DTH/mobile bills via Google Pay Android + 4% on Swiggy, Zomato, and Ola.',
  ],
  cons: [
    '5% and 4% accelerated categories share a combined ₹500/statement cycle cap.',
    '5% Google Pay utility benefit is Android-only; utility payments outside Google Pay earn 0%.',
    'Rent and wallet loads are excluded from both cashback and the ₹2,00,000 renewal waiver.',
  ],
  faqs: [
    {
      question: 'Does Axis Bank ACE earn 5% on Google Pay iOS?',
      answer:
        'No. Per the official Axis Bank ACE Cashback T&Cs (p.1), the 5% utility/recharge cashback is valid only on Google Pay for Android users.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'What is the cashback cap on Axis Bank ACE?',
      answer:
        'The 5% Google Pay utility and 4% Swiggy/Zomato/Ola categories share a combined cap of ₹500 per statement cycle (w.e.f. 15 Jun 2023). The 1.5% base rate is uncapped.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: TNC_URL,
  officialMitcUrl: MITC_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'Axis Bank Credit Cards MITC (p.3)', url: MITC_URL, checkedAt: CHECKED },
    { label: 'Axis Bank ACE Cashback T&Cs (pp.1–3)', url: TNC_URL, effectiveDate: '2023-06-15', checkedAt: CHECKED },
    { label: 'Axis Bank ACE Exclusion Revision Notice (20 Jun 2025)', url: REVISION_URL, effectiveDate: '2025-06-20', checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'Axis Bank ACE Credit Card — Fees, 5% GPay Cap & 1.5% Base Rate',
    description:
      'Verified Axis Bank ACE fees (₹499 + GST = ₹588.82), ₹10k/45d joining waiver, ₹2L renewal waiver, ₹500 combined 5%/4% cap, and unlimited 1.5% base rate.',
  },
}
