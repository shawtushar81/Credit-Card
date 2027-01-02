import type { CreditCard } from '@/types'
import { computeIsLifetimeFree } from '@/lib/validation'

export interface CustomCalculatorInput {
  monthlySpendInr: number
  excludedSpendInr: number
  cashbackRatePercent: number
  monthlyCapInr: number | null
  annualFeeInr: number
  gstPercent: number
}

export interface CalculatorOutput {
  eligibleMonthlySpendInr: number
  uncappedMonthlyCashbackInr: number
  monthlyCashbackInr: number
  annualCashbackInr: number
  annualFeeWithGstInr: number
  netAnnualBenefitInr: number
  capApplied: boolean
  notes: string[]
}

function clampNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Pure calculator for custom cashback rules.
 * Clearly applies excluded spend, percentage rate, optional monthly cap, and GST on annual fee.
 */
export function calculateCustomCashback(input: CustomCalculatorInput): CalculatorOutput {
  const monthlySpend = clampNonNegative(input.monthlySpendInr)
  const excludedSpend = Math.min(monthlySpend, clampNonNegative(input.excludedSpendInr))
  const rate = Math.min(100, clampNonNegative(input.cashbackRatePercent))
  const annualFee = clampNonNegative(input.annualFeeInr)
  const gst = Math.min(100, clampNonNegative(input.gstPercent))
  const cap =
    input.monthlyCapInr != null && Number.isFinite(input.monthlyCapInr) && input.monthlyCapInr >= 0
      ? input.monthlyCapInr
      : null

  const eligibleMonthlySpendInr = round2(monthlySpend - excludedSpend)
  const uncappedMonthlyCashbackInr = round2((eligibleMonthlySpendInr * rate) / 100)
  const capApplied = cap !== null && uncappedMonthlyCashbackInr > cap
  const monthlyCashbackInr = capApplied ? round2(cap) : uncappedMonthlyCashbackInr
  const annualCashbackInr = round2(monthlyCashbackInr * 12)
  const annualFeeWithGstInr = round2(annualFee * (1 + gst / 100))
  const netAnnualBenefitInr = round2(annualCashbackInr - annualFeeWithGstInr)

  const notes: string[] = []
  if (excludedSpend > 0) {
    notes.push(`₹${excludedSpend.toLocaleString('en-IN')}/mo excluded spend earns ₹0 cashback.`)
  }
  if (capApplied && cap !== null) {
    notes.push(
      `Monthly cap of ₹${cap.toLocaleString('en-IN')} reduced estimated cashback from ₹${uncappedMonthlyCashbackInr.toLocaleString('en-IN')}.`
    )
  }
  notes.push('Estimate assumes constant monthly eligible spend across 12 billing cycles and excludes surcharge/late fees.')

  return {
    eligibleMonthlySpendInr,
    uncappedMonthlyCashbackInr,
    monthlyCashbackInr,
    annualCashbackInr,
    annualFeeWithGstInr,
    netAnnualBenefitInr,
    capApplied,
    notes,
  }
}

export interface PresetSpendInput {
  onlineInr: number
  offlineInr: number
  swiggyInr: number
  airtelBillsInr: number
  utilitiesInr: number
  amazonInr: number
  excludedInr: number
  isAmazonPrime: boolean
}

export interface CardPresetResult {
  cardSlug: string
  cardName: string
  bank: string
  monthlyCashbackInr: number
  annualCashbackInr: number
  annualFeeWithGstInr: number
  feeWaived: boolean
  waiverNote: string
  isLifetimeFree: boolean
  netAnnualBenefitInr: number
  effectiveYieldPercent: number
  breakdownNote: string
}

export interface SpendPersonaPreset {
  id: 'starter' | 'salaried' | 'family'
  label: string
  monthlyTotalLabel: string
  compactSpend: Omit<PresetSpendInput, 'isAmazonPrime'>
  advancedSpend: MonthlyCategorySpend
}

export const SPEND_PERSONA_PRESETS: readonly SpendPersonaPreset[] = [
  {
    id: 'starter',
    label: 'Starter',
    monthlyTotalLabel: '₹15k/mo',
    compactSpend: {
      onlineInr: 5000,
      amazonInr: 3000,
      swiggyInr: 2000,
      offlineInr: 2000,
      airtelBillsInr: 500,
      utilitiesInr: 1500,
      excludedInr: 1000,
    },
    advancedSpend: {
      onlineShoppingInr: 8000,
      groceriesInr: 1500,
      diningInr: 1500,
      fuelInr: 1000,
      travelInr: 0,
      utilitiesInr: 1500,
      offlineShoppingInr: 1500,
      upiInr: 0,
      otherEligibleInr: 0,
    },
  },
  {
    id: 'salaried',
    label: 'Salaried',
    monthlyTotalLabel: '₹35k/mo',
    compactSpend: {
      onlineInr: 14000,
      amazonInr: 5000,
      swiggyInr: 4000,
      offlineInr: 5000,
      airtelBillsInr: 1000,
      utilitiesInr: 3000,
      excludedInr: 3000,
    },
    advancedSpend: {
      onlineShoppingInr: 14000,
      groceriesInr: 4000,
      diningInr: 3500,
      fuelInr: 3000,
      travelInr: 0,
      utilitiesInr: 3500,
      offlineShoppingInr: 5000,
      upiInr: 0,
      otherEligibleInr: 2000,
    },
  },
  {
    id: 'family',
    label: 'Family',
    monthlyTotalLabel: '₹75k/mo',
    compactSpend: {
      onlineInr: 28000,
      amazonInr: 12000,
      swiggyInr: 9000,
      offlineInr: 12000,
      airtelBillsInr: 2000,
      utilitiesInr: 6000,
      excludedInr: 6000,
    },
    advancedSpend: {
      onlineShoppingInr: 28000,
      groceriesInr: 10000,
      diningInr: 6000,
      fuelInr: 5000,
      travelInr: 5000,
      utilitiesInr: 7000,
      offlineShoppingInr: 10000,
      upiInr: 0,
      otherEligibleInr: 4000,
    },
  },
]

export interface OptimalTwoCardCombo {
  cardASlug: string
  cardAName: string
  cardBSlug: string
  cardBName: string
  annualCashbackInr: number
  combinedFeeInr: number
  netAnnualBenefitInr: number
  advantageOverBestSingleInr: number
  splitSummary: string
}

/**
 * Estimates annual net value across the 4 verified cards using their official
 * documented caps & waiver rules (docs/card-verification.md, checked 2026-12-27).
 */
