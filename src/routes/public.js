const express = require('express');
const { getDb } = require('../db/connection');
const { remember } = require('../services/cache');
const { buildSeoMeta } = require('../services/seo');
const { rankCards, calculateCustomScenario } = require('../services/calculator');
const { evaluateFinder } = require('../services/finder');
const { isValidHttpsUrl } = require('../services/cardPublisher');
const { classifyDevice, extractRefererHost } = require('../services/security');
const { expireOffers } = require('../jobs/expireOffers');

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createPublicRouter(appUrl) {
  const router = express.Router();

  async function getPublishedData() {
    const db = getDb();
    await expireOffers(db);

    const [cards, categories, guides, offers, links] = await Promise.all([
      remember('cards:published', 300, () =>
        db.collection('cards').find({ status: 'published' }).sort({ name: 1 }).toArray()
      ),
      remember('categories:all', 300, () =>
        db.collection('categories').find({}).sort({ display_order: 1 }).toArray()
      ),
      remember('guides:published', 300, () =>
        db.collection('guides').find({ status: 'published' }).sort({ last_verified_at: -1 }).toArray()
      ),
      remember('offers:active', 120, () =>
        db.collection('offers').find({ status: 'active' }).sort({ ends_at: 1 }).toArray()
      ),
      remember('links:all', 300, () =>
        db.collection('affiliate_links').find({}).toArray()
      )
    ]);

    const linkMap = Object.fromEntries(links.map((l) => [l.card_slug, l]));
    const activeCategorySlugs = new Set(cards.flatMap((c) => c.category_slugs || []));
    const visibleCategories = categories.filter((cat) => activeCategorySlugs.has(cat.slug));

    return { cards, allCategories: categories, visibleCategories, guides, offers, linkMap };
  }

  function resolveOutboundLink(card, linkMap) {
    const link = linkMap[card.slug];
    if (link && link.is_active && link.redirect_policy !== 'forbidden_direct_only' && isValidHttpsUrl(link.destination_url)) {
      return {
        href: `/go/${card.slug}`,
        isGoRedirect: true,
        policy: link.redirect_policy,
        networkName: link.network_name
      };
    }
    const fallbackUrl = (link && isValidHttpsUrl(link.destination_url) && link.destination_url) || card.official_product_url;
    return {
      href: isValidHttpsUrl(fallbackUrl) ? fallbackUrl : '#official-terms',
      isGoRedirect: false,
      policy: link ? link.redirect_policy : 'direct_official',
      networkName: link ? link.network_name : card.bank_name
    };
  }

  // Homepage (Exact Brief Section 5 Order)
  router.get('/', async (req, res, next) => {
    try {
      const { cards, visibleCategories, guides, offers } = await getPublishedData();
      const defaultCalc = rankCards({
        amazon: 5000,
        flipkartMyntra: 5000,
        otherOnline: 5000,
        food: 4000,
        quickCommerce: 2000,
        upiQr: 10000,
        airtelBills: 1500,
        otherUtilities: 1500,
        isPrime: true
      });

      const seo = buildSeoMeta({
        appUrl,
        path: '/',
        title: 'Cashback Credit Card — Compare India\'s Best Cashback Credit Cards',
        description: 'Explore, compare, and understand verified Indian cashback credit cards, official fees with GST, monthly caps, exclusions, and cashback estimates.',
        schema: [
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Cashback Credit Card',
            url: appUrl,
            logo: `${appUrl}/images/logo.png`
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Cashback Credit Card',
            url: appUrl,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${appUrl}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string'
            }
          }
        ]
      });

      res.render('pages/home', {
        seo,
        cards,
        visibleCategories,
        guides: guides.slice(0, 3),
        offers: offers.slice(0, 4),
        defaultCalc
      });
    } catch (err) {
      next(err);
    }
  });

  // Card Listings & Best Cards
  router.get(['/cards', '/best'], async (req, res, next) => {
    try {
      const { cards, visibleCategories } = await getPublishedData();
      const selectedCat = String(req.query.category || 'all');
      const ltfOnly = req.query.ltf === '1';
      const selectedBank = String(req.query.bank || 'all');
      const sortBy = String(req.query.sort || 'name');
      const q = String(req.query.q || '').trim().toLowerCase();

      let filtered = cards.filter((c) => {
        if (selectedCat !== 'all' && !(c.category_slugs || []).includes(selectedCat)) return false;
        if (ltfOnly && !c.is_lifetime_free) return false;
        if (selectedBank !== 'all' && c.bank_slug !== selectedBank) return false;
        if (q && !`${c.name} ${c.bank_name} ${c.headline_benefit} ${c.summary}`.toLowerCase().includes(q)) return false;
        return true;
      });

      if (sortBy === 'fee_asc') {
        filtered = [...filtered].sort((a, b) => (a.annual_fee_gst_inr || 0) - (b.annual_fee_gst_inr || 0));
      } else if (sortBy === 'verified') {
        filtered = [...filtered].sort((a, b) => String(b.last_verified_at || '').localeCompare(String(a.last_verified_at || '')));
      } else {
        filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      }

      const banks = [...new Map(cards.map((c) => [c.bank_slug, { slug: c.bank_slug, name: c.bank_name }])).values()];
      const isBest = req.path === '/best';
      const seo = buildSeoMeta({
        appUrl,
        path: req.path,
        title: isBest ? 'Best Cashback Credit Cards in India — Verified Options' : 'Credit Cards in India — Filter, Compare & Check Official Terms',
        description: 'Browse verified Indian cashback and lifetime free credit cards with official fee, GST, cap, and exclusion breakdowns.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: isBest ? 'Best Cards' : 'Credit Cards', url: req.path }
        ]
      });

      res.render('pages/cards', {
        seo,
        pageTitle: isBest ? 'Best Cashback & Lifetime Free Cards' : 'All Verified Credit Cards',
        cards: filtered,
        visibleCategories,
        banks,
        filters: { selectedCat, ltfOnly, selectedBank, sortBy, q },
        activeCategory: null
      });
    } catch (err) {
      next(err);
    }
  });

  // Category Page (hides empty categories without approved cards)
  router.get('/categories/:slug', async (req, res, next) => {
    try {
      const { cards, visibleCategories } = await getPublishedData();
      const cat = visibleCategories.find((c) => c.slug === req.params.slug);
      if (!cat) {
        return res.status(404).render('pages/404', {
          seo: buildSeoMeta({ appUrl, path: req.path, title: 'Category Not Found', description: 'Category unavailable.', noindex: true })
        });
      }

      const catCards = cards.filter((c) => (c.category_slugs || []).includes(cat.slug));
      const banks = [...new Map(catCards.map((c) => [c.bank_slug, { slug: c.bank_slug, name: c.bank_name }])).values()];
      const seo = buildSeoMeta({
        appUrl,
        path: `/categories/${cat.slug}`,
        title: `${cat.name} in India — Verified Terms & Comparison`,
        description: cat.description,
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Credit Cards', url: '/cards' },
          { name: cat.name, url: `/categories/${cat.slug}` }
        ]
      });

      res.render('pages/cards', {
        seo,
        pageTitle: cat.name,
        cards: catCards,
        visibleCategories,
        banks,
        filters: { selectedCat: cat.slug, ltfOnly: false, selectedBank: 'all', sortBy: 'name', q: '' },
        activeCategory: cat
      });
    } catch (err) {
      next(err);
    }
  });

  // Individual Credit Card Details Page (Section 6)
  router.get('/cards/:slug', async (req, res, next) => {
    try {
      const { cards, linkMap } = await getPublishedData();
      const card = cards.find((c) => c.slug === req.params.slug);
      if (!card) {
        return res.status(404).render('pages/404', {
          seo: buildSeoMeta({ appUrl, path: req.path, title: 'Credit Card Not Found', description: 'Card not found or not yet published.', noindex: true })
        });
      }

      const outbound = resolveOutboundLink(card, linkMap);
      const similarCards = cards.filter((c) => c.slug !== card.slug).slice(0, 3);
      const seo = buildSeoMeta({
        appUrl,
        path: `/cards/${card.slug}`,
        title: card.seo?.title || `${card.name} — Fees, Cashback Caps & Exclusions`,
        description: card.seo?.description || card.summary,
        type: 'article',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Credit Cards', url: '/cards' },
          { name: card.name, url: `/cards/${card.slug}` }
        ],
        schema: {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: card.name,
          description: card.summary,
          dateModified: card.last_verified_at
        }
      });

      res.render('pages/card-detail', {
        seo,
        card,
        outbound,
        similarCards
      });
    } catch (err) {
      next(err);
    }
  });

  // Multi-Card Comparison (up to 4 cards, sticky row labels on mobile)
  router.get('/compare', async (req, res, next) => {
    try {
      const { cards, linkMap } = await getPublishedData();
      const rawSlugs = String(req.query.cards || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);

      const selectedCards =
        rawSlugs.length > 0
          ? rawSlugs.map((slug) => cards.find((c) => c.slug === slug)).filter(Boolean)
          : cards.slice(0, Math.min(4, cards.length));

      const seo = buildSeoMeta({
        appUrl,
        path: '/compare',
        title: 'Compare Cashback Credit Cards Side by Side',
        description: 'Compare up to 4 Indian cashback credit cards on joining fee, annual fee + GST, cashback caps, fee waivers, eligibility, and exclusions.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Compare Cards', url: '/compare' }
        ]
      });

      res.render('pages/compare', {
        seo,
        allCards: cards,
        selectedCards,
        outboundMap: Object.fromEntries(selectedCards.map((c) => [c.slug, resolveOutboundLink(c, linkMap)]))
      });
    } catch (err) {
      next(err);
    }
  });

  // Smart Card Finder (Zero storage, progressive, skippable)
  router.get('/finder', async (req, res, next) => {
    try {
      const { cards, linkMap } = await getPublishedData();
      const hasSubmitted = Boolean(
        req.query.primarySpend || req.query.benefitType || req.query.monthlySpend || req.query.firstCard || req.query.feeComfort
      );
      const result = hasSubmitted ? evaluateFinder(cards, req.query) : null;

      const seo = buildSeoMeta({
        appUrl,
        path: '/finder',
        title: 'Smart Card Finder — Match Cards to Your Spending Habits',
        description: 'Answer up to 5 optional questions to filter verified Indian credit cards without sharing personal documents or storing answers.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Smart Card Finder', url: '/finder' }
        ]
      });

      res.render('pages/finder', {
        seo,
        query: req.query,
        result,
        linkMap,
        resolveOutboundLink
      });
    } catch (err) {
      next(err);
    }
  });

  // Cashback Calculator (Verified Cards + Custom Rate/Cap)
  router.get('/calculator', async (req, res, next) => {
    try {
      const { cards } = await getPublishedData();
      const allowedSlugs = cards.map((c) => c.slug);
      const spendQuery = {
        amazon: req.query.amazon ?? 5000,
        amazonPartners: req.query.amazonPartners ?? 0,
        flipkartMyntra: req.query.flipkartMyntra ?? 5000,
        otherOnline: req.query.otherOnline ?? 5000,
        food: req.query.food ?? 4000,
        quickCommerce: req.query.quickCommerce ?? 2000,
        upiQr: req.query.upiQr ?? 5000,
        airtelBills: req.query.airtelBills ?? 1500,
        otherUtilities: req.query.otherUtilities ?? 1500,
        fuel: req.query.fuel ?? 0,
        offlinePos: req.query.offlinePos ?? 3000,
        isPrime: req.query.isPrime ?? '1',
        ltfOnly: req.query.ltfOnly ?? '0',
        creditLimit: req.query.creditLimit ?? 100000
      };

      const calcResult = rankCards(spendQuery, allowedSlugs);
      const customResult = calculateCustomScenario({
        category: req.query.customCategory || 'Custom Category',
        monthlySpend: req.query.customSpend ?? 15000,
        excludedSpend: req.query.customExcluded ?? 0,
        cashbackPercent: req.query.customRate ?? 5,
        monthlyCap: req.query.customCap ?? 1500,
        annualFeeBase: req.query.customFee ?? 999,
        feeWaiverSpend: req.query.customWaiver ?? 200000
      });

      const seo = buildSeoMeta({
        appUrl,
        path: '/calculator',
        title: 'Cashback Credit Card Calculator (India) — Caps, Exclusions & Net Value',
        description: 'Estimate monthly cashback, annual gross return, fee + 18% GST, and waiver break-even using verified Indian credit card caps.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Cashback Calculator', url: '/calculator' }
        ]
      });

      res.render('pages/calculator', {
        seo,
        calcResult,
        customResult
      });
    } catch (err) {
      next(err);
    }
  });

  // Offers Page (auto-expired by date)
  router.get('/offers', async (req, res, next) => {
    try {
      const { offers } = await getPublishedData();
      const seo = buildSeoMeta({
        appUrl,
        path: '/offers',
        title: 'Latest Verified Credit Card Offers in India',
        description: 'Time-limited bank credit card promotions verified against official terms and auto-removed when expired.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Offers', url: '/offers' }
        ]
      });
      res.render('pages/offers', { seo, offers });
    } catch (err) {
      next(err);
    }
  });

  // Guides Listing & Guide Article
  router.get('/guides', async (req, res, next) => {
    try {
      const { guides } = await getPublishedData();
      const selectedCategory = String(req.query.category || 'all');
      const visibleGuides =
        selectedCategory === 'all' ? guides : guides.filter((g) => g.category === selectedCategory);
      const guideCategories = [...new Set(guides.map((g) => g.category))];

      const seo = buildSeoMeta({
        appUrl,
        path: '/guides',
        title: 'Educational Credit Card Guides — Fees, Caps & Exclusions',
        description: 'Evidence-based guides explaining cashback caps, 18% GST fee math, MCC exclusions, and credit score basics in India.',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Guides', url: '/guides' }
        ]
      });

      res.render('pages/guides', { seo, guides: visibleGuides, guideCategories, selectedCategory });
    } catch (err) {
      next(err);
    }
  });

  router.get('/guides/:slug', async (req, res, next) => {
    try {
      const { guides, cards } = await getPublishedData();
      const guide = guides.find((g) => g.slug === req.params.slug);
      if (!guide) {
        return res.status(404).render('pages/404', {
          seo: buildSeoMeta({ appUrl, path: req.path, title: 'Guide Not Found', description: 'Guide unavailable.', noindex: true })
        });
      }

      const relatedCards = cards.filter((c) => (guide.related_card_slugs || []).includes(c.slug));
      const seo = buildSeoMeta({
        appUrl,
        path: `/guides/${guide.slug}`,
        title: guide.seo?.title || guide.title,
        description: guide.seo?.description || guide.summary,
        type: 'article',
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Guides', url: '/guides' },
          { name: guide.title, url: `/guides/${guide.slug}` }
        ],
        schema: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.summary,
          dateModified: guide.last_verified_at
        }
      });

      res.render('pages/guide-detail', { seo, guide, relatedCards });
    } catch (err) {
      next(err);
    }
  });

  // Site Search
  router.get('/search', async (req, res, next) => {
    try {
      const q = String(req.query.q || '').trim().slice(0, 80);
      const { cards, guides } = await getPublishedData();
      let matchedCards = [];
      let matchedGuides = [];
      if (q.length >= 2) {
        const rx = new RegExp(escapeRegex(q), 'i');
        matchedCards = cards.filter((c) => rx.test(`${c.name} ${c.bank_name} ${c.headline_benefit} ${c.summary}`));
        matchedGuides = guides.filter((g) => rx.test(`${g.title} ${g.category} ${g.summary}`));
      }

      const seo = buildSeoMeta({
        appUrl,
        path: '/search',
        title: q ? `Search Results for "${q}"` : 'Search Cards & Guides',
        description: 'Search verified Indian credit cards and cashback educational guides.',
        noindex: true,
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: 'Search', url: '/search' }
        ]
      });

      res.render('pages/search', { seo, q, matchedCards, matchedGuides });
    } catch (err) {
      next(err);
    }
  });

  // /go/:card Affiliate Redirect (Saved DB URLs only, zero PII logged, noindex)
  router.get('/go/:slug', async (req, res, next) => {
    try {
      const db = getDb();
      const cardSlug = String(req.params.slug || '').trim().toLowerCase();
      const link = await db.collection('affiliate_links').findOne({ card_slug: cardSlug, is_active: true });

      res.set('X-Robots-Tag', 'noindex, nofollow');
      res.set('Cache-Control', 'no-store, private');

      if (!link || !isValidHttpsUrl(link.destination_url)) {
        return res.status(404).render('pages/404', {
          seo: buildSeoMeta({ appUrl, path: req.path, title: 'Affiliate Link Unavailable', description: 'Link not configured.', noindex: true })
        });
      }

      if (link.redirect_policy === 'forbidden_direct_only') {
        return res.status(410).render('pages/error', {
          statusCode: 410,
          title: 'Intermediate Redirect Disabled by Partner Terms',
          message: 'This card\'s affiliate program restricts /go/ redirects. Please visit the official issuer page from the card review.',
          seo: buildSeoMeta({ appUrl, path: req.path, title: 'Redirect Disabled', description: 'Direct link policy.', noindex: true })
        });
      }

      // Log zero-PII click event (no IP, no full user-agent, no cookies, no query params)
      await db.collection('clicks').insertOne({
        affiliate_link_id: link._id,
        card_slug: cardSlug,
        source_path: `/go/${cardSlug}`,
        referer_host: extractRefererHost(req.get('referer')),
        device_type: classifyDevice(req.get('user-agent')),
        clicked_at: new Date().toISOString()
      });

      return res.redirect(302, link.destination_url);
    } catch (err) {
      next(err);
    }
  });

  // Legal, About, Contact & Trust Pages
  const legalPages = {
    '/about': { template: 'pages/legal', key: 'about', title: 'About Us', description: 'About cashbackcreditcard.store and our editorial standards.' },
    '/contact': { template: 'pages/legal', key: 'contact', title: 'Contact Us', description: 'Contact cashbackcreditcard.store for corrections and data updates.' },
    '/editorial-method': { template: 'pages/legal', key: 'editorial', title: 'Editorial Method & Fact-Checking', description: 'How we verify credit card fees, cashback caps, and exclusions using official MITCs.' },
    '/privacy-policy': { template: 'pages/legal', key: 'privacy', title: 'Privacy Policy', description: 'Zero-PII policy explaining what cashbackcreditcard.store does and does not store.' },
    '/terms': { template: 'pages/legal', key: 'terms', title: 'Terms and Conditions', description: 'Terms of use for cashbackcreditcard.store comparison tools.' },
    '/affiliate-disclosure': { template: 'pages/legal', key: 'disclosure', title: 'Affiliate Disclosure', description: 'How affiliate commissions work and how we keep comparisons independent.' },
    '/disclaimer': { template: 'pages/legal', key: 'disclaimer', title: 'Financial Disclaimer', description: 'Educational financial information disclaimer.' }
  };

  for (const [routePath, meta] of Object.entries(legalPages)) {
    router.get(routePath, (req, res) => {
      const seo = buildSeoMeta({
        appUrl,
        path: routePath,
        title: `${meta.title} — Cashback Credit Card`,
        description: meta.description,
        breadcrumbs: [
          { name: 'Home', url: '/' },
          { name: meta.title, url: routePath }
        ]
      });
      res.render(meta.template, { seo, pageKey: meta.key, pageHeading: meta.title });
    });
  }

  // robots.txt & sitemap.xml
  router.get('/robots.txt', (req, res) => {
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /go/',
        'Disallow: /admin/',
        '',
        `Sitemap: ${appUrl}/sitemap.xml`
      ].join('\n')
    );
  });

  router.get('/sitemap.xml', async (req, res, next) => {
    try {
      const { cards, visibleCategories, guides } = await getPublishedData();
      const staticUrls = [
        '/',
        '/cards',
        '/best',
        '/compare',
        '/finder',
        '/calculator',
        '/offers',
        '/guides',
        '/about',
        '/contact',
        '/editorial-method',
        '/privacy-policy',
        '/terms',
        '/affiliate-disclosure',
        '/disclaimer'
      ];

      const entries = [
        ...staticUrls.map((u) => ({ loc: `${appUrl}${u}`, lastmod: '2026-12-27' })),
        ...visibleCategories.map((c) => ({ loc: `${appUrl}/categories/${c.slug}`, lastmod: '2026-12-27' })),
        ...cards.map((c) => ({ loc: `${appUrl}/cards/${c.slug}`, lastmod: c.last_verified_at || '2026-12-27' })),
        ...guides.map((g) => ({ loc: `${appUrl}/guides/${g.slug}`, lastmod: g.last_verified_at || '2026-12-27' }))
      ];

      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries.map((e) => `  <url><loc>${e.loc}</loc><lastmod>${e.lastmod}</lastmod></url>`),
        '</urlset>'
      ].join('\n');

      res.type('application/xml').send(xml);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createPublicRouter };
