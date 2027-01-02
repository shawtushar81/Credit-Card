import assert from 'node:assert/strict'
import test from 'node:test'
import { ALL_CARDS } from '../content/cards'
import {
  ALL_ANALYTICS_EVENTS,
  getOutboundDomain,
  sanitizeAnalyticsParams,
  trackAffiliateClick,
  trackEvent,
} from '../src/lib/analytics'
import {
  calculateAdvancedCardCashback,
  calculateCustomCashback,
  calculateOptimalTwoCardCombo,
  calculateVerifiedCardPresets,
  SPEND_PERSONA_PRESETS,
  ZERO_MONTHLY_SPEND,
} from '../src/lib/calculator'
import {
  FEATURED_COMPARE_PAIRS,
  getAlternativeCards,
  getCanonicalPairSlug,
  getComparisonInsights,
  MAX_COMPARE_CARDS,
  parseComparePairSlug,
  parseCompareParam,
} from '../src/lib/comparison'
import { INITIAL_FINDER_ANSWERS, recommendCards } from '../src/lib/finder'
import { GUIDE_PILLARS, resolveGuidePillarSlug } from '../src/data/guidePillars'
import { PUBLISHED_LANDING_PAGES } from '../src/data/landingPages'
import { getSiteUrl } from '../src/data/site'
import robots from '../src/app/robots'
import {
  getActiveOffers,
  getPublishedCards,
  getPublishedGuides,
  getPublishedGuidesByPillar,
  getPublishedGuidesForCard,
} from '../src/lib/content'
import { formatDisplayDate, formatFeeSummary, formatInrAmount, formatRoundedEffectiveFee } from '../src/lib/format'
import { extractToc, normalizeGuideFrontmatter, parseFrontmatter } from '../src/lib/markdown'
import { filterCardsByQuery } from '../src/lib/search'
import {
  computeFeeGroupTotal,
  computeIsLifetimeFree,
  isValidHttpsUrl,
  validateCardCanPublish,
  validateGuideCanPublish,
} from '../src/lib/validation'

test('Only VERIFIED published cards are exposed; draft cards stay hidden', () => {
  const published = getPublishedCards()
  assert.equal(published.length, 10)
  assert.ok(published.every((c) => c.status === 'published' && c.verificationStatus === 'VERIFIED'))
  assert.ok(!published.some((c) => c.slug === 'kiwi-rupay'))
  assert.ok(ALL_CARDS.some((c) => c.slug === 'kiwi-rupay' && c.status === 'draft'))
})

test('Published cards all pass strict official-source validation', () => {
  for (const card of getPublishedCards()) {
    const res = validateCardCanPublish({
      name: card.name,
      slug: card.slug,
      bank: card.bank,
      status: card.status,
      verificationStatus: card.verificationStatus,
      lastVerifiedAt: card.lastVerifiedAt,
      officialUrl: card.officialUrl,
      officialMitcUrl: card.officialMitcUrl,
      affiliateUrl: card.affiliateUrl,
      joiningFee: card.joiningFee,
      annualFee: card.annualFee,
      waivers: card.waivers as any,
      cashbackRules: card.cashbackRules as any,
      exclusions: card.exclusions as any,
      charges: card.charges as any,
      eligibility: card.eligibility as any,
      otherFacts: card.otherFacts as any,
    })
    assert.equal(res.valid, true, `Card ${card.slug} failed: ${res.errors.join('; ')}`)
  }
})

test('Date, INR, fee formatting, and URL validation helpers behave strictly', () => {
  assert.equal(formatDisplayDate('2026-12-27'), '27 Dec 2026')
  assert.equal(formatDisplayDate(''), 'Not available')
  assert.equal(formatDisplayDate(null), 'Not available')
  assert.equal(formatInrAmount(999), '₹999')
  assert.equal(formatInrAmount(null), 'Not available')
  assert.equal(formatFeeSummary(null, '₹0 (Nil)'), 'Not available')
  assert.equal(formatFeeSummary({ amountInr: 0, gstPercent: 0, gstTotalInr: 0 }, '₹0 (Lifetime Free)'), '₹0 (Lifetime Free)')
  assert.equal(computeFeeGroupTotal({ amountInr: 999, gstPercent: 18 }), 1178.82)
  assert.equal(computeFeeGroupTotal({ amountInr: 999, gstPercent: null }), null)
  assert.equal(computeIsLifetimeFree({ amountInr: null }, { amountInr: 0 }), false)
  assert.equal(computeIsLifetimeFree({ amountInr: 0 }, { amountInr: 0 }), true)
  assert.equal(isValidHttpsUrl('https://www.sbicard.com/'), true)
  assert.equal(isValidHttpsUrl('http://example.com'), false)
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false)
})

