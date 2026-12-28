# Antigravity task: MongoDB connection and final schema

## Context
Project: cashbackcreditcard.store. Stack: Next.js + Payload CMS 3 + `@payloadcms/db-mongodb` + TypeScript.
Read `AGENTS.md` and `docs/card-verification.md` first. `AGENTS.md` wins over every other document, including the Express/EJS note in `docs/design-brief.md`.

**Before changing any file, show me your plan and wait for my approval. Work on a new Git branch `feat/database-schema`. Do not deploy or delete anything.**

## Part 1: Connection

1. The shared Atlas cluster holds other projects. Use only `cashbackcreditcard_dev` (local) or `cashbackcreditcard` (live). Never list, read, change or drop another database. Never change cluster settings or users.
2. I will create `.env` myself. Never ask for, print, log or commit the password.

```env
DATABASE_URL=mongodb+srv://astittvamedia_db_user:<db_password>@cluster0.ljtgvll.mongodb.net/cashbackcreditcard_dev?retryWrites=true&w=majority&authSource=admin
PAYLOAD_SECRET=
TOTP_ENCRYPTION_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

3. Keep `.env.example` with empty values only.
4. In `src/payload.config.ts`:
   - Keep `mongooseAdapter({ url: process.env.DATABASE_URL || '' })`.
   - If `DATABASE_URL` is set, parse the name with `parseDatabaseNameFromUrl`. Throw unless it is one of the two allowed names. When `NODE_ENV` is `development` or `test`, allow only `cashbackcreditcard_dev`.
   - In `onInit`, throw if `DATABASE_URL` or `PAYLOAD_SECRET` is missing. `next build` must still work without them.
5. In `src/lib/totp.ts`, remove the `fallback-dev-totp-key` fallback and throw if no key is set.
6. Make the import and test scripts load `.env` (`tsx --env-file=.env ...`).
7. Check against current Payload docs that `package.json` has `"type": "module"` and that the admin import map is generated (`payload generate:importmap`).

## Part 2: Schema

Rules for all collections:
- Unknown values stay empty (`null`) and show as `Not available`. **Never default a fee, rate or cap to 0.**
- Dates use Payload type `date`, not `text`.
- Every published fact needs an `https://` `sourceUrl` and a `lastCheckedAt` date.
- Keep `timestamps` on.

Define a reusable field set `sourceFields` = `sourceUrl` (text), `lastCheckedAt` (date).

### users (auth)
| Field | Type | Notes |
|---|---|---|
| email, password | built in | 5 attempts, 15 minute lock |
| name | text, required | |
| role | select: admin, editor | only admin can set |
| totpEnabled | checkbox | |
| totpSecretEncrypted | text, hidden | no API read or write |

### media (upload: PNG, JPEG, WebP)
`alt` (required), `licensedBy` (bank, affiliate-network, in-house; required), `licenseSourceUrl` (https, required), `licenseCheckedAt` (date, required).

### cards
| Field | Type | Notes |
|---|---|---|
| name, bankName | text, required | |
| slug | text, required, unique, indexed | |
| status | select: draft, published | indexed |
| verificationStatus | select: UNVERIFIED, VERIFIED | default UNVERIFIED |
| categories | select, many | keep current values |
| cardImage | upload to media | |
| network | select, many: visa, mastercard, rupay, amex, diners | |
| headlineBenefit, summary | text, textarea, required | |
| joiningFee, annualFee | group: amountInr, gstPercent, sourceFields | GST total computed only when amount and percent exist |
| isLifetimeFree | checkbox, read only | true only when both amounts are explicitly 0 |
| waivers | array: appliesTo (joining, renewal), spendInr, periodDays, excludedSpends, sourceFields | |
| cashbackRules | array | see below |
| exclusions | array: label, mccCodes (text, many), effectiveFrom, sourceFields | |
| charges | array: label, ratePercent, flatInr, thresholdInr, gstPercent, sourceFields | rent, wallet, fuel, forex |
| eligibility | group: minAge, maxAge, minMonthlyIncomeInr, inviteOnly, notes, sourceFields | |
| otherFacts | array: label, value, sourceFields | lounge, welcome, milestones |
| officialProductUrl, officialMitcUrl | text, https | |
| affiliateUrl | text, https | admin writes; only admin and editor can read |
| lastCheckedAt | date | |
| seo | group: title, description, canonicalUrl | |

`cashbackRules` row:
- `label`, `ratePercent`, `channel` (online, offline, upi, app, any), `merchants`, `mccCodes`
- `condition` (text, such as "Prime members")
- `minTxnInr`, `earnStepInr` (for rewards paid per full 100 rupees)
- `capType` (none, fixedInr, multipleOfBaseCashback, percentOfCreditLimit), `capValue`, `capGroup`, `capPeriod` (statement, calendarMonth, year)
- `isBaseRate`, `effectiveFrom`, `effectiveTo`, `sourceFields`

### offers
`bankName`, `title`, `description`, `conditions`, `eligibleCards` (relation to cards, many), `officialSourceUrl`, `startsAt`, `endsAt` (indexed), `lastCheckedAt`, `status` (draft, published, expired). Reject `endsAt` earlier than `startsAt`.

### guides
`title`, `slug` (unique, indexed), `category`, `summary`, `sections` (heading, body), `officialSources` (label, url), `relatedCards`, `lastCheckedAt`, `status`, `seo`.

## Part 3: Rules and code updates

1. Access: the public reads only `published` cards, guides and offers. Editors create and update. Only admins delete.
2. Publishing a card requires `VERIFIED` and a source and date on every filled fee, waiver, rule, exclusion, charge, eligibility block and other fact.
3. Publishing an offer or guide requires its official sources and `lastCheckedAt`.
4. Update `validation.ts`, `payloadData.ts`, `CardShell.tsx`, the import script and tests for the new fields. Remove the old `verifiedFacts`, `benefits`, `comparisonAttributes` and flat fee fields.
5. The import script reads the old `js/app.js` (or `legacy/js/app.js`). Import cards as `draft` and `UNVERIFIED`. Do not copy legacy values marked MISMATCH or UNVERIFIED in `docs/card-verification.md` into structured fields.
6. Before migrating, check whether the dev database already has records. If it does, tell me and wait.

## Part 4: Verify and report

Run `npm run generate:types`, `npm run typecheck`, `npm run test:rules` and `npm run build`. Then in a browser:
- create the first admin at `/admin`;
- save a draft card and confirm it is hidden publicly;
- try publishing it without sources and confirm it is refused;
- confirm the public API does not return `affiliateUrl`.

Add tests for: wrong database name rejected, empty fee is not lifetime free, publish without source rejected.

Report what changed, how you checked it, and what I must do.
