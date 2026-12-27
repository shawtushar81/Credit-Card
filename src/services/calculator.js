/**
 * Verified Cashback & Net Benefit Calculator Engine
 * Rules aligned strictly with docs/card-verification.md (2026-12-27).
 * Never presents estimates as guaranteed returns.
 */

const CARD_RULES = {
  'sbi-cashback': {
    id: 'sbi-cashback',
    name: 'SBI Cashback Credit Card',
    bank: 'SBI Card',
    annualFeeGst: 1179,
    waiverSpend: 200000,
    isLtf: false,
    evaluateMonthly(input) {
      const eligibleOnline =
        (input.amazon || 0) +
        (input.flipkartMyntra || 0) +
        (input.otherOnline || 0) +
        (input.food || 0) +
        (input.quickCommerce || 0);
      const eligibleOffline = input.offlinePos || 0;

      const onlineCap = 2000;
      const offlineCap = 2000;

      const rawOnline = eligibleOnline * 0.05;
      const rawOffline = eligibleOffline * 0.01;

      const onlineCb = Math.min(rawOnline, onlineCap);
      const offlineCb = Math.min(rawOffline, offlineCap);
      const monthlyCb = onlineCb + offlineCb;
      const eligibleAnnualSpend = (eligibleOnline + eligibleOffline) * 12;
      const feeWaived = eligibleAnnualSpend >= this.waiverSpend;
      const effectiveFee = feeWaived ? 0 : this.annualFeeGst;
      const annualGross = monthlyCb * 12;
      const netAnnual = annualGross - effectiveFee;

      return {
        monthlyCashback: monthlyCb,
        annualGrossCashback: annualGross,
        applicableCapText: '₹2,000/cycle (5% Online) + ₹2,000/cycle (1% Offline)',
        capHit: rawOnline > onlineCap || rawOffline > offlineCap,
        effectiveFee,
        feeWaived,
        netAnnualBenefit: netAnnual,
        methodology: [
          'Online spends (Amazon, Flipkart/Myntra, other online, food & quick commerce) earn 5%, capped at ₹2,000/billing cycle.',
          'Offline POS spends earn 1%, capped at ₹2,000/billing cycle; UPI QR, utilities, and fuel earn 0%.',
          'Renewal fee (₹999 + 18% GST = ₹1,179) waived if annual eligible spend ≥ ₹2,00,000.'
        ]
      };
    }
  },

  'hdfc-swiggy-blck': {
    id: 'hdfc-swiggy-blck',
    name: 'Swiggy BLCK HDFC Bank Card',
    bank: 'HDFC Bank',
    annualFeeGst: 1180,
    waiverSpend: 0, // Verified: Swiggy BLCK has no ₹2L renewal fee waiver; Year-1 joining fee waived on ₹75k/90d only
    isLtf: false,
    evaluateMonthly(input) {
      const swiggyEligible = input.swiggyMinTxnOk === false ? 0 : (input.food || 0) + (input.quickCommerce || 0);
      const online5Spend = (input.amazon || 0) + (input.flipkartMyntra || 0);
      const other1Spend = (input.otherOnline || 0) + (input.offlinePos || 0);

      const rawSwiggy = swiggyEligible * 0.10;
      const rawOnline = online5Spend * 0.05;
      const rawOther = other1Spend * 0.01;

      const swiggyCb = Math.min(rawSwiggy, 1500);
      const onlineCb = Math.min(rawOnline, 1500);
      const otherCb = Math.min(rawOther, 1000);
      const monthlyCb = swiggyCb + onlineCb + otherCb;
      const annualGross = monthlyCb * 12;
      const effectiveFee = this.annualFeeGst;
      const netAnnual = annualGross - effectiveFee;

      return {
        monthlyCashback: monthlyCb,
        annualGrossCashback: annualGross,
        applicableCapText: '₹1,500/cycle (10% Swiggy) + ₹1,500/cycle (5% Online) + ₹1,000/cycle (1% Other)',
        capHit: rawSwiggy > 1500 || rawOnline > 1500 || rawOther > 1000,
        effectiveFee,
        feeWaived: false,
        netAnnualBenefit: netAnnual,
        methodology: [
          '10% on Swiggy Food/Instamart (min ₹249 order assumed unless unchecked), capped at ₹1,500/cycle.',
          '5% on top online merchants (Amazon/Flipkart/Myntra model, min ₹100), capped at ₹1,500/cycle.',
          '1% on other eligible spends (min ₹100), capped at ₹1,000/cycle. Fuel/utilities/rent/wallet excluded.',
          'Annual renewal fee ₹1,000 + 18% GST = ₹1,180 (Swiggy BLCK has no ₹2L renewal waiver in verified T&Cs).'
        ]
      };
    }
  },

  'axis-airtel': {
    id: 'axis-airtel',
    name: 'Airtel Axis Bank Credit Card',
    bank: 'Axis Bank',
    annualFeeGst: 590,
    waiverSpend: 200000,
    isLtf: false,
    evaluateMonthly(input) {
      const baseEligible =
        (input.amazon || 0) +
        (input.flipkartMyntra || 0) +
        (input.otherOnline || 0) +
        (input.offlinePos || 0);
      const baseCb = baseEligible * 0.01; // 1% base cashback (uncapped)

      // Verified April 2026 rule: 25% Airtel capped at 2x base (1%) cashback; 10% Utility capped at 1x base (1%) cashback
      const airtelCap = baseCb * 2;
      const utilityCap = baseCb * 1;
      const rawAirtel = (input.airtelBills || 0) * 0.25;
      const rawUtility = (input.otherUtilities || 0) * 0.10;

      const airtelCb = Math.min(rawAirtel, airtelCap);
      const utilityCb = Math.min(rawUtility, utilityCap);

      // Zomato/Blinkit/District 10% value back (MOV ₹499; capped at ₹200/partner/mo; no 1% Axis cashback)
      const foodPartnerCb = input.partnerMovOk === false ? 0 : Math.min((input.food || 0) * 0.10, 200);
      const quickPartnerCb = input.partnerMovOk === false ? 0 : Math.min((input.quickCommerce || 0) * 0.10, 200);

      const monthlyCb = baseCb + airtelCb + utilityCb + foodPartnerCb + quickPartnerCb;
      const eligibleAnnualSpend = (baseEligible + (input.airtelBills || 0) + (input.otherUtilities || 0) + (input.food || 0) + (input.quickCommerce || 0)) * 12;
      const feeWaived = eligibleAnnualSpend >= this.waiverSpend;
      const effectiveFee = feeWaived ? 0 : this.annualFeeGst;
      const annualGross = monthlyCb * 12;
      const netAnnual = annualGross - effectiveFee;

      return {
        monthlyCashback: monthlyCb,
        annualGrossCashback: annualGross,
        applicableCapText: `25% Airtel capped at 2× base (₹${Math.round(airtelCap)}), 10% Utility capped at 1× base (₹${Math.round(utilityCap)}); Zomato/Blinkit ₹200/partner/mo`,
        capHit: rawAirtel > airtelCap || rawUtility > utilityCap,
        effectiveFee,
        feeWaived,
        netAnnualBenefit: netAnnual,
        methodology: [
          '1% base cashback on eligible retail/online spends (uncapped).',
          'Per verified April 2026 terms: 25% Airtel Thanks bill cashback is capped at 2× your 1% base cashback; 10% utility cashback is capped at 1× your 1% base cashback (₹0 base spend = ₹0 bill cashback).',
          '10% Zomato & Blinkit value back capped at ₹200/partner/month (MOV ₹499).',
          'Annual fee ₹500 + 18% GST = ₹590 waived on ≥ ₹2,00,000 annual eligible spend.'
        ]
      };
    }
  },

  'icici-amazon': {
    id: 'icici-amazon',
    name: 'Amazon Pay ICICI Credit Card',
    bank: 'ICICI Bank',
    annualFeeGst: 0,
    waiverSpend: 0,
    isLtf: true,
    evaluateMonthly(input) {
      const amazonRate = input.isPrime ? 0.05 : 0.03;
      const amazonCb = (input.amazon || 0) * amazonRate;
      const partnerCb = (input.amazonPartners || 0) * 0.02;
      const otherEligible =
        (input.flipkartMyntra || 0) +
        (input.otherOnline || 0) +
        (input.food || 0) +
        (input.quickCommerce || 0) +
        (input.offlinePos || 0);
      const otherCb = otherEligible * 0.01;
      // Verified Oct 2025 T&C: utility txns outside Amazon & international txns earn 0%
      const monthlyCb = amazonCb + partnerCb + otherCb;
      const annualGross = monthlyCb * 12;

      return {
        monthlyCashback: monthlyCb,
        annualGrossCashback: annualGross,
        applicableCapText: 'No upper monthly cap on Amazon Pay balance earnings',
        capHit: false,
        effectiveFee: 0,
        feeWaived: true,
        netAnnualBenefit: annualGross,
        methodology: [
          `${input.isPrime ? '5% (Prime)' : '3% (Non-Prime)'} uncapped on Amazon.in purchases (credited as Amazon Pay balance).`,
          '2% on Amazon Pay partner merchants (where entered); 1% on other non-Amazon eligible spends.',
          'Utilities outside Amazon, fuel, rent, education, EMI & international spends earn 0%.',
          'Lifetime Free (₹0 joining and ₹0 annual fee).'
        ]
      };
    }
  },

  'kiwi-rupay': {
    id: 'kiwi-rupay',
    name: 'Kiwi RuPay Credit Card',
    bank: 'Kiwi Partner Banks (YES / AU / PNB / Axis)',
    annualFeeGst: 0,
    waiverSpend: 0,
    isLtf: true,
    evaluateMonthly(input) {
      // Verified Rewards Policy: ₹100 multiples only; 6 Kiwis/₹100 = 1.5% Scan & Pay, 2 Kiwis/₹100 = 0.5% Online
      const upiMultiples = Math.floor((input.upiQr || 0) / 100);
      const onlineEligible = (input.amazon || 0) + (input.flipkartMyntra || 0) + (input.otherOnline || 0);
      const onlineMultiples = Math.floor(onlineEligible / 100);

      const scanRate = input.kiwiNeon ? 0.02 : 0.015;
      const rawUpiCb = upiMultiples * 100 * scanRate;
      const rawOnlineCb = onlineMultiples * 100 * 0.005;

      const creditLimit = Number(input.creditLimit) > 0 ? Number(input.creditLimit) : 100000;
      const monthlyCap = creditLimit * 0.01; // Verified: 1% of total credit limit / month
      const rawTotal = rawUpiCb + rawOnlineCb;
      const monthlyCb = Math.min(rawTotal, monthlyCap);
      const annualFeeGst = input.kiwiNeon ? Math.round(999 * 1.18) : 0;
      const annualGross = monthlyCb * 12;

      return {
        monthlyCashback: monthlyCb,
        annualGrossCashback: annualGross,
        applicableCapText: `1% of credit limit / month (₹${Math.round(monthlyCap).toLocaleString('en-IN')} on ₹${creditLimit.toLocaleString('en-IN')} limit)`,
        capHit: rawTotal > monthlyCap,
        effectiveFee: annualFeeGst,
        feeWaived: !input.kiwiNeon,
        netAnnualBenefit: annualGross - annualFeeGst,
        methodology: [
          `UPI Scan & Pay earns ${input.kiwiNeon ? '2% (Kiwi Neon base)' : '1.5%'} strictly in ₹100 transaction multiples (partial ₹99 earns ₹0).`,
          'Online UPI/merchant spends earn 0.5% in ₹100 multiples; fuel, utilities, insurance, jewelry, and govt MCCs earn 0%.',
          'Base cashback is capped monthly at 1% of total credit limit; minimum redemption is 500 Kiwis (₹125).'
        ]
      };
    }
  }
};

