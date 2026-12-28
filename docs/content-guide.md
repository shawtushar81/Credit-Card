# Manual Content Management Guide (`cashbackcreditcard.store`)

This site is **100% frontend-only** — there is no database, no admin panel, and no backend API. All content lives in `content/` inside the repository.

---

## 1. Add a New Credit Card

1. Copy an existing file inside `content/cards/` (for example `content/cards/sbi-cashback.ts`) to a new file like `content/cards/my-new-card.ts`.
2. Fill in verified official facts from the bank's Key Fact Statement (KFS), MITC, or product page:
   - Leave unconfirmed values as `null` (they display as **Not available**).
   - Every populated fee, waiver, cashback rule, exclusion, charge, eligibility block, and FAQ requires an `https://` `sourceUrl` and `lastCheckedAt` date (`YYYY-MM-DD`).
   - Keep `cardImage: null` unless you have a **licensed** image (saved in `public/images/cards/`). Never use bank logos.
   - Start with `status: 'draft'` and `verificationStatus: 'UNVERIFIED'`.
3. Register the card in `content/cards/index.ts`.
4. Once every fact is verified against official sources, set `verificationStatus: 'VERIFIED'` and `status: 'published'`.
5. Run `npm.cmd test`, `npm.cmd run typecheck`, and `npm.cmd run build`.

---

## 2. Edit an Affiliate URL

Open the card file in `content/cards/<slug>.ts` and update:

```ts
affiliateUrl: 'https://your-real-partner-link.example/...',
```

- Leave `affiliateUrl: ''` when no affiliate link is active — the site will safely link to the card's verified `officialUrl` instead.
- All affiliate buttons automatically apply `rel="sponsored nofollow noopener"` and display the affiliate disclosure right next to the button.

---

## 3. Add a Time-Limited Offer

Edit `content/offers/offers.ts` and add an entry matching `CardOffer` (`src/types.ts`).

- Set `status: 'published'` and a valid `YYYY-MM-DD` `expiresAt`.
- Offers automatically disappear from `/offers` and the homepage after `expiresAt` passes (on rebuild).

---

## 4. Publish an Article / Guide

1. Create a `.md` (or `.mdx`) file in `content/guides/`, e.g. `content/guides/credit-card-fees.md`.
2. Include YAML frontmatter:

```yaml
---
title: "Understanding Credit Card Fees & 18% GST in India"
slug: "credit-card-fees-gst"
description: "How joining fees, renewal waivers, forex markup, and 18% GST work."
category: "Credit Card Fees"
publishedAt: "2026-12-29"
updatedAt: "2026-12-29"
lastVerifiedAt: "2026-12-29"
author: "Editorial Team"
seoTitle: "Credit Card Fees & 18% GST Explained"
seoDescription: "Learn how Indian banks calculate joining fees, GST, and fee waivers."
status: "draft"
officialSources:
  - label: "Official Source Title"
    url: "https://example-bank.in/mitc.pdf"
relatedCardSlugs:
  - "sbi-cashback"
---
```

3. Write the article body using standard Markdown (`##`, `###`, paragraphs, bullet lists, numbered lists, blockquotes, tables, `**bold**`, `` `code` ``, `[links](https://...)`).
   - A Table of Contents is generated automatically from `##` and `###` headings.
4. Change `status: "published"` when ready, then rebuild.

---

## 5. Verification Commands

```powershell
cd frontend
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```