export function calculateVerifiedCardPresets(spend: PresetSpendInput): CardPresetResult[] {
  const online = clampNonNegative(spend.onlineInr)
  const offline = clampNonNegative(spend.offlineInr)
  const swiggy = clampNonNegative(spend.swiggyInr)
  const airtel = clampNonNegative(spend.airtelBillsInr)
  const utilities = clampNonNegative(spend.utilitiesInr)
  const amazon = clampNonNegative(spend.amazonInr)
  const excluded = clampNonNegative(spend.excludedInr)

  const totalAnnualEligiblePlusExcluded = (online + offline + swiggy + airtel + utilities + amazon + excluded) * 12
  const calcYield = (net: number) =>
    totalAnnualEligiblePlusExcluded > 0 ? round2((net / totalAnnualEligiblePlusExcluded) * 100) : 0

  // 1. CASHBACK SBI Card (w.e.f. 1 April 2026)
  const sbiOnlinePool = online + amazon + swiggy
  const sbiOnlineCb = Math.min(sbiOnlinePool * 0.05, 2000)
  const sbiOfflineCb = Math.min(offline * 0.01, 2000)
  const sbiMonthly = round2(sbiOnlineCb + sbiOfflineCb)
  const sbiAnnualCb = round2(sbiMonthly * 12)
  const sbiWaived = totalAnnualEligiblePlusExcluded >= 200000
  const sbiFee = sbiWaived ? 0 : 1179
  const sbiNet = round2(sbiAnnualCb - sbiFee)

  // 2. Swiggy BLCK HDFC Bank Credit Card (15 Oct 2026 T&Cs)
  const hdfcSwiggyCb = Math.min(swiggy * 0.1, 1500)
  const hdfcOnlineCb = Math.min((online + amazon) * 0.05, 1500)
  const hdfcOtherCb = Math.min(offline * 0.01, 1000)
  const hdfcMonthly = round2(hdfcSwiggyCb + hdfcOnlineCb + hdfcOtherCb)
  const hdfcAnnualCb = round2(hdfcMonthly * 12)
  const hdfcFee = 1180
  const hdfcNet = round2(hdfcAnnualCb - hdfcFee)

  // 3. Airtel Axis Bank Credit Card (w.e.f. 12 April 2026)
  const axisBaseSpend = online + offline + amazon + swiggy
  const axisBaseCb = axisBaseSpend * 0.01
  const axisAirtelCb = Math.min(airtel * 0.25, axisBaseCb * 2)
  const axisUtilCb = Math.min(utilities * 0.1, axisBaseCb * 1)
  const axisMonthly = round2(axisBaseCb + axisAirtelCb + axisUtilCb)
  const axisAnnualCb = round2(axisMonthly * 12)
  const axisWaived = totalAnnualEligiblePlusExcluded >= 200000
  const axisFee = axisWaived ? 0 : 590
  const axisNet = round2(axisAnnualCb - axisFee)

  // 4. Amazon Pay ICICI Bank Credit Card (MITC + T&Cs)
  const iciciAmazonRate = spend.isAmazonPrime ? 0.05 : 0.03
  const iciciAmazonCb = amazon * iciciAmazonRate
  const iciciOtherCb = (online + offline + swiggy) * 0.01
  const iciciMonthly = round2(iciciAmazonCb + iciciOtherCb)
  const iciciAnnualCb = round2(iciciMonthly * 12)
  const iciciFee = 0
  const iciciNet = round2(iciciAnnualCb - iciciFee)

  // 5. Flipkart SBI Credit Card (KFS p.2 + Booklet pp.37–40)
  const flipkartOnlineCb = Math.min(online * 0.05, 4000 / 3)
  const flipkartOtherCb = (amazon + swiggy + offline) * 0.01
  const flipkartMonthly = round2(flipkartOnlineCb + flipkartOtherCb)
  const flipkartAnnualCb = round2(flipkartMonthly * 12)
  const flipkartWaived = totalAnnualEligiblePlusExcluded >= 350000
  const flipkartFee = flipkartWaived ? 0 : 590
  const flipkartNet = round2(flipkartAnnualCb - flipkartFee)

  // 6. HDFC Millennia (T&Cs 20 Jul 2026 pp.1–6; ₹50 + 18% GST = ₹59 redemption fee per request, max 3,000 pts/mo)
  const millOnlineCb = Math.min((amazon + swiggy + online * 0.5) * 0.05, 1000)
  const millOtherCb = Math.min((offline + online * 0.5) * 0.01, 1000)
  const millGrossAnnualCb = round2((millOnlineCb + millOtherCb) * 12)
  const millRedeemFeeAnnual = millGrossAnnualCb >= 500 ? Math.ceil(millGrossAnnualCb / 3000) * 59 : 0
  const millAnnualCb = round2(Math.max(0, millGrossAnnualCb - millRedeemFeeAnnual))
  const millMonthly = round2(millAnnualCb / 12)
  const millWaived = totalAnnualEligiblePlusExcluded >= 100000
  const millFee = millWaived ? 0 : 1180
  const millNet = round2(millAnnualCb - millFee)

  // 7. Axis Bank ACE (MITC p.3 + ACE T&Cs pp.1–2)
  const aceAccelCb = Math.min((airtel + utilities) * 0.05 + swiggy * 0.04, 500)
  const aceBaseCb = (online + amazon + offline) * 0.015
  const aceMonthly = round2(aceAccelCb + aceBaseCb)
  const aceAnnualCb = round2(aceMonthly * 12)
  const aceWaived = totalAnnualEligiblePlusExcluded >= 200000
  const aceFee = aceWaived ? 0 : 589
  const aceNet = round2(aceAnnualCb - aceFee)

  // 8. BOBCARD Cashback (Leaflet p.2: 5% online cap ₹1,500/mo, excess 1% + 1% unlimited offline)
  const bobOnlinePool = online + amazon + swiggy
  const bobOnlineCb = Math.min(bobOnlinePool * 0.05, 1500) + Math.max(0, bobOnlinePool - 30000) * 0.01
  const bobOfflineCb = offline * 0.01
  const bobMonthly = round2(bobOnlineCb + bobOfflineCb)
  const bobAnnualCb = round2(bobMonthly * 12)
  const bobFee = 589
  const bobNet = round2(bobAnnualCb - bobFee)

  // 9. HDFC MoneyBack+ (May 2026 T&Cs: 20 CP/₹200 × ₹0.25 = 2.5%, cap ₹625/mo; base 0.25%)
  const mbpPartnerCb = Math.min((amazon + swiggy + online * 0.5) * 0.025, 625)
  const mbpBaseCb = (offline + online * 0.5) * 0.0025
  const mbpMonthly = round2(mbpPartnerCb + mbpBaseCb)
  const mbpAnnualCb = round2(mbpMonthly * 12)
  const mbpWaived = totalAnnualEligiblePlusExcluded >= 50000
  const mbpFee = mbpWaived ? 0 : 590
  const mbpNet = round2(mbpAnnualCb - mbpFee)

  // 10. HDFC Freedom (May 2026 T&Cs: 10 CP/₹200 × ₹0.15 = 0.75%, cap ₹375/mo; base 0.075%)
  const freePartnerCb = Math.min((swiggy + online * 0.2) * 0.0075, 375)
  const freeBaseCb = (amazon + offline + online * 0.8) * 0.00075
  const freeMonthly = round2(freePartnerCb + freeBaseCb)
  const freeAnnualCb = round2(freeMonthly * 12)
  const freeWaived = totalAnnualEligiblePlusExcluded >= 50000
  const freeFee = freeWaived ? 0 : 590
  const freeNet = round2(freeAnnualCb - freeFee)

  return [
    {
      cardSlug: 'sbi-cashback',
      cardName: 'CASHBACK SBI Card',
      bank: 'SBI Card',
      monthlyCashbackInr: sbiMonthly,
      annualCashbackInr: sbiAnnualCb,
      annualFeeWithGstInr: sbiFee,
      feeWaived: sbiWaived,
      waiverNote: sbiWaived ? 'Waived at ₹2L/yr' : 'Waiver needs ₹2L/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: sbiNet,
      effectiveYieldPercent: calcYield(sbiNet),
      breakdownNote: `5% online capped ₹2,000 (₹${round2(sbiOnlineCb)}) + 1% offline capped ₹2,000 (₹${round2(sbiOfflineCb)}). Utilities/exclusions = ₹0.`,
    },
    {
      cardSlug: 'swiggy-blck-hdfc',
      cardName: 'Swiggy BLCK HDFC Bank Credit Card',
      bank: 'HDFC Bank',
      monthlyCashbackInr: hdfcMonthly,
      annualCashbackInr: hdfcAnnualCb,
      annualFeeWithGstInr: hdfcFee,
      feeWaived: false,
      waiverNote: 'No waiver on BLCK',
      isLifetimeFree: false,
      netAnnualBenefitInr: hdfcNet,
      effectiveYieldPercent: calcYield(hdfcNet),
      breakdownNote: `10% Swiggy cap ₹1,500 (₹${round2(hdfcSwiggyCb)}) + 5% select online cap ₹1,500 (₹${round2(hdfcOnlineCb)}) + 1% other cap ₹1,000 (₹${round2(hdfcOtherCb)}). No renewal waiver on BLCK.`,
    },
    {
      cardSlug: 'airtel-axis',
      cardName: 'Airtel Axis Bank Credit Card',
      bank: 'Axis Bank',
      monthlyCashbackInr: axisMonthly,
      annualCashbackInr: axisAnnualCb,
      annualFeeWithGstInr: axisFee,
      feeWaived: axisWaived,
      waiverNote: axisWaived ? 'Waived at ₹2L/yr' : 'Waiver needs ₹2L/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: axisNet,
      effectiveYieldPercent: calcYield(axisNet),
      breakdownNote: `Base 1% (₹${round2(axisBaseCb)}) unlocks 25% Airtel up to 2× base (₹${round2(axisAirtelCb)}) & 10% utility up to 1× base (₹${round2(axisUtilCb)}).`,
    },
    {
      cardSlug: 'amazon-pay-icici',
      cardName: 'Amazon Pay ICICI Bank Credit Card',
      bank: 'ICICI Bank',
      monthlyCashbackInr: iciciMonthly,
      annualCashbackInr: iciciAnnualCb,
      annualFeeWithGstInr: iciciFee,
      feeWaived: true,
      waiverNote: 'Lifetime Free',
      isLifetimeFree: true,
      netAnnualBenefitInr: iciciNet,
      effectiveYieldPercent: calcYield(iciciNet),
      breakdownNote: `${spend.isAmazonPrime ? '5% Prime' : '3% Non-Prime'} Amazon (₹${round2(iciciAmazonCb)}) + 1% other (₹${round2(iciciOtherCb)}). Credited as Amazon Pay balance.`,
    },
    {
      cardSlug: 'flipkart-sbi',
      cardName: 'Flipkart SBI Credit Card',
      bank: 'SBI Card',
      monthlyCashbackInr: flipkartMonthly,
      annualCashbackInr: flipkartAnnualCb,
      annualFeeWithGstInr: flipkartFee,
      feeWaived: flipkartWaived,
      waiverNote: flipkartWaived ? 'Waived at ₹3.5L/yr' : 'Waiver needs ₹3.5L/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: flipkartNet,
      effectiveYieldPercent: calcYield(flipkartNet),
      breakdownNote: `Models online at 5% Flipkart (₹4,000/qtr cap) + 1% unlimited others (7.5% Myntra / 4% select partners vary by merchant).`,
    },
    {
      cardSlug: 'hdfc-millennia',
      cardName: 'HDFC Millennia Credit Card',
      bank: 'HDFC Bank',
      monthlyCashbackInr: millMonthly,
      annualCashbackInr: millAnnualCb,
      annualFeeWithGstInr: millFee,
      feeWaived: millWaived,
      waiverNote: millWaived ? 'Waived at ₹1L/yr' : 'Waiver needs ₹1L/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: millNet,
      effectiveYieldPercent: calcYield(millNet),
      breakdownNote: `5% on 10 merchants (cap ₹1,000/mo) + 1% others (cap ₹1,000/mo); deducts ₹${millRedeemFeeAnnual}/yr (${Math.ceil(millGrossAnnualCb / 3000)}× ₹59 batched redemption fee).`,
    },
    {
      cardSlug: 'axis-ace',
      cardName: 'Axis Bank ACE Credit Card',
      bank: 'Axis Bank',
      monthlyCashbackInr: aceMonthly,
      annualCashbackInr: aceAnnualCb,
      annualFeeWithGstInr: aceFee,
      feeWaived: aceWaived,
      waiverNote: aceWaived ? 'Waived at ₹2L/yr' : 'Waiver needs ₹2L/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: aceNet,
      effectiveYieldPercent: calcYield(aceNet),
      breakdownNote: `5% GPay bills (Android) + 4% Swiggy/Zomato/Ola (₹500/cycle combined cap) + 1.5% unlimited base.`,
    },
    {
      cardSlug: 'bobcard-cashback',
      cardName: 'BOBCARD Cashback Credit Card',
      bank: 'BOBCARD',
      monthlyCashbackInr: bobMonthly,
      annualCashbackInr: bobAnnualCb,
      annualFeeWithGstInr: bobFee,
      feeWaived: false,
      waiverNote: 'No fee waiver',
      isLifetimeFree: false,
      netAnnualBenefitInr: bobNet,
      effectiveYieldPercent: calcYield(bobNet),
      breakdownNote: `5% online capped ₹1,500/mo (min 4 txns/cycle; excess @ 1%) + 1% unlimited offline.`,
    },
    {
      cardSlug: 'hdfc-moneyback-plus',
      cardName: 'HDFC MoneyBack+ Credit Card',
      bank: 'HDFC Bank',
      monthlyCashbackInr: mbpMonthly,
      annualCashbackInr: mbpAnnualCb,
      annualFeeWithGstInr: mbpFee,
      feeWaived: mbpWaived,
      waiverNote: mbpWaived ? 'Waived at ₹50k/yr' : 'Waiver needs ₹50k/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: mbpNet,
      effectiveYieldPercent: calcYield(mbpNet),
      breakdownNote: `May 2026 T&Cs: 20 CP/₹200 × ₹0.25 = 2.5% (cap ₹625/mo) on 5 partners + 0.25% base (excl. ₹500 qtrly voucher).`,
    },
    {
      cardSlug: 'hdfc-freedom',
      cardName: 'HDFC Freedom Credit Card',
      bank: 'HDFC Bank',
      monthlyCashbackInr: freeMonthly,
      annualCashbackInr: freeAnnualCb,
      annualFeeWithGstInr: freeFee,
      feeWaived: freeWaived,
      waiverNote: freeWaived ? 'Waived at ₹50k/yr' : 'Waiver needs ₹50k/yr',
      isLifetimeFree: false,
      netAnnualBenefitInr: freeNet,
      effectiveYieldPercent: calcYield(freeNet),
      breakdownNote: `May 2026 T&Cs: 10 CP/₹200 × ₹0.15 = 0.75% (cap ₹375/mo) on 5 partners + 0.075% base.`,
    },
  ].sort((a, b) => b.netAnnualBenefitInr - a.netAnnualBenefitInr)
}

/**
 * Computes the best realistic 2-card pairing from the 4 verified cards by routing each
 * spend bucket to whichever card in the pair earns the higher verified rate, respecting
 * each card's caps and Airtel Axis's base-spend-linked cap rule.
 * Returns null if no pair beats the top single card.
 */
export function calculateOptimalTwoCardCombo(spend: PresetSpendInput): OptimalTwoCardCombo | null {
  const singles = calculateVerifiedCardPresets(spend)
  if (singles.length === 0) return null
  const bestSingle = singles[0]

  const online = clampNonNegative(spend.onlineInr)
  const offline = clampNonNegative(spend.offlineInr)
  const swiggy = clampNonNegative(spend.swiggyInr)
  const airtel = clampNonNegative(spend.airtelBillsInr)
  const utilities = clampNonNegative(spend.utilitiesInr)
  const amazon = clampNonNegative(spend.amazonInr)
  const amzRate = spend.isAmazonPrime ? 0.05 : 0.03

  const combos: OptimalTwoCardCombo[] = []

  // Combo 1: CASHBACK SBI Card + Swiggy BLCK HDFC
  {
    const hdfcSwiggy = Math.min(swiggy * 0.1, 1500)
    const sbiOnline = Math.min((online + amazon) * 0.05, 2000)
    const sbiOffline = Math.min(offline * 0.01, 2000)
    const annualCb = round2((hdfcSwiggy + sbiOnline + sbiOffline) * 12)
    const sbiAnnualSpend = (online + amazon + offline) * 12
    const sbiFee = sbiAnnualSpend >= 200000 ? 0 : 1179
    const hdfcFee = 1180
    const fee = sbiFee + hdfcFee
    const net = round2(annualCb - fee)
    combos.push({
      cardASlug: 'sbi-cashback',
      cardAName: 'CASHBACK SBI Card',
      cardBSlug: 'swiggy-blck-hdfc',
      cardBName: 'Swiggy BLCK HDFC',
      annualCashbackInr: annualCb,
      combinedFeeInr: fee,
      netAnnualBenefitInr: net,
      advantageOverBestSingleInr: round2(net - bestSingle.netAnnualBenefitInr),
      splitSummary: 'Swiggy 10% on BLCK • Online 5% & Offline 1% on SBI Cashback',
    })
  }

  // Combo 2: CASHBACK SBI Card + Amazon Pay ICICI (LTF)
  {
    const iciciAmz = amazon * amzRate
    const sbiOnline = Math.min((online + swiggy) * 0.05, 2000)
    const sbiOffline = Math.min(offline * 0.01, 2000)
    const annualCb = round2((iciciAmz + sbiOnline + sbiOffline) * 12)
    const sbiAnnualSpend = (online + swiggy + offline) * 12
    const fee = sbiAnnualSpend >= 200000 ? 0 : 1179
    const net = round2(annualCb - fee)
    combos.push({
      cardASlug: 'sbi-cashback',
      cardAName: 'CASHBACK SBI Card',
      cardBSlug: 'amazon-pay-icici',
      cardBName: 'Amazon Pay ICICI',
      annualCashbackInr: annualCb,
      combinedFeeInr: fee,
      netAnnualBenefitInr: net,
      advantageOverBestSingleInr: round2(net - bestSingle.netAnnualBenefitInr),
      splitSummary: `Amazon ${spend.isAmazonPrime ? '5%' : '3%'} uncapped on ICICI • Other online 5% on SBI`,
    })
  }

  // Combo 3: CASHBACK SBI Card + Airtel Axis (route offline 1% base to Axis to unlock 25% Airtel & 10% utilities)
  {
    const sbiOnline = Math.min((online + amazon + swiggy) * 0.05, 2000)
    const axisBaseCb = offline * 0.01
    const axisAirtel = Math.min(airtel * 0.25, axisBaseCb * 2)
    const axisUtil = Math.min(utilities * 0.1, axisBaseCb * 1)
    const annualCb = round2((sbiOnline + axisBaseCb + axisAirtel + axisUtil) * 12)
    const sbiFee = (online + amazon + swiggy) * 12 >= 200000 ? 0 : 1179
    const axisFee = (offline + airtel + utilities) * 12 >= 200000 ? 0 : 590
    const fee = sbiFee + axisFee
    const net = round2(annualCb - fee)
    combos.push({
      cardASlug: 'sbi-cashback',
      cardAName: 'CASHBACK SBI Card',
      cardBSlug: 'airtel-axis',
      cardBName: 'Airtel Axis Bank',
      annualCashbackInr: annualCb,
      combinedFeeInr: fee,
      netAnnualBenefitInr: net,
      advantageOverBestSingleInr: round2(net - bestSingle.netAnnualBenefitInr),
      splitSummary: 'Online 5% on SBI • Offline 1% + Airtel/Utilities on Axis (subject to 2×/1× base cap)',
    })
  }

  // Combo 4: Swiggy BLCK HDFC + Amazon Pay ICICI (LTF)
  {
    const iciciAmz = amazon * amzRate
    const hdfcSwiggy = Math.min(swiggy * 0.1, 1500)
    const hdfcOnline = Math.min(online * 0.05, 1500)
    const hdfcOther = Math.min(offline * 0.01, 1000)
    const annualCb = round2((iciciAmz + hdfcSwiggy + hdfcOnline + hdfcOther) * 12)
    const fee = 1180
    const net = round2(annualCb - fee)
    combos.push({
      cardASlug: 'swiggy-blck-hdfc',
      cardAName: 'Swiggy BLCK HDFC',
      cardBSlug: 'amazon-pay-icici',
      cardBName: 'Amazon Pay ICICI',
      annualCashbackInr: annualCb,
      combinedFeeInr: fee,
      netAnnualBenefitInr: net,
      advantageOverBestSingleInr: round2(net - bestSingle.netAnnualBenefitInr),
      splitSummary: `Amazon ${spend.isAmazonPrime ? '5%' : '3%'} uncapped on ICICI • Swiggy 10% & Online 5% on BLCK`,
    })
  }

  combos.sort((a, b) => b.netAnnualBenefitInr - a.netAnnualBenefitInr)
  const best = combos[0]
  return best && best.advantageOverBestSingleInr > 0 ? best : null
}

