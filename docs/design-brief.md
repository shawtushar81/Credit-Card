# MASTER UI/UX REDESIGN & DEVELOPMENT PROMPT
## Project: Cashback Credit Card (`cashbackcreditcard.store`)
### Premium Indian Fintech Discovery & Comparison Platform

> **Implementation Stack Note:** Updated per owner approval (`2026-12-27`) to **Node.js (Express), custom admin panel, MongoDB, server-rendered EJS pages, compiled Tailwind CSS, and minimal JavaScript** for Hostinger Node.js / VPS hosting. Where this document conflicts with `AGENTS.md`, `AGENTS.md` wins.

**ROLE**

Act as a Senior Product Designer, Fintech UX Architect, Conversion Rate Optimisation Specialist and Senior Frontend Engineer.

Your task is to redesign and improve the existing Cashback Credit Card website into a premium, trustworthy, professional and fully responsive financial comparison platform.

This is not a generic affiliate website. It must look and function like a professionally established fintech product.

## 1. CORE OBJECTIVE

Build a platform where users can:

- Discover credit cards from different banks.
- Understand card features, fees and benefits.
- Compare multiple credit cards.
- Calculate potential cashback and rewards.
- Find cards based on their spending habits.
- Understand eligibility requirements.
- Explore current offers.
- Read educational financial content.
- Visit the issuing bank's official website through affiliate links.

Primary market: India.

Target audience: First-time credit card applicants, cashback hunters, regular cardholders, travellers, shopping enthusiasts and premium customers.

The platform must prioritise transparency, user education and customer trust over aggressive affiliate conversions.

## 2. DESIGN DIRECTION

**Premium Fintech Editorial Design**

Design references:
- Premium digital banking interfaces.
- Professional financial comparison platforms.
- Modern editorial websites.
- Minimalist financial dashboards.

The website should feel:
- Premium.
- Reliable.
- Sophisticated.
- Clean.
- Modern.
- Human-designed.
- Information-rich without feeling cluttered.

Do not blindly copy any existing website.

## 3. BRAND DESIGN SYSTEM

### Colour palette

- Primary Navy: `#101D35`
- Secondary Navy: `#192B49`
- Premium Gold: `#C7A45C`
- Background: `#FFFFFF`
- Secondary Background: `#F5F6F8`
- Primary Text: `#172033`
- Secondary Text: `#687386`
- Border: `#E5E8ED`
- Success Green: `#16865B`
- Error Red: `#C94343`

Rules:
- Use white as the primary website background.
- Use navy for primary buttons, navigation and important headings.
- Use gold sparingly for premium accents (never for text on white per WCAG 2.2 AA).
- Use green for positive financial indicators and savings (on `#FFFFFF` background only).
- Never use excessive gradients.
- Never use bright colours as decorative backgrounds.
- Maintain accessible text contrast (WCAG 2.2 AA).

### Typography

- Manrope for headings.
- Inter for body text, buttons, labels and tables.

### Layout system

- Maximum desktop content width: approximately 1200–1280px.
- Use a consistent spacing scale and balanced whitespace.
- Use subtle borders instead of excessive shadows.
- Use a consistent border-radius system.
- Avoid making every section look like an individual floating card.

## 4. NAVIGATION DESIGN

Desktop navigation: Logo, Home, Credit Cards, Compare Cards, Best Cards, Offers, Guides, Search, and restrained CTA: **Find Your Card**.
Mobile navigation: Compact logo, Search icon, Menu button, accessible mobile navigation drawer, clear hierarchy, proper touch targets, zero horizontal overflow.

## 5. HOMEPAGE STRUCTURE

1. **Section A: Hero** — `"Find the Right Credit Card. Make Every Spend Count."`, supporting text, `Explore Credit Cards` + `Compare Cards` CTAs, composed neutral card visual (no AI people/bank logos).
2. **Section B: Smart Card Finder** — `"Not Sure Which Card Is Right for You?"` (5 progressive questions, skippable nonessential steps, match explanations, zero approval guarantees, no stored personal data).
3. **Section C: Popular Credit Cards** — Card visual/placeholder, exact card name, issuing bank, card category, joining fee, annual fee, main benefit, reward/cashback info, View Details CTA, Compare checkbox.
4. **Section D: Explore by Category** — Cashback Cards, Lifetime Free Cards, Shopping Cards, Travel Cards, Fuel Cards, Dining Cards, Premium Cards, Beginner Cards (hide categories without approved cards).
5. **Section E: Compare Credit Cards** — Up to 3–4 cards comparing Joining fee, Annual fee, Cashback rate, Reward points, Welcome benefits, Lounge access, Fuel surcharge waiver, Milestone benefits, Annual fee waiver, Eligibility, Important exclusions; sticky row labels on mobile.
6. **Section F: Cashback Calculator** — Monthly spending, category, cashback %, monthly cap, transaction exclusions; outputs estimated monthly cashback, annual cashback, applicable cap, annual fee (+GST), estimated net benefit; shows methodology; also allows manual rate & cap entry.
7. **Section G: Latest Offers** — Bank name, description, validity period, eligible cards, conditions, official source; expired offers automatically marked expired or removed.
8. **Section H: Educational Guides** — Credit Card Basics, Cashback Explained, Credit Score, Credit Card Fees, Rewards and Benefits, Travel Cards, Credit Card Comparisons, Financial Awareness.
9. **Section I: Trust and Transparency** — Research methodology, comparison method, recommendation logic, affiliate commissions, privacy handling, links to Editorial Policy & Affiliate Disclosure.
10. **Section J: Footer** — About Us, Contact Us, Credit Cards, Compare Cards, Financial Guides, Privacy Policy, Terms and Conditions, Affiliate Disclosure, Disclaimer, plus financial disclaimer.

## 6. INDIVIDUAL CREDIT CARD DETAILS PAGE

Above the fold: Card image/placeholder, official card name, issuing bank, category, joining fee, annual fee, key benefits, eligibility summary, Apply CTA (via official/affiliate disclosure).
Detailed sections: 1. Card overview, 2. Main benefits, 3. Cashback & reward structure, 4. Joining & annual fees, 5. Reward redemption process, 6. Eligibility criteria, 7. Required documents, 8. Interest rates & other charges, 9. Cashback limitations, 10. Exclusions & disadvantages, 11. FAQs, 12. Similar credit cards, 13. Official bank terms & conditions. Distinguish verified facts, editorial explanations, and estimates; show last-verified date + official source link; show `Not available` when missing.

## 7–16. RESPONSIVE, INTERACTION, ANTI-SLOP, SEO, ACCESSIBILITY, SECURITY, ADMIN & QA

- Viewports: 320px through 1920px without horizontal overflow.
- Respect `prefers-reduced-motion`.
- SEO: Semantic HTML, titles, meta descriptions, canonicals, Open Graph, JSON-LD, breadcrumbs, XML sitemap, `robots.txt`, optimised images, lazy loading.
- Accessibility: WCAG 2.2 AA contrast, keyboard navigation, focus rings, screen-reader labels.
- Security: No card numbers, CVV, passwords, OTPs, PAN, Aadhaar; 2FA admin login, rate limiting, RBAC (`admin`/`editor`), upload validation, saved-URL-only `/go/{card}` redirects.
- QA (Section 15): Test every nav link, CTA, search, filters, compare, calculator, Smart Card Finder, `/go/` redirects, responsive layouts, forms/validation, image loading, error/empty states, console errors, and DB operations.
