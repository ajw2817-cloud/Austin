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
- Homepage (latest pass): opens on exterior-first sunset driveway hero (existing lakeside Porsche image), fades into the approved Porsche lit-platform showroom on scroll; no entrance sound, no dark page-wide veil; metallic cards, lower sections, prices, and booking paths unchanged; emerald reserved for garage interior; approved scenes `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png` → `/scenes/emerald-showroom-depth.jpg`
- Exterior hero image is native 1424×807, not 4K; no van invented
- Packages: Interior Only → Full Detail → Premium Full rows, vehicle-based prices, expandable inclusions; Routine Care cadence links carry size/cadence/initial-detail explicitly in hrefs, independent of stale device defaults
- Interaction: user-opened details glide ~180ms with fade; reduced motion opens instantly; restraint over animation; avoid zoom/parallax, carousels, animated prices, holiday styling
- Reuse `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx`; simplify `Collections.tsx`
- HQ: desktop schedule beside job sheet; phone keeps vehicle heading + next action + save confirmation together; notifications grouped Needs attention / Upcoming / Completed
- Responsive + reduced-motion checks at 320/390/1440, EN/ES
- Current visual priority: protect the luxury identity — colors, showroom lighting, logo, five numbered finishes, and "everything fits perfectly" spacing/typography/balance. Work slowly and carefully; review fit holistically (spacing, reflections, typography, readability together), not as isolated fixes; holiday-control overlap stays separate from card refinement; one small correction at a time with before/after evidence pending user approval

## Decisions, constraints & rationale

- Approved catalog authoritative: $249 two-row SUV Full Detail before extras; $289 initial detail shown separately from $139/visit maintenance on guest SUV/3-week flow (customer-verified); use private implementation prices, not `src/data/prices.ts`
- Do not silently import historical $219/$229/$279/$329 prices or deposit proposals; reconcile with Austin before any price change; single price book must hold across card, compare, booking, tax, review, HQ, receipt
- Initial detail kept separate from per-visit maintenance; first-visit vs already-qualified path stated truthfully; maintenance eligibility always requires owner review; no live bookings/payments
- HQ job continuity: appointment carries the service, vehicle, inclusions, pre-tax quote the customer reviewed; later catalog changes never silently substitute
- V57 privacy fix (completed): drafts/profile reads/writes scoped to verified current actor/session; legacy unbound drafts quarantined; stale async callbacks can't confirm or auto-save prior account's data
- V59 stale-edit correction (completed): atomic update in `src/lib/owner.ts` `updateBooking` + `RequestDrawer.tsx`; fail closed on conflict; save only intentionally edited fields
- TWOFOLD Standard (clarified V60): ONE shared final inspection per exact vehicle/visit, then Austin and Jayden each confirm once — never two separate steps/forms; progress shown (0/2, 1/2, "Signed off twice")
- V60 verification-block (completed, bounded): schema lacks durable shared checklist/owner confirmations/server completion guard; completion path blocks new completions and labels existing completed visits unverified — never fake receipts
- Owner access bound to actual active session, re-checked on session change (OwnerPage guard); stale async results ignored
- Shared-checklist sign-off needs approved minimal migration (separate proposal); no schema/RLS changes or live provider calls in bounded passes
- Preserve owner sign-in/auth and secure storage references — never store secrets; backend storage survives UI rollbacks
- Bounded-pass discipline: no real data, live API calls, publishing, redeploy, new deps/branches; isolated mocked fixtures; reversible checkpoints; stop after the bounded pass
- Passing automated checks does not equal visual approval — Austin's eyes-on sign-off is required before any luxury-look change ships
- Broader gap audit and mist/checkmark/seasonal refinements remain deferred to separate bounded passes

## Open questions & assumptions

- Which screenshot best represents the look Austin wants preserved is still unanswered — needed as the visual reference before proposing color/layout corrections
- Durable two-owner sign-off awaits owner approval of the minimal migration proposal
- Homepage pass verified only via isolated build/fixtures: actual screenshots, motion capture, phone crops, and first-price measurements unavailable; browser/user testing pending
- V57 privacy fix verified only via mocked fixtures; real-browser, concurrent/multi-device sessions unverified
- V59 stale-edit fix verified only via fictional A/B fixtures; live HQ concurrency unverified
- Whether the approved driveway photo shows the natural Florida driveway and gear — unverified; exterior hero is native 1424×807, not 4K
- Private HQ handoff brief `docs/TWOFOLD-Bolt-Master-Brief.md` on `design/bolt-v43-handoff` still unread; handoffs remain proposals
- Club tier benefits pending owner approval; Emerald `visits: 0` vs first-visit wording conflict unresolved; live eligibility unverified
- Version History restore remains the fallback for wrong restores; GitHub connection and private-session access unconfirmed