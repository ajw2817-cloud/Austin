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
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; vinyl-looking exterior trim on package cards is an explicitly requested luxury detail
- **Preview 52 is now the authoritative visual baseline.** Austin directed a rollback after successive passes drifted and lost the expensive look. All future visual work works around preview 52; reapply only approved functional improvements carefully, one small correction at a time
- Tier finish consistency remains a goal: Black Label is the reference quality bar; Emerald/Champagne must visually match it
- HQ: brighter surfaces requested; desktop schedule beside job sheet; phone shows vehicle heading + next action + save confirmation; notifications grouped Needs attention / Upcoming / Completed
- Restored before/after comparison slider is wanted; needs approved paired photos before public appearance
- Preserve/support holiday theming (Austin likes it)
- Interaction: ~180ms glide on user-opened details; reduced motion opens instantly; avoid zoom/parallax, carousels, animated prices
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`
- Responsive checks at 320/390/1440, EN/ES; desktop content must fit phones

## Decisions, constraints & rationale

- Approved catalog authoritative: $249 two-row SUV Full Detail before extras; $289 initial detail separate from $139/visit maintenance on guest SUV/3-week flow; use private implementation prices, not `src/data/prices.ts`
- Never silently import historical $219/$229/$279/$329 or deposit proposals; single price book across card, compare, booking, tax, review, HQ, receipt
- Initial detail kept separate from per-visit maintenance; maintenance eligibility always requires owner review; no live bookings/payments
- V57 privacy fix (completed): drafts/profile scoped to verified current actor/session; stale async callbacks can't confirm or auto-save prior account's data
- V59 stale-edit correction (completed): atomic update in `src/lib/owner.ts` `updateBooking` + `RequestDrawer.tsx`; fail closed on conflict
- V60 TWOFOLD Standard: ONE shared final inspection per vehicle/visit, Austin and Jayden each confirm once; completion path blocks new completions and labels existing completed visits unverified — never fake receipts
- Owner access bound to active session, re-checked on session change; stale async results ignored
- Shared-checklist sign-off needs approved minimal migration; no schema/RLS changes or live provider calls in bounded passes
- Preserve owner sign-in/auth and secure storage references — never store secrets
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; mocked fixtures; reversible checkpoints
- Automated checks passing ≠ visual approval — Austin's eyes-on sign-off required before luxury-look changes ship
- Note: post-rollback, functional fixes made after the preview-52 snapshot may need reapplication; verify what survived the restore before assuming anything
- Native 4K image conversion not performed; existing imagery must be presented at high quality without inventing assets

## Open questions & assumptions

- Restore of preview 52 is user-driven via Version History (Bolt can't trigger it); not yet confirmed complete
- Earlier "version 452" reference is superseded by preview 52 as the baseline
- Which functional fixes (V57/V59/V60-era logic, price book) survived the rollback and which need reapplication — unverified
- Paired before/after photos for the comparison slider not yet approved/supplied
- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified
- Private HQ handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved
- Durable two-owner sign-off awaits owner approval of minimal migration proposal
- Version History restore remains fallback; GitHub connection and private-session access unconfirmed