test('Custom cashback calculator applies exclusions, monthly cap, and GST accurately', () => {
  const res = calculateCustomCashback({
    monthlySpendInr: 50000,
    excludedSpendInr: 10000,
    cashbackRatePercent: 5,
    monthlyCapInr: 1500,
    annualFeeInr: 1000,
    gstPercent: 18,
  })
  assert.equal(res.eligibleMonthlySpendInr, 40000)
  assert.equal(res.uncappedMonthlyCashbackInr, 2000)
  assert.equal(res.monthlyCashbackInr, 1500)
  assert.equal(res.capApplied, true)
  assert.equal(res.annualCashbackInr, 18000)
  assert.equal(res.annualFeeWithGstInr, 1180)
  assert.equal(res.netAnnualBenefitInr, 16820)
})

test('Verified preset calculator enforces Airtel Axis Apr 2026 base-spend cap and SBI Apr 2026 caps', () => {
  const zeroBase = calculateVerifiedCardPresets({
    onlineInr: 0,
    offlineInr: 0,
    swiggyInr: 0,
    airtelBillsInr: 2000,
    utilitiesInr: 5000,
    amazonInr: 0,
    excludedInr: 0,
    isAmazonPrime: true,
  })
  const axisZero = zeroBase.find((r) => r.cardSlug === 'airtel-axis')!
  assert.equal(axisZero.monthlyCashbackInr, 0)

  const cappedSbi = calculateVerifiedCardPresets({
    onlineInr: 100000,
    offlineInr: 0,
    swiggyInr: 0,
    airtelBillsInr: 0,
    utilitiesInr: 0,
    amazonInr: 0,
    excludedInr: 0,
    isAmazonPrime: true,
  })
  const sbi = cappedSbi.find((r) => r.cardSlug === 'sbi-cashback')!
  assert.equal(sbi.monthlyCashbackInr, 2000)
  assert.equal(sbi.feeWaived, true)
})

test('Only verified published guides are exposed; template and empty offers stay hidden', () => {
  const published = getPublishedGuides()
  assert.equal(published.length, 10)
  assert.ok(published.every((g) => g.status === 'published' && g.officialSources.length > 0))
  assert.ok(!published.some((g) => g.slug.startsWith('_') || g.slug === 'your-guide-slug'))
  assert.ok(published.some((g) => g.slug === 'sbi-cashback-excluded-categories'))
  assert.equal(getActiveOffers().length, 0)

  for (const pillar of GUIDE_PILLARS) {
    assert.ok(
      getPublishedGuidesByPillar(pillar.slug).length >= 1,
      `Expected pillar ${pillar.slug} to have >= 1 published guide`
    )
  }

  const badGuide = validateGuideCanPublish({
    status: 'published',
    officialSources: [],
    lastVerifiedAt: '2026-12-27',
  })
  assert.equal(badGuide.valid, false)
})

test('Search filters cards cleanly by bank, category, and headline text', () => {
  const cards = getPublishedCards()
  const swiggyMatches = filterCardsByQuery(cards, 'swiggy')
  assert.ok(swiggyMatches.length >= 5)
  assert.ok(swiggyMatches.some((c) => c.slug === 'swiggy-blck-hdfc'))
  assert.equal(filterCardsByQuery(cards, 'icici')[0]?.slug, 'amazon-pay-icici')
  assert.equal(filterCardsByQuery(cards, 'nonexistent-xyz').length, 0)
})

test('Frontmatter & TOC parser handles guide YAML cleanly', () => {
  const sample = `---
title: "Sample Guide"
slug: "sample-guide"
status: "draft"
officialSources:
  - label: "Bank PDF"
    url: "https://example.com/mitc.pdf"
---
## First Section
Some text.
### Sub Section
More text.`
  const { data, body } = parseFrontmatter(sample)
  const fm = normalizeGuideFrontmatter(data, 'fallback')
  assert.equal(fm.title, 'Sample Guide')
  assert.equal(fm.status, 'draft')
  assert.equal(fm.officialSources.length, 1)
  const toc = extractToc(body)
  assert.equal(toc.length, 2)
  assert.equal(toc[0].id, 'first-section')
})

