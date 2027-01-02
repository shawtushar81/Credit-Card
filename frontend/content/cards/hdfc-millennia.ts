import type { CreditCard } from '@/types'

const TNC_URL =
  'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/millennia-credit-card/pdf/millennia-tnc-20th-jul26.pdf'
const FEES_URL = 'https://www.hdfc.bank.in/credit-cards/millennia-credit-card/fees-and-charges'
const CHECKED = '2027-01-01'

export const hdfcMillenniaCard: CreditCard = {
  id: 'hdfc-millennia',
  slug: 'hdfc-millennia',
  name: 'HDFC Millennia Credit Card',
  bank: 'HDFC Bank',
  categories: ['cashback', 'shopping'],
  networks: ['Visa', 'Mastercard', 'Diners'],
  cardImage: '/images/cards/hdfc-millennia.png',
  cardImageAlt: 'HDFC Millennia Credit Card visual',
  headlineBenefit: '5% on 10 Online Merchants • 1% Others (₹1,000/mo Cap Each • 1 CP = ₹1)',
  summary:
    'Earns 5% CashPoints on 10 online merchants (Amazon, BookMyShow, Cult.fit, Flipkart, Myntra, Sony LIV, Swiggy, Tata CLiQ, Uber & Zomato) and 1% on other eligible spends, each capped at 1,000 CashPoints per calendar month. 1 CashPoint = ₹1 statement credit, but a ₹50 redemption fee applies w.e.f. 1 Aug 2024.',
  joiningFee: {
    amountInr: 1000,
    gstPercent: 18,
    gstTotalInr: 1180,
    sourceUrl: FEES_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 1000,
    gstPercent: 18,
    gstTotalInr: 1180,
    sourceUrl: FEES_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [
    {
      appliesTo: 'renewal',
      spendInr: 100000,
      periodDays: 365,
      periodNote: 'Year before renewal date',
      note: 'Renewal fee waived on spending ₹1,00,000 or more in a year before renewal date.',
      sourceUrl: FEES_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  cashbackRules: [
    {
      label: '10 Online Merchants (Non-EMI)',
      ratePercent: 5,
      channel: 'online',
      merchants: 'Amazon, BookMyShow, Cult.fit, Flipkart, Myntra, Sony LIV, Swiggy, Tata CLiQ, Uber & Zomato',
      capType: 'fixedInr',
      capValue: 1000,
      capPeriod: 'calendarMonth',
      capNote: 'Max 1,000 CashPoints per calendar month (1 CashPoint = ₹1 statement credit).',
      calculatorBucket: 'online',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Other Eligible Spends',
      ratePercent: 1,
      channel: 'any',
      capType: 'fixedInr',
      capValue: 1000,
      capPeriod: 'calendarMonth',
      capNote: 'Max 1,000 CashPoints per calendar month. SmartPay & gift/voucher spends count here (wallet loads excluded).',
      isBaseRate: true,
      calculatorBucket: 'offline',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    { label: 'Fuel Spends', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Rent Payments', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Government Transactions', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Wallet Loading (MCC 6540)', effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Education via Third-Party Apps', mccCodes: ['8211', '8220', '8241', '8244', '8249', '8299'], effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'All EMI Transactions (incl. Smart EMI / Dial an EMI)', effectiveFrom: '2024-09-01', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
    { label: 'Cash Advances, Outstanding Balances & Card Fees', sourceUrl: TNC_URL, lastCheckedAt: CHECKED },
  ],
  charges: [
    {
      label: 'CashPoints Statement Credit Redemption Fee',
      flatInr: 50,
      gstPercent: null,
      note: 'Effective 1 August 2024, ₹50 redemption fee per cashback statement credit request (p.6). Catalogue redemption charges ₹99 + taxes.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel Spend Fee (> ₹15,000/txn)',
      ratePercent: 1,
      thresholdInr: 15000,
      gstPercent: null,
      note: '1% fee on entire fuel transaction if above ₹15,000 (w.e.f. 1 Aug 2024, p.5).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Utility Spend Fee (> ₹50,000/txn)',
      ratePercent: 1,
      thresholdInr: 50000,
      gstPercent: null,
      note: '1% fee on entire utility transaction if above ₹50,000 (w.e.f. 1 Aug 2024, p.5).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  eligibility: null,
  otherFacts: [
    {
      label: 'CashPoint Redemption & Expiry',
      value: '1 CashPoint = ₹1 statement credit (min 500 pts, max 3,000 pts/month); expires after 2 years; ₹50 (+ 18% GST = ₹59) fee per cashback redemption (p.6).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Quarterly Milestone Voucher',
      value: '₹1,000 gift voucher on ₹1,00,000 spend in a calendar quarter (claim via gyftr.com/hdfcbankmillennia/ within 120 days; pp.3–4).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Domestic Airport Lounge Access',
      value: 'Discontinued effective 1 December 2023 (T&Cs pp.1, 4).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel Surcharge Waiver',
      value: '1% waiver on ₹400–₹5,000 transactions; max ₹250 per statement cycle.',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    '5% CashPoints across 10 everyday online merchants (Amazon, Flipkart, Swiggy, Zomato, Myntra, Uber, BookMyShow, Cult.fit, Sony LIV, Tata CLiQ).',
    'Straightforward ₹1 per CashPoint statement credit value (no diluted points math).',
    'Low ₹1,00,000 annual renewal fee waiver + ₹1,000 quarterly milestone voucher at ₹1L/quarter.',
  ],
  cons: [
    '₹50 redemption fee on every CashBack statement credit request (w.e.f. 1 Aug 2024, p.6).',
    '5% category capped at 1,000 CashPoints/month (₹20,000 spend); 1% capped at 1,000 CashPoints/month.',
    'Complimentary domestic airport lounge access ended on 1 Dec 2023.',
  ],
  faqs: [
    {
      question: 'Does HDFC Millennia charge a fee to redeem CashPoints as cash?',
      answer:
        'Yes. Per the official Millennia T&Cs published 20 Jul 2026 (p.6), effective 1 August 2024 a ₹50 redemption fee applies when redeeming CashPoints toward statement credit (min 500 pts).',
      sourceUrl: TNC_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'What is the annual fee waiver on HDFC Millennia?',
      answer:
        'The ₹1,000 + 18% GST (₹1,180) renewal fee is waived when you spend ₹1,00,000 or more in the year preceding the renewal date.',
      sourceUrl: FEES_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: FEES_URL,
  officialMitcUrl: TNC_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'HDFC Millennia Official T&Cs (Published 20 Jul 2026, pp.1–6)', url: TNC_URL, effectiveDate: '2026-07-20', checkedAt: CHECKED },
    { label: 'HDFC Millennia Fees & Charges Page', url: FEES_URL, checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'HDFC Millennia Credit Card — Fees, 5% Cap & ₹50 Redemption Fee',
    description:
      'Verified HDFC Millennia fees (₹1,000 + GST = ₹1,180), ₹1L waiver, 1,000 pts/mo caps, ₹50 cashback redemption fee (w.e.f. 1 Aug 2024), and exclusions.',
  },
}
