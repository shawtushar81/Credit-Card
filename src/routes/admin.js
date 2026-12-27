const fs = require('fs');
const path = require('path');
const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const QRCode = require('qrcode');
const { authenticator } = require('otplib');
const { getDb } = require('../db/connection');
const { invalidatePrefix, clearAllCache } = require('../services/cache');
const { validateCardForPublish, isValidHttpsUrl } = require('../services/cardPublisher');
const {
  encryptSecret,
  decryptSecret,
  sanitizeUploadedImage,
  pathSafeSlug
} = require('../services/security');
const { adminLoginLimiter, requireCsrf, requireAdminAuth, requireRole } = require('../middleware/auth');
const { expireOffers } = require('../jobs/expireOffers');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }
});

function createAdminRouter() {
  const router = express.Router();

  async function audit(actorEmail, action, resourceType, resourceId, details = '') {
    const db = getDb();
    await db.collection('admin_audit_logs').insertOne({
      actor_email: actorEmail,
      action,
      resource_type: resourceType,
      resource_id: String(resourceId || ''),
      details,
      created_at: new Date().toISOString()
    });
  }

  // Always block search indexing on admin routes
  router.use((req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    res.set('Cache-Control', 'no-store');
    next();
  });

  // Login
  router.get('/login', (req, res) => {
    if (req.session?.user?.totpVerified) return res.redirect('/admin');
    res.render('admin/login', { title: 'Admin Login', error: null });
  });

  router.post('/login', adminLoginLimiter, requireCsrf, async (req, res, next) => {
    try {
      const email = String(req.body.email || '').trim().toLowerCase();
      const password = String(req.body.password || '');
      const db = getDb();
      const user = await db.collection('users').findOne({ email });

      if (!user) {
        return res.status(401).render('admin/login', { title: 'Admin Login', error: 'Invalid credentials.' });
      }

      if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
        return res.status(423).render('admin/login', {
          title: 'Admin Login',
          error: 'Account temporarily locked after repeated failed attempts. Try again in 15 minutes.'
        });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        const attempts = Number(user.failed_attempts || 0) + 1;
        const lockUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
        await db.collection('users').updateOne(
          { _id: user._id },
          { $set: { failed_attempts: attempts, locked_until: lockUntil } }
        );
        return res.status(401).render('admin/login', { title: 'Admin Login', error: 'Invalid credentials.' });
      }

      await db.collection('users').updateOne(
        { _id: user._id },
        { $set: { failed_attempts: 0, locked_until: null } }
      );

      req.session.user = {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        totpEnabled: Boolean(user.totp_enabled),
        totpVerified: false
      };

      await audit(user.email, 'login_password_ok', 'user', user.email);
      return res.redirect(user.totp_enabled ? '/admin/2fa-verify' : '/admin/2fa-setup');
    } catch (err) {
      next(err);
    }
  });

  // 2FA Setup (required on first login)
  router.get('/2fa-setup', requireAdminAuth, async (req, res, next) => {
    try {
      const db = getDb();
      const user = await db.collection('users').findOne({ email: req.session.user.email });
      if (!user) return res.redirect('/admin/login');
      if (user.totp_enabled) return res.redirect('/admin/2fa-verify');

      const tempSecret = req.session.pendingTotpSecret || authenticator.generateSecret();
      req.session.pendingTotpSecret = tempSecret;
      const otpauth = authenticator.keyuri(user.email, 'cashbackcreditcard.store', tempSecret);
      const qrDataUrl = await QRCode.toDataURL(otpauth);

      res.render('admin/2fa-setup', {
        title: 'Two-Factor Setup',
        qrDataUrl,
        manualSecret: tempSecret,
        error: null
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/2fa-setup', requireAdminAuth, adminLoginLimiter, requireCsrf, async (req, res, next) => {
    try {
      const token = String(req.body.token || '').trim();
      const secret = req.session.pendingTotpSecret;
      if (!secret || !authenticator.check(token, secret)) {
        const otpauth = authenticator.keyuri(req.session.user.email, 'cashbackcreditcard.store', secret || '');
        const qrDataUrl = secret ? await QRCode.toDataURL(otpauth) : '';
        return res.status(400).render('admin/2fa-setup', {
          title: 'Two-Factor Setup',
          qrDataUrl,
          manualSecret: secret || '',
          error: 'Invalid 6-digit authenticator code. Please try again.'
        });
      }

      const db = getDb();
      await db.collection('users').updateOne(
        { email: req.session.user.email },
        {
          $set: {
            totp_secret_enc: encryptSecret(secret),
            totp_enabled: true,
            updated_at: new Date().toISOString()
          }
        }
      );
      delete req.session.pendingTotpSecret;
      req.session.user.totpEnabled = true;
      req.session.user.totpVerified = true;
      await audit(req.session.user.email, '2fa_enabled', 'user', req.session.user.email);
      res.redirect('/admin');
    } catch (err) {
      next(err);
    }
  });

  // 2FA Verify
  router.get('/2fa-verify', requireAdminAuth, (req, res) => {
    if (req.session.user.totpVerified) return res.redirect('/admin');
    res.render('admin/2fa-verify', { title: 'Verify 2FA Code', error: null });
  });

  router.post('/2fa-verify', requireAdminAuth, adminLoginLimiter, requireCsrf, async (req, res, next) => {
    try {
      const token = String(req.body.token || '').trim();
      const db = getDb();
      const user = await db.collection('users').findOne({ email: req.session.user.email });
      if (!user || !user.totp_secret_enc) return res.redirect('/admin/2fa-setup');

      const secret = decryptSecret(user.totp_secret_enc);
      if (!authenticator.check(token, secret)) {
        return res.status(401).render('admin/2fa-verify', {
          title: 'Verify 2FA Code',
          error: 'Invalid 2FA code. Check your authenticator app.'
        });
      }

      req.session.user.totpVerified = true;
      await audit(user.email, '2fa_verified', 'user', user.email);
      res.redirect('/admin');
    } catch (err) {
      next(err);
    }
  });

  router.post('/logout', requireCsrf, (req, res) => {
    req.session.destroy(() => {
      res.redirect('/admin/login');
    });
  });

  // Protected Admin Area (requires auth + 2FA)
  router.use(requireAdminAuth);

  // Dashboard
  router.get('/', async (req, res, next) => {
    try {
      const db = getDb();
      await expireOffers(db);
      const [cards, offers, guides, links, clickStats, logs] = await Promise.all([
        db.collection('cards').find({}).sort({ name: 1 }).toArray(),
        db.collection('offers').find({}).sort({ ends_at: 1 }).toArray(),
        db.collection('guides').find({}).toArray(),
        db.collection('affiliate_links').find({}).toArray(),
        db.collection('clicks').aggregate([
          { $group: { _id: '$card_slug', total: { $sum: 1 } } },
          { $sort: { total: -1 } }
        ]).toArray(),
        db.collection('admin_audit_logs').find({}).sort({ created_at: -1 }).limit(10).toArray()
      ]);

      const flaggedLinks = links.filter((l) => l.redirect_policy !== 'allowed');
      res.render('admin/dashboard', {
        title: 'Admin Dashboard',
        cards,
        offers,
        guides,
        links,
        flaggedLinks,
        clickStats,
        logs
      });
    } catch (err) {
      next(err);
    }
  });

  // Cards CRUD (Admin + Editor; strict Rule 1/2 publish gate)
  router.get('/cards', requireRole(['admin', 'editor']), async (req, res, next) => {
    try {
      const db = getDb();
      const cards = await db.collection('cards').find({}).sort({ name: 1 }).toArray();
      res.render('admin/cards', { title: 'Manage Credit Cards', cards, error: null, success: req.query.saved || null });
    } catch (err) {
      next(err);
    }
  });

  router.get('/cards/edit/:slug', requireRole(['admin', 'editor']), async (req, res, next) => {
    try {
      const db = getDb();
      const [card, categories] = await Promise.all([
        db.collection('cards').findOne({ slug: req.params.slug }),
        db.collection('categories').find({}).sort({ display_order: 1 }).toArray()
      ]);
      if (!card) return res.status(404).send('Card not found.');
      res.render('admin/card-form', { title: `Edit ${card.name}`, card, categories, errors: [] });
    } catch (err) {
      next(err);
    }
  });

  router.post('/cards/edit/:slug', requireRole(['admin', 'editor']), requireCsrf, async (req, res, next) => {
    try {
      const db = getDb();
      const existing = await db.collection('cards').findOne({ slug: req.params.slug });
      if (!existing) return res.status(404).send('Card not found.');

      const joiningFee = Math.max(0, Number(req.body.joining_fee_inr) || 0);
      const annualFee = Math.max(0, Number(req.body.annual_fee_inr) || 0);
      const requestedStatus = req.body.status === 'published' ? 'published' : 'draft';

      let verifiedFacts = existing.verified_facts || [];
      if (req.body.fact_label) {
        const labels = Array.isArray(req.body.fact_label) ? req.body.fact_label : [req.body.fact_label];
        const values = Array.isArray(req.body.fact_value) ? req.body.fact_value : [req.body.fact_value];
        const sources = Array.isArray(req.body.fact_source) ? req.body.fact_source : [req.body.fact_source];
        const dates = Array.isArray(req.body.fact_date) ? req.body.fact_date : [req.body.fact_date];
        verifiedFacts = labels
          .map((label, i) => ({
            label: String(label || '').trim(),
            value: String(values[i] || '').trim() || 'Not available',
            source_url: String(sources[i] || '').trim(),
            last_checked_at: String(dates[i] || '').trim()
          }))
          .filter((f) => f.label);
      }

      const categorySlugs = Array.isArray(req.body.category_slugs)
        ? req.body.category_slugs
        : req.body.category_slugs ? [req.body.category_slugs] : [];

      const updated = {
        ...existing,
        name: String(req.body.name || existing.name).trim(),
        bank_name: String(req.body.bank_name || existing.bank_name).trim(),
        category_slugs: categorySlugs,
        joining_fee_inr: joiningFee,
        joining_fee_gst_inr: Math.round(joiningFee * 1.18),
        annual_fee_inr: annualFee,
        annual_fee_gst_inr: Math.round(annualFee * 1.18),
        is_lifetime_free: joiningFee === 0 && annualFee === 0,
        waiver_spend_inr: Math.max(0, Number(req.body.waiver_spend_inr) || 0),
        fee_waiver_text: String(req.body.fee_waiver_text || 'Not available').trim(),
        headline_benefit: String(req.body.headline_benefit || '').trim(),
        summary: String(req.body.summary || '').trim(),
        official_product_url: String(req.body.official_product_url || '').trim(),
        official_tnc_url: String(req.body.official_tnc_url || '').trim(),
        card_image_path: String(req.body.card_image_path || '').trim() || null,
        card_image_license_url: String(req.body.card_image_license_url || '').trim() || null,
        last_verified_at: String(req.body.last_verified_at || '').trim(),
        verified_facts: verifiedFacts,
        seo: {
          title: String(req.body.seo_title || '').trim(),
          description: String(req.body.seo_description || '').trim()
        },
        status: requestedStatus,
        updated_at: new Date().toISOString()
      };

      if (requestedStatus === 'published') {
        const validation = validateCardForPublish(updated);
        if (!validation.valid) {
          const categories = await db.collection('categories').find({}).sort({ display_order: 1 }).toArray();
          return res.status(422).render('admin/card-form', {
            title: `Edit ${existing.name}`,
            card: updated,
            categories,
            errors: validation.errors
          });
        }
      }

      await db.collection('cards').updateOne({ _id: existing._id }, { $set: updated });
      clearAllCache();
      await audit(req.session.user.email, 'card_updated', 'card', existing.slug, `status=${updated.status}`);
      res.redirect('/admin/cards?saved=' + encodeURIComponent(existing.slug));
    } catch (err) {
      next(err);
    }
  });

  // Secure Card Image Upload (Admin + Editor; validates magic bytes + requires license URL)
  router.post('/uploads/card-image', requireRole(['admin', 'editor']), upload.single('image'), requireCsrf, async (req, res) => {
    try {
      const licenseUrl = String(req.body.license_url || '').trim();
      if (!isValidHttpsUrl(licenseUrl)) {
        return res.status(422).json({ error: 'A valid https:// affiliate or bank license URL is required (Rule 2).' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No image file provided.' });
      }
      const { filename, webpBuffer } = await sanitizeUploadedImage(req.file.buffer, req.file.originalname);
      const destDir = path.join(process.cwd(), 'public', 'uploads', 'cards');
      fs.mkdirSync(destDir, { recursive: true });
      fs.writeFileSync(path.join(destDir, filename), webpBuffer);
      await audit(req.session.user.email, 'image_uploaded', 'upload', filename, licenseUrl);
      return res.json({ path: `/uploads/cards/${filename}`, license_url: licenseUrl });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  });

  // Offers CRUD (Admin + Editor)
  router.get('/offers', requireRole(['admin', 'editor']), async (req, res, next) => {
    try {
      const db = getDb();
      await expireOffers(db);
      const offers = await db.collection('offers').find({}).sort({ ends_at: 1 }).toArray();
      const cards = await db.collection('cards').find({}).sort({ name: 1 }).toArray();
      res.render('admin/offers', { title: 'Manage Offers', offers, cards, error: null });
    } catch (err) {
      next(err);
    }
  });

  router.post('/offers', requireRole(['admin', 'editor']), requireCsrf, async (req, res, next) => {
    try {
      const db = getDb();
      const title = String(req.body.title || '').trim();
      const bankName = String(req.body.bank_name || '').trim();
      const sourceUrl = String(req.body.official_source_url || '').trim();
      const startsAt = String(req.body.starts_at || '').trim();
      const endsAt = String(req.body.ends_at || '').trim();

      if (!title || !bankName || !isValidHttpsUrl(sourceUrl) || !startsAt || !endsAt) {
        const [offers, cards] = await Promise.all([
          db.collection('offers').find({}).toArray(),
          db.collection('cards').find({}).toArray()
        ]);
        return res.status(422).render('admin/offers', {
          title: 'Manage Offers',
          offers,
          cards,
          error: 'Title, bank name, valid https:// source URL, start date, and end date are required.'
        });
      }

      const slug = pathSafeSlug(`${bankName}-${title}-${Date.now()}`);
      const eligible = Array.isArray(req.body.eligible_card_slugs)
        ? req.body.eligible_card_slugs
        : req.body.eligible_card_slugs ? [req.body.eligible_card_slugs] : [];

      const todayIso = new Date().toISOString().slice(0, 10);
      await db.collection('offers').insertOne({
        slug,
        bank_name: bankName,
        title,
        description: String(req.body.description || '').trim(),
        conditions: String(req.body.conditions || '').trim(),
        eligible_card_slugs: eligible,
        official_source_url: sourceUrl,
        starts_at: startsAt,
        ends_at: endsAt,
        status: endsAt < todayIso ? 'expired' : 'active',
        last_checked_at: todayIso,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      invalidatePrefix('offers:');
      await audit(req.session.user.email, 'offer_created', 'offer', slug);
      res.redirect('/admin/offers');
    } catch (err) {
      next(err);
    }
  });

  // Affiliate Links (ADMIN ONLY — strictly enforces saved https URLs & redirect policy flags)
  router.get('/affiliate-links', requireRole(['admin']), async (req, res, next) => {
    try {
      const db = getDb();
      const links = await db.collection('affiliate_links').find({}).sort({ card_slug: 1 }).toArray();
      res.render('admin/affiliate-links', { title: 'Affiliate Links & /go/ Policies', links, error: null });
    } catch (err) {
      next(err);
    }
  });

  router.post('/affiliate-links/:slug', requireRole(['admin']), requireCsrf, async (req, res, next) => {
    try {
      const db = getDb();
      const cardSlug = String(req.params.slug || '').trim().toLowerCase();
      const destUrl = String(req.body.destination_url || '').trim();
      const policy = ['allowed', 'unverified_flagged', 'forbidden_direct_only'].includes(req.body.redirect_policy)
        ? req.body.redirect_policy
        : 'unverified_flagged';

      if (!isValidHttpsUrl(destUrl)) {
        const links = await db.collection('affiliate_links').find({}).sort({ card_slug: 1 }).toArray();
        return res.status(422).render('admin/affiliate-links', {
          title: 'Affiliate Links & /go/ Policies',
          links,
          error: `Destination URL for ${cardSlug} must be a valid https:// URL.`
        });
      }

      await db.collection('affiliate_links').updateOne(
        { card_slug: cardSlug },
        {
          $set: {
            network_name: String(req.body.network_name || '').trim(),
            destination_url: destUrl,
            redirect_policy: policy,
            terms_checked_at: String(req.body.terms_checked_at || new Date().toISOString().slice(0, 10)).trim(),
            terms_note: String(req.body.terms_note || '').trim(),
            is_active: req.body.is_active === '1',
            updated_at: new Date().toISOString()
          }
        },
        { upsert: true }
      );
      invalidatePrefix('links:');
      await audit(req.session.user.email, 'affiliate_link_updated', 'affiliate_link', cardSlug, `policy=${policy}`);
      res.redirect('/admin/affiliate-links');
    } catch (err) {
      next(err);
    }
  });

  // Users & Roles (ADMIN ONLY)
  router.get('/users', requireRole(['admin']), async (req, res, next) => {
    try {
      const db = getDb();
      const users = await db.collection('users').find({}, { projection: { password_hash: 0, totp_secret_enc: 0 } }).toArray();
      res.render('admin/users', { title: 'Admin Users & Roles', users, error: null });
    } catch (err) {
      next(err);
    }
  });

  router.post('/users', requireRole(['admin']), requireCsrf, async (req, res, next) => {
    try {
      const db = getDb();
      const email = String(req.body.email || '').trim().toLowerCase();
      const name = String(req.body.name || '').trim();
      const role = req.body.role === 'admin' ? 'admin' : 'editor';
      const password = String(req.body.password || '');

      if (!email || !name || password.length < 10) {
        const users = await db.collection('users').find({}, { projection: { password_hash: 0, totp_secret_enc: 0 } }).toArray();
        return res.status(422).render('admin/users', {
          title: 'Admin Users & Roles',
          users,
          error: 'Email, name, and password (minimum 10 characters) are required.'
        });
      }

      const hash = await bcrypt.hash(password, 12);
      const now = new Date().toISOString();
      await db.collection('users').insertOne({
        email,
        name,
        password_hash: hash,
        role,
        totp_secret_enc: null,
        totp_enabled: false,
        failed_attempts: 0,
        locked_until: null,
        created_at: now,
        updated_at: now
      });
      await audit(req.session.user.email, 'user_created', 'user', email, `role=${role}`);
      res.redirect('/admin/users');
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createAdminRouter };