test('Comparison parser deduplicates, drops unknown IDs, and caps at 3 cards', () => {
  const cards = getPublishedCards()
  const parsed = parseCompareParam('sbi-cashback,unknown-card,sbi-cashback,airtel-axis,amazon-pay-icici,swiggy-blck-hdfc', cards)
  assert.equal(MAX_COMPARE_CARDS, 3)
  assert.deepEqual(parsed.validSlugs, ['sbi-cashback', 'airtel-axis', 'amazon-pay-icici'])
  assert.deepEqual(parsed.invalidSlugs, ['unknown-card'])
  assert.equal(parsed.truncated, true)

  const insights = getComparisonInsights(cards.slice(0, 2))
  assert.ok(insights.length >= 1)
  const alts = getAlternativeCards(cards.slice(0, 1), cards)
  assert.ok(alts.length <= 3 && !alts.some((c) => c.slug === cards[0].slug))
})

test('Smart Card Finder engine enforces mandatory fee filters and explains recommendations', () => {
  const cards = getPublishedCards()
  const freeOnly = recommendCards(cards, {
    ...INITIAL_FINDER_ANSWERS,
    feePreference: 'free',
    spendCategories: ['amazon-flipkart'],
  })
  assert.equal(freeOnly.length, 1)
  assert.equal(freeOnly[0].card.slug, 'amazon-pay-icici')
  assert.ok(freeOnly[0].matchReasons.length > 0)
  assert.ok(freeOnly[0].limitations.length > 0)

  const noMatch = recommendCards(cards, {
    ...INITIAL_FINDER_ANSWERS,
    feePreference: 'free',
    priorities: ['premium'],
  })
  assert.equal(noMatch.length, 0)

  const utilMatches = recommendCards(cards, {
    ...INITIAL_FINDER_ANSWERS,
    spendCategories: ['utilities'],
  })
  assert.equal(utilMatches[0]?.card.slug, 'airtel-axis')
})

test('Advanced 9-category calculator handles zero spend, caps, exclusions, and incomplete fees', () => {
  const cards = getPublishedCards()
  const sbi = cards.find((c) => c.slug === 'sbi-cashback')!
  const zeroRes = calculateAdvancedCardCashback(sbi, ZERO_MONTHLY_SPEND)
  assert.equal(zeroRes.totalMonthlySpendInr, 0)
  assert.equal(zeroRes.monthlyCashbackInr, 0)
  assert.equal(zeroRes.annualFeeWithGstInr, 1178.82)
  assert.equal(zeroRes.netAnnualBenefitInr, -1178.82)

  const cappedSbi = calculateAdvancedCardCashback(sbi, {
    ...ZERO_MONTHLY_SPEND,
    onlineShoppingInr: 100000,
    fuelInr: 5000,
    utilitiesInr: 5000,
  })
  assert.equal(cappedSbi.monthlyCashbackInr, 2000)
  assert.equal(cappedSbi.excludedMonthlySpendInr, 10000)
  assert.equal(cappedSbi.feeWaived, true)

  const draftKiwi = ALL_CARDS.find((c) => c.slug === 'kiwi-rupay')!
  const incompleteRes = calculateAdvancedCardCashback(draftKiwi, {
    ...ZERO_MONTHLY_SPEND,
    onlineShoppingInr: 10000,
  })
  assert.equal(incompleteRes.isCompleteEstimate, false)
  assert.equal(incompleteRes.annualFeeWithGstInr, null)
  assert.equal(incompleteRes.netAnnualBenefitInr, null)
})

test('SEO landing pages have unique metadata, FAQs, and reference only verified published cards', () => {
  const publishedSlugs = new Set(getPublishedCards().map((c) => c.slug))
  const landingSlugs = new Set(PUBLISHED_LANDING_PAGES.map((p) => p.slug))
  const titles = new Set(PUBLISHED_LANDING_PAGES.map((p) => p.seoTitle))
  const descs = new Set(PUBLISHED_LANDING_PAGES.map((p) => p.seoDescription))

  assert.equal(landingSlugs.size, PUBLISHED_LANDING_PAGES.length)
  assert.equal(titles.size, PUBLISHED_LANDING_PAGES.length)
  assert.equal(descs.size, PUBLISHED_LANDING_PAGES.length)

  for (const page of PUBLISHED_LANDING_PAGES) {
    assert.ok(page.cardSlugs.length >= 1, `Landing page ${page.slug} must have >=1 card`)
    assert.ok(page.faqs.length >= 1, `Landing page ${page.slug} must have FAQs`)
    for (const slug of page.cardSlugs) {
      assert.ok(publishedSlugs.has(slug), `Landing page ${page.slug} references unpublished card ${slug}`)
    }
    for (const rel of page.relatedLandingSlugs) {
      assert.ok(landingSlugs.has(rel), `Landing page ${page.slug} references missing related page ${rel}`)
    }
  }
})