function normalizeInput(raw = {}) {
  const num = (v) => Math.max(0, Number(v) || 0);
  return {
    amazon: num(raw.amazon),
    amazonPartners: num(raw.amazonPartners),
    flipkartMyntra: num(raw.flipkartMyntra),
    otherOnline: num(raw.otherOnline),
    food: num(raw.food),
    quickCommerce: num(raw.quickCommerce),
    upiQr: num(raw.upiQr),
    airtelBills: num(raw.airtelBills),
    otherUtilities: num(raw.otherUtilities),
    fuel: num(raw.fuel),
    offlinePos: num(raw.offlinePos),
    isPrime: raw.isPrime !== false && raw.isPrime !== 'false' && raw.isPrime !== '0',
    ltfOnly: raw.ltfOnly === true || raw.ltfOnly === 'true' || raw.ltfOnly === '1',
    kiwiNeon: raw.kiwiNeon === true || raw.kiwiNeon === 'true' || raw.kiwiNeon === '1',
    swiggyMinTxnOk: raw.swiggyMinTxnOk !== false && raw.swiggyMinTxnOk !== 'false',
    partnerMovOk: raw.partnerMovOk !== false && raw.partnerMovOk !== 'false',
    creditLimit: num(raw.creditLimit) || 100000
  };
}

