# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), Lakeland & Polk County; mobile driveway service — water/power supplied by TWOFOLD, never drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management (job sheets, notifications, needs attention/vehicle/filters — V59)
- Referral program ("Twofold Club") plus earned loyalty tiers (Emerald/Champagne/Black Label in `src/data/club.ts`), distinct from paid maintenance plans (2/3/4-week cadences, vehicle-eligibility rules)
- Bolt stays coordination-only toward private implementation `van-glow-booking-studio` (no edits/publishing/data access there)
- Austin's standing rule: research weak spots and compare with better experiences, but never change the existing design

## Brand personality & voice

- High-end luxury but believable — no fabricated signage, vehicles, equipment, or staged details
- Transparent about state changes/rollbacks; booking action labeled "Request appointment"; distinguish verified sources from suggestions; label unapproved benefits "Benefits awaiting approval"
- HQ framed as organized business workspace, not a full CRM/CEO workspace

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Palette: midnight-emerald showroom surfaces, champagne accents/actions, warm ivory text, matte charcoal; warm Florida driveway imagery with real detailing gear
- Homepage hero intact through V54–V60: metallic cards, collection layout retained; no dark page-wide veil; emerald reserved for garage interior; approved scenes `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; Routine Care cadence links carry size/cadence/initial-detail explicitly in hrefs, independent of stale device defaults
- Interaction: user-opened details glide ~180ms with fade; reduced motion opens instantly; restraint over animation; avoid zoom/parallax, carousels, animated prices, holiday styling
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`; simplify `Collections.tsx`
- HQ: desktop schedule beside job sheet; phone keeps vehicle heading + next action + save confirmation together; notifications grouped Needs attention / Upcoming / Completed
- Responsive + reduced-motion checks at 320/390/1440, EN/ES

## Decisions, constraints & rationale

- Approved catalog authoritative: $249 two-row SUV Full Detail before extras; $289 initial detail shown separately from $139/visit maintenance on guest SUV/3-week flow (customer-verified); use private implementation prices, not `src/data/prices.ts`
- Maintenance pricing must match selected vehicle everywhere; pay-per-visit basis and cadences preserved; no price/benefit/eligibility policy changes
- Initial detail kept separate from per-visit maintenance; first-visit vs already-qualified path stated truthfully; maintenance eligibility always requires owner review; no live bookings/payments
- HQ job continuity: appointment carries the service, vehicle, inclusions, pre-tax quote the customer reviewed; later catalog changes never silently substitute
- V57 privacy fix (completed): drafts/profile reads/writes scoped to verified current actor/session; legacy unbound drafts quarantined; stale async callbacks can't confirm or auto-save prior account's data; guest→sign-in never adopts another customer's fields
- Pending-attempt guard: no false success, no new submission while outcome unknown, generic recovery notice; no guest lookup or disclosure of prior reference
- V59 stale-edit correction (completed): atomic update in `src/lib/owner.ts` `updateBooking` + `RequestDrawer.tsx` using revision/updated_at or exact expected-field predicate; fail closed on missing/conflicting result; save only intentionally edited fields; conflicts show reload/review while unsaved proposals stay local
- **TWOFOLD Standard (clarified V60)**: ONE shared final inspection/checklist per exact vehicle/visit, completed together, then Austin and Jayden each confirm/check off once — never two separate steps, forms, lengthy inspections, or duplicate mandatory entry. Elegant and quick, in the existing HQ job sheet/drawer, one clear action per distinct signed-in owner, visible progress (0/2, 1/2, "Signed off twice" only when legitimately recorded)
- **V60 verification-block (completed, bounded)**: verified schema/types have no durable shared checklist, owner confirmations, or server completion guard. `owner.ts` `NEXT_STATUS` scheduled→completed + `RequestDrawer` advance path could mark completed without either confirmation; fix blocks new completion in HQ and labels existing completed visits unverified — separate unverified administrative status from verified TWOFOLD sign-off, never fake receipts
- Owner access bound to actual active session; re-checked on account/session change (OwnerPage guard); stale async results ignored — prevents stale owner claims
- Shared-checklist sign-off requires durable checklist storage + separate authenticated confirmations + server completion guard; minimal migration proposal recorded separately for owner approval; no schema/RLS/permission changes or live provider calls in bounded passes
- Preserve owner sign-in/auth and secure storage references — never store secrets; backend storage survives UI rollbacks
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; isolated mocked fixtures only; save reversible checkpoints; stop after the bounded pass

## Open questions & assumptions

- Durable two-owner sign-off unavailable without approved storage changes; proposed minimal migration (shared checklist, per-owner confirmations, server completion guard) awaits owner approval
- V60 block fix verified only via fictional fixtures (session changes, blocked completion, stale edits, privacy, recovery); same-person double tap, distinct-owner, A→B/sign-out, concurrent owners, exact-visit isolation, cancelled visit, refresh-and-repeat flows need real-browser verification
- V57 privacy fix verified only via mocked fixtures; real-browser and concurrent/multi-device session behavior unverified
- V59 stale-edit fix verified only via fictional A/B fixtures; live HQ concurrency unverified
- V54 unverified visually/sign-in: Back behavior, EN/ES layout at 320/390/1440, reduced motion, approved-eligibility flow
- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified
- Private HQ implementation handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread; handoffs remain proposals
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved; live eligibility unverified
- Version History restore remains the fallback for wrong restores; GitHub connection and private-session access unconfirmed