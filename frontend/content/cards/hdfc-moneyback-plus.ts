import type { CreditCard } from '@/types'

const TNC_URL =
  'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/moneyback-plus-credit-card/pdf/MBPlus-TnCs.pdf'
const FAQ_URL =
  'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/moneyback-plus-credit-card/pdf/faqs.pdf'
const FEES_URL = 'https://www.hdfc.bank.in/credit-cards/moneyback-plus-credit-card/fees-and-charges'
const CHECKED = '2027-01-01'

export const hdfcMoneybackPlusCard: CreditCard = {
  id: 'hdfc-moneyback-plus',
  slug: 'hdfc-moneyback-plus',
  name: 'HDFC MoneyBack+ Credit Card',
  bank: 'HDFC Bank',
  categories: ['cashback', 'shopping', 'beginner'],
  networks: ['Visa', 'Mastercard', 'RuPay'],
  cardImage: '/images/cards/hdfc-moneyback-plus.png',
  cardImageAlt: 'HDFC MoneyBack+ Credit Card visual',
  headlineBenefit: '10X CashPoints (~2.5% Effective) on 5 Partners • 0.25% Base • ₹500 Qtrly Voucher',
  summary:
    'Per the official May 2026 T&Cs, earns 20 CashPoints per ₹200 (10X) on Amazon, BigBasket, Flipkart, Reliance Smart SuperStore & Swiggy (capped at 2,500 pts/calendar month) and 2 CashPoints per ₹200 on other eligible spends. Since 1 CashPoint = up to ₹0.25 statement credit, effective rates are 2.5% (max ₹625/mo) and 0.25% base.',
  joiningFee: {
    amountInr: 500,
    gstPercent: 18,
    gstTotalInr: 590,
    sourceUrl: FEES_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 500,
    gstPercent: 18,
    gstTotalInr: 590,
    sourceUrl: FEES_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [
    {
      appliesTo: 'renewal',
      spendInr: 50000,
      periodDays: 365,
      periodNote: '12 months',
      note: 'Spend ₹50,000 in 12 months to waive renewal fee for next year (FAQ PDF p.5).',
      sourceUrl: FAQ_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  cashbackRules: [
    {
      label: '10X Partners (20 CashPoints / ₹200 → 2.5% @ ₹0.25/pt)',
      ratePercent: 2.5,
      channel: 'online',
      merchants: 'Amazon, BigBasket, Flipkart, Reliance Smart SuperStore & Swiggy',
      earnStepInr: 200,
      capType: 'fixedInr',
      capValue: 625,
      capPeriod: 'calendarMonth',
      capNote: 'Capped at 2,500 CashPoints/calendar month (up to ₹625 at ₹0.25/pt). Older FAQ still lists ₹150 base; May 2026 T&Cs state ₹200.',
      effectiveFrom: '2026-05-15',
      calculatorBucket: 'online',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Other Eligible Spends (2 CashPoints / ₹200 → 0.25%)',
      ratePercent: 0.25,
      channel: 'any',
      earnStepInr: 200,
      capType: 'none',
      capPeriod: 'calendarMonth',
      capNote: 'Overall cycle cap: 15,000 reward points (p.1).',
      isBaseRate: true,
      effectiveFrom: '2026-05-15',
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'RuPay UPI Spends (2 RP / ₹200)',
      ratePercent: 0.25,
      channel: 'upi',
      earnStepInr: 200,
      capType: 'fixedInr',
      capValue: 125,
      capPeriod: 'calendarMonth',
      capNote: 'Capped at 500 reward points/calendar month (up to ₹125 at ₹0.25/pt; p.1).',
      effectiveFrom: '2026-05-15',
      calculatorBucket: 'upi',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    { label: 'Fuel Spends', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Rent Payments & Government Transactions', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Wallet Loads / Gift or Prepaid Cards / Vouchers (MCC 6540)', effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Education via Third-Party Apps', mccCodes: ['8211', '8220', '8241', '8244', '8249', '8299'], effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Easy EMI / Smart EMI / Dial an EMI', effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Cash Advances, Card Fees & Outstanding Balances', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
  ],
  charges: [
    {
      label: 'Utility Spend Fee (> ₹50,000/txn)',
      ratePercent: 1,
      thresholdInr: 50000,
      gstPercent: null,
      note: '1% fee on entire utility transaction if above ₹50,000 (T&Cs p.6).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  eligibility: null,
  otherFacts: [
    {
      label: 'CashPoint Redemption Value & Floor',
      value: '1 CashPoint = up to ₹0.25 statement credit. Min 2,000 CashPoints (₹500) required for cashback redemption (FAQ p.2).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Quarterly Milestone Voucher',
      value: '₹500 gift voucher on ₹50,000 spend per calendar quarter (FAQ p.1).',
      sourceUrl: FAQ_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel Surcharge Waiver',
      value: '1% waiver on ₹400–₹5,000 transactions; max ₹250 per statement cycle (T&Cs p.5).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    'Low ₹50,000 annual spend waives the ₹500 + GST (₹590) renewal fee.',
    '₹500 quarterly gift voucher at ₹50,000 quarterly spend adds real milestone value.',
    'RuPay variant earns 2 RP/₹200 on eligible UPI spends (capped at 500 RP/month).',
  ],
  cons: [
    'Not 10% cashback: 10X CashPoints (20 pts/₹200 × ₹0.25/pt) equals 2.5% effective (capped at ₹625/month).',
    'Base rate is just 0.25% (2 pts/₹200).',
    'Minimum 2,000 CashPoints (₹500) required before statement credit redemption.',
  ],
  faqs: [
    {
      question: 'Is HDFC MoneyBack+ really 10% cashback?',
      answer:
        'No. Per the official T&Cs published 15 May 2026 (pp.1–2), 10X CashPoints means 20 CashPoints per ₹200 spent, and 1 CashPoint is worth up to ₹0.25 — an effective 2.5% return capped at 2,500 pts (₹625)/month.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'Does MoneyBack+ earn points per ₹150 or ₹200?',
      answer:
        'The newer official T&C PDF (published 15 May 2026) specifies ₹200. An older FAQ PDF still displays ₹150; we follow the latest T&Cs.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: FEES_URL,
  officialMitcUrl: TNC_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'HDFC MoneyBack+ T&Cs (Published 15 May 2026, pp.1–7)', url: TNC_URL, effectiveDate: '2026-05-15', checkedAt: CHECKED },
    { label: 'HDFC MoneyBack+ FAQ PDF (pp.1–5)', url: FAQ_URL, checkedAt: CHECKED },
    { label: 'HDFC MoneyBack+ Fees & Charges Page', url: FEES_URL, checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'HDFC MoneyBack+ Credit Card — Real CashPoint Value (2.5%, Not 10%)',
    description:
      'Verified HDFC MoneyBack+ May 2026 T&Cs: ₹500 + GST fee, ₹50k waiver, 20 pts/₹200 (1 CP = ₹0.25 → 2.5% effective, max ₹625/mo), and ₹500 qtrly voucher.',
  },
}