/**
 * Custom manual calculation per Section 5F:
 * monthly spend, category, cashback %, monthly cap, exclusions note, and annual fee + GST.
 */
function calculateCustomScenario(raw = {}) {
  const monthlySpend = Math.max(0, Number(raw.monthlySpend) || 0);
  const excludedSpend = Math.min(monthlySpend, Math.max(0, Number(raw.excludedSpend) || 0));
  const eligibleSpend = Math.max(0, monthlySpend - excludedSpend);
  const cashbackPercent = Math.min(100, Math.max(0, Number(raw.cashbackPercent) || 0));
  const monthlyCap = Math.max(0, Number(raw.monthlyCap) || 0); // 0 means uncapped
  const annualFeeBase = Math.max(0, Number(raw.annualFeeBase) || 0);
  const feeWaiverSpend = Math.max(0, Number(raw.feeWaiverSpend) || 0);

  const uncappedMonthly = eligibleSpend * (cashbackPercent / 100);
  const monthlyCashback = monthlyCap > 0 ? Math.min(uncappedMonthly, monthlyCap) : uncappedMonthly;
  const annualGrossCashback = monthlyCashback * 12;
  const annualFeeGst = Math.round(annualFeeBase * 1.18);
  const annualEligibleSpend = eligibleSpend * 12;
  const feeWaived = annualFeeGst === 0 || (feeWaiverSpend > 0 && annualEligibleSpend >= feeWaiverSpend);
  const effectiveFee = feeWaived ? 0 : annualFeeGst;
  const netAnnualBenefit = annualGrossCashback - effectiveFee;
  const effectiveRate = monthlySpend > 0 ? ((netAnnualBenefit / (monthlySpend * 12)) * 100) : 0;

  return {
    category: String(raw.category || 'Custom Category'),
    monthlySpend,
    excludedSpend,
    eligibleSpend,
    cashbackPercent,
    monthlyCap,
    capApplied: monthlyCap > 0 && uncappedMonthly > monthlyCap,
    monthlyCashback: Math.round(monthlyCashback * 100) / 100,
    annualGrossCashback: Math.round(annualGrossCashback),
    annualFeeGst,
    effectiveFee,
    feeWaived,
    netAnnualBenefit: Math.round(netAnnualBenefit),
    effectiveRatePercent: Math.round(effectiveRate * 100) / 100,
    methodology: [
      `Eligible monthly spend = ₹${monthlySpend.toLocaleString('en-IN')} − ₹${excludedSpend.toLocaleString('en-IN')} excluded = ₹${eligibleSpend.toLocaleString('en-IN')}.`,
      `Uncapped monthly cashback = ${cashbackPercent}% of ₹${eligibleSpend.toLocaleString('en-IN')} = ₹${uncappedMonthly.toFixed(2)}.`,
      monthlyCap > 0 ? `Monthly cap applied: min(₹${uncappedMonthly.toFixed(2)}, ₹${monthlyCap.toLocaleString('en-IN')}) = ₹${monthlyCashback.toFixed(2)}/mo.` : 'No monthly cap entered.',
      `Annual fee with 18% GST = ₹${annualFeeGst.toLocaleString('en-IN')}${feeWaiverSpend > 0 ? ` (waiver at ₹${feeWaiverSpend.toLocaleString('en-IN')}/yr)` : ''}.`
    ]
  };
}

