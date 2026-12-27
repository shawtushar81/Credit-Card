const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const sharp = require('sharp');
const bcrypt = require('bcryptjs');
const { authenticator } = require('otplib');
const { MongoClient } = require('mongodb');

const { rankCards, calculateCustomScenario } = require('../src/services/calculator');
const { evaluateFinder } = require('../src/services/finder');
const { validateCardForPublish } = require('../src/services/cardPublisher');
const { sanitizeUploadedImage, encryptSecret } = require('../src/services/security');
const { expireOffers } = require('../src/jobs/expireOffers');
const { connectDb, closeDb } = require('../src/db/connection');
const { CATEGORIES, BANKS, CARDS, GUIDES, AFFILIATE_LINKS } = require('../src/db/seed');
const { createApp } = require('../src/app');

test('Calculator: zero spend yields zero cashback and full GST fees for paid cards', () => {
  const res = rankCards({ amazon: 0, online: 0, food: 0, upiQr: 0, airtelBills: 0, otherUtilities: 0, isPrime: true });
  const sbi = res.ranked.find((r) => r.slug === 'sbi-cashback');
  const amazon = res.ranked.find((r) => r.slug === 'icici-amazon');
  assert.equal(sbi.monthlyCashback, 0);
  assert.equal(sbi.effectiveFee, 1179);
  assert.equal(sbi.netAnnualBenefit, -1179);
  assert.equal(amazon.netAnnualBenefit, 0);
});

test('Calculator: SBI Cashback at cap (₹40k), above cap (₹80k), and at ₹2L waiver threshold', () => {
  const atCap = rankCards({ amazon: 40000, isPrime: true });
  const sbiAtCap = atCap.ranked.find((r) => r.slug === 'sbi-cashback');
  assert.equal(sbiAtCap.monthlyCashback, 2000);
  assert.equal(sbiAtCap.capHit, false);
  assert.equal(sbiAtCap.feeWaived, true); // ₹4.8L >= ₹2L
  assert.equal(sbiAtCap.netAnnualBenefit, 24000);

  const aboveCap = rankCards({ amazon: 80000, isPrime: true });
  const sbiAbove = aboveCap.ranked.find((r) => r.slug === 'sbi-cashback');
  assert.equal(sbiAbove.monthlyCashback, 2000);
  assert.equal(sbiAbove.capHit, true);

  // Just below waiver threshold vs exact waiver threshold (₹2,00,000/yr = ~₹16,667/mo)
  const belowWaiver = rankCards({ otherOnline: 16000 });
  const exactWaiver = rankCards({ otherOnline: 16667 });
  assert.equal(belowWaiver.ranked.find((r) => r.slug === 'sbi-cashback').feeWaived, false);
  assert.equal(exactWaiver.ranked.find((r) => r.slug === 'sbi-cashback').feeWaived, true);
});

test('Calculator: Swiggy BLCK never waives renewal fee on ₹2L spend, Airtel Axis enforces base-linked caps, Kiwi uses ₹100 multiples', () => {
  const res = rankCards({
    amazon: 10000,
    otherOnline: 10000, // ₹20k base -> ₹200 base CB for Axis Airtel
    food: 10000,
    airtelBills: 4000, // 25% = ₹1000 raw, capped at 2x ₹200 = ₹400
    otherUtilities: 4000, // 10% = ₹400 raw, capped at 1x ₹200 = ₹200
    upiQr: 199 // ₹100 multiples -> 1 multiple = ₹1.50
  });
  const swiggy = res.ranked.find((r) => r.slug === 'hdfc-swiggy-blck');
  const axis = res.ranked.find((r) => r.slug === 'axis-airtel');
  const kiwi = res.ranked.find((r) => r.slug === 'kiwi-rupay');

  assert.equal(swiggy.feeWaived, false);
  assert.equal(swiggy.effectiveFee, 1180);
  // Axis: base 200 + airtel 400 + utility 200 + food partner min(1000, 200)=200 -> 1000/mo
  assert.equal(axis.monthlyCashback, 1000);
  // Kiwi: floor(199/100)=1 * 1.5 = 1.5 + floor(20000/100)*0.5 = 100 -> 101.5
  assert.equal(kiwi.monthlyCashback, 101.5);

  const zeroBaseAxis = rankCards({ airtelBills: 4000, otherUtilities: 4000 }).ranked.find((r) => r.slug === 'axis-airtel');
  assert.equal(zeroBaseAxis.monthlyCashback, 0);
});

