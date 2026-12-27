# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), Lakeland & Polk County; mobile driveway service — water/power supplied by TWOFOLD, never drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management (job sheets, notifications, two-owner signoff, Needs attention/vehicle/filters — V59)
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
- Homepage hero intact through V54–V59: metallic cards, collection layout retained; no dark page-wide veil; emerald reserved for garage interior; approved scenes `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`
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
- Two-owner completion: **Austin checked** / **Jayden checked** with times; "Signed off twice" only when both complete
- V57 privacy fix (completed): drafts/profile scoped to verified current actor/session; legacy unbound drafts quarantined; stale async callbacks can't confirm or auto-save prior account's data; guest→sign-in never adopts another customer's fields
- Pending-attempt guard (saved ref): no false success, no new submission while outcome unknown, generic recovery notice; no guest lookup or disclosure of prior reference
- V59 stale-edit correction (completed): atomic update in `src/lib/owner.ts` `updateBooking` + `RequestDrawer.tsx` via revision/updated_at predicate; fail closed on conflict; save only intentionally edited fields; conflicts surface reload/review while unsaved proposals stay local; duplicate/out-of-order saves can't replace newer local state; no fake sent/delivered; role/auth gate intact; no schema/RLS/pricing/signoff changes or new deps
- Conflict UX (current pass): distinct stale-edit alert banner inside `RequestDrawer` shows side-by-side recorded vs proposed values (price, date, status, notes, follow-up details); reload/review safeguards intact
- HQ audit trail (current pass): collapsible recent-updates view in owner dashboard listing exact revision and manual follow-up timestamps per visit; presents latest recorded values only — explicitly not a complete historical log, no recorded editor identity, no delivery proof claims
- Preserve owner sign-in/auth and secure storage references — never store secrets; backend storage survives UI rollbacks
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; isolated mocked fixtures only; stop after the bounded pass

## Open questions & assumptions

- V57 privacy fix verified only via extracted-source/mocked fixtures; real-browser and concurrent/multi-device session behavior unverified
- V59 stale-edit fix verified only via fictional A/B fixtures; live HQ concurrency unverified
- Current-pass additions (conflict banner, recent-updates view) verified only via fictional presentation/concurrency mocks; browser appearance and live-data behavior unverified
- V54 unverified visually/sign-in: Back behavior, EN/ES layout at 320/390/1440, reduced motion, approved-eligibility flow
- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified
- Private HQ implementation handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread; handoffs remain proposals
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved; live eligibility unverified
- Version History restore remains the fallback for wrong restores; GitHub connection and private-session access unconfirmed