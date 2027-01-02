export interface LandingPageFaq {
  question: string
  answer: string
}

export interface LandingPageConfig {
  slug: string
  navTitle: string
  h1: string
  intro: string
  seoTitle: string
  seoDescription: string
  cardSlugs: string[]
  selectionCriteria: string[]
  howToChooseTitle: string
  howToChoosePoints: Array<{ heading: string; body: string }>
  faqs: LandingPageFaq[]
  relatedLandingSlugs: string[]
  relatedCategoryFilter: string
  lastReviewedAt: string
}

/**
 * Only categories backed by verified local card data are published here.
 * Thin/unverified categories (fuel, travel, premium, rewards, upi,
 * amazon-shopping, flipkart-shopping) are intentionally omitted.
 */
export const PUBLISHED_LANDING_PAGES: readonly LandingPageConfig[] = [
  {
    slug: 'cashback',
    navTitle: 'Cashback Credit Cards',
    h1: 'Best Cashback Credit Cards in India',
    intro:
      'Explore all 10 verified Indian credit cards on this site that earn statement cashback, partner balance, or redeemable CashPoints. Compare joining fees, 18% GST renewal totals, cycle caps, and excluded categories side by side before choosing.',
    seoTitle: 'Cashback Credit Cards in India — Fees, Caps & Exclusions Compared',
    seoDescription:
      'Compare 10 verified Indian cashback credit cards using official bank MITC & KFS terms: cashback rates, monthly caps, GST fees, waivers, and MCC exclusions.',
    cardSlugs: [
      'sbi-cashback',
      'swiggy-blck-hdfc',
      'airtel-axis',
      'amazon-pay-icici',
      'flipkart-sbi',
      'hdfc-millennia',
      'axis-ace',
      'bobcard-cashback',
      'hdfc-moneyback-plus',
      'hdfc-freedom',
    ],
    selectionCriteria: [
      'Direct rupee cashback, Amazon Pay balance, or redeemable CashPoints backed by official bank T&Cs.',
      'Annual and joining fees including 18% GST, plus spend-based waiver thresholds.',
      'Cycle/quarterly caps (fixed rupee caps or base-spend-linked multipliers) and minimum transaction rules.',
      'Published MCC exclusion lists for utilities, rent, wallet loads, fuel, and education.',
      'Official Key Fact Statement (KFS) or MITC availability checked against bank PDFs.',
    ],
    howToChooseTitle: 'How to Choose a Cashback Credit Card',
    howToChoosePoints: [
      {
        heading: 'Check the net return after caps, redemption fees, and GST',
        body: 'A 5% or 10% headline rate stops paying extra once you hit the cycle or quarterly cap. Always subtract GST-inclusive annual fees and any statement redemption fees (such as ₹50 + GST on HDFC Millennia).',
      },
      {
        heading: 'Separate statement cash from CashPoints and partner balance',
        body: 'Direct statement credits reduce your bill anywhere, Amazon Pay ICICI credits Amazon Pay balance, and HDFC MoneyBack+ / Freedom earn CashPoints valued below ₹1 per point.',
      },
      {
        heading: 'Audit your excluded spends first',
        body: 'Rent, wallet loads, fuel, insurance, and utility bills often earn 0% cashback — and on some cards trigger extra 1% + GST processing fees.',
      },
    ],
    faqs: [
      {
        question: 'Which cashback credit card has no annual fee?',
        answer:
          'Among the 10 verified cards on this site, Amazon Pay ICICI Bank Credit Card has ₹0 joining and ₹0 annual fee (lifetime free), per ICICI Bank MITC.',
      },
      {
        question: 'Are utility bills and rent eligible for cashback?',
        answer:
          'Most general cashback cards exclude rent, wallet loads, fuel, and outside-portal utility bills. Airtel Axis offers utility cashback inside the Airtel Thanks app (base-spend-linked cap), and Axis Bank ACE offers 5% on Google Pay Android utility bills inside a ₹500/cycle combined cap.',
      },
      {
        question: 'Does a ₹999 annual fee cost more on my bill?',
        answer:
          'Yes. Indian banks add 18% GST to card fees, so a ₹999 annual fee bills at ₹1,178.82 unless waived by meeting the preceding year spend milestone.',
      },
    ],
    relatedLandingSlugs: ['online-shopping', 'dining', 'lifetime-free', 'beginners'],
    relatedCategoryFilter: 'cashback',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'online-shopping',
    navTitle: 'Online Shopping Credit Cards',
    h1: 'Cashback Credit Cards for Online Shopping in India',
    intro:
      'Compare verified credit cards that reward eligible online retail spends across Amazon, Flipkart, Myntra, and general e-commerce sites, including cycle/quarterly caps and excluded MCC warnings.',
    seoTitle: 'Online Shopping Credit Cards in India — Verified Rates & Caps',
    seoDescription:
      'Compare verified Indian credit cards for online shopping: 5%–7.5% online tiers, Amazon Prime rates, Flipkart/Myntra caps, GST fees, and MCC exclusions.',
    cardSlugs: [
      'sbi-cashback',
      'flipkart-sbi',
      'hdfc-millennia',
      'bobcard-cashback',
      'amazon-pay-icici',
      'swiggy-blck-hdfc',
      'hdfc-moneyback-plus',
    ],
    selectionCriteria: [
      'Verified online earning rates across marketplaces, partner lists, or eligible online MCCs.',
      'Transparent disclosure of billing-cycle and quarterly caps vs uncapped tiers.',
      'Minimum transaction values, min-txn counts (e.g. 4 txns/cycle on BOBCARD Cashback), and Prime membership conditions.',
      'Known exclusions for gift cards (MCC 5947), wallet loads, EMIs, and digital gaming.',
    ],
    howToChooseTitle: 'How to Evaluate Online Shopping Cards',
    howToChoosePoints: [
      {
        heading: 'Broad online vs partner-list loyalty',
        body: 'CASHBACK SBI Card and BOBCARD Cashback cover broad eligible online MCCs, while HDFC Millennia targets 10 listed merchants, Flipkart SBI targets Myntra/Flipkart/Cleartrip, and Amazon Pay ICICI gives uncapped Amazon.in rewards.',
      },
      {
        heading: 'Watch out for gift card and EMI exclusions',
        body: 'Paying online does not guarantee 5%. Purchases coded under gift/novelty MCCs or converted into Merchant/No-Cost EMI frequently earn 0% cashback.',
      },
      {
        heading: 'Compare monthly vs quarterly caps',
        body: 'Flipkart SBI caps accelerated earnings per calendar quarter (₹4,000/qtr), whereas SBI Cashback (₹2,000/cycle) and HDFC Millennia (1,000 CashPoints/mo) cap monthly.',
      },
    ],
    faqs: [
      {
        question: 'Do online shopping cards give 5% on Flipkart and Amazon?',
        answer:
          'CASHBACK SBI Card covers eligible online MCCs generally (₹2,000/cycle cap). HDFC Millennia gives 5% on 10 listed merchants including Amazon and Flipkart (1,000 CashPoints/mo). Amazon Pay ICICI gives 5% (Prime) / 3% (non-Prime) on Amazon.in. Flipkart SBI focuses on 7.5% Myntra and 5% Flipkart/Cleartrip (quarterly caps).',
      },
      {
        question: 'Do No-Cost EMI orders earn cashback?',
        answer:
          'No. Official terms for major cashback cards including SBI Cashback, Swiggy BLCK HDFC, and Amazon Pay ICICI exclude EMI / No-Cost EMI transactions from cashback.',
      },
    ],
    relatedLandingSlugs: ['cashback', 'lifetime-free', 'dining', 'beginners'],
    relatedCategoryFilter: 'shopping',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'dining',
    navTitle: 'Dining & Food Delivery Cards',
    h1: 'Credit Cards for Dining and Food Delivery in India',
    intro:
      'Compare verified cards with dedicated food delivery, dining, and quick-commerce cashback tiers — including exact minimum order values (MOV), partner caps, and renewal fees.',
    seoTitle: 'Dining & Food Delivery Credit Cards in India — Verified Terms',
    seoDescription:
      'Compare verified food delivery and dining credit cards in India: Swiggy BLCK HDFC, Airtel Axis, Axis Bank ACE, and HDFC Millennia caps and fees.',
    cardSlugs: ['swiggy-blck-hdfc', 'airtel-axis', 'axis-ace', 'hdfc-millennia'],
    selectionCriteria: [
      'Explicit food delivery, dining, or quick-commerce cashback tiers in official bank T&Cs.',
      'Exact minimum order values (₹249 on Swiggy BLCK vs ₹499 MOV on Airtel Axis Zomato/Blinkit).',
      'Separate billing-cycle or combined monthly caps and wallet credit rules.',
      'Joining and renewal fees including 18% GST and waiver differences.',
    ],
    howToChooseTitle: 'How to Pick Between Food Delivery Cards',
    howToChoosePoints: [
      {
        heading: 'Match your primary delivery app',
        body: 'Swiggy BLCK HDFC targets Swiggy Food/Instamart/Dineout (10% up to ₹1,500/cycle), Airtel Axis covers Zomato/Blinkit/District, Axis ACE gives 4% on Swiggy/Zomato/Ola (inside ₹500/cycle shared cap), and HDFC Millennia gives 5% on Swiggy/Zomato.',
      },
      {
        heading: 'Notice cash vs CashPoints vs partner-wallet credits',
        body: 'Check whether your food-delivery benefit posts as statement cashback, redeemable CashPoints, or instant partner wallet value.',
      },
      {
        heading: 'Compare the renewal fee impact',
        body: 'Swiggy BLCK HDFC has no renewal fee waiver (₹1,180/yr incl. GST). HDFC Millennia waives at ₹1L/yr, while Airtel Axis and Axis ACE waive renewal at ₹2L/yr.',
      },
    ],
    faqs: [
      {
        question: 'Is Swiggy Liquor eligible for 10% cashback?',
        answer: 'No. Official HDFC Bank combined T&Cs explicitly exclude Swiggy Money Wallet and Swiggy Liquor.',
      },
      {
        question: 'Does Airtel Axis 10% Zomato offer work via UPI?',
        answer:
          'No. Official Airtel Axis cashback T&Cs specify Ecom transactions only (UPI excluded) with a ₹499 MOV on Zomato and Blinkit, capped at ₹200 per partner per month.',
      },
    ],
    relatedLandingSlugs: ['groceries', 'cashback', 'online-shopping'],
    relatedCategoryFilter: 'dining',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'groceries',
    navTitle: 'Grocery & Quick-Commerce Cards',
    h1: 'Cashback Credit Cards for Groceries and Quick Commerce',
    intro:
      'Review verified credit cards that offer specific rewards on quick-commerce and grocery apps (Instamart, Blinkit, and BigBasket), with clear caps, minimum order rules, and renewal fee differences.',
    seoTitle: 'Grocery & Quick-Commerce Credit Cards in India — Verified Caps',
    seoDescription:
      'Compare verified Indian credit cards for Instamart, Blinkit, and BigBasket grocery orders: caps, minimum order values, annual fees with GST, and exclusions.',
    cardSlugs: ['swiggy-blck-hdfc', 'airtel-axis', 'hdfc-moneyback-plus'],
    selectionCriteria: [
      'Official T&Cs explicitly naming quick-commerce/grocery merchants (Instamart, Blinkit, or BigBasket).',
      'Minimum order value rules that affect small everyday top-up orders.',
      'Monthly cap ceilings and real rupee redemption value for CashPoints cards.',
    ],
    howToChooseTitle: 'What to Check for Grocery Spends',
    howToChoosePoints: [
      {
        heading: 'Small basket sizes may miss MOV rules',
        body: 'Swiggy BLCK HDFC requires ₹249 minimum per Swiggy/Instamart order, while Airtel Axis requires ₹499 MOV on Blinkit.',
      },
      {
        heading: 'Check true point value before comparing headline multipliers',
        body: 'HDFC MoneyBack+ markets 10X CashPoints on BigBasket, but at up to ₹0.25/point that equals ~2.5% effective value capped at ₹625/mo — lower than direct 10% cashback tiers.',
      },
    ],
    faqs: [
      {
        question: 'Which card gives higher monthly cap on grocery delivery?',
        answer:
          'Swiggy BLCK HDFC offers up to ₹1,500 per billing cycle shared across Swiggy Food, Instamart, and Dineout (10% rate, min ₹249). Airtel Axis offers up to ₹200/month instant value back on Blinkit (10%, MOV ₹499). HDFC MoneyBack+ caps 10X CashPoints at 2,500 pts/mo (up to ₹625 value).',
      },
    ],
    relatedLandingSlugs: ['dining', 'cashback', 'online-shopping'],
    relatedCategoryFilter: 'dining',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'lifetime-free',
    navTitle: 'Lifetime Free Credit Cards',
    h1: 'Lifetime Free Credit Cards in India (Verified ₹0 Fee)',
    intro:
      'Cards verified from official bank MITCs with strictly ₹0 joining fee and ₹0 annual renewal fee — without hidden spend-waiver thresholds required to keep the card free.',
    seoTitle: 'Lifetime Free Credit Cards in India — Verified ₹0 Annual Fee',
    seoDescription:
      'See verified lifetime free Indian credit cards with ₹0 joining and ₹0 annual fee per official MITC PDFs, and learn how they differ from waivable cards.',
    cardSlugs: ['amazon-pay-icici'],
    selectionCriteria: [
      'Both joining fee AND annual renewal fee strictly documented as ₹0 (NIL) in official bank MITC.',
      'Cards with spend-based fee waivers (e.g. ₹50k or ₹2 Lakh/yr) are intentionally excluded from this list.',
      'Cards whose bank MITCs were blocked or unreachable (such as Kiwi RuPay) remain in draft until verified.',
    ],
    howToChooseTitle: 'Lifetime Free vs Conditionally Waived Cards',
    howToChoosePoints: [
      {
        heading: 'Verify zero joining AND zero renewal fee',
        body: 'A card marketed as "First Year Free" still charges renewal fee + 18% GST from Year 2 onwards unless waived. Only cards with ₹0 joining and ₹0 renewal are true lifetime free.',
      },
      {
        heading: 'Compare annual fee savings against higher cashback caps',
        body: 'At modest monthly spend (under ₹10,000/mo), a ₹0 lifetime free card avoids annual fee drag. At higher online spends, a paid card can sometimes earn more even after paying GST-inclusive fees — test both in our Cashback Calculator.',
      },
    ],
    faqs: [
      {
        question: 'Why is only one card listed here as lifetime free?',
        answer:
          'We only publish cards whose official issuing bank MITC confirms ₹0 joining and ₹0 annual fees. Kiwi RuPay is currently held as a draft because underlying bank MITCs could not be opened during verification.',
      },
      {
        question: 'Is Amazon Pay ICICI invite-only?',
        answer:
          'Yes. ICICI Bank lists Amazon Pay ICICI as an invite-only program through the Amazon app, requiring minimum age 18 and ₹30,000/month income.',
      },
    ],
    relatedLandingSlugs: ['cashback', 'online-shopping', 'beginners'],
    relatedCategoryFilter: 'lifetime-free',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'beginners',
    navTitle: 'Beginner-Friendly Credit Cards',
    h1: 'Starter & Beginner-Friendly Credit Cards in India',
    intro:
      'Compare verified entry-level credit cards with low annual fees (₹0–₹590 incl. 18% GST) and attainable ₹50,000/year waiver milestones — including transparent effective CashPoints math so you avoid 10X marketing traps.',
    seoTitle: 'Beginner Credit Cards in India — Low Fee & Verified Terms',
    seoDescription:
      'Compare beginner-friendly Indian credit cards with ₹0 to ₹590 GST-inclusive fees, ₹50k renewal waivers, and real CashPoints redemption values.',
    cardSlugs: ['amazon-pay-icici', 'hdfc-moneyback-plus', 'hdfc-freedom'],
    selectionCriteria: [
      'Low annual fees (₹0 lifetime free or ₹500 + 18% GST = ₹590/yr).',
      'Low renewal waiver threshold (₹50,000/year on HDFC MoneyBack+ and HDFC Freedom).',
      'Honest effective return disclosure distinguishing ₹0.15–₹0.25 CashPoints from true statement cashback.',
    ],
    howToChooseTitle: 'What Beginners Should Check First',
    howToChoosePoints: [
      {
        heading: 'Ignore "10X" headline labels without point value',
        body: 'HDFC Freedom earns 10X CashPoints worth ~₹0.15/pt (~0.75% effective), while MoneyBack+ earns up to ₹0.25/pt (~2.5% effective). Always multiply earn rate by actual statement redemption value.',
      },
      {
        heading: 'Keep fixed fees low while building history',
        body: 'Starting with ₹0 (Amazon Pay ICICI) or a ₹50k-waivable card keeps annual fee drag minimal if your monthly spend is under ₹10,000.',
      },
      {
        heading: 'Always pay the full Total Amount Due',
        body: 'Credit card finance charges often exceed 36%–45% p.a. Paying only the Minimum Amount Due quickly wipes out any cashback earned.',
      },
    ],
    faqs: [
      {
        question: 'Which starter card has the easiest annual fee waiver?',
        answer:
          'Among verified cards here, Amazon Pay ICICI is permanently ₹0 lifetime free. Both HDFC MoneyBack+ and HDFC Freedom waive the ₹500 + GST renewal fee at ₹50,000 annual spend.',
      },
      {
        question: 'Is HDFC MoneyBack+ better than HDFC Freedom for rewards?',
        answer:
          'Per official HDFC May 2026 T&Cs, MoneyBack+ offers higher effective CashPoints value (up to 2.5% on 5 partners vs ~0.75% on Freedom), so compare both side by side in our Comparison Lab before choosing.',
      },
    ],
    relatedLandingSlugs: ['lifetime-free', 'cashback', 'online-shopping'],
    relatedCategoryFilter: 'beginner',
    lastReviewedAt: '2027-01-02',
  },
  {
    slug: 'utility-bills',
    navTitle: 'Utility Bill Credit Cards',
    h1: 'Credit Cards for Utility Bills in India (With 2026 Rules)',
    intro:
      'Most Indian cashback credit cards exclude electricity, water, gas, and broadband payments. Compare the two verified cards in our catalog that still earn utility cashback — including their exact 2026 caps and app requirements.',
    seoTitle: 'Utility Bill Credit Cards in India — Verified Rules & Exclusions',
    seoDescription:
      'Compare verified Indian credit cards for utility bills: Airtel Axis (2×/1× base-spend cap) vs Axis Bank ACE (5% GPay Android inside ₹500/cycle cap).',
    cardSlugs: ['airtel-axis', 'axis-ace'],
    selectionCriteria: [
      'Explicit utility/telecom earning rules verified in current official bank cashback T&Cs.',
      'Cards that exclude utilities (SBI Cashback, Swiggy BLCK HDFC, and Amazon Pay ICICI outside Amazon) are excluded from recommendations here.',
      'Clear disclosure of app constraints (Airtel Thanks vs Google Pay Android) and 2026 cap rules.',
    ],
    howToChooseTitle: 'What Changed for Utility Bill Payments in 2026',
    howToChoosePoints: [
      {
        heading: 'Understand the Airtel Axis 12 April 2026 base-spend cap',
        body: '25% Airtel bill cashback is capped at 2× your base (1%) cashback earned in the same billing cycle, and 10% other-utility cashback is capped at 1× base cashback. With ₹0 base spend, both earn ₹0.',
      },
      {
        heading: 'Check platform restrictions on Axis Bank ACE',
        body: 'Axis Bank ACE earns 5% on bill payments made through Google Pay on Android devices only (iOS excluded), sharing a ₹500/cycle combined cap with 4% Swiggy/Zomato/Ola.',
      },
    ],
    faqs: [
      {
        question: 'Does CASHBACK SBI Card give 5% on electricity bills?',
        answer:
          'No. Official SBI Card revision T&Cs exclude utility MCCs (4814, 4816, 4899, 4900, 9399) from cashback, and utility totals above ₹50,000/cycle carry a 1% + 18% GST fee.',
      },
      {
        question: 'How much non-utility spend do I need for Airtel Axis utility cashback?',
        answer:
          'Because 10% utility cashback is capped at 1× your 1% base cashback, every ₹1,000 of eligible non-utility base spend unlocks ₹10 of utility cashback (covering ₹100 of utility bill at 10%).',
      },
    ],
    relatedLandingSlugs: ['cashback', 'dining', 'groceries'],
    relatedCategoryFilter: 'cashback',
    lastReviewedAt: '2027-01-02',
  },
]

export const UNPUBLISHED_LANDING_CATEGORIES = [
  { slug: 'premium', reason: '0 verified premium cards in current catalog.' },
  { slug: 'rewards', reason: 'HDFC CashPoints cards are covered under /best-credit-cards/cashback/ and /best-credit-cards/beginners/ to avoid duplicating thin rankings.' },
  { slug: 'fuel', reason: '0 dedicated fuel cards verified (only surcharge waivers documented on general cards).' },
  { slug: 'travel', reason: '0 verified travel/lounge cards (Amazon Pay ICICI only verifies a 1.99% forex markup).' },
  { slug: 'upi', reason: '0 verified RuPay UPI credit cards (Kiwi RuPay held as draft pending bank MITCs).' },
  { slug: 'amazon-shopping', reason: 'Avoided thin single-card duplication; covered under /best-credit-cards/online-shopping/.' },
  { slug: 'flipkart-shopping', reason: 'Avoided thin duplication; covered under /best-credit-cards/online-shopping/.' },
] as const

export function getLandingPageBySlug(slug: string): LandingPageConfig | null {
  return PUBLISHED_LANDING_PAGES.find((page) => page.slug === slug) || null
}
