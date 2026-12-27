# AGENTS.md

**Project:** Cashback Credit Card (`cashbackcreditcard.store`) — Indian card discovery and comparison site.  
**References:** `docs/design-brief.md` is the design and feature spec. `docs/growth-plan.md` is background, not verified fact. Where either conflicts with these rules, these rules win.  
**Stack:** Node.js (Express), custom admin panel, MongoDB, server-rendered EJS pages, compiled Tailwind CSS, minimal JavaScript. Configured for MongoDB + Node.js hosting (Hostinger Node.js / VPS).

## Rules

1. **Official sources only:** Never invent card details, offers, caps, fees, partnerships, reviews, statistics, authors, or testing claims. Each published fact needs an official source URL and last-checked date; otherwise show `Not available`.
2. **Card artwork & brand assets:** Use card images only when an affiliate network or bank licenses them. Otherwise use a neutral placeholder with the card name. No bank logos.
3. **No sensitive PII or promises:** Never collect card numbers, CVV, OTPs, passwords, PAN, or Aadhaar. Never promise approval or credit limits.
4. **Affiliate links & disclosure:** Affiliate links must use `rel="sponsored nofollow noopener"` with a disclosure next to them.
5. **Color contrast (WCAG 2.2 AA):** Gold `#C7A45C` is never used for text on white (contrast too low). Keep secondary grey and success green text on white backgrounds only, and check every pair against WCAG 2.2 AA.
6. **Workflow & safety:** Show a plan and wait for approval before changing files. Work on a git branch. Never deploy, delete files, or run migrations on a live database without asking.
7. **Verification & reporting:** A phase is done only when tested in a browser. Report what changed, how you checked it, and what the owner must do.
