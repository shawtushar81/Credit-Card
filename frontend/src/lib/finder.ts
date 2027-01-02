import type { CreditCard } from '@/types'
import { computeIsLifetimeFree } from '@/lib/validation'

export type PriorityGoal =
  | 'max-cashback'
  | 'online-shopping'
  | 'lifestyle'
  | 'travel'
  | 'fuel'
  | 'dining'
  | 'lifetime-free'
  | 'premium'

export type SpendCategory =
  | 'amazon-flipkart'
  | 'groceries'
  | 'dining'
  | 'fuel'
  | 'travel'
  | 'utilities'
  | 'offline'
  | 'upi'

export type MonthlySpendBand =
  | ''
  | 'under-5k'
  | '5k-10k'
  | '10k-25k'
  | '25k-50k'
  | '50k-1l'
  | 'above-1l'

export type FeePreference =
  | ''
  | 'free'
  | 'under-500'
  | '500-1000'
  | '1000-2500'
  | 'above-2500'
  | 'open'

export type CardTypePreference =
  | ''
  | 'cashback'
  | 'rewards'
  | 'shopping'
  | 'travel'
  | 'premium'
  | 'none'

export interface FinderAnswers {
  priorities: PriorityGoal[]
  spendCategories: SpendCategory[]
  monthlySpend: MonthlySpendBand
  feePreference: FeePreference
  cardType: CardTypePreference
}

export const INITIAL_FINDER_ANSWERS: FinderAnswers = {
  priorities: [],
  spendCategories: [],
  monthlySpend: '',
  feePreference: '',
  cardType: '',
}

export const PRIORITY_OPTIONS: ReadonlyArray<{ value: PriorityGoal; label: string }> = [
  { value: 'max-cashback', label: 'Maximum cashback' },
  { value: 'online-shopping', label: 'Online shopping rewards' },
  { value: 'lifestyle', label: 'Shopping and lifestyle benefits' },
  { value: 'travel', label: 'Travel benefits' },
  { value: 'fuel', label: 'Fuel savings' },
  { value: 'dining', label: 'Dining and entertainment' },
  { value: 'lifetime-free', label: 'Lifetime-free credit cards' },
  { value: 'premium', label: 'Premium card benefits' },
]

export const SPEND_CATEGORY_OPTIONS: ReadonlyArray<{ value: SpendCategory; label: string }> = [
  { value: 'amazon-flipkart', label: 'Amazon and Flipkart' },
  { value: 'groceries', label: 'Groceries and supermarkets' },
  { value: 'dining', label: 'Restaurants and food delivery' },
  { value: 'fuel', label: 'Fuel' },
  { value: 'travel', label: 'Travel and hotels' },
  { value: 'utilities', label: 'Utility bills and recharges' },
  { value: 'offline', label: 'Offline shopping' },
  { value: 'upi', label: 'UPI payments' },
]

export const MONTHLY_SPEND_OPTIONS: ReadonlyArray<{ value: Exclude<MonthlySpendBand, ''>; label: string; approxAnnualInr: number }> = [
  { value: 'under-5k', label: 'Below ₹5,000', approxAnnualInr: 45000 },
  { value: '5k-10k', label: '₹5,000–₹10,000', approxAnnualInr: 90000 },
  { value: '10k-25k', label: '₹10,000–₹25,000', approxAnnualInr: 210000 },
  { value: '25k-50k', label: '₹25,000–₹50,000', approxAnnualInr: 450000 },
  { value: '50k-1l', label: '₹50,000–₹1,00,000', approxAnnualInr: 900000 },
  { value: 'above-1l', label: 'Above ₹1,00,000', approxAnnualInr: 1500000 },
]

export const FEE_PREFERENCE_OPTIONS: ReadonlyArray<{ value: Exclude<FeePreference, ''>; label: string }> = [
  { value: 'free', label: 'Lifetime free only' },
  { value: 'under-500', label: 'Below ₹500' },
  { value: '500-1000', label: '₹500–₹1,000' },
  { value: '1000-2500', label: '₹1,000–₹2,500' },
  { value: 'above-2500', label: 'Above ₹2,500' },
  { value: 'open', label: 'Open to paying for valuable benefits' },
]

export const CARD_TYPE_OPTIONS: ReadonlyArray<{ value: Exclude<CardTypePreference, ''>; label: string }> = [
  { value: 'cashback', label: 'Cashback-focused' },
  { value: 'rewards', label: 'Reward-points-focused' },
  { value: 'shopping', label: 'Shopping-focused' },
  { value: 'travel', label: 'Travel-focused' },
  { value: 'premium', label: 'Premium lifestyle' },
  { value: 'none', label: 'No preference' },
]

export interface FinderRecommendation {
  card: CreditCard
  score: number
  matchReasons: string[]
  limitations: string[]
}

