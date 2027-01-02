# Analytics, Affiliate Conversion Tracking & Reporting Setup

This project uses a **frontend-only, optional, consent-gated** Google Analytics 4 (GA4) integration. Zero backend servers, databases, or hardcoded measurement IDs are used.

---

## 1. Configure GA4 (Optional)

1. Create a **Google Analytics 4** property and Web Data Stream for `https://cashbackcreditcard.in`.
2. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
3. Set the public environment variable **before running `npm run build`** (because `output: 'export'` bundles `NEXT_PUBLIC_*` values at build time):

   In `frontend/.env` (gitignored — do not commit real keys):
   ```dotenv
   NEXT_PUBLIC_SITE_URL=https://cashbackcreditcard.in
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
   Leave `NEXT_PUBLIC_GA_MEASUREMENT_ID=` blank to disable analytics completely (zero GA4 scripts loaded).

4. Rebuild and re-upload the static export (`frontend/out/` → `public_html/`).

> **Important:** Because the site uses a consent banner, GA4 (`gtag.js`) **does not load** until a visitor explicitly clicks **Accept Analytics**. Visitors can review, decline, or reset their choice anytime on `/privacy-policy/`.

---

## 2. Event Catalog & Parameters

All events pass through `sanitizeAnalyticsParams()` in `frontend/src/lib/analytics.ts`, which strips any blocked keys (`pan`, `aadhaar`, `otp`, `cvv`, `password`, `income`, `salary`, `spend`, `amount`, `email`, `phone`, `account`, `card_number`, `answers`) and drops values matching emails, PAN formats, or 9+ consecutive digits.

### A. General Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| `page_view` | Unique route load / navigation (deduplicated) | `page_path`, `page_title` |
| `navigation_click` | Desktop navbar / CTA links | `nav_label`, `nav_destination`, `cta_location` |
| `search_used` | Debounced global or directory search (>=2 chars) | `search_location`, `query_length` |
| `category_selected` | Category filter checked on `/cards/` | `category_slug`, `cta_location` |

### B. Credit Cards & Affiliate Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| `card_view` | Card detail page mount (`/cards/[slug]/`) | `card_id`, `card_name`, `bank_name`, `category` |
| `card_compare_added` | Card added on `/cards/` or `/compare/` | `card_id`, `card_name`, `bank_name`, `cta_location` |
| `card_compare_removed` | Card removed on `/cards/` or `/compare/` | `card_id`, `card_name`, `bank_name`, `cta_location` |
| `card_details_clicked` | Reserved event definition | `card_id`, `card_name`, `bank_name`, `cta_location` |
| `affiliate_click` | Outbound Apply button or partner link click | `card_id`, `card_name`, `bank_name`, `source_page`, `cta_location`, `affiliate_domain`, `link_type` (`affiliate` \| `official`) |

### C. Smart Credit Card Finder Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| `finder_started` | "Find My Cards" clicked | `cta_location` |
| `finder_question_answered` | Step Continue / Skip clicked | `step_number`, `skipped` *(no personal answers sent)* |
| `finder_completed` | Step 5 completed | `result_count` |
| `finder_recommendation_viewed` | Results view shown | `result_count` |
| `finder_card_selected` | "View Card Details" clicked on result | `card_id`, `card_name`, `bank_name`, `cta_location` |

### D. Cashback Calculator Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| `calculator_started` | First input or card toggle | `cta_location` |
| `calculator_card_selected` | Card selected in calculator | `card_id`, `card_name`, `bank_name` |
| `calculator_completed` | Debounced update after interaction | `card_count` *(no spending amounts sent)* |
| `calculator_reset` | "Reset Calculator" clicked | `cta_location` |

### E. Guides & Content Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| `guide_view` | Guide page mount (`/guides/[slug]/`) | `guide_slug`, `guide_title`, `category` |
| `guide_category_selected` | Topic pill clicked on `/guides/` | `category` |
| `guide_search` | Debounced guide search (>=2 chars) | `query_length` |
| `related_guide_clicked` | Guide link clicked on `/guides/` | `guide_slug`, `category`, `cta_location` |

---

## 3. Testing Events (GA4 DebugView)

1. Build and serve locally (or open the live site) with `NEXT_PUBLIC_GA_MEASUREMENT_ID` set.
2. Open Chrome with the **Google Analytics Debugger** extension enabled (or verify requests to `googletagmanager.com/gtag/js` and `google-analytics.com/g/collect` in DevTools → Network).
3. First load the site **before** clicking Accept: confirm **zero** requests are made to Google Analytics.
4. Click **Accept Analytics** on the consent banner and confirm `page_view` fires **once**.
5. Walk through `/cards/`, `/compare/`, Smart Finder, `/calculator/`, `/guides/`, and click an Apply button.
6. In **GA4 → Admin → DebugView**, confirm each event and parameter arrives without PII, income, or spending values.
7. Return to `/privacy-policy/` → **Decline** and confirm subsequent navigation fires zero events.

---

## 4. Inspecting Affiliate Clicks & Conversion Funnels

In **GA4 → Explore → Funnel Exploration**, configure these four journeys:

1. **Card Discovery:** `page_view` (`/`) → `page_view` (`/cards/`) → `card_view` → `affiliate_click`
2. **Smart Finder:** `finder_started` → `finder_completed` → `finder_card_selected` → `affiliate_click`
3. **Comparison:** `card_compare_added` → `page_view` (`/compare/`) → `card_view` → `affiliate_click`
4. **Cashback Calculator:** `calculator_started` → `calculator_card_selected` → `calculator_completed` → `affiliate_click`

In **GA4 → Admin → Custom Definitions**, register these event-scoped custom dimensions for reporting:
- `card_id`, `card_name`, `bank_name`, `source_page`, `cta_location`, `affiliate_domain`, `link_type`

---

## 5. External Search & Revenue Dashboards (Why There Is No Internal Admin Dashboard)

Because this application is intentionally **frontend-only** (no backend, database, or private API keys in browser code), live traffic and revenue metrics must be viewed in authenticated external dashboards — never mocked in the frontend:

- **Google Search Console:** Track impressions, clicks, CTR, queries, indexing, and Core Web Vitals (see `docs/search-engine-verification.md`).
- **Bing Webmaster Tools:** Track Bing organic search performance and sitemap health.
- **Google Analytics 4:** Track visitors, top landing pages, viewed/compared cards, finder/calculator completions, and outbound `affiliate_click` counts (click-through rate = `affiliate_click / card_view`).
- **Affiliate Partner Dashboards:** **An outbound `affiliate_click` is NOT a confirmed application, approval, or commission.** Actual conversions, approvals, and payouts must be reconciled inside each bank or affiliate network's official reporting portal.

---

## 6. Privacy Note

Implementing a consent banner and parameter sanitizer reduces accidental data collection, but does not by itself constitute legal compliance under India's DPDP Act 2023 or other laws. Confirm final wording and cookie/consent practices with qualified legal counsel.