test('Calculator: Custom manual rate, exclusion, cap, and GST fee calculation', () => {
  const custom = calculateCustomScenario({
    category: 'Travel',
    monthlySpend: 25000,
    excludedSpend: 5000,
    cashbackPercent: 5,
    monthlyCap: 800,
    annualFeeBase: 500,
    feeWaiverSpend: 300000
  });
  assert.equal(custom.eligibleSpend, 20000);
  assert.equal(custom.monthlyCashback, 800);
  assert.equal(custom.capApplied, true);
  assert.equal(custom.annualFeeGst, 590);
  assert.equal(custom.feeWaived, false); // 20k * 12 = 2.4L < 3L
  assert.equal(custom.netAnnualBenefit, 800 * 12 - 590);
});

test('Smart Card Finder: skips questions cleanly and filters LTF when requested', () => {
  const pubCards = CARDS.filter((c) => c.status === 'published');
  const skipped = evaluateFinder(pubCards, { primarySpend: 'skip', feeComfort: 'skip' });
  assert.equal(skipped.recommendations.length, pubCards.length);

  const ltfOnly = evaluateFinder(pubCards, { feeComfort: 'ltf_only' });
  assert.equal(ltfOnly.recommendations[0].card.slug, 'icici-amazon');
});

test('Publish gate rejects missing official sources or unlicensed images', () => {
  const missingSource = validateCardForPublish({
    name: 'Test Card',
    slug: 'test-card',
    bank_name: 'Test Bank',
    last_verified_at: '2026-12-27',
    verified_facts: [{ label: 'Fee', value: '₹500', source_url: '', last_checked_at: '2026-12-27' }]
  });
  assert.equal(missingSource.valid, false);

  const unlicensedImg = validateCardForPublish({
    name: 'Test Card',
    slug: 'test-card',
    bank_name: 'Test Bank',
    last_verified_at: '2026-12-27',
    card_image_path: '/uploads/cards/x.webp',
    card_image_license_url: '',
    verified_facts: [{ label: 'Fee', value: '₹0', source_url: 'https://example.com', last_checked_at: '2026-12-27' }]
  });
  assert.equal(unlicensedImg.valid, false);
});

test('Upload sanitizer rejects SVG payloads and converts valid PNG to WebP', async () => {
  await assert.rejects(
    () => sanitizeUploadedImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'evil.svg'),
    /SVG/
  );
  const validPng = await sharp({
    create: { width: 64, height: 64, channels: 3, background: { r: 16, g: 29, b: 53 } }
  }).png().toBuffer();
  const out = await sanitizeUploadedImage(validPng, 'card.png');
  assert.ok(out.filename.endsWith('.webp'));
  assert.ok(out.webpBuffer.length > 0);
});

