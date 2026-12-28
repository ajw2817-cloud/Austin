# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), Lakeland & Polk County; mobile driveway service — water/power supplied by TWOFOLD, never drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management
- Referral program ("Twofold Club") plus earned loyalty tiers (Emerald/Champagne/Black Label in `src/data/club.ts`), distinct from paid maintenance plans (2/3/4-week cadences, vehicle-eligibility rules)
- Bolt stays coordination-only toward private implementation `van-glow-booking-studio` (no edits/publishing/data access there)
- Austin's standing rule: research weak spots, but never change the existing design unilaterally

## Brand personality & voice

- High-end luxury but believable — no fabricated signage, vehicles, equipment, or staged details
- Transparent about state changes/rollbacks; booking action labeled "Request appointment"; label unapproved benefits "Benefits awaiting approval"
- HQ framed as organized business workspace, not a full CRM/CEO workspace

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Palette: midnight-emerald showroom surfaces, champagne accents/actions, warm ivory text, matte charcoal; warm Florida driveway imagery with real detailing gear
- Approved hero scenes: `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`; exterior hero is native 1424×807, not 4K; emerald reserved for garage interior
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; vinyl-looking exterior trim on package cards is an explicitly requested luxury detail (fine metallic inset trim now applied across Emerald/Champagne/other finishes; Black Label left intact)
- Tier finish consistency is an active priority: Black Label is the reference quality bar; Emerald/Champagne must visually match it
- HQ: brighter surfaces requested; desktop schedule beside job sheet; phone shows vehicle heading + next action + save confirmation; notifications grouped Needs attention / Upcoming / Completed; HQ should carry more visit detail (service addresses, access notes, contact preferences)
- Restored before/after comparison slider is wanted; needs approved paired photos before public appearance
- Holiday styling previously existed and Austin likes it — preserve/support holiday theming (separate from card refinement)
- Interaction: ~180ms glide on user-opened details; reduced motion opens instantly; avoid zoom/parallax, carousels, animated prices
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`
- Responsive checks at 320/390/1440, EN/ES; desktop content must fit phones
- Work slowly: one small correction at a time, holistic fit review (spacing, reflections, typography, readability together), before/after evidence pending user approval

## Decisions, constraints & rationale

- Approved catalog authoritative: $249 two-row SUV Full Detail before extras; $289 initial detail separate from $139/visit maintenance on guest SUV/3-week flow; use private implementation prices, not `src/data/prices.ts`
- Never silently import historical $219/$229/$279/$329 or deposit proposals; single price book across card, compare, booking, tax, review, HQ, receipt
- Initial detail kept separate from per-visit maintenance; maintenance eligibility always requires owner review; no live bookings/payments
- V57 privacy fix (completed): drafts/profile scoped to verified current actor/session; legacy unbound drafts quarantined; stale async callbacks can't confirm or auto-save prior account's data
- V59 stale-edit correction (completed): atomic update in `src/lib/owner.ts` `updateBooking` + `RequestDrawer.tsx`; fail closed on conflict
- V60 TWOFOLD Standard: ONE shared final inspection per vehicle/visit, Austin and Jayden each confirm once (0/2, 1/2, "Signed off twice"); completion path blocks new completions and labels existing completed visits unverified — never fake receipts
- Owner access bound to active session, re-checked on session change; stale async results ignored
- Shared-checklist sign-off needs approved minimal migration; no schema/RLS changes or live provider calls in bounded passes
- Preserve owner sign-in/auth and secure storage references — never store secrets
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; mocked fixtures; reversible checkpoints
- Automated checks passing ≠ visual approval — Austin's eyes-on sign-off required before luxury-look changes ship
- "Version 452" referenced as the quality starting point but cannot be identified without Austin's reference screenshot; current pass treated as focused refinement, not full restoration
- Native 4K image conversion not performed; existing imagery quality must be presented at high quality without inventing assets

## Open questions & assumptions

- Reference screenshot for the look to preserve / "version 452" baseline still unanswered — blocking deeper color/layout correction
- Latest pass verified only via automated checks: actual phone appearance, screenshots, and first-price measurements unverified
- Paired before/after photos for the comparison slider not yet approved/supplied
- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified
- Private HQ handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved
- Durable two-owner sign-off awaits owner approval of minimal migration proposal
- Version History restore remains fallback; GitHub connection and private-session access unconfirmed