/* -------------------------------------------------------------------------- */
/* Phase 6: Advanced 9-Category Per-Card Cashback Calculation Engine          */
/* -------------------------------------------------------------------------- */

export interface MonthlyCategorySpend {
  onlineShoppingInr: number
  groceriesInr: number
  diningInr: number
  fuelInr: number
  travelInr: number
  utilitiesInr: number
  offlineShoppingInr: number
  upiInr: number
  otherEligibleInr: number
}

export const ZERO_MONTHLY_SPEND: MonthlyCategorySpend = {
  onlineShoppingInr: 0,
  groceriesInr: 0,
  diningInr: 0,
  fuelInr: 0,
  travelInr: 0,
  utilitiesInr: 0,
  offlineShoppingInr: 0,
  upiInr: 0,
  otherEligibleInr: 0,
}

export const DEFAULT_MONTHLY_SPEND: MonthlyCategorySpend = {
  onlineShoppingInr: 12000,
  groceriesInr: 4000,
  diningInr: 3000,
  fuelInr: 2000,
  travelInr: 0,
  utilitiesInr: 3000,
  offlineShoppingInr: 5000,
  upiInr: 0,
  otherEligibleInr: 2000,
}

export interface CategoryBreakdownItem {
  id: keyof MonthlyCategorySpend
  label: string
  spendInr: number
  eligibleSpendInr: number
  ratePercent: number | null
  uncappedCashbackInr: number
  estimatedCashbackInr: number
  capApplied: boolean
  excluded: boolean
  note: string
}

export interface AdvancedCardCalculation {
  card: CreditCard
  totalMonthlySpendInr: number
  eligibleMonthlySpendInr: number
  excludedMonthlySpendInr: number
  monthlyCashbackInr: number
  monthlyRewardValueInr: number | null
  annualCashbackInr: number
  annualFeeWithGstInr: number | null
  feeWaived: boolean
  netAnnualBenefitInr: number | null
  isCompleteEstimate: boolean
  breakdown: CategoryBreakdownItem[]
  notes: string[]
}

export function getTotalMonthlySpend(spend: MonthlyCategorySpend): number {
  return round2(
    clampNonNegative(spend.onlineShoppingInr) +
      clampNonNegative(spend.groceriesInr) +
      clampNonNegative(spend.diningInr) +
      clampNonNegative(spend.fuelInr) +
      clampNonNegative(spend.travelInr) +
      clampNonNegative(spend.utilitiesInr) +
      clampNonNegative(spend.offlineShoppingInr) +
      clampNonNegative(spend.upiInr) +
      clampNonNegative(spend.otherEligibleInr)
  )
}

/**
 * Computes monthly and annual cashback estimates for any card using verified rules only.
 * - Never invents missing annual fees, caps, or reward-point rupee conversions.
 * - Distinguishes excluded categories (0% cashback) from unverified data (null).
 */