function passesFeePreference(card: CreditCard, feePref: FeePreference): boolean {
  if (!feePref || feePref === 'open' || feePref === 'above-2500') return true
  const isLtf = computeIsLifetimeFree(card.joiningFee, card.annualFee)
  const annual = card.annualFee.amountInr

  if (feePref === 'free') return isLtf
  // Missing annual fee is NEVER treated as free or within a cap.
  if (annual === null) return false
  if (feePref === 'under-500') return annual < 500
  if (feePref === '500-1000') return annual <= 1000
  if (feePref === '1000-2500') return annual <= 2500
  return true
}

function collectLimitations(card: CreditCard): string[] {
  const notes: string[] = []
  const cappedRule = card.cashbackRules.find((r) => r.capType !== 'none' && r.capNote)
  if (cappedRule?.capNote) {
    notes.push(cappedRule.capNote)
  }
  if (card.exclusions.length > 0) {
    const sample = card.exclusions.slice(0, 3).map((e) => e.label).join(', ')
    notes.push(`Exclusions include: ${sample}${card.exclusions.length > 3 ? ` (+${card.exclusions.length - 3} more)` : ''}.`)
  }
  if (card.eligibility?.inviteOnly) {
    notes.push('Application is invite-only.')
  } else if (!card.eligibility) {
    notes.push('Eligibility criteria not verified in reviewed PDFs.')
  }
  if (card.cons.length > 0 && notes.length < 3) {
    notes.push(card.cons[0])
  }
  return notes.slice(0, 3)
}

/**
 * Transparent, deterministic card recommendation engine over verified local card data.
 * - Strictly excludes cards failing the mandatory annual-fee filter (null != 0).
 * - Scores purely on verified categories, cashback rules, waivers, and facts — never commission.
 */
