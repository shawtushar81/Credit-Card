const bcrypt = require('bcryptjs');
const { connectDb, closeDb } = require('./connection');
const { getEnv } = require('../config/env');

const CATEGORIES = [
  { slug: 'cashback', name: 'Cashback Cards', description: 'Direct statement or wallet cashback on everyday online and offline spends.', display_order: 1 },
  { slug: 'lifetime-free', name: 'Lifetime Free Cards', description: 'Cards with ₹0 joining and ₹0 annual fee.', display_order: 2 },
  { slug: 'shopping', name: 'Shopping Cards', description: 'Higher cashback rates on e-commerce marketplaces and online retail.', display_order: 3 },
  { slug: 'dining', name: 'Dining Cards', description: 'Extra cashback on food delivery and dining partners.', display_order: 4 },
  { slug: 'beginner', name: 'Beginner Cards', description: 'Low-fee or ₹0-fee entry cashback options with transparent rules.', display_order: 5 },
  { slug: 'travel', name: 'Travel Cards', description: 'Cards focused on air miles, lounge perks, and travel spends.', display_order: 6 },
  { slug: 'fuel', name: 'Fuel Cards', description: 'Co-branded fuel surcharge waiver and fuel point cards.', display_order: 7 },
  { slug: 'premium', name: 'Premium Cards', description: 'High-fee cards with concierge, travel, and milestone privileges.', display_order: 8 }
];

const BANKS = [
  { slug: 'sbi-card', name: 'SBI Card', official_website: 'https://www.sbicard.com' },
  { slug: 'hdfc-bank', name: 'HDFC Bank', official_website: 'https://www.hdfc.bank.in' },
  { slug: 'axis-bank', name: 'Axis Bank', official_website: 'https://www.axis.bank.in' },
  { slug: 'icici-bank', name: 'ICICI Bank', official_website: 'https://www.icici.bank.in' },
  { slug: 'gokiwi', name: 'Kiwi Partner Banks', official_website: 'https://gokiwi.in' }
];