export function calculateAdvancedCardCashback(
  card: CreditCard,
  rawSpend: MonthlyCategorySpend,
  options: { isAmazonPrime?: boolean } = {}
): AdvancedCardCalculation {
  const s: MonthlyCategorySpend = {
    onlineShoppingInr: clampNonNegative(rawSpend.onlineShoppingInr),
    groceriesInr: clampNonNegative(rawSpend.groceriesInr),
    diningInr: clampNonNegative(rawSpend.diningInr),
    fuelInr: clampNonNegative(rawSpend.fuelInr),
    travelInr: clampNonNegative(rawSpend.travelInr),
    utilitiesInr: clampNonNegative(rawSpend.utilitiesInr),
    offlineShoppingInr: clampNonNegative(rawSpend.offlineShoppingInr),
    upiInr: clampNonNegative(rawSpend.upiInr),
    otherEligibleInr: clampNonNegative(rawSpend.otherEligibleInr),
  }

  const totalMonthlySpendInr = getTotalMonthlySpend(s)
  const annualSpend = totalMonthlySpendInr * 12
  const notes: string[] = []
  let isCompleteEstimate = true

  // Annual fee with GST (never assume null = 0!)
  const isLtf = computeIsLifetimeFree(card.joiningFee, card.annualFee)
  let annualFeeWithGstInr: number | null = null
  let feeWaived = false

  if (isLtf) {
    annualFeeWithGstInr = 0
    feeWaived = true
  } else if (card.annualFee.gstTotalInr != null) {
    annualFeeWithGstInr = card.annualFee.gstTotalInr
  } else if (card.annualFee.amountInr != null && card.annualFee.gstPercent != null) {
    annualFeeWithGstInr = round2(card.annualFee.amountInr * (1 + card.annualFee.gstPercent / 100))
  } else if (card.annualFee.amountInr != null) {
    annualFeeWithGstInr = card.annualFee.amountInr
    notes.push('GST percentage on annual fee was not verified; base annual fee used.')
  } else {
    isCompleteEstimate = false
    notes.push('Annual fee is not verified in official data, so net annual benefit cannot be finalized.')
  }

  // Renewal waiver check
  const renewalWaiver = card.waivers.find((w) => w.appliesTo === 'renewal' && w.spendInr != null)
  if (!isLtf && annualFeeWithGstInr !== null && renewalWaiver?.spendInr != null) {
    if (annualSpend >= renewalWaiver.spendInr) {
      feeWaived = true
      annualFeeWithGstInr = 0
      notes.push(
        `Estimated annual spend (₹${annualSpend.toLocaleString('en-IN')}) meets the ₹${renewalWaiver.spendInr.toLocaleString('en-IN')} renewal waiver milestone (subject to bank spend exclusions).`
      )
    } else {
      notes.push(
        `Renewal waiver requires ₹${renewalWaiver.spendInr.toLocaleString('en-IN')}/yr; estimated annual spend is ₹${annualSpend.toLocaleString('en-IN')}.`
      )
    }
  }

  const breakdown: CategoryBreakdownItem[] = []
  const addRow = (item: CategoryBreakdownItem) => breakdown.push(item)

  if (card.slug === 'sbi-cashback') {
    // Verified w.e.f. 1 April 2026: 5% online (₹2,000/cycle cap) + 1% offline POS (₹2,000/cycle cap)
    const onlinePool = s.onlineShoppingInr + s.groceriesInr + s.diningInr + s.travelInr + s.otherEligibleInr
    const onlineUncapped = onlinePool * 0.05
    const onlineScale = onlineUncapped > 2000 && onlineUncapped > 0 ? 2000 / onlineUncapped : 1
    const pushOnline = (id: keyof MonthlyCategorySpend, label: string, amt: number) =>
      addRow({
        id,
        label,
        spendInr: amt,
        eligibleSpendInr: amt,
        ratePercent: 5,
        uncappedCashbackInr: round2(amt * 0.05),
        estimatedCashbackInr: round2(amt * 0.05 * onlineScale),
        capApplied: amt > 0 && onlineScale < 1,
        excluded: false,
        note: onlineScale < 1 ? 'Shared ₹2,000/cycle online cap applied.' : '5% online (shared ₹2,000/cycle cap).',
      })
    pushOnline('onlineShoppingInr', 'Online Shopping', s.onlineShoppingInr)
    pushOnline('groceriesInr', 'Groceries (Online)', s.groceriesInr)
    pushOnline('diningInr', 'Dining & Food Delivery', s.diningInr)
    pushOnline('travelInr', 'Travel & Hotels', s.travelInr)
    pushOnline('otherEligibleInr', 'Other Eligible Online', s.otherEligibleInr)

    const offUncapped = s.offlineShoppingInr * 0.01
    const offCb = Math.min(offUncapped, 2000)
    addRow({
      id: 'offlineShoppingInr',
      label: 'Offline Shopping (POS)',
      spendInr: s.offlineShoppingInr,
      eligibleSpendInr: s.offlineShoppingInr,
      ratePercent: 1,
      uncappedCashbackInr: round2(offUncapped),
      estimatedCashbackInr: round2(offCb),
      capApplied: offUncapped > 2000,
      excluded: false,
      note: '1% offline POS (₹2,000/cycle cap).',
    })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback (1% surcharge waiver on ₹500–₹3,000, max ₹100/cycle).' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments', spendInr: s.utilitiesInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded MCCs (4814/4816/4899/4900/9399).' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Visa card — not a RuPay UPI credit card.' })
  } else if (card.slug === 'swiggy-blck-hdfc') {
    // 10% Swiggy (groceries+dining modeled as Swiggy Food/Instamart up to ₹1,500 cap) + 5% select online (₹1,500 cap) + 1% other (₹1,000 cap)
    const swiggyPool = s.groceriesInr + s.diningInr
    const swiggyScale = swiggyPool * 0.1 > 1500 && swiggyPool > 0 ? 1500 / (swiggyPool * 0.1) : 1
    addRow({ id: 'groceriesInr', label: 'Groceries (modeled as Instamart)', spendInr: s.groceriesInr, eligibleSpendInr: s.groceriesInr, ratePercent: 10, uncappedCashbackInr: round2(s.groceriesInr * 0.1), estimatedCashbackInr: round2(s.groceriesInr * 0.1 * swiggyScale), capApplied: s.groceriesInr > 0 && swiggyScale < 1, excluded: false, note: 'Assumes Swiggy Instamart (min ₹249; shared ₹1,500/cycle cap).' })
    addRow({ id: 'diningInr', label: 'Dining & Food (modeled as Swiggy)', spendInr: s.diningInr, eligibleSpendInr: s.diningInr, ratePercent: 10, uncappedCashbackInr: round2(s.diningInr * 0.1), estimatedCashbackInr: round2(s.diningInr * 0.1 * swiggyScale), capApplied: s.diningInr > 0 && swiggyScale < 1, excluded: false, note: 'Assumes Swiggy Food/Dineout (min ₹249; shared ₹1,500/cycle cap).' })

    const onlinePool = s.onlineShoppingInr + s.travelInr
    const onlineScale = onlinePool * 0.05 > 1500 && onlinePool > 0 ? 1500 / (onlinePool * 0.05) : 1
    addRow({ id: 'onlineShoppingInr', label: 'Online Shopping (select MCCs)', spendInr: s.onlineShoppingInr, eligibleSpendInr: s.onlineShoppingInr, ratePercent: 5, uncappedCashbackInr: round2(s.onlineShoppingInr * 0.05), estimatedCashbackInr: round2(s.onlineShoppingInr * 0.05 * onlineScale), capApplied: s.onlineShoppingInr > 0 && onlineScale < 1, excluded: false, note: '5% on select online MCCs/brands (₹1,500/cycle cap).' })
    addRow({ id: 'travelInr', label: 'Travel & Hotels (select MCCs)', spendInr: s.travelInr, eligibleSpendInr: s.travelInr, ratePercent: 5, uncappedCashbackInr: round2(s.travelInr * 0.05), estimatedCashbackInr: round2(s.travelInr * 0.05 * onlineScale), capApplied: s.travelInr > 0 && onlineScale < 1, excluded: false, note: 'Assumes eligible online travel MCC (shared ₹1,500/cycle cap).' })

    const otherPool = s.offlineShoppingInr + s.otherEligibleInr
    const otherScale = otherPool * 0.01 > 1000 && otherPool > 0 ? 1000 / (otherPool * 0.01) : 1
    addRow({ id: 'offlineShoppingInr', label: 'Offline Shopping', spendInr: s.offlineShoppingInr, eligibleSpendInr: s.offlineShoppingInr, ratePercent: 1, uncappedCashbackInr: round2(s.offlineShoppingInr * 0.01), estimatedCashbackInr: round2(s.offlineShoppingInr * 0.01 * otherScale), capApplied: s.offlineShoppingInr > 0 && otherScale < 1, excluded: false, note: '1% other eligible spends (shared ₹1,000/cycle cap).' })
    addRow({ id: 'otherEligibleInr', label: 'Other Eligible Spending', spendInr: s.otherEligibleInr, eligibleSpendInr: s.otherEligibleInr, ratePercent: 1, uncappedCashbackInr: round2(s.otherEligibleInr * 0.01), estimatedCashbackInr: round2(s.otherEligibleInr * 0.01 * otherScale), capApplied: s.otherEligibleInr > 0 && otherScale < 1, excluded: false, note: '1% other eligible spends (shared ₹1,000/cycle cap).' })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback (MCC 5172–5983).' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments', spendInr: s.utilitiesInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'SmartPay/excluded utility spends modeled at 0%.' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Mastercard — not a RuPay UPI credit card.' })
    notes.push('Groceries and dining assume Swiggy Instamart/Food orders (₹249 min). No renewal waiver documented for BLCK.')
  } else if (card.slug === 'airtel-axis') {
    // Base 1% uncapped unlocks 10% utility capped at 1× base cashback (conservative modeling without separating Airtel vs non-Airtel).
    const basePool = s.onlineShoppingInr + s.groceriesInr + s.diningInr + s.travelInr + s.offlineShoppingInr + s.otherEligibleInr
    const baseCb = basePool * 0.01
    const pushBase = (id: keyof MonthlyCategorySpend, label: string, amt: number, note: string) =>
      addRow({ id, label, spendInr: amt, eligibleSpendInr: amt, ratePercent: 1, uncappedCashbackInr: round2(amt * 0.01), estimatedCashbackInr: round2(amt * 0.01), capApplied: false, excluded: false, note })
    pushBase('onlineShoppingInr', 'Online Shopping', s.onlineShoppingInr, '1% uncapped base rate.')
    pushBase('groceriesInr', 'Groceries', s.groceriesInr, '1% base rate (Blinkit partner 10% wallet offer capped ₹200/mo @ ₹499 MOV not assumed).')
    pushBase('diningInr', 'Dining & Food Delivery', s.diningInr, '1% base rate (Zomato partner 10% wallet offer capped ₹200/mo @ ₹499 MOV not assumed).')
    pushBase('travelInr', 'Travel & Hotels', s.travelInr, '1% uncapped base rate.')
    pushBase('offlineShoppingInr', 'Offline Shopping', s.offlineShoppingInr, '1% uncapped base rate.')
    pushBase('otherEligibleInr', 'Other Eligible Spending', s.otherEligibleInr, '1% uncapped base rate.')

    const utilUncapped = s.utilitiesInr * 0.1
    const utilCap = baseCb * 1
    const utilCb = Math.min(utilUncapped, utilCap)
    addRow({
      id: 'utilitiesInr',
      label: 'Utility Payments (Airtel Thanks App)',
      spendInr: s.utilitiesInr,
      eligibleSpendInr: s.utilitiesInr,
      ratePercent: 10,
      uncappedCashbackInr: round2(utilUncapped),
      estimatedCashbackInr: round2(utilCb),
      capApplied: utilUncapped > utilCap,
      excluded: false,
      note: `Conservative 10% utility rate capped at 1× base (1%) cashback = ₹${round2(utilCap)} (w.e.f. 12 Apr 2026).`,
    })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback.' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Visa card — UPI excluded from partner 10% offer.' })
    notes.push('Airtel telecom bills via Airtel Thanks earn 25% capped at 2× base cashback; calculator models utilities conservatively at 10% capped at 1× base cashback.')
  } else if (card.slug === 'amazon-pay-icici') {
    const prime = options.isAmazonPrime !== false
    const amzRate = prime ? 0.05 : 0.03
    addRow({
      id: 'onlineShoppingInr',
      label: prime ? 'Online Shopping (modeled as Amazon.in Prime)' : 'Online Shopping (Amazon.in non-Prime)',
      spendInr: s.onlineShoppingInr,
      eligibleSpendInr: s.onlineShoppingInr,
      ratePercent: prime ? 5 : 3,
      uncappedCashbackInr: round2(s.onlineShoppingInr * amzRate),
      estimatedCashbackInr: round2(s.onlineShoppingInr * amzRate),
      capApplied: false,
      excluded: false,
      note: 'Uncapped; credited as Amazon Pay balance (non-Amazon online earns 1%).',
    })
    const pushOne = (id: keyof MonthlyCategorySpend, label: string, amt: number, note: string) =>
      addRow({ id, label, spendInr: amt, eligibleSpendInr: amt, ratePercent: 1, uncappedCashbackInr: round2(amt * 0.01), estimatedCashbackInr: round2(amt * 0.01), capApplied: false, excluded: false, note })
    pushOne('groceriesInr', 'Groceries', s.groceriesInr, '1% uncapped Amazon Pay balance (eligible domestic).')
    pushOne('diningInr', 'Dining & Food Delivery', s.diningInr, '1% uncapped Amazon Pay balance.')
    pushOne('travelInr', 'Travel & Hotels (Domestic)', s.travelInr, '1% domestic (international spends earn 0% w.e.f. 11 Oct 2025).')
    pushOne('offlineShoppingInr', 'Offline Shopping', s.offlineShoppingInr, '1% uncapped Amazon Pay balance.')
    pushOne('otherEligibleInr', 'Other Eligible Spending', s.otherEligibleInr, '1% uncapped Amazon Pay balance.')
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback.' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments (outside Amazon)', spendInr: s.utilitiesInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: '0% on utilities outside Amazon (w.e.f. 11 Oct 2025).' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Visa card — not a RuPay UPI credit card.' })
    notes.push('Rewards are credited as Amazon Pay balance rather than bank statement cash. Online shopping assumes Amazon.in spends.')
  } else if (card.slug === 'flipkart-sbi') {
    const partnerPool = s.onlineShoppingInr + s.travelInr
    const partnerUncapped = partnerPool * 0.05
    const qtrCapMonthlyEq = 4000 / 3
    const scale = partnerUncapped > qtrCapMonthlyEq && partnerUncapped > 0 ? qtrCapMonthlyEq / partnerUncapped : 1
    addRow({ id: 'onlineShoppingInr', label: 'Online Shopping (modeled as Flipkart 5%)', spendInr: s.onlineShoppingInr, eligibleSpendInr: s.onlineShoppingInr, ratePercent: 5, uncappedCashbackInr: round2(s.onlineShoppingInr * 0.05), estimatedCashbackInr: round2(s.onlineShoppingInr * 0.05 * scale), capApplied: s.onlineShoppingInr > 0 && scale < 1, excluded: false, note: '5% Flipkart cap ₹4,000/calendar quarter (~₹1,333/mo).' })
    addRow({ id: 'travelInr', label: 'Travel (modeled as Cleartrip 5%)', spendInr: s.travelInr, eligibleSpendInr: s.travelInr, ratePercent: 5, uncappedCashbackInr: round2(s.travelInr * 0.05), estimatedCashbackInr: round2(s.travelInr * 0.05 * scale), capApplied: s.travelInr > 0 && scale < 1, excluded: false, note: 'Cleartrip has its own ₹4,000/qtr cap.' })
    const baseEntries: Array<[keyof MonthlyCategorySpend, string]> = [['groceriesInr', 'Groceries'], ['diningInr', 'Dining & Food Delivery'], ['offlineShoppingInr', 'Offline Shopping'], ['otherEligibleInr', 'Other Eligible']]
    for (const [id, lbl] of baseEntries) {
      addRow({ id, label: lbl, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 1, uncappedCashbackInr: round2(s[id] * 0.01), estimatedCashbackInr: round2(s[id] * 0.01), capApplied: false, excluded: false, note: 'Unlimited 1% base rate.' })
    }
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback (1% surcharge waiver max ₹400/cycle).' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments', spendInr: s.utilitiesInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Not eligible per Flipkart SBI T&C booklet.' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Visa card — not a RuPay UPI credit card.' })
    notes.push('Myntra earns 7.5% (own ₹4,000/qtr cap); calculator conservatively models online shopping at 5%. Min txn ₹100.')
  } else if (card.slug === 'hdfc-millennia') {
    const pPool = s.onlineShoppingInr + s.diningInr + s.groceriesInr
    const pUncapped = pPool * 0.05
    const pScale = pUncapped > 1000 && pUncapped > 0 ? 1000 / pUncapped : 1
    const push5 = (id: keyof MonthlyCategorySpend, label: string) =>
      addRow({ id, label, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 5, uncappedCashbackInr: round2(s[id] * 0.05), estimatedCashbackInr: round2(s[id] * 0.05 * pScale), capApplied: s[id] > 0 && pScale < 1, excluded: false, note: '5% on 10 merchants (shared 1,000 CP/mo cap).' })
    push5('onlineShoppingInr', 'Online Shopping (10 Merchants)')
    push5('diningInr', 'Dining / Swiggy / Zomato')
    push5('groceriesInr', 'Groceries (eligible partner)')
    const oPool = s.offlineShoppingInr + s.travelInr + s.otherEligibleInr
    const oUncapped = oPool * 0.01
    const oScale = oUncapped > 1000 && oUncapped > 0 ? 1000 / oUncapped : 1
    const push1 = (id: keyof MonthlyCategorySpend, label: string) =>
      addRow({ id, label, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 1, uncappedCashbackInr: round2(s[id] * 0.01), estimatedCashbackInr: round2(s[id] * 0.01 * oScale), capApplied: s[id] > 0 && oScale < 1, excluded: false, note: '1% other spends (shared 1,000 CP/mo cap).' })
    push1('offlineShoppingInr', 'Offline Shopping')
    push1('travelInr', 'Travel & Hotels')
    push1('otherEligibleInr', 'Other Eligible')
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from CashPoints.' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments', spendInr: s.utilitiesInr, eligibleSpendInr: s.utilitiesInr, ratePercent: 1, uncappedCashbackInr: round2(s.utilitiesInr * 0.01), estimatedCashbackInr: round2(s.utilitiesInr * 0.01 * oScale), capApplied: false, excluded: false, note: 'SmartPay/eligible utilities count toward 1% pool (1% fee above ₹50k/txn).' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Standard Millennia is Visa/MC/Diners.' })
    notes.push('Note: ₹50 redemption fee applies per CashBack statement credit request (w.e.f. 1 Aug 2024, T&Cs p.6).')
  } else if (card.slug === 'axis-ace') {
    const accelUncapped = s.utilitiesInr * 0.05 + s.diningInr * 0.04
    const accelScale = accelUncapped > 500 && accelUncapped > 0 ? 500 / accelUncapped : 1
    addRow({ id: 'utilitiesInr', label: 'Utilities (GPay Android only)', spendInr: s.utilitiesInr, eligibleSpendInr: s.utilitiesInr, ratePercent: 5, uncappedCashbackInr: round2(s.utilitiesInr * 0.05), estimatedCashbackInr: round2(s.utilitiesInr * 0.05 * accelScale), capApplied: s.utilitiesInr > 0 && accelScale < 1, excluded: false, note: 'Shared ₹500/cycle cap with 4% Swiggy/Zomato/Ola.' })
    addRow({ id: 'diningInr', label: 'Dining (Swiggy/Zomato)', spendInr: s.diningInr, eligibleSpendInr: s.diningInr, ratePercent: 4, uncappedCashbackInr: round2(s.diningInr * 0.04), estimatedCashbackInr: round2(s.diningInr * 0.04 * accelScale), capApplied: s.diningInr > 0 && accelScale < 1, excluded: false, note: 'Shared ₹500/cycle cap with 5% GPay utilities.' })
    const bEntries: Array<[keyof MonthlyCategorySpend, string]> = [['onlineShoppingInr', 'Online Shopping'], ['groceriesInr', 'Groceries'], ['travelInr', 'Travel & Hotels'], ['offlineShoppingInr', 'Offline Shopping'], ['otherEligibleInr', 'Other Eligible']]
    for (const [id, lbl] of bEntries) {
      addRow({ id, label: lbl, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 1.5, uncappedCashbackInr: round2(s[id] * 0.015), estimatedCashbackInr: round2(s[id] * 0.015), capApplied: false, excluded: false, note: 'Unlimited 1.5% base cashback.' })
    }
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback.' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Visa card — not a RuPay UPI credit card.' })
    notes.push('5% utility cashback requires Google Pay on Android. Joining fee waived on ₹10,000 in 45 days.')
  } else if (card.slug === 'bobcard-cashback') {
    const oPool = s.onlineShoppingInr + s.diningInr + s.groceriesInr + s.travelInr
    const effOnlineCb = Math.min(oPool * 0.05, 1500) + Math.max(0, oPool - 30000) * 0.01
    const effScale = oPool > 0 ? effOnlineCb / (oPool * 0.05) : 1
    const pushO = (id: keyof MonthlyCategorySpend, label: string) =>
      addRow({ id, label, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 5, uncappedCashbackInr: round2(s[id] * 0.05), estimatedCashbackInr: round2(s[id] * 0.05 * effScale), capApplied: oPool > 30000 && s[id] > 0, excluded: false, note: '5% online cap ₹1,500/mo (excess @ 1%); min 4 txns/cycle.' })
    pushO('onlineShoppingInr', 'Domestic E-commerce')
    pushO('diningInr', 'Dining / Online Food')
    pushO('groceriesInr', 'Online Groceries')
    pushO('travelInr', 'Online Travel')
    addRow({ id: 'offlineShoppingInr', label: 'Domestic POS', spendInr: s.offlineShoppingInr, eligibleSpendInr: s.offlineShoppingInr, ratePercent: 1, uncappedCashbackInr: round2(s.offlineShoppingInr * 0.01), estimatedCashbackInr: round2(s.offlineShoppingInr * 0.01), capApplied: false, excluded: false, note: 'Unlimited 1% cashback.' })
    addRow({ id: 'otherEligibleInr', label: 'Other Eligible', spendInr: s.otherEligibleInr, eligibleSpendInr: s.otherEligibleInr, ratePercent: 1, uncappedCashbackInr: round2(s.otherEligibleInr * 0.01), estimatedCashbackInr: round2(s.otherEligibleInr * 0.01), capApplied: false, excluded: false, note: 'Unlimited 1% cashback.' })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from cashback (1% fuel waiver max ₹250/cycle).' })
    addRow({ id: 'utilitiesInr', label: 'Utilities (Select MCC)', spendInr: s.utilitiesInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded conservatively pending BOBCARD MCC schedule.' })
    addRow({ id: 'upiInr', label: 'UPI Transactions', spendInr: s.upiInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Mastercard — not a RuPay UPI credit card.' })
    notes.push('Requires min 4 transactions/cycle for 5% rate. Spends below ₹100 earn 0%.')
  } else if (card.slug === 'hdfc-moneyback-plus') {
    const pPool = s.onlineShoppingInr + s.groceriesInr + s.diningInr
    const pUncapped = pPool * 0.025
    const pScale = pUncapped > 625 && pUncapped > 0 ? 625 / pUncapped : 1
    const pushP = (id: keyof MonthlyCategorySpend, label: string) =>
      addRow({ id, label, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 2.5, uncappedCashbackInr: round2(s[id] * 0.025), estimatedCashbackInr: round2(s[id] * 0.025 * pScale), capApplied: s[id] > 0 && pScale < 1, excluded: false, note: '20 CP/₹200 × ₹0.25 = 2.5% effective (2,500 CP = ₹625/mo cap).' })
    pushP('onlineShoppingInr', 'Online (Amazon/Flipkart)')
    pushP('groceriesInr', 'Groceries (BigBasket/Reliance)')
    pushP('diningInr', 'Dining (Swiggy)')
    addRow({ id: 'travelInr', label: 'Travel & Hotels', spendInr: s.travelInr, eligibleSpendInr: s.travelInr, ratePercent: 0.25, uncappedCashbackInr: round2(s.travelInr * 0.0025), estimatedCashbackInr: round2(s.travelInr * 0.0025), capApplied: false, excluded: false, note: '2 CP/₹200 × ₹0.25 = 0.25% base.' })
    addRow({ id: 'offlineShoppingInr', label: 'Offline Shopping', spendInr: s.offlineShoppingInr, eligibleSpendInr: s.offlineShoppingInr, ratePercent: 0.25, uncappedCashbackInr: round2(s.offlineShoppingInr * 0.0025), estimatedCashbackInr: round2(s.offlineShoppingInr * 0.0025), capApplied: false, excluded: false, note: '0.25% base.' })
    addRow({ id: 'otherEligibleInr', label: 'Other Eligible', spendInr: s.otherEligibleInr, eligibleSpendInr: s.otherEligibleInr, ratePercent: 0.25, uncappedCashbackInr: round2(s.otherEligibleInr * 0.0025), estimatedCashbackInr: round2(s.otherEligibleInr * 0.0025), capApplied: false, excluded: false, note: '0.25% base.' })
    addRow({ id: 'upiInr', label: 'RuPay UPI (2 RP/₹200)', spendInr: s.upiInr, eligibleSpendInr: s.upiInr, ratePercent: 0.25, uncappedCashbackInr: round2(s.upiInr * 0.0025), estimatedCashbackInr: round2(Math.min(s.upiInr * 0.0025, 125)), capApplied: s.upiInr * 0.0025 > 125, excluded: false, note: 'RuPay variant only: 500 RP/mo cap (₹125).' })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from CashPoints.' })
    addRow({ id: 'utilitiesInr', label: 'Utility Payments', spendInr: s.utilitiesInr, eligibleSpendInr: s.utilitiesInr, ratePercent: 0.25, uncappedCashbackInr: round2(s.utilitiesInr * 0.0025), estimatedCashbackInr: round2(s.utilitiesInr * 0.0025), capApplied: false, excluded: false, note: '0.25% base (1% fee if single txn > ₹50,000).' })
    notes.push('May 2026 T&Cs: 1 CashPoint = up to ₹0.25 (min 2,000 pts = ₹500 to redeem). ₹500 qtrly voucher @ ₹50k/qtr excluded from monthly CB.')
  } else if (card.slug === 'hdfc-freedom') {
    const pPool = s.diningInr + s.groceriesInr
    const pUncapped = pPool * 0.0075
    const pScale = pUncapped > 375 && pUncapped > 0 ? 375 / pUncapped : 1
    addRow({ id: 'diningInr', label: 'Dining (Swiggy/BookMyShow)', spendInr: s.diningInr, eligibleSpendInr: s.diningInr, ratePercent: 0.75, uncappedCashbackInr: round2(s.diningInr * 0.0075), estimatedCashbackInr: round2(s.diningInr * 0.0075 * pScale), capApplied: s.diningInr > 0 && pScale < 1, excluded: false, note: '10 CP/₹200 × ₹0.15 = 0.75% (cap 2,500 CP = ₹375/mo).' })
    addRow({ id: 'groceriesInr', label: 'Groceries (BigBasket)', spendInr: s.groceriesInr, eligibleSpendInr: s.groceriesInr, ratePercent: 0.75, uncappedCashbackInr: round2(s.groceriesInr * 0.0075), estimatedCashbackInr: round2(s.groceriesInr * 0.0075 * pScale), capApplied: s.groceriesInr > 0 && pScale < 1, excluded: false, note: '0.75% effective (shared ₹375/mo cap).' })
    const bEntries: Array<[keyof MonthlyCategorySpend, string]> = [['onlineShoppingInr', 'Online Shopping'], ['travelInr', 'Travel & Hotels'], ['offlineShoppingInr', 'Offline Shopping'], ['utilitiesInr', 'Utilities'], ['otherEligibleInr', 'Other Eligible']]
    for (const [id, lbl] of bEntries) {
      addRow({ id, label: lbl, spendInr: s[id], eligibleSpendInr: s[id], ratePercent: 0.075, uncappedCashbackInr: round2(s[id] * 0.00075), estimatedCashbackInr: round2(s[id] * 0.00075), capApplied: false, excluded: false, note: '1 CP/₹200 × ₹0.15 = 0.075% base.' })
    }
    addRow({ id: 'upiInr', label: 'RuPay UPI (1 RP/₹200)', spendInr: s.upiInr, eligibleSpendInr: s.upiInr, ratePercent: 0.075, uncappedCashbackInr: round2(s.upiInr * 0.00075), estimatedCashbackInr: round2(Math.min(s.upiInr * 0.00075, 75)), capApplied: s.upiInr * 0.00075 > 75, excluded: false, note: 'RuPay variant only: 500 RP/mo cap (₹75).' })
    addRow({ id: 'fuelInr', label: 'Fuel', spendInr: s.fuelInr, eligibleSpendInr: 0, ratePercent: 0, uncappedCashbackInr: 0, estimatedCashbackInr: 0, capApplied: false, excluded: true, note: 'Excluded from CashPoints.' })
    notes.push('May 2026 T&Cs: 1 CashPoint = ₹0.15 statement credit (10X = 0.75% effective, not 10%).')
  } else {
    // Generic fallback for any future card added to content/cards/
    isCompleteEstimate = false
    notes.push('Detailed category-level calculator rules are not yet configured for this card; showing base verified info only.')
    const baseRate = card.cashbackRules.find((r) => r.isBaseRate)?.ratePercent ?? null
    if (baseRate == null) {
      notes.push('Base cashback rate is not verified.')
    }
    const entries: Array<[keyof MonthlyCategorySpend, string]> = [
      ['onlineShoppingInr', 'Online Shopping'],
      ['groceriesInr', 'Groceries'],
      ['diningInr', 'Dining & Food Delivery'],
      ['fuelInr', 'Fuel'],
      ['travelInr', 'Travel & Hotels'],
      ['utilitiesInr', 'Utility Payments'],
      ['offlineShoppingInr', 'Offline Shopping'],
      ['upiInr', 'UPI Transactions'],
      ['otherEligibleInr', 'Other Eligible Spending'],
    ]
    for (const [id, label] of entries) {
      const amt = s[id]
      const cb = baseRate != null ? round2((amt * baseRate) / 100) : 0
      addRow({
        id,
        label,
        spendInr: amt,
        eligibleSpendInr: baseRate != null ? amt : 0,
        ratePercent: baseRate,
        uncappedCashbackInr: cb,
        estimatedCashbackInr: cb,
        capApplied: false,
        excluded: false,
        note: baseRate != null ? `Base ${baseRate}% estimate (check card caps/exclusions).` : 'Rate not verified.',
      })
    }
  }

  const eligibleMonthlySpendInr = round2(breakdown.reduce((sum, row) => sum + row.eligibleSpendInr, 0))
  const excludedMonthlySpendInr = round2(totalMonthlySpendInr - eligibleMonthlySpendInr)
  const monthlyCashbackInr = round2(breakdown.reduce((sum, row) => sum + row.estimatedCashbackInr, 0))
  const annualCashbackInr = round2(monthlyCashbackInr * 12)
  const netAnnualBenefitInr =
    annualFeeWithGstInr !== null ? round2(annualCashbackInr - annualFeeWithGstInr) : null

  notes.push('Assumes steady monthly spending across 12 billing cycles. Actual cashback depends on MCC coding and issuer terms.')

  return {
    card,
    totalMonthlySpendInr,
    eligibleMonthlySpendInr,
    excludedMonthlySpendInr,
    monthlyCashbackInr,
    monthlyRewardValueInr: null, // None of the 4 verified cards use unverified points conversions
    annualCashbackInr,
    annualFeeWithGstInr,
    feeWaived,
    netAnnualBenefitInr,
    isCompleteEstimate,
    breakdown,
    notes,
  }
}
