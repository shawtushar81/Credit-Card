import type { CreditCard } from '@/types'

const TNC_URL =
  'https://www.hdfc.bank.in/hindi/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/freedom-credit-card/freedom-tncs.pdf'
const FEES_URL = 'https://www.hdfc.bank.in/credit-cards/freedom-credit-card/fees-and-charges'
const CHECKED = '2027-01-01'

export const hdfcFreedomCard: CreditCard = {
  id: 'hdfc-freedom',
  slug: 'hdfc-freedom',
  name: 'HDFC Freedom Credit Card',
  bank: 'HDFC Bank',
  categories: ['cashback', 'beginner'],
  networks: ['Visa', 'Mastercard', 'RuPay'],
  cardImage: '/images/cards/hdfc-freedom.png',
  cardImageAlt: 'HDFC Freedom Credit Card visual',
  headlineBenefit: '10X CashPoints (~0.75% Effective) • 0.075% Base • Starter HDFC Card',
  summary:
    'Entry-level HDFC card earning 10 CashPoints per ₹200 on BigBasket, BookMyShow, OYO, Swiggy & Uber (capped at 2,500 pts/calendar month) and 1 CashPoint per ₹200 on other eligible spends. Because 1 CashPoint = ₹0.15 statement credit, effective returns are 0.75% (max ₹375/mo) and 0.075% base.',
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
      periodNote: 'Annual spend',
      note: 'Spend ₹50,000 in a year to waive the next year annual membership fee of ₹500 + GST.',
      sourceUrl: FEES_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  cashbackRules: [
    {
      label: '10X Partners (10 CashPoints / ₹200 → 0.75% @ ₹0.15/pt)',
      ratePercent: 0.75,
      channel: 'partner',
      merchants: 'BigBasket, BookMyShow, OYO, Swiggy & Uber',
      earnStepInr: 200,
      capType: 'fixedInr',
      capValue: 375,
      capPeriod: 'calendarMonth',
      capNote: 'Capped at 2,500 CashPoints/calendar month (₹375 at ₹0.15/pt).',
      effectiveFrom: '2026-05-15',
      calculatorBucket: 'swiggy',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Other Eligible Spends (1 CashPoint / ₹200 → 0.075%)',
      ratePercent: 0.075,
      channel: 'any',
      earnStepInr: 200,
      capType: 'none',
      capPeriod: 'calendarMonth',
      capNote: 'Overall cycle cap: 15,000 RP. Utilities (MCC 4900) and Telecom/Cable (4812, 4814, 4899) each capped at 2,000 RP/mo (p.1).',
      isBaseRate: true,
      effectiveFrom: '2026-05-15',
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'RuPay UPI Spends (1 RP / ₹200)',
      ratePercent: 0.075,
      channel: 'upi',
      earnStepInr: 200,
      capType: 'fixedInr',
      capValue: 75,
      capPeriod: 'calendarMonth',
      capNote: 'Capped at 500 reward points/calendar month (₹75 at ₹0.15/pt; p.1).',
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
  charges: [],
  eligibility: null,
  otherFacts: [
    {
      label: 'CashPoint Value & Redemption Floor',
      value: '1 CashPoint = ₹0.15 statement credit (p.2). Min 3,334 CashPoints (₹500) required to redeem, plus redemption fee (p.9).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel Surcharge Waiver',
      value: '1% waiver on fuel transactions starting at ₹400 (Freedom T&Cs p.7; see MITC for full limits).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    'Low ₹50,000 annual spend waives the ₹500 + GST (₹590) renewal fee.',
    'Simple entry-level HDFC Bank card across Visa, Mastercard, and RuPay variants.',
  ],
  cons: [
    'Major 10X trap: 10 CashPoints/₹200 × ₹0.15/pt equals only 0.75% effective return (capped at ₹375/month).',
    'Base rate on general spends is just 0.075% (1 pt per ₹200).',
    'Far weaker cashback value than dedicated cashback cards if you qualify for them.',
  ],
  faqs: [
    {
      question: 'What is 10X CashPoints actually worth on HDFC Freedom?',
      answer:
        'Per the official Freedom T&Cs (15 May 2026, pp.1–2), you earn 10 CashPoints per ₹200 spent on 5 partners, and 1 CashPoint = ₹0.15 statement credit — an effective 0.75% return capped at ₹375/month.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'How is the HDFC Freedom annual fee waived?',
      answer:
        'Spend ₹50,000 in a year to waive the next year renewal fee of ₹500 + 18% GST (₹590).',
      sourceUrl: FEES_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: FEES_URL,
  officialMitcUrl: TNC_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'HDFC Freedom T&Cs (15 May 2026, pp.1–4)', url: TNC_URL, effectiveDate: '2026-05-15', checkedAt: CHECKED },
    { label: 'HDFC Freedom Fees & Charges Page', url: FEES_URL, checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'HDFC Freedom Credit Card — Real 0.75% Return vs 10X Headline',
    description:
      'Verified HDFC Freedom May 2026 T&Cs: ₹500 + GST fee, ₹50k waiver, 10 CashPoints/₹200 (1 CP = ₹0.15 → 0.75% effective, max ₹375/mo), and 0.075% base.',
  },
}