test('Integration: HTTP routes, /go/ anti-open-redirect, zero-PII click log, RBAC, 404, robots, sitemap & offer expiry', async () => {
  const testUri = 'mongodb://127.0.0.1:27017/cashbackcreditcard_test';
  const db = await connectDb(testUri);
  await db.dropDatabase();

  const now = new Date().toISOString();
  await db.collection('categories').insertMany(CATEGORIES);
  await db.collection('banks').insertMany(BANKS);
  await db.collection('cards').insertMany(CARDS.map((c) => ({ ...c, created_at: now, updated_at: now })));
  await db.collection('guides').insertMany(GUIDES.map((g) => ({ ...g, created_at: now, updated_at: now })));
  await db.collection('affiliate_links').insertMany(
    AFFILIATE_LINKS.map((l) => ({ ...l, created_at: now, updated_at: now }))
  );

  // Add a forbidden redirect link and an expired + active offer
  await db.collection('affiliate_links').insertOne({
    card_slug: 'forbidden-card',
    network_name: 'Strict Bank',
    destination_url: 'https://bank.example.com/apply',
    redirect_policy: 'forbidden_direct_only',
    terms_checked_at: '2026-12-27',
    terms_note: 'Direct link only',
    is_active: true
  });

  await db.collection('offers').insertMany([
    { slug: 'expired-offer', bank_name: 'Bank A', title: 'Old Offer', official_source_url: 'https://example.com', starts_at: '2025-01-01', ends_at: '2025-02-01', status: 'active' },
    { slug: 'future-offer', bank_name: 'Bank B', title: 'Current Offer', official_source_url: 'https://example.com', starts_at: '2026-01-01', ends_at: '2028-12-31', status: 'active' }
  ]);

  const editorSecret = authenticator.generateSecret();
  const adminSecret = authenticator.generateSecret();
  const hash = await bcrypt.hash('StrongPass123!', 10);
  await db.collection('users').insertMany([
    { email: 'editor@test.local', name: 'Editor', password_hash: hash, role: 'editor', totp_secret_enc: encryptSecret(editorSecret), totp_enabled: true },
    { email: 'admin@test.local', name: 'Admin', password_hash: hash, role: 'admin', totp_secret_enc: encryptSecret(adminSecret), totp_enabled: true }
  ]);

  const app = createApp({ useMemorySession: true, mongoUri: testUri });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Real 404 page
    const notFound = await fetch(`${baseUrl}/non-existent-route`);
    assert.equal(notFound.status, 404);

    // 2. robots.txt disallows /go/ and /admin/
    const robots = await (await fetch(`${baseUrl}/robots.txt`)).text();
    assert.match(robots, /Disallow: \/go\//);
    assert.match(robots, /Disallow: \/admin\//);

    // 3. Offer expiry marks old offer expired on scheduled run and on /offers
    const exp = await expireOffers(db, new Date('2026-12-27T00:00:00Z'));
    assert.equal(exp.expiredCount, 1);
    const offersPage = await (await fetch(`${baseUrl}/offers`)).text();
    assert.ok(offersPage.includes('Current Offer'));
    assert.ok(!offersPage.includes('Old Offer'));

    // 4. sitemap excludes /go/ and draft kiwi-rupay
    const sitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    assert.match(sitemap, /\/cards\/sbi-cashback/);
    assert.ok(!sitemap.includes('kiwi-rupay'));
    assert.ok(!sitemap.includes('/go/'));

    // 5. /go/:slug prevents open redirects and stores zero PII in clicks
    const redir = await fetch(`${baseUrl}/go/sbi-cashback?url=https://evil.example`, { redirect: 'manual' });
    assert.equal(redir.status, 302);
    assert.equal(
      redir.headers.get('location'),
      'https://www.sbicard.com/en/personal/credit-cards/cashback-sbi-card.html'
    );
    assert.equal(redir.headers.get('x-robots-tag'), 'noindex, nofollow');

    const clickDoc = await db.collection('clicks').findOne({ card_slug: 'sbi-cashback' });
    assert.ok(clickDoc);
    assert.equal(clickDoc.ip, undefined);
    assert.equal(clickDoc.user_agent, undefined);

    // 6. Forbidden redirect policy blocks /go/
    const forbiddenGo = await fetch(`${baseUrl}/go/forbidden-card`, { redirect: 'manual' });
    assert.equal(forbiddenGo.status, 410);

    // 7. Unauthenticated /admin redirects to /admin/login
    const unauthAdmin = await fetch(`${baseUrl}/admin`, { redirect: 'manual' });
    assert.equal(unauthAdmin.status, 302);
    assert.equal(unauthAdmin.headers.get('location'), '/admin/login');

    // 8. Editor login + 2FA -> allowed /admin/cards, blocked (403) on /admin/users and /admin/affiliate-links
    const loginPage = await fetch(`${baseUrl}/admin/login`);
    let cookie = loginPage.headers.get('set-cookie').split(';')[0];
    const csrfMatch = (await loginPage.text()).match(/name="_csrf" value="([^"]+)"/);
    const csrf = csrfMatch[1];

    const loginPost = await fetch(`${baseUrl}/admin/login`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
      body: new URLSearchParams({ _csrf: csrf, email: 'editor@test.local', password: 'StrongPass123!' })
    });
    assert.equal(loginPost.status, 302);
    assert.equal(loginPost.headers.get('location'), '/admin/2fa-verify');
    if (loginPost.headers.get('set-cookie')) cookie = loginPost.headers.get('set-cookie').split(';')[0];

    const totpPost = await fetch(`${baseUrl}/admin/2fa-verify`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
      body: new URLSearchParams({ _csrf: csrf, token: authenticator.generate(editorSecret) })
    });
    assert.equal(totpPost.status, 302);
    assert.equal(totpPost.headers.get('location'), '/admin');

    const editorCards = await fetch(`${baseUrl}/admin/cards`, { headers: { cookie } });
    assert.equal(editorCards.status, 200);
    const editorUsers = await fetch(`${baseUrl}/admin/users`, { headers: { cookie } });
    assert.equal(editorUsers.status, 403);
    const editorAffiliate = await fetch(`${baseUrl}/admin/affiliate-links`, { headers: { cookie } });
    assert.equal(editorAffiliate.status, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await db.dropDatabase();
    await closeDb();
  }
});