test('Analytics utility defines unique events, sanitizes sensitive data, and fails safely', () => {
  // No duplicate event names
  const uniqueEvents = new Set(ALL_ANALYTICS_EVENTS)
  assert.equal(uniqueEvents.size, ALL_ANALYTICS_EVENTS.length)
  assert.ok(uniqueEvents.has('affiliate_click'))
  assert.ok(uniqueEvents.has('page_view'))
  assert.ok(uniqueEvents.has('finder_completed'))
  assert.ok(uniqueEvents.has('calculator_completed'))
  assert.ok(uniqueEvents.has('guide_view'))

  // Outbound domain extraction
  assert.equal(getOutboundDomain('https://www.sbicard.com/en/personal/credit-cards.page'), 'www.sbicard.com')
  assert.equal(getOutboundDomain('not-a-url'), '')
  assert.equal(getOutboundDomain(null), '')

  // Sanitizer strips blocked financial/PII keys and sensitive values
  const sanitized = sanitizeAnalyticsParams({
    card_id: 'sbi-cashback',
    bank_name: 'SBI Card',
    cta_location: 'card_detail_hero',
    pan: 'ABCDE1234F',
    income: 50000,
    monthly_spend: 25000,
    answers: 'online',
    otp: '123456',
    email_note: 'user@example.com',
    pan_value: 'ABCDE1234F',
    long_num: '4111 2222 3333 4444',
    count: 3,
    skipped: false,
  })
  assert.deepEqual(sanitized, {
    card_id: 'sbi-cashback',
    bank_name: 'SBI Card',
    cta_location: 'card_detail_hero',
    count: 3,
    skipped: false,
  })

  // Safe no-op in non-browser environment (never throws)
  assert.equal(trackEvent('card_view', { card_id: 'sbi-cashback' }), false)
  assert.equal(
    trackAffiliateClick({
      cardId: 'sbi-cashback',
      cardName: 'SBI Cashback',
      bankName: 'SBI Card',
      ctaLocation: 'test',
      href: 'https://www.sbicard.com/',
      isAffiliate: false,
    }),
    false
  )
})

test('getSiteUrl rejects localhost in production and robots.txt uses HTTPS apex sitemap + disallow rules', () => {
  const prevUrl = process.env.NEXT_PUBLIC_SITE_URL
  const prevEnv = process.env.NODE_ENV
  try {
    ;(process.env as Record<string, string | undefined>).NODE_ENV = 'production'
    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000'
    assert.equal(getSiteUrl(), 'https://cashbackcreditcard.in')

    process.env.NEXT_PUBLIC_SITE_URL = 'https://cashbackcreditcard.in/'
    assert.equal(getSiteUrl(), 'https://cashbackcreditcard.in')

    process.env.NEXT_PUBLIC_SITE_URL = 'not-a-valid-url'
    assert.equal(getSiteUrl(), 'https://cashbackcreditcard.in')

    const config = robots()
    assert.equal(config.sitemap, 'https://cashbackcreditcard.in/sitemap.xml')
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules
    assert.equal(rules.userAgent, '*')
    assert.equal(rules.allow, '/')
    assert.deepEqual(rules.disallow, [
      '/go/',
      '/api/',
      '/admin/',
      '/search',
      '/*?*sort=',
      '/*?*filter=',
    ])
  } finally {
    process.env.NEXT_PUBLIC_SITE_URL = prevUrl
    ;(process.env as Record<string, string | undefined>).NODE_ENV = prevEnv
  }
})

test('Rounded effective fee, persona presets, and optimal 2-card combo work accurately', () => {
  assert.equal(formatRoundedEffectiveFee({ amountInr: 999, gstTotalInr: 1178.82 }), '₹1,179/yr incl. GST')
  assert.equal(formatRoundedEffectiveFee({ amountInr: 0, gstTotalInr: 0 }), '₹0 Lifetime Free')
  assert.equal(formatRoundedEffectiveFee(null), 'Not available')

  assert.equal(SPEND_PERSONA_PRESETS.length, 3)
  const family = SPEND_PERSONA_PRESETS.find((p) => p.id === 'family')!
  const presets = calculateVerifiedCardPresets({ ...family.compactSpend, isAmazonPrime: true })
  assert.ok(presets.every((r) => typeof r.effectiveYieldPercent === 'number' && r.waiverNote.length > 0))

  const combo = calculateOptimalTwoCardCombo({ ...family.compactSpend, isAmazonPrime: true })
  assert.ok(combo !== null)
  assert.ok(combo!.advantageOverBestSingleInr > 0)
})

