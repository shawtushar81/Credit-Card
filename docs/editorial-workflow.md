# Editorial & Guide Publishing Workflow (Frontend-Only)

This project uses a **zero-database, file-based Markdown CMS** under `frontend/content/guides/`. You never need to edit React or TypeScript code to publish a new guide.

## Adding a New Guide

1. Copy `frontend/content/guides/_template.md` to a new kebab-case filename, e.g. `frontend/content/guides/credit-card-billing-cycle-explained.md`.
   - Files starting with `_` are automatically ignored by the loader.
2. Fill in the YAML frontmatter fields:
   - `status`: keep `"draft"` while writing; switch to `"published"` only after verifying every claim against an `https://` official issuer URL.
   - `pillar`: one of:
     - `credit-card-reviews`
     - `credit-card-comparisons`
     - `credit-card-benefits`
     - `credit-card-how-to`
     - `financial-education`
   - `primaryKeyword`, `secondaryKeywords`, `searchIntent` (`informational` | `commercial` | `navigational` | `transactional`).
   - `quickAnswer`: concise 1–2 sentence direct answer rendered in the top **Quick Answer** box for readers and AI search engines (GEO).
   - `faqs`: list of `{ question, answer }` entries — rendered as an accessible FAQ accordion **and** emitted automatically as `FAQPage` JSON-LD.
   - `relatedCardSlugs`: links the guide bidirectionally to each matching card's `/cards/[slug]/` page.
   - `officialSources`: **required** for publishing (`https://` URLs only) along with `lastVerifiedAt` (`YYYY-MM-DD`).
3. Keep factual compliance strict (`AGENTS.md` Rules 1–4):
   - Never invent fees, cashback rates, caps, approval guarantees, ratings, or personal author bios.
   - Include `18% GST` in effective fee calculations and distinguish statement cashback from reward points.
   - Never merge separate products (for example, **Flipkart SBI** vs **Flipkart Axis**).

## Verification Before Publishing

```powershell
npm.cmd --prefix frontend run typecheck
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
```

When the build passes, the new guide automatically appears in:
- `/guides/<slug>/`
- `/guides/`
- `/guides/<pillar>/`
- The **Related Guides** section on every card listed in `relatedCardSlugs`
- `sitemap.xml`
