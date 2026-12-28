import assert from 'node:assert/strict'
import test from 'node:test'
import { ALL_CARDS } from '../content/cards'
import { calculateCustomCashback, calculateVerifiedCardPresets } from '../src/lib/calculator'
import { getActiveOffers, getPublishedCards, getPublishedGuides } from '../src/lib/content'
import { formatDisplayDate, formatFeeSummary, formatInrAmount } from '../src/lib/format'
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
  assert.ok(published.length >= 4)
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

test('Draft guides and empty offers stay hidden from public content helpers', () => {
  assert.equal(getPublishedGuides().length, 0)
  assert.equal(getActiveOffers().length, 0)

  const badGuide = validateGuideCanPublish({
    status: 'published',
    officialSources: [],
    lastVerifiedAt: '2026-12-27',
  })
  assert.equal(badGuide.valid, false)
})

test('Search filters cards cleanly by bank, category, and headline text', () => {
  const cards = getPublishedCards()
  assert.equal(filterCardsByQuery(cards, 'swiggy').length, 1)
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