test('New 6 cards pass official PDF calculator checks (MoneyBack+ 2.5%, Freedom 0.75%, Millennia ₹50 fee, ACE ₹500 cap)', () => {
  const highSpend = calculateVerifiedCardPresets({
    onlineInr: 40000,
    offlineInr: 0,
    swiggyInr: 20000,
    airtelBillsInr: 10000,
    utilitiesInr: 10000,
    amazonInr: 20000,
    excludedInr: 0,
    isAmazonPrime: true,
  })
  assert.equal(highSpend.length, 10)

  const mbp = highSpend.find((r) => r.cardSlug === 'hdfc-moneyback-plus')!
  assert.equal(mbp.monthlyCashbackInr, 675) // ₹625 cap on 10X + ₹50 base (₹20,000 × 0.25%)

  const freedom = highSpend.find((r) => r.cardSlug === 'hdfc-freedom')!
  assert.equal(freedom.monthlyCashbackInr, 249) // ₹210 (₹28,000 × 0.75%, under ₹375 cap) + ₹39 base (₹52,000 × 0.075%)

  const ace = highSpend.find((r) => r.cardSlug === 'axis-ace')!
  assert.equal(ace.monthlyCashbackInr, 1400) // ₹500 combined 5%/4% cap + ₹900 base (₹60,000 × 1.5%)

  const mill = highSpend.find((r) => r.cardSlug === 'hdfc-millennia')!
  assert.equal(mill.annualCashbackInr, 14105) // (₹1,000 5% cap + ₹200 1%) × 12 - Math.ceil(14400/3000) × ₹59 (5 × ₹59 = ₹295)
  assert.equal(mill.feeWaived, true)
})

test('Featured comparison pairs are alphabetical, unique, and reference published cards', () => {
  const cards = getPublishedCards()
  const seen = new Set<string>()
  assert.equal(FEATURED_COMPARE_PAIRS.length, 8)
  for (const [a, b] of FEATURED_COMPARE_PAIRS) {
    const slug = getCanonicalPairSlug(a, b)
    assert.ok(!seen.has(slug), `Duplicate compare pair ${slug}`)
    seen.add(slug)
    const parsed = parseComparePairSlug(slug, cards)
    assert.ok(parsed !== null, `Invalid pair ${slug}`)
    assert.equal(parsed!.canonicalPair, slug)
  }
  assert.equal(parseComparePairSlug('sbi-cashback-vs-sbi-cashback', cards), null)
  assert.equal(parseComparePairSlug('nonexistent-vs-sbi-cashback', cards), null)
})

test('SEO guide pillars, extended frontmatter (FAQs/keywords), and bidirectional card links work', () => {
  assert.equal(GUIDE_PILLARS.length, 5)
  assert.ok(getPublishedGuidesByPillar('credit-card-benefits').length >= 2)
  assert.ok(getPublishedGuidesByPillar('financial-education').length >= 1)
  assert.ok(!getPublishedGuides().some((g) => g.slug.startsWith('_') || g.slug === 'your-guide-slug'))
  assert.ok(getPublishedGuidesForCard('sbi-cashback').length >= 1)
  assert.equal(resolveGuidePillarSlug({ category: 'Fees and Charges' }), 'financial-education')

  const raw = `---
title: "GEO Test Guide"
slug: "geo-test-guide"
pillar: "credit-card-how-to"
primaryKeyword: "credit card billing cycle"
secondaryKeywords:
  - "bill generation date"
searchIntent: "informational"
quickAnswer: "Your billing cycle is the period between two statements."
status: "published"
officialSources:
  - label: "Official Bank PDF"
    url: "https://example.com/bank.pdf"
faqs:
  - question: "What is a billing cycle?"
    answer: "The statement period used to calculate your monthly bill."
---
## Overview
Details here.`
  const { data } = parseFrontmatter(raw)
  const fm = normalizeGuideFrontmatter(data, 'fallback')
  assert.equal(fm.pillar, 'credit-card-how-to')
  assert.equal(fm.primaryKeyword, 'credit card billing cycle')
  assert.deepEqual(fm.secondaryKeywords, ['bill generation date'])
  assert.equal(fm.searchIntent, 'informational')
  assert.equal(fm.quickAnswer, 'Your billing cycle is the period between two statements.')
  assert.equal(fm.faqs?.length, 1)
  assert.equal(fm.faqs?.[0].question, 'What is a billing cycle?')
})
