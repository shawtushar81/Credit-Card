import type { CreditCard } from '@/types'

const PRODUCT_URL = 'https://www.bobcard.co.in/credit-card-types/bobcard-cashback'
const LEAFLET_URL = 'https://media.bobcard.co.in//media/yefp4onx/cashback-leaflet-2-_260217_173827.pdf'
const CHECKED = '2027-01-01'

export const bobcardCashbackCard: CreditCard = {
  id: 'bobcard-cashback',
  slug: 'bobcard-cashback',
  name: 'BOBCARD Cashback Credit Card',
  bank: 'BOBCARD',
  categories: ['cashback', 'shopping'],
  networks: ['Mastercard'],
  cardImage: '/images/cards/bobcard-cashback.png',
  cardImageAlt: 'BOBCARD Cashback Credit Card visual',
  headlineBenefit: '5% Domestic Online (₹1,500/mo Cap) • 1% Unlimited POS & Intl',
  summary:
    'Offers 5% cashback on domestic e-commerce spends (capped at ₹1,500/month; min 4 transactions/statement cycle required) and unlimited 1% on domestic POS and international purchases, auto-credited on statement date. Choice of ₹499/yr or ₹49/mo fee (+ 18% GST).',
  joiningFee: {
    amountInr: 499,
    gstPercent: 18,
    gstTotalInr: 588.82,
    sourceUrl: PRODUCT_URL,
    lastCheckedAt: CHECKED,
  },
  annualFee: {
    amountInr: 499,
    gstPercent: 18,
    gstTotalInr: 588.82,
    sourceUrl: PRODUCT_URL,
    lastCheckedAt: CHECKED,
  },
  waivers: [],
  cashbackRules: [
    {
      label: 'Domestic E-commerce Spends (min 4 txns/cycle)',
      ratePercent: 5,
      channel: 'online',
      minTxnInr: 100,
      capType: 'fixedInr',
      capValue: 1500,
      capPeriod: 'calendarMonth',
      capNote: 'Capped at ₹1,500/month; spends beyond cap accrue 1%. Requires minimum 4 transactions in that statement cycle.',
      calculatorBucket: 'online',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Domestic POS & International Purchases',
      ratePercent: 1,
      channel: 'offline',
      minTxnInr: 100,
      capType: 'none',
      capPeriod: 'statement',
      capNote: 'Unlimited 1% cashback auto-credited on statement date.',
      isBaseRate: true,
      calculatorBucket: 'offline',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  exclusions: [
    { label: 'Transactions Below ₹100', sourceUrl: PRODUCT_URL, lastCheckedAt: CHECKED },
    { label: 'Fuel Transactions', sourceUrl: PRODUCT_URL, lastCheckedAt: CHECKED },
    { label: 'Cash Withdrawals at ATM', sourceUrl: PRODUCT_URL, lastCheckedAt: CHECKED },
    { label: 'Quasi Cash & Select MCCs', sourceUrl: PRODUCT_URL, lastCheckedAt: CHECKED },
  ],
  charges: [],
  eligibility: {
    minAge: null,
    maxAge: null,
    minMonthlyIncomeInr: 25000,
    notes: 'Salaried: minimum net annual income ₹3 Lakh (₹25,000/mo); Self-employed: minimum net annual income ₹3.6 Lakh/yr.',
    sourceUrl: PRODUCT_URL,
    lastCheckedAt: CHECKED,
  },
  otherFacts: [
    {
      label: 'Alternative Monthly Fee Plan (Costs ₹105 More/Yr)',
      value: 'Monthly plan is ₹49 + 18% GST (₹57.82/mo = ₹693.84/yr) vs annual ₹499 + 18% GST (₹588.82/yr). Annual billing saves ₹105.02/yr.',
      sourceUrl: PRODUCT_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Annual Fee Break-Even',
      value: '₹11,777/year (≈ ₹982/month) of eligible 5% domestic online spend recovers the ₹588.82 annual fee.',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Auto-Credit & Add-on Cards',
      value: 'Cashback is auto-credited on statement date. Up to 3 Lifetime Free add-on cards.',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
    {
      label: 'Fuel Surcharge Waiver',
      value: '1% fuel surcharge waiver capped at ₹250 per statement.',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  pros: [
    '5% domestic online cashback up to ₹1,500/month with auto-credit on statement date.',
    'Unlimited 1% cashback on domestic POS and international purchases.',
    'Choice of ₹499/yr or ₹49/mo fee plan; up to 3 lifetime-free add-on cards.',
  ],
  cons: [
    'No spend-based annual fee waiver listed on the official product page.',
    'Minimum 4 transactions per statement cycle required to unlock the 5% accelerated rate.',
    'Transactions below ₹100 earn 0% cashback.',
  ],
  faqs: [
    {
      question: 'Is the BOBCARD Cashback Credit Card annual fee waived on spend?',
      answer:
        'No spend-based annual fee waiver is listed on the official BOBCARD Cashback page. You pay either ₹499 + 18% GST (₹588.82/year) or ₹49 + 18% GST per month (₹693.84/year) — annual billing saves ₹105.02/year. Spending ₹982/month online at 5% breaks even on the annual fee.',
      sourceUrl: PRODUCT_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'Why did I get 1% instead of 5% on BOBCARD Cashback online spends?',
      answer:
        'Per the official product leaflet (p.2) and product page, you must complete at least 4 transactions in a statement cycle to unlock the 5% online cashback rate; otherwise online spends earn 1%. Transactions below ₹100 and excluded MCCs (fuel, ATM cash, quasi-cash, select MCCs) earn 0%.',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
    {
      question: 'Should I choose BOBCARD Cashback or CASHBACK SBI Card?',
      answer:
        'BOBCARD Cashback has a lower annual fee (₹589 vs ₹1,179 incl. GST) and suits light-to-moderate online spenders who will not cross ₹2 Lakh/year to waive SBI’s fee — provided you make ≥ 4 transactions per cycle. CASHBACK SBI Card has a higher ₹2,000/cycle online cap and a ₹2 Lakh renewal waiver with no minimum transaction count.',
      sourceUrl: LEAFLET_URL,
      lastCheckedAt: CHECKED,
    },
  ],
  officialUrl: PRODUCT_URL,
  officialMitcUrl: LEAFLET_URL,
  affiliateUrl: '',
  officialSources: [
    { label: 'BOBCARD Cashback Official Product Page', url: PRODUCT_URL, checkedAt: CHECKED },
    { label: 'BOBCARD Cashback Official Leaflet PDF (pp.1–2)', url: LEAFLET_URL, checkedAt: CHECKED },
  ],
  lastVerifiedAt: CHECKED,
  verificationStatus: 'VERIFIED',
  status: 'published',
  seo: {
    title: 'BOBCARD Cashback Credit Card — Fees, 5% Cap & 4-Txn Rule',
    description:
      'Verified BOBCARD Cashback fees (₹499/yr or ₹49/mo + GST), ₹1,500/mo online cap, min 4 txns/cycle rule, 1% unlimited offline, and income criteria.',
  },
}
