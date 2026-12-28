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
  const cap = input.monthlyCapInr != null && Number.isFinite(input.monthlyCapInr) && input.monthlyCapInr >= 0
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
    notes.push(`Monthly cap of ₹${cap.toLocaleString('en-IN')} reduced estimated cashback from ₹${uncappedMonthlyCashbackInr.toLocaleString('en-IN')}.`)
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
  netAnnualBenefitInr: number
  breakdownNote: string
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

  // 1. CASHBACK SBI Card (w.e.f. 1 April 2026)
  // 5% online (₹2,000/cycle cap) + 1% offline POS (₹2,000/cycle cap)
  const sbiOnlinePool = online + amazon + swiggy
  const sbiOnlineCb = Math.min(sbiOnlinePool * 0.05, 2000)
  const sbiOfflineCb = Math.min(offline * 0.01, 2000)
  const sbiMonthly = round2(sbiOnlineCb + sbiOfflineCb)
  const sbiAnnualCb = round2(sbiMonthly * 12)
  const sbiWaived = totalAnnualEligiblePlusExcluded >= 200000
  const sbiFee = sbiWaived ? 0 : 1178.82

  // 2. Swiggy BLCK HDFC Bank Credit Card (15 Oct 2026 T&Cs)
  // 10% Swiggy (₹1,500 cap) + 5% select online (₹1,500 cap) + 1% other (₹1,000 cap). No ₹2L renewal waiver.
  const hdfcSwiggyCb = Math.min(swiggy * 0.1, 1500)
  const hdfcOnlineCb = Math.min((online + amazon) * 0.05, 1500)
  const hdfcOtherCb = Math.min(offline * 0.01, 1000)
  const hdfcMonthly = round2(hdfcSwiggyCb + hdfcOnlineCb + hdfcOtherCb)
  const hdfcAnnualCb = round2(hdfcMonthly * 12)
  const hdfcFee = 1180

  // 3. Airtel Axis Bank Credit Card (w.e.f. 12 April 2026)
  // Base 1% uncapped on (online + offline + amazon + swiggy); 25% Airtel capped at 2× base cb; 10% utility capped at 1× base cb
  const axisBaseSpend = online + offline + amazon + swiggy
  const axisBaseCb = axisBaseSpend * 0.01
  const axisAirtelCb = Math.min(airtel * 0.25, axisBaseCb * 2)
  const axisUtilCb = Math.min(utilities * 0.1, axisBaseCb * 1)
  const axisMonthly = round2(axisBaseCb + axisAirtelCb + axisUtilCb)
  const axisAnnualCb = round2(axisMonthly * 12)
  const axisWaived = totalAnnualEligiblePlusExcluded >= 200000
  const axisFee = axisWaived ? 0 : 590

  // 4. Amazon Pay ICICI Bank Credit Card (MITC + T&Cs)
  // 5% Prime / 3% Non-Prime on Amazon + 1% others (uncapped; utilities outside Amazon = 0%)
  const iciciAmazonRate = spend.isAmazonPrime ? 0.05 : 0.03
  const iciciAmazonCb = amazon * iciciAmazonRate
  const iciciOtherCb = (online + offline + swiggy) * 0.01
  const iciciMonthly = round2(iciciAmazonCb + iciciOtherCb)
  const iciciAnnualCb = round2(iciciMonthly * 12)
  const iciciFee = 0

  return [
    {
      cardSlug: 'sbi-cashback',
      cardName: 'CASHBACK SBI Card',
      bank: 'SBI Card',
      monthlyCashbackInr: sbiMonthly,
      annualCashbackInr: sbiAnnualCb,
      annualFeeWithGstInr: sbiFee,
      feeWaived: sbiWaived,
      netAnnualBenefitInr: round2(sbiAnnualCb - sbiFee),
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
      netAnnualBenefitInr: round2(hdfcAnnualCb - hdfcFee),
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
      netAnnualBenefitInr: round2(axisAnnualCb - axisFee),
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
      netAnnualBenefitInr: round2(iciciAnnualCb - iciciFee),
      breakdownNote: `${spend.isAmazonPrime ? '5% Prime' : '3% Non-Prime'} Amazon (₹${round2(iciciAmazonCb)}) + 1% other (₹${round2(iciciOtherCb)}). Credited as Amazon Pay balance.`,
    },
  ].sort((a, b) => b.netAnnualBenefitInr - a.netAnnualBenefitInr)
}
