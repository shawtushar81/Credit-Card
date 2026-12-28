# AGENTS.md

**Project:** Cashback Credit Card (`cashbackcreditcard.store`) — Indian card discovery site.  
**References:** `docs/card-verification.md` holds official card verification tables. `docs/growth-plan.md` is background, not verified fact. Where either conflicts with these rules, these rules win.  
**Stack:** Frontend-only Next.js, React, TypeScript, Tailwind CSS, server-rendered / statically generated pages backed by local files under `content/`, minimal client JavaScript. Must run cleanly as a Node.js web app on Hostinger. Check current Next.js docs for supported Node versions.
**Content:** Maintain cards in `content/cards/`, guides in `content/guides/` (Markdown), and offers in `content/offers/offers.ts`. No database, CMS, or backend authentication is used. Keep any optional public env vars in `.env` (gitignored) and never commit secrets.

## Rules

1. **Official sources only:** Never invent card details, offers, caps, fees, partnerships, reviews, statistics, authors, or testing claims. Each published fact needs an official source URL and last-checked date; otherwise show `Not available`.
2. **Card artwork & bank logos:** Use card images only when an affiliate network or bank licenses them. Otherwise use a neutral placeholder. No bank logos.
3. **No sensitive PII or promises:** Never collect card numbers, CVV, OTPs, passwords, PAN, or Aadhaar. Never promise approval or limits.
4. **Affiliate links & disclosure:** Affiliate links must use `rel="sponsored nofollow noopener"` with a disclosure next to them.
5. **Color contrast (WCAG 2.2 AA):** Gold `#C7A45C` is never used for text on white. Keep secondary grey and success green text on white only, and check every pair against WCAG 2.2 AA.
6. **Workflow & safety:** Show a plan and wait for approval before changing files. Work on a git branch. Never deploy, delete files, or delete data without asking.
7. **Verification & reporting:** A phase is done only when tested in a browser. Report what changed, how you checked it, and what the owner must do.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