const CARDS = [
  {
    slug: 'sbi-cashback',
    name: 'SBI Cashback Credit Card',
    bank_slug: 'sbi-card',
    bank_name: 'SBI Card',
    category_slugs: ['cashback', 'shopping'],
    card_type: 'Cashback',
    joining_fee_inr: 999,
    joining_fee_gst_inr: 1179,
    annual_fee_inr: 999,
    annual_fee_gst_inr: 1179,
    fee_waiver_text: 'Renewal fee waived on annual spends of ₹2,00,000 or more in the preceding year.',
    waiver_spend_inr: 200000,
    is_lifetime_free: false,
    headline_benefit: '5% cashback on online spends (up to ₹2,000/cycle)',
    summary: 'Flat 5% cashback on eligible online transactions and 1% on offline POS spends, auto-credited to the card statement.',
    cashback_structure: [
      { label: 'Online spends', rate: '5%', cap: '₹2,000 per billing cycle' },
      { label: 'Offline POS spends', rate: '1%', cap: '₹2,000 per billing cycle' }
    ],
    welcome_benefits: 'Not available',
    lounge_access: 'Not available',
    fuel_surcharge_waiver: '1% fuel surcharge waiver on ₹500–₹3,000 transactions, up to ₹100 per statement cycle.',
    milestone_benefits: 'Annual renewal fee reversal at ₹2,00,000 annual spend.',
    redemption_process: 'Cashback is auto-credited directly to the SBI Card account within 2 working days of the next statement generation date.',
    eligibility_summary: 'Official eligibility specifics (income/CIBIL threshold) not published in KFS/e-Kit PDFs; subject to SBI Card underwriting.',
    required_documents: ['Not available in reviewed KFS PDF — check official SBI Card application flow.'],
    interest_and_charges: 'Applicable taxes 18% GST on fees; refer to Key Fact Statement (SI02112026) for finance charges.',
    cashback_limitations: 'April 2026 revision caps 5% online cashback at ₹2,000/cycle and 1% offline cashback at ₹2,000/cycle (₹4,000/cycle combined max).',
    exclusions: [
      'Digital Gaming (MCC 7993, 7994, 5816)',
      'Tolls & Bridges (MCC 4784) and Government (MCC 9222, 9311, 9402)',
      'Utilities (MCC 4814, 4816, 4899, 4900, 9399)',
      'Education, Insurance, Jewellery, Gift/Novelty, Quasi Cash, Railways, Fuel, Rent, Wallet Loads, and Merchant/Flexipay EMI'
    ],
    disadvantages: [
      'Utility bills, rent, fuel, insurance, jewellery, and wallet loads earn 0% cashback.',
      'Monthly 5% online cap reduced to ₹2,000/cycle (₹40,000 online spend) effective 1 April 2026.'
    ],
    faqs: [
      { q: 'What is the monthly cap on SBI Cashback 5% online rewards?', a: '₹2,000 per billing cycle on 5% online spends and ₹2,000 per billing cycle on 1% offline spends under the 1 April 2026 revision.' },
      { q: 'How is SBI Cashback credited?', a: 'It auto-credits to your SBI Card statement within 2 working days of statement generation.' }
    ],
    official_product_url: 'https://www.sbicard.com/en/personal/credit-cards/cashback-sbi-card.html',
    official_tnc_url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
    card_image_path: null,
    card_image_license_url: null,
    verified_facts: [
      {
        label: 'Joining & Renewal Fee',
        value: '₹999 + 18% GST (₹1,179 approx.); renewal waived on ₹2,00,000 annual spend',
        source_url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Cashback Rates & Caps (Effective 2026-04-01)',
        value: '5% Online (cap ₹2,000/cycle) + 1% Offline POS (cap ₹2,000/cycle)',
        source_url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/cashback-revised.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Exclusions & Credit Timing',
        value: 'Auto-credit within 2 working days; excludes utilities, gaming, tolls, govt, rent, fuel, wallet, education, insurance, jewellery, railways, EMI',
        source_url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/tnc/tnc-Cashback-Card-Revision.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Fuel Surcharge Waiver',
        value: '1% waiver on ₹500–₹3,000 transactions (max ₹100/cycle)',
        source_url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/ekit-tncs/cashback-tnc-ekit.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Minimum CIBIL Score',
        value: 'Not available',
        source_url: '',
        last_checked_at: ''
      }
    ],
    status: 'published',
    seo: {
      title: 'SBI Cashback Credit Card — Verified Fees, Caps & Exclusions',
      description: 'Official MITC & KFS review of SBI Cashback Credit Card: ₹999 + GST fee, ₹2,000/cycle online cap, exclusions, and ₹2L waiver.'
    },
    last_verified_at: '2026-12-27'
  },
  {
    slug: 'hdfc-swiggy-blck',
    name: 'Swiggy BLCK HDFC Bank Credit Card',
    bank_slug: 'hdfc-bank',
    bank_name: 'HDFC Bank',
    category_slugs: ['cashback', 'dining', 'shopping'],
    card_type: 'Co-branded Cashback',
    joining_fee_inr: 1000,
    joining_fee_gst_inr: 1180,
    annual_fee_inr: 1000,
    annual_fee_gst_inr: 1180,
    fee_waiver_text: 'Joining fee waived on ₹75,000 spend in first 90 days (Year 1 only). No ₹2,00,000 annual renewal fee waiver on BLCK variant.',
    waiver_spend_inr: 0,
    is_lifetime_free: false,
    headline_benefit: '10% on Swiggy Food/Instamart/Dineout + 5% select online',
    summary: 'Co-branded cashback card built for frequent Swiggy Food, Instamart, and Dineout users alongside 5% select online MCCs.',
    cashback_structure: [
      { label: 'Swiggy (Food, Instamart, Dineout, min ₹249)', rate: '10%', cap: '₹1,500 per billing cycle' },
      { label: 'Select online MCCs/brands (min ₹100)', rate: '5%', cap: '₹1,500 per billing cycle' },
      { label: 'Other eligible spends (min ₹100)', rate: '1%', cap: '₹1,000 per billing cycle' }
    ],
    welcome_benefits: 'Joining fee reversal on spending ₹75,000 within 90 days of card issuance (effective 15 Oct 2026 T&Cs).',
    lounge_access: 'Not available',
    fuel_surcharge_waiver: 'Fuel MCCs excluded from cashback; check MITC for surcharge details.',
    milestone_benefits: 'Not available',
    redemption_process: 'Cashback reflects as Swiggy Money / statement benefit per HDFC Bank & Swiggy BLCK T&Cs (Section 4.1).',
    eligibility_summary: 'Assessed on income, credit profile, and serviceable location per Section 5.2; exact age band is Not available in reviewed PDFs.',
    required_documents: ['Not available in reviewed T&C PDF — verify during HDFC Bank digital application.'],
    interest_and_charges: '₹1,000 + 18% GST (₹1,180) from Year 2 onwards (no renewal waiver in Section 3.1).',
    cashback_limitations: 'Minimum order ₹249 for 10% Swiggy cashback and ₹100 for 5% / 1% tiers.',
    exclusions: [
      'Swiggy Money wallet loads & Swiggy Liquor',
      'Prepaid/Gift Card/Wallet loads (MCC 6540, 5947)',
      'Rent (6513), Government (9211–9950), Gaming (5816), Education (8211–8299), Fuel (5172–5983), Jewellery (5094, 5944)',
      'SmartPay, SmartBuy, all EMIs, Cash advances, Forex & Fees'
    ],
    disadvantages: [
      'No ₹2,00,000 annual renewal fee waiver on Swiggy BLCK (unlike Swiggy Ornge ₹1,50,000 renewal waiver).',
      'Transactions below ₹249 on Swiggy do not qualify for the 10% tier.'
    ],
    faqs: [
      { q: 'Is the Swiggy BLCK HDFC annual renewal fee waived on ₹2 Lakh spend?', a: 'No. Verified October 2026 T&Cs (Section 3.1) waive the Year-1 joining fee on ₹75,000 spend in 90 days, while the Year-2+ ₹1,000 + GST renewal fee is charged without a ₹2L waiver.' }
    ],
    official_product_url: 'https://www.hdfc.bank.in/credit-cards/swiggy-blck-hdfc-bank-credit-card',
    official_tnc_url: 'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/swiggy-blck-hdfc-bank-credit-card/pdf/combined-tncs-ornge-and-blck-15102026.pdf',
    card_image_path: null,
    card_image_license_url: null,
    verified_facts: [
      {
        label: 'Joining & Renewal Fee',
        value: '₹1,000 + 18% GST = ₹1,180; Year-1 joining fee waived at ₹75k/90d; no renewal waiver for BLCK',
        source_url: 'https://media-assets.swiggy.com/portal/static-assets/others/key_fact_statement.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Cashback Rates, Minimum Txn & Caps',
        value: '10% Swiggy (min ₹249, cap ₹1,500) + 5% select online (min ₹100, cap ₹1,500) + 1% others (min ₹100, cap ₹1,000)',
        source_url: 'https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/swiggy-blck-hdfc-bank-credit-card/pdf/combined-tncs-ornge-and-blck-15102026.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Age Band Criteria',
        value: 'Not available',
        source_url: '',
        last_checked_at: ''
      }
    ],
    status: 'published',
    seo: {
      title: 'Swiggy BLCK HDFC Bank Credit Card — Fees, Caps & Exclusions',
      description: 'Verified October 2026 KFS & T&C analysis of Swiggy BLCK HDFC Bank Credit Card: 10% Swiggy, 5% online, ₹1,180 fee & exclusions.'
    },
    last_verified_at: '2026-12-27'
  },
  {
    slug: 'axis-airtel',
    name: 'Airtel Axis Bank Credit Card',
    bank_slug: 'axis-bank',
    bank_name: 'Axis Bank',
    category_slugs: ['cashback', 'dining'],
    card_type: 'Bills & Dining Cashback',
    joining_fee_inr: 500,
    joining_fee_gst_inr: 590,
    annual_fee_inr: 500,
    annual_fee_gst_inr: 590,
    fee_waiver_text: 'Annual fee waived on eligible annual spends of ₹2,00,000 (excluding rent, wallet loads & gift cards).',
    waiver_spend_inr: 200000,
    is_lifetime_free: false,
    headline_benefit: '25% Airtel bills & 10% utilities (linked to 1% base spend)',
    summary: 'Cashback card centered on Airtel Thanks bill payments, utilities, and Zomato/Blinkit/District partner offers.',
    cashback_structure: [
      { label: 'Airtel Mobile/Broadband/WiFi/DTH (Airtel Thanks)', rate: '25%', cap: 'Capped at 2× base (1%) cashback earned in same cycle' },
      { label: 'Other Utilities (Airtel Thanks)', rate: '10%', cap: 'Capped at 1× base (1%) cashback earned in same cycle' },
      { label: 'Zomato, Blinkit & District Movies (Ecom, MOV ₹499)', rate: '10% instant value back', cap: '₹200/partner/month (no 1% Axis cashback)' },
      { label: 'Other eligible spends', rate: '1%', cap: 'Uncapped' }
    ],
    welcome_benefits: 'Not available',
    lounge_access: 'Not available',
    fuel_surcharge_waiver: 'Fuel excluded from cashback; verify MITC surcharge schedule.',
    milestone_benefits: 'Renewal fee waived on ₹2,00,000 eligible annual spend.',
    redemption_process: 'Statement credit for Axis cashback tiers; instant value back to partner wallet for Zomato/Blinkit/District.',
    eligibility_summary: 'Resident of India, age 18–70; applied via Airtel Thanks App.',
    required_documents: ['Not available in reviewed T&C PDF — verify inside Airtel Thanks onboarding.'],
    interest_and_charges: '₹500 + 18% GST = ₹590 joining and annual fee.',
    cashback_limitations: 'Under the April 2026 terms, ₹0 base 1% spend yields ₹0 cashback on the 25% Airtel and 10% utility tiers.',
    exclusions: [
      'Utilities/Telecom paid outside the Airtel Thanks App',
      'Fuel, Rent, Wallet recharges, Jewellery, Insurance, Education, Government, Gift Cards, Bridge/Road Tolls, Cash advances, and all EMI txns'
    ],
    disadvantages: [
      '25% Airtel and 10% utility cashback caps scale strictly with how much 1% base spend you put on the card.',
      'Minimum order value of ₹499 applies on Zomato & Blinkit.'
    ],
    faqs: [
      { q: 'How are Airtel Axis 25% and 10% utility cashback caps calculated?', a: 'Per April 2026 Cashback T&Cs, 25% Airtel cashback is capped at 2× your 1% base cashback earned in that billing cycle, and 10% utility cashback is capped at 1× your 1% base cashback.' }
    ],
    official_product_url: 'https://www.axis.bank.in/cards/credit-card/airtel-axis-bank-credit-card',
    official_tnc_url: 'https://www.axis.bank.in/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-cashback-for-airtel-axis-bank-credit-card.pdf?sfvrsn=3192829c_10',
    card_image_path: null,
    card_image_license_url: null,
    verified_facts: [
      {
        label: 'Fees & Waiver',
        value: '₹500 + 18% GST (₹590); waived at ₹2,00,000 annual spend (excl. rent, wallet, gift cards)',
        source_url: 'https://www.axis.bank.in/docs/default-source/default-document-library/mitc-credit-cards.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Base-Linked Cashback Caps (Effective 2026-04-12)',
        value: '25% Airtel capped at 2× base 1% cashback; 10% utility capped at 1× base 1% cashback; 1% base uncapped',
        source_url: 'https://www.axis.bank.in/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-cashback-for-airtel-axis-bank-credit-card.pdf?sfvrsn=3192829c_10',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Eligibility',
        value: 'Primary cardholder age 18–70, resident of India, apply via Airtel Thanks App',
        source_url: 'https://www.axis.bank.in/cards/credit-card/airtel-axis-bank-credit-card',
        last_checked_at: '2026-12-27'
      }
    ],
    status: 'published',
    seo: {
      title: 'Airtel Axis Bank Credit Card — Base-Linked Caps, Fees & Terms',
      description: 'Official Axis Bank MITC & April 2026 cashback rule breakdown for Airtel Axis Credit Card.'
    },
    last_verified_at: '2026-12-27'
  },
  {
    slug: 'icici-amazon',
    name: 'Amazon Pay ICICI Credit Card',
    bank_slug: 'icici-bank',
    bank_name: 'ICICI Bank',
    category_slugs: ['cashback', 'lifetime-free', 'shopping', 'beginner'],
    card_type: 'Lifetime Free Shopping',
    joining_fee_inr: 0,
    joining_fee_gst_inr: 0,
    annual_fee_inr: 0,
    annual_fee_gst_inr: 0,
    fee_waiver_text: 'No joining or annual fee (NIL — Lifetime Free).',
    waiver_spend_inr: 0,
    is_lifetime_free: true,
    headline_benefit: '5% uncapped on Amazon.in (Prime) • ₹0 Lifetime Free',
    summary: 'Zero-annual-fee Visa card issuing uncapped Amazon Pay balance rewards across Amazon.in and partner merchants.',
    cashback_structure: [
      { label: 'Amazon.in (Prime members)', rate: '5%', cap: 'Uncapped' },
      { label: 'Amazon.in (Non-Prime members)', rate: '3%', cap: 'Uncapped' },
      { label: '100+ Amazon Pay Partner Merchants', rate: '2%', cap: 'Uncapped' },
      { label: 'Other non-Amazon eligible spends', rate: '1%', cap: 'Uncapped' }
    ],
    welcome_benefits: 'Not available',
    lounge_access: 'Not available',
    fuel_surcharge_waiver: 'Fuel excluded from rewards; check MITC surcharge notes.',
    milestone_benefits: 'Not applicable (Lifetime Free)',
    redemption_process: 'Rewards credit directly as Amazon Pay balance.',
    eligibility_summary: 'Indian citizen, minimum age 18, minimum ₹30,000/month income; invite-only program.',
    required_documents: ['Not available in reviewed MITC PDF — check Amazon/ICICI KYC prompt.'],
    interest_and_charges: 'NIL joining/annual fee; 1.99% forex markup (+ 18% GST) on international spends (0% rewards w.e.f. 11 Oct 2025).',
    cashback_limitations: 'Rewards accrue as Amazon Pay balance rather than statement cash credit.',
    exclusions: [
      'Utilities paid outside Amazon, Education, and International transactions (w.e.f. 11 Oct 2025)',
      'Rent (w.e.f. 18 Jun 2024)',
      'Fuel, gold/silver/precious metals, Gold Coins on Amazon Pay, tax payments, EMI / No-Cost EMI, cash advances & fees'
    ],
    disadvantages: [
      'Invite-only access through Amazon India.',
      'International spends and utility bills outside Amazon earn 0% rewards.'
    ],
    faqs: [
      { q: 'Does Amazon Pay ICICI earn rewards on international spends?', a: 'No. While forex markup is 1.99% + GST, international transactions earn 0% rewards effective 11 October 2025.' }
    ],
    official_product_url: 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card',
    official_tnc_url: 'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/tc-for-amazon-pay-credit-card.pdf',
    card_image_path: null,
    card_image_license_url: null,
    verified_facts: [
      {
        label: 'Joining & Annual Fee',
        value: 'NIL (₹0 Joining, ₹0 Annual Fee)',
        source_url: 'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/mitc-cc-gk-t.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Rewards Tiers & Oct 2025 Exclusions',
        value: '5% Prime / 3% non-Prime on Amazon.in, 2% Amazon Pay partners, 1% others; 0% on intl, rent, education & outside utilities',
        source_url: 'https://www.icici.bank.in/content/dam/icicibank/india/managed-assets/revamp-page-images/docs/pdf/tc-for-amazon-pay-credit-card.pdf',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Eligibility & Forex Markup',
        value: 'Min age 18, min ₹30,000/month, invite-only; 1.99% + GST forex markup',
        source_url: 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card',
        last_checked_at: '2026-12-27'
      }
    ],
    status: 'published',
    seo: {
      title: 'Amazon Pay ICICI Credit Card — Lifetime Free Cashback Terms',
      description: 'Official ICICI Bank MITC & T&C breakdown for Amazon Pay ICICI Credit Card: 5%/3%/2%/1% tiers and exclusions.'
    },
    last_verified_at: '2026-12-27'
  },
  {
    slug: 'kiwi-rupay',
    name: 'Kiwi RuPay Credit Card',
    bank_slug: 'gokiwi',
    bank_name: 'Kiwi Partner Banks (YES / AU / PNB / Axis KWIK)',
    category_slugs: ['cashback', 'lifetime-free', 'beginner'],
    card_type: 'UPI RuPay Cashback',
    joining_fee_inr: 0,
    joining_fee_gst_inr: 0,
    annual_fee_inr: 0,
    annual_fee_gst_inr: 0,
    fee_waiver_text: 'GoKiwi states lifetime free; underlying issuing bank MITCs (YES/AU/PNB/Axis KWIK) pending verification.',
    waiver_spend_inr: 0,
    is_lifetime_free: true,
    headline_benefit: '1.5% Scan & Pay in ₹100 multiples (up to 5% with Neon)',
    summary: 'DRAFT — Held offline until underlying partner bank MITC PDFs are verified.',
    cashback_structure: [
      { label: 'UPI Scan & Pay (multiples of ₹100)', rate: '1.5% (6 Kiwis/₹100)', cap: '1% of total credit limit / month' },
      { label: 'Online spends (multiples of ₹100)', rate: '0.5% (2 Kiwis/₹100)', cap: 'Shared 1% monthly limit cap' }
    ],
    welcome_benefits: 'Not available',
    lounge_access: 'Up to 3 lounges via optional paid Kiwi Neon (₹999+taxes/yr) milestones.',
    fuel_surcharge_waiver: 'Fuel MCCs excluded from rewards.',
    milestone_benefits: 'Optional Kiwi Neon milestones (3%/4%/5% at ₹50k/₹1L/₹1.5L).',
    redemption_process: '1 Kiwi = ₹0.25; minimum redemption 500 Kiwis (₹125).',
    eligibility_summary: 'Not available (underlying partner bank MITCs blocked/unopened).',
    required_documents: ['Not available'],
    interest_and_charges: 'Not available (bank MITCs blocked/unopened).',
    cashback_limitations: 'Points accrue strictly in ₹100 transaction multiples.',
    exclusions: ['Fuel, utilities (4812–4900), insurance, jewellery, education, wallet, gift cards, government/tax'],
    disadvantages: ['Kept as UNVERIFIED draft until YES/AU/PNB/Axis KWIK MITC PDFs are opened and verified.'],
    faqs: [],
    official_product_url: 'https://gokiwi.in/rupay-credit-card/',
    official_tnc_url: 'https://gokiwi.in/rewards-policy-v2/',
    card_image_path: null,
    card_image_license_url: null,
    verified_facts: [
      {
        label: 'Rewards Policy & Multiples',
        value: '1.5% Scan & Pay / 0.5% Online in ₹100 multiples; capped at 1% credit limit/mo',
        source_url: 'https://gokiwi.in/rewards-policy-v2/',
        last_checked_at: '2026-12-27'
      },
      {
        label: 'Issuing Bank MITC Fees',
        value: 'Not available',
        source_url: '',
        last_checked_at: ''
      }
    ],
    status: 'draft', // Held as draft because issuing bank MITCs were blocked/unverified
    seo: {
      title: 'Kiwi RuPay Credit Card — Draft Review',
      description: 'Draft entry pending partner bank MITC verification.'
    },
    last_verified_at: '2026-12-27'
  }
];