function rankCards(rawInput = {}, allowedSlugs = null) {
  const input = normalizeInput(rawInput);
  const totalMonthlySpend =
    input.amazon +
    input.amazonPartners +
    input.flipkartMyntra +
    input.otherOnline +
    input.food +
    input.quickCommerce +
    input.upiQr +
    input.airtelBills +
    input.otherUtilities +
    input.fuel +
    input.offlinePos;

  const entries = Object.values(CARD_RULES)
    .filter((rule) => !allowedSlugs || allowedSlugs.includes(rule.id))
    .filter((rule) => !input.ltfOnly || rule.isLtf)
    .map((rule) => {
      const result = rule.evaluateMonthly(input);
      const effectiveRatePercent =
        totalMonthlySpend > 0
          ? Math.round((result.netAnnualBenefit / (totalMonthlySpend * 12)) * 10000) / 100
          : 0;
      return {
        slug: rule.id,
        name: rule.name,
        bank: rule.bank,
        isLtf: rule.isLtf,
        ...result,
        monthlyCashback: Math.round(result.monthlyCashback * 100) / 100,
        annualGrossCashback: Math.round(result.annualGrossCashback),
        netAnnualBenefit: Math.round(result.netAnnualBenefit),
        effectiveRatePercent
      };
    })
    .sort((a, b) => b.netAnnualBenefit - a.netAnnualBenefit);

  return {
    input,
    totalMonthlySpend,
    totalAnnualSpend: totalMonthlySpend * 12,
    ranked: entries
  };
}

module.exports = { CARD_RULES, normalizeInput, calculateCustomScenario, rankCards };
