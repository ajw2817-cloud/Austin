# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), Lakeland & Polk County; mobile driveway service — water/power supplied by TWOFOLD, never dealership or studio drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management (job sheets, notifications, two-owner signoff)
- Referral program ("Twofold Club", Refer & Gift) plus earned loyalty tiers (Emerald/Champagne/Black Label in `src/data/club.ts`), distinct from paid maintenance plans (2/3/4-week cadences, vehicle-eligibility rules)
- Bolt stays coordination-only toward private implementation `van-glow-booking-studio` (no edits/publishing/data access there)
- Austin's standing rule: research weak spots and compare with better experiences, but never change the existing design

## Brand personality & voice

- High-end luxury but believable — no fabricated signage, vehicles, equipment, or scene details; avoid "artificially staged" feel
- Transparent about state changes/rollbacks; booking action labeled "Request appointment"; distinguish verified sources from suggestions; label unapproved benefits "Benefits awaiting approval"
- HQ tools framed as organized business workspace, not the full CRM/CEO workspace Austin referenced elsewhere

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Palette: midnight-emerald showroom surfaces, champagne accents/actions, warm ivory text, matte charcoal; warm Florida driveway imagery with real detailing gear
- Homepage hero visually intact in V54: metallic cards, collection layout retained; no dark page-wide veil; emerald reserved for garage interior; approved scenes `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; Routine Care spotlight + cadence cards show selected-vehicle per-visit pricing and carry size/cadence/initial-detail explicitly in hrefs (e.g. `/book?plan=...&size=...`), independent of stale device defaults
- Interaction: user-opened details glide ~180ms with fade; reduced motion opens instantly; restraint over animation; avoid zoom/parallax, carousels, animated prices, holiday styling
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`; simplify `Collections.tsx` (portfolio accessibility exposes one Kia entry, not sixteen)
- HQ: desktop schedule beside job sheet; phone keeps vehicle heading + next action + save confirmation together; notifications grouped Needs attention / Upcoming / Completed
- Responsive + reduced-motion checks at 320/390/1440, EN/ES

## Decisions, constraints & rationale

- Approved catalog authoritative: $249 two-row SUV Full Detail before extras; use private implementation prices, not `src/data/prices.ts`; owner overrides and assessment rules unchanged
- Maintenance pricing must match selected vehicle everywhere: routine care cadence links carry exact size/plan; pay-per-visit basis and 2/3/4-week schedules preserved; no price/benefit/eligibility policy changes or new sections
- Initial detail ($289 Precision estimate for one case) kept separate from per-visit maintenance interest; first-visit vs already-qualified maintenance path stated truthfully
- Maintenance approval not verified in booking — eligibility always requires owner review; no live bookings/payments
- HQ job continuity: appointment carries the service, vehicle, inclusions, pre-tax quote the customer reviewed; later catalog changes never silently substitute (adapt `Dashboard` → `RequestDrawer`)
- Two-owner completion: **Austin checked** / **Jayden checked** with times; "Signed off twice" only when both complete
- **V56 privacy fix (completed, bounded)**: draft/account boundary isolation in `src/lib/booking.ts`, `src/lib/customer.ts`, `src/pages/BookPage.tsx`. Prior gap (fixture-verified, not live-observed): one unscoped localStorage key stored full contact/address/vehicle/notes; sign-out only called `auth.signOut`; `fillFromProfile` preferred local values, so account A details could leak into B's filled draft. Fix: drafts/steps and async profile/remote reads/writes scoped to verified current actor/session; gate until auth resolved; legacy unbound drafts quarantined; stale async callbacks can't confirm or auto-save prior account's data; guest→sign-in never silently adopts another customer's fields; nonpersonal package/size/plan links and same-tab guest resume preserved; fallback to fresh draft when transfer can't be safely established
- Pending-attempt guard (saved ref 9a4b0a49…, independently read and reran mocked recovery suite): no false success, no new submission while outcome unknown, generic recovery notice — must remain intact across actor changes; no guest lookup, no clearing uncertain state, no disclosure of prior reference
- Preserve owner sign-in/auth and secure storage references — never store secrets; backend storage survives UI rollbacks
- No real data, live API calls, schema/RLS/permission changes, publishing, new deps/branches in privacy passes; isolated mocked fixtures only; stop after bounded pass

## Open questions & assumptions

- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified
- Private HQ implementation of job-sheet continuity, notifications, two-owner signoff — handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread; handoffs remain proposals
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved; live eligibility unverified
- V56 privacy fix verified only via extracted-source/mocked fixtures; real-browser and concurrent/multi-device session behavior unverified
- V54 unverified visually/sign-in: browser Back behavior, page layout across EN/ES at 320/390/1440, reduced motion, approved-eligibility flow
- Homepage's existing Routine Care links previously used stale device defaults — fixed, but recheck after device/vehicle changes
- Version History restore remains the fallback for wrong restores; GitHub connection and private-session access unconfirmed