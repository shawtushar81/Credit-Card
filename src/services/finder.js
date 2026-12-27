/**
 * Zero-storage Smart Card Finder (Section 5B & Rule 3).
 * Answers are evaluated in memory per request and never persisted.
 * Never guarantees approval or credit limits.
 */

function evaluateFinder(publishedCards, answers = {}) {
  const spendFocus = String(answers.primarySpend || 'skip');
  const benefitPref = String(answers.benefitType || 'skip');
  const monthlySpendBand = String(answers.monthlySpend || 'skip');
  const firstCard = String(answers.firstCard || 'skip');
  const feeComfort = String(answers.feeComfort || 'skip');

  const estimatedAnnualSpend = {
    under_10k: 8000 * 12,
    '10k_25k': 17500 * 12,
    '25k_50k': 35000 * 12,
    above_50k: 60000 * 12
  }[monthlySpendBand] || null;

  const filtered = publishedCards.filter((card) => {
    const fee = Number(card.annual_fee_gst_inr || 0);
    if (feeComfort === 'ltf_only') return Boolean(card.is_lifetime_free);
    if (feeComfort === 'up_to_600') return fee <= 600;
    if (feeComfort === 'up_to_1500') return fee <= 1500;
    return true;
  });

  const pool = filtered.length > 0 ? filtered : publishedCards;

  const scored = pool.map((card) => {
    let score = 0;
    const reasons = [];
    const cats = Array.isArray(card.category_slugs) ? card.category_slugs : [];

    if (spendFocus !== 'skip') {
      if (spendFocus === 'online' && cats.includes('shopping')) {
        score += 40;
        reasons.push('Strong fit for general or marketplace online spending');
      } else if (spendFocus === 'food_quick' && cats.includes('dining')) {
        score += 40;
        reasons.push('Tailored rates on food delivery and quick commerce');
      } else if (spendFocus === 'upi' && cats.includes('cashback') && card.slug === 'kiwi-rupay') {
        score += 45;
        reasons.push('Supports RuPay UPI Scan & Pay merchant QR cashback');
      } else if (spendFocus === 'bills_airtel' && card.slug === 'axis-airtel') {
        score += 45;
        reasons.push('Dedicated Airtel Thanks utility & recharge cashback structure');
      } else {
        score += 10;
      }
    }

    if (benefitPref === 'lifetime_free' && card.is_lifetime_free) {
      score += 30;
      reasons.push('₹0 joining and ₹0 annual fee structure');
    } else if (benefitPref === 'cashback' && cats.includes('cashback')) {
      score += 20;
      reasons.push('Direct statement or wallet cashback without complex point redemption');
    } else if (benefitPref === 'low_fee' && Number(card.annual_fee_gst_inr || 0) <= 600) {
      score += 20;
      reasons.push('Low annual fee commitment (under ₹600 incl. GST)');
    }

    if (firstCard === 'yes') {
      if (cats.includes('beginner') || card.is_lifetime_free) {
        score += 25;
        reasons.push('Lower fixed-fee risk for a first-time cardholder');
      }
    }

    if (estimatedAnnualSpend !== null) {
      const waiver = Number(card.waiver_spend_inr || 0);
      if (card.is_lifetime_free) {
        score += 15;
        reasons.push('No annual spend threshold needed to avoid renewal fee');
      } else if (waiver > 0 && estimatedAnnualSpend >= waiver) {
        score += 18;
        reasons.push(`Estimated spend may qualify for the ₹${waiver.toLocaleString('en-IN')} renewal waiver`);
      } else if (estimatedAnnualSpend < 120000 && Number(card.annual_fee_gst_inr || 0) >= 1000) {
        score -= 10;
        reasons.push('Note: Annual fee + GST requires higher monthly spend to break even');
      }
    }

    if (reasons.length === 0) {
      reasons.push(`Verified ${card.card_type || 'cashback'} card from ${card.bank_name}`);
    }

    return {
      card,
      score,
      reasons
    };
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    answers: { spendFocus, benefitPref, monthlySpendBand, firstCard, feeComfort },
    usedFeeFallback: filtered.length === 0 && publishedCards.length > 0,
    recommendations: scored
  };
}

module.exports = { evaluateFinder };