const GUIDES = [
  {
    slug: 'sbi-cashback-excluded-categories',
    category: 'Cashback Explained',
    title: 'SBI Cashback Credit Card Excluded Categories (Official MCC List)',
    summary: 'Complete official breakdown of categories and MCCs that earn 0% cashback on SBI Cashback Credit Card under the May 2023 and April 2026 revisions.',
    sections: [
      {
        heading: 'April 2026 Added Exclusions',
        body: 'From 1 April 2026, SBI Card added Digital Gaming (MCC 7993, 7994, 5816), Tolls & Bridges (MCC 4784), and Government services (MCC 9222, 9311, 9402) to the excluded cashback list.'
      },
      {
        heading: 'Core Excluded Categories (May 2023 Revision)',
        body: 'Utilities (4814, 4816, 4899, 4900, 9399), Education, Insurance, Jewellery, Gift/Novelty/Souvenir, Quasi Cash, Railways, Fuel, Rent, Wallet Loads, and Merchant/Flexipay EMI transactions earn 0% cashback.'
      }
    ],
    related_card_slugs: ['sbi-cashback'],
    sources: [
      { label: 'SBI Card April 2026 Cashback Revision', url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/cashback-revised.pdf' },
      { label: 'SBI Card May 2023 MCC Exclusions', url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/tnc/tnc-Cashback-Card-Revision.pdf' }
    ],
    last_verified_at: '2026-12-27',
    status: 'published',
    seo: {
      title: 'SBI Cashback Excluded Categories & MCC List',
      description: 'Official MCC exclusions for SBI Cashback Credit Card effective May 2023 and April 2026.'
    }
  },
  {
    slug: 'airtel-axis-base-linked-cashback-cap',
    category: 'Credit Card Fees',
    title: 'How Airtel Axis 25% & 10% Utility Caps Link to Your 1% Base Spend',
    summary: 'Understanding the April 2026 rule where utility and Airtel Thanks cashback limits depend directly on your 1% base retail spend.',
    sections: [
      {
        heading: 'The 2× and 1× Multiplier Rule',
        body: 'Effective 12 April 2026, 25% cashback on Airtel Thanks bills is capped at 2× the 1% base cashback earned in the same billing cycle, and 10% utility cashback is capped at 1× your 1% base cashback.'
      },
      {
        heading: 'Worked Example',
        body: 'If you spend ₹20,000 on eligible 1% base retail spends, you earn ₹200 base cashback. Your 25% Airtel bill cashback cap becomes ₹400 (2× ₹200) and your 10% utility cap becomes ₹200 (1× ₹200). With ₹0 base spend, both high-rate utility caps drop to ₹0.'
      }
    ],
    related_card_slugs: ['axis-airtel'],
    sources: [
      { label: 'Axis Bank Airtel Cashback T&Cs (12 Apr 2026)', url: 'https://www.axis.bank.in/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-cashback-for-airtel-axis-bank-credit-card.pdf?sfvrsn=3192829c_10' }
    ],
    last_verified_at: '2026-12-27',
    status: 'published',
    seo: {
      title: 'Airtel Axis Cashback Cap Rule Explained With Worked Maths',
      description: 'Official April 2026 explanation of how Airtel Axis 25% and 10% caps scale with 1% base cashback.'
    }
  },
  {
    slug: 'credit-card-fee-gst-break-even-guide',
    category: 'Credit Card Basics',
    title: 'Annual Fee + 18% GST: How to Calculate Your True Cashback Break-Even',
    summary: 'Why Indian cardholders must account for 18% GST on annual fees and fee-waiver exclusions before choosing a paid cashback card.',
    sections: [
      {
        heading: 'Real Fee = Base Fee + 18% GST',
        body: 'A card advertised at ₹999 costs ₹1,179 (₹1,178.82 exact) after 18% GST, and a ₹1,000 card costs ₹1,180. That GST-inclusive amount must be subtracted from gross cashback unless you meet eligible waiver spend.'
      }
    ],
    related_card_slugs: ['sbi-cashback', 'hdfc-swiggy-blck', 'icici-amazon'],
    sources: [
      { label: 'SBI Card Key Fact Statement (Applicable Taxes 18%)', url: 'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf' },
      { label: 'Swiggy HDFC Key Fact Statement', url: 'https://media-assets.swiggy.com/portal/static-assets/others/key_fact_statement.pdf' }
    ],
    last_verified_at: '2026-12-27',
    status: 'published',
    seo: {
      title: 'How 18% GST Affects Credit Card Annual Fee Break-Even in India',
      description: 'Calculate net cashback after 18% GST on joining and renewal fees using official KFS data.'
    }
  }
];

const AFFILIATE_LINKS = [
  {
    card_slug: 'sbi-cashback',
    network_name: 'Cuelinks / EarnKaro / ClariFi (Unverified)',
    destination_url: 'https://www.sbicard.com/en/personal/credit-cards/cashback-sbi-card.html',
    redirect_policy: 'unverified_flagged',
    terms_checked_at: '2026-12-27',
    terms_note: 'FLAGGED: Verify Cuelinks/EarnKaro/ClariFi campaign rules after dashboard login before enabling third-party redirect.',
    is_active: true
  },
  {
    card_slug: 'hdfc-swiggy-blck',
    network_name: 'Cuelinks / EarnKaro / ClariFi (Unverified)',
    destination_url: 'https://www.hdfc.bank.in/credit-cards/swiggy-blck-hdfc-bank-credit-card',
    redirect_policy: 'unverified_flagged',
    terms_checked_at: '2026-12-27',
    terms_note: 'FLAGGED: Verify HDFC BFSI affiliate redirect & SubID rules inside partner portal.',
    is_active: true
  },
  {
    card_slug: 'axis-airtel',
    network_name: 'Cuelinks / EarnKaro / ClariFi (Unverified)',
    destination_url: 'https://www.axis.bank.in/cards/credit-card/airtel-axis-bank-credit-card',
    redirect_policy: 'unverified_flagged',
    terms_checked_at: '2026-12-27',
    terms_note: 'FLAGGED: Verify Axis Bank affiliate cloaking/redirect rules inside partner portal.',
    is_active: true
  },
  {
    card_slug: 'icici-amazon',
    network_name: 'Cuelinks / EarnKaro / ClariFi (Unverified)',
    destination_url: 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card',
    redirect_policy: 'unverified_flagged',
    terms_checked_at: '2026-12-27',
    terms_note: 'FLAGGED: Amazon Pay ICICI is typically invite-only; verify partner link terms before using.',
    is_active: true
  },
  {
    card_slug: 'kiwi-rupay',
    network_name: 'GoKiwi Direct (Unverified)',
    destination_url: 'https://gokiwi.in/rupay-credit-card/',
    redirect_policy: 'unverified_flagged',
    terms_checked_at: '2026-12-27',
    terms_note: 'FLAGGED: Card is currently draft pending partner bank MITC verification.',
    is_active: false
  }
];

async function runSeed() {
  const db = await connectDb();
  const now = new Date().toISOString();

  for (const cat of CATEGORIES) {
    await db.collection('categories').updateOne({ slug: cat.slug }, { $set: cat }, { upsert: true });
  }
  for (const bank of BANKS) {
    await db.collection('banks').updateOne({ slug: bank.slug }, { $set: { ...bank, updated_at: now } }, { upsert: true });
  }
  for (const card of CARDS) {
    await db.collection('cards').updateOne(
      { slug: card.slug },
      { $setOnInsert: { created_at: now }, $set: { ...card, updated_at: now } },
      { upsert: true }
    );
  }
  for (const guide of GUIDES) {
    await db.collection('guides').updateOne(
      { slug: guide.slug },
      { $setOnInsert: { created_at: now }, $set: { ...guide, updated_at: now } },
      { upsert: true }
    );
  }
  for (const link of AFFILIATE_LINKS) {
    await db.collection('affiliate_links').updateOne(
      { card_slug: link.card_slug },
      { $setOnInsert: { created_at: now }, $set: { ...link, updated_at: now } },
      { upsert: true }
    );
  }

  const env = getEnv();
  const existingAdmin = await db.collection('users').findOne({ email: env.adminEmail });
  if (!existingAdmin && env.adminInitialPassword) {
    const hash = await bcrypt.hash(env.adminInitialPassword, 12);
    await db.collection('users').insertOne({
      email: env.adminEmail,
      name: 'Site Administrator',
      password_hash: hash,
      role: 'admin',
      totp_secret_enc: null,
      totp_enabled: false,
      failed_attempts: 0,
      locked_until: null,
      created_at: now,
      updated_at: now
    });
    console.log(`Seeded initial admin user: ${env.adminEmail}`);
  }

  console.log('MongoDB seed complete: 8 categories, 5 banks, 5 cards (4 published, 1 unverified draft), 3 guides, 5 affiliate links.');
  await closeDb();
}

if (require.main === module) {
  runSeed().catch(async (err) => {
    console.error('Seed error:', err);
    await closeDb();
    process.exit(1);
  });
}

module.exports = { CATEGORIES, BANKS, CARDS, GUIDES, AFFILIATE_LINKS, runSeed };