export function recommendCards(
  cards: readonly CreditCard[],
  answers: FinderAnswers
): FinderRecommendation[] {
  const approxAnnual =
    MONTHLY_SPEND_OPTIONS.find((m) => m.value === answers.monthlySpend)?.approxAnnualInr ?? null

  const results: FinderRecommendation[] = []

  for (const card of cards) {
    if (!passesFeePreference(card, answers.feePreference)) continue

    const isLtf = computeIsLifetimeFree(card.joiningFee, card.annualFee)
    const reasons: string[] = []
    let score = 0

    // Step 1: Priority Goals (3 pts each)
    for (const goal of answers.priorities) {
      if (goal === 'max-cashback' && card.cashbackRules.some((r) => r.ratePercent !== null && r.ratePercent >= 5)) {
        score += 3
        reasons.push('Offers verified 5%+ cashback on eligible categories (caps/exclusions apply).')
      } else if (goal === 'online-shopping' && (card.categories.includes('shopping') || card.cashbackRules.some((r) => r.channel === 'online'))) {
        score += 3
        reasons.push('Supports online shopping cashback rewards.')
      } else if (goal === 'lifestyle' && (card.categories.includes('shopping') || card.categories.includes('dining'))) {
        score += 3
        reasons.push('Covers shopping and lifestyle/dining categories.')
      } else if (goal === 'travel' && (card.categories.includes('travel') || card.charges.some((ch) => /forex|foreign currency/i.test(ch.label) && ch.ratePercent != null && ch.ratePercent <= 2))) {
        score += 3
        const forex = card.charges.find((ch) => /forex|foreign currency/i.test(ch.label))
        reasons.push(
          forex?.ratePercent != null
            ? `Verified lower ${forex.ratePercent}% (+ GST) forex markup for international spends.`
            : 'Listed in travel category.'
        )
      } else if (goal === 'fuel' && (card.categories.includes('fuel') || card.otherFacts.some((f) => /fuel surcharge waiver/i.test(f.label)))) {
        score += 2
        reasons.push('Documents a fuel surcharge waiver (fuel spends themselves earn 0% cashback).')
      } else if (goal === 'dining' && (card.categories.includes('dining') || card.cashbackRules.some((r) => /swiggy|zomato|dine|food/i.test(`${r.label} ${r.merchants || ''}`)))) {
        score += 3
        reasons.push('Offers verified food delivery or dining cashback benefits.')
      } else if (goal === 'lifetime-free' && isLtf) {
        score += 4
        reasons.push('Verified ₹0 joining and ₹0 annual fee (lifetime free).')
      } else if (goal === 'premium' && card.categories.includes('premium')) {
        score += 3
        reasons.push('Matches premium card category.')
      }
    }

    // Step 2: Spending Categories (3 pts each)
    for (const spend of answers.spendCategories) {
      if (spend === 'amazon-flipkart') {
        const hasAmazon = card.cashbackRules.some((r) => /amazon/i.test(`${r.label} ${r.merchants || ''}`))
        const hasOnline = card.cashbackRules.some((r) => r.channel === 'online')
        if (hasAmazon) {
          score += 4
          reasons.push('Has dedicated verified cashback tiers on Amazon.in.')
        } else if (hasOnline) {
          score += 2
          reasons.push('Eligible online marketplace spends earn online cashback rate (verify MCC).')
        }
      } else if (spend === 'groceries' && card.cashbackRules.some((r) => /instamart|blinkit|grocery/i.test(`${r.label} ${r.merchants || ''}`))) {
        score += 3
        reasons.push('Includes verified cashback on quick-commerce / grocery partner apps.')
      } else if (spend === 'dining' && card.cashbackRules.some((r) => /swiggy|zomato|dine|food/i.test(`${r.label} ${r.merchants || ''}`))) {
        score += 3
        reasons.push('Verified rewards on food delivery / dining partners.')
      } else if (spend === 'fuel' && card.otherFacts.some((f) => /fuel surcharge waiver/i.test(f.label))) {
        score += 2
        reasons.push('Verified fuel surcharge waiver documented in official T&Cs.')
      } else if (spend === 'travel' && card.charges.some((ch) => /forex|foreign currency/i.test(ch.label))) {
        score += 2
        reasons.push('Verified forex markup disclosed for international travel spends.')
      } else if (spend === 'utilities' && card.cashbackRules.some((r) => /utility|utilities|airtel|broadband|dth/i.test(`${r.label} ${r.merchants || ''}`))) {
        score += 4
        reasons.push('Verified cashback tier for utility/telecom payments (subject to app & cap rules).')
      } else if (spend === 'offline' && card.cashbackRules.some((r) => r.channel === 'offline' || r.channel === 'any')) {
        score += 2
        reasons.push('Verified base/offline cashback rate on eligible POS spends.')
      } else if (spend === 'upi' && card.cashbackRules.some((r) => r.channel === 'upi')) {
        score += 3
        reasons.push('Verified UPI cashback rule documented.')
      }
    }

    // Step 3: Monthly spend vs renewal waiver / low fee (up to 2 pts)
    if (approxAnnual !== null) {
      const renewalWaiver = card.waivers.find((w) => w.appliesTo === 'renewal' && w.spendInr != null)
      if (isLtf && approxAnnual <= 100000) {
        score += 2
        reasons.push('Zero annual fee avoids fee drag at lower monthly spend.')
      } else if (renewalWaiver?.spendInr != null && approxAnnual >= renewalWaiver.spendInr) {
        score += 2
        reasons.push(`Approximate annual spend may meet the ₹${renewalWaiver.spendInr.toLocaleString('en-IN')} renewal fee waiver milestone.`)
      } else if (card.annualFee.amountInr !== null && card.annualFee.amountInr <= 500 && approxAnnual <= 150000) {
        score += 1
        reasons.push('Lower fixed annual fee suits modest monthly spending.')
      }
    }

    // Step 4: Fee preference bonus for exact match
    if (answers.feePreference === 'free' && isLtf) {
      score += 2
    } else if (answers.feePreference && answers.feePreference !== 'open' && card.annualFee.amountInr !== null) {
      score += 1
    }

    // Step 5: Card Type preference (2 pts)
    if (answers.cardType && answers.cardType !== 'none') {
      if (answers.cardType === 'cashback' && card.categories.includes('cashback')) {
        score += 2
        reasons.push('Categorised as a cashback-focused credit card.')
      } else if (answers.cardType === 'shopping' && card.categories.includes('shopping')) {
        score += 2
        reasons.push('Categorised as a shopping-focused credit card.')
      } else if (answers.cardType === 'travel' && card.categories.includes('travel')) {
        score += 2
        reasons.push('Categorised as a travel-focused credit card.')
      } else if (answers.cardType === 'premium' && card.categories.includes('premium')) {
        score += 2
        reasons.push('Categorised as a premium lifestyle card.')
      }
    }

    // Deduplicate reasons
    const uniqueReasons = Array.from(new Set(reasons))

    const hasUserPreference =
      answers.priorities.length > 0 ||
      answers.spendCategories.length > 0 ||
      Boolean(answers.cardType && answers.cardType !== 'none')

    // If user selected specific priorities/spends/type, require at least one real feature match
    if (hasUserPreference && uniqueReasons.length === 0) continue

    results.push({
      card,
      score,
      matchReasons:
        uniqueReasons.length > 0
          ? uniqueReasons
          : ['Passed your selected annual fee preference (answer more questions to tailor matches).'],
      limitations: collectLimitations(card),
    })
  }

  return results.sort((a, b) => b.score - a.score || a.card.name.localeCompare(b.card.name))
}
