# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), Lakeland & Polk County; mobile driveway service — water/power supplied by TWOFOLD, never drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management; job supplies private to owners
- Referral program ("Twofold Club") plus earned loyalty tiers (Emerald/Champagne/Black Label in `src/data/club.ts`), distinct from paid maintenance plans (2/3/4-week cadences, vehicle-eligibility rules)
- Bolt stays coordination-only toward private implementation `van-glow-booking-studio` (no edits/publishing/data access there)
- Austin's standing rule: research weak spots, but never change the existing design unilaterally

## Brand personality & voice

- High-end luxury but believable — no fabricated signage, vehicles, equipment, or staged details
- Transparent about state changes/rollbacks; booking action labeled "Request appointment"; label unapproved benefits "Benefits awaiting approval"
- HQ framed as organized business workspace, not a full CRM/CEO workspace
- Bilingual labels expected throughout booking experience

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- **Austin's Jan 1 direction (latest visual baseline):** whole experience reads as one real photographed showroom in a single continuous scroll — black header fading softly into pale champagne, original Florida driveway with subtle sunrise/sunset lighting, then gray garage with warm wood, restrained emerald and champagne reflections
- Depth from realistic lighting, material, perspective and shadow; avoid drawn overlays, cartoon effects, conspicuous animation, popups; keep car, text and prices steady
- Book Now = primary satin champagne button; Join Twofold Club secondary with small matching crown; easy tap targets on phone
- Carry same type, finishes, vehicle, estimate and chosen priority through booking, My Garage and Owner HQ
- Approved hero scenes: `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`; exterior hero native 1424×807, not 4K; emerald reserved for garage interior
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; vinyl-look exterior trim on package cards is an explicitly requested luxury detail
- **Preview 52 is the read-only visual reference** (supersedes "version 452"); retain newer booking safeguards on top; reapply prior functional fixes one small correction at a time
- Tier finish consistency: Black Label is the reference bar; Emerald/Champagne must match
- HQ: brighter surfaces; desktop schedule beside job sheet; phone shows vehicle heading + next action + save confirmation; notifications grouped Needs attention / Upcoming / Completed
- Restored before/after slider wanted; needs approved paired photos first. Preserve holiday theming
- **Mobile-first framing review standard (planned, owner-approved direction):** apply across all 18 plan steps, every photo, package, engraved member card, language toggle, and transition — protect full-subject/horizon framing with warm stone/charcoal balance instead of heavy green/black or offset second-layer fades
- One queued future comparison: unobstructed landscape plate vs. current crop — evidence-gathering only, not an asset change; checks at 320×568, 390×844, 430×932, desktop, 200% font scaling, `prefers-reduced-motion`
- Interaction: ~180ms glide on user-opened details; reduced motion opens instantly; avoid zoom/parallax, carousels, animated prices
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`; desktop content must fit phones

## Decisions, constraints & rationale

- Agreed first booking preview unchanged: $149 standard / $139 conditional-future for a two-row SUV every three weeks; approved catalog otherwise authoritative ($249 two-row SUV Full Detail before extras; $289 initial detail separate from $139/visit maintenance); use private implementation prices, not `src/data/prices.ts`
- Never silently import historical $219/$229/$279/$329 or deposit proposals; single price book across card, compare, booking, tax, review, HQ, receipt
- Initial detail kept separate from per-visit maintenance; maintenance eligibility always requires owner review; no live bookings/payments
- Completed fixes: V57 privacy (drafts/profile scoped to verified actor/session; stale async can't confirm/auto-save), V59 stale-edit correction (atomic `updateBooking` in `src/lib/owner.ts` + `RequestDrawer.tsx`, fail closed), V60 TWOFOLD Standard (one shared final inspection per vehicle/visit; Austin and Jayden each confirm once; completion path blocks new completions and labels existing completed visits unverified — never fake receipts)
- Owner access bound to active session, re-checked on session change; stale async results ignored
- Shared-checklist sign-off needs approved minimal migration; no schema/RLS changes or live provider calls in bounded passes
- Preserve owner sign-in/auth and secure storage references — never store secrets
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; mocked fixtures; reversible checkpoints
- Automated checks passing ≠ visual approval — Austin and Jayden hold final eyes-on sign-off before luxury-look changes ship
- Post-rollback, functional fixes made after preview-52 may need reapplication; verify survival before assuming
- Native 4K conversion not performed; present existing imagery at high quality without inventing assets

## Open questions & assumptions

- Which functional fixes (V57/V59/V60-era logic, price book) survived the rollback — unverified
- Paired before/after photos for comparison slider not yet approved/supplied
- Whether the approved driveway photo shows natural Florida driveway and gear — unverified
- Private HQ handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved
- Durable two-owner sign-off awaits owner approval of minimal migration proposal
- GitHub connection and private-session access unconfirmed; Version History restore is fallback
- Confirm rollback to preview 52 is complete; Jan 1 showroom direction, framing standard, and queued comparison are planned only — not implemented — pending owner review