# Project memory

## Product intent & audience

- Premium mobile-only car detailing booking app (Twofold Precision Auto Detailing), serving Lakeland & Polk County; mobile driveway service — water and power supplied by TWOFOLD, never dealership or studio drop-off
- Two surfaces: customer booking flow (My Garage, packages, request appointment) and owner/HQ management (job sheets, notifications, two-owner signoff)
- Referral program ("Twofold Club", Refer & Gift, "referred by" field) plus earned loyalty tiers (Emerald/Champagne/Black Label in `src/data/club.ts`), distinct from paid maintenance plans (every 2/3/4 weeks, vehicle-eligibility rules)
- Austin wants Bolt to lead package design; private implementation (`van-glow-booking-studio`) receives handoffs only — Bolt stays coordination-only (no edits, restores, syncs, publishing, data access); other chats are not accessible from this session (Austin asked; confirmed not possible)
- Handoff brief: `docs/TWOFOLD-Bolt-Master-Brief.md` on branch `design/bolt-v43-handoff` (unread); v43 is confirmed visual reference
- Current session goal: make this published version look noticeably better and add a Headquarters entry — without changing pricing or publishing

## Brand personality & voice

- High-end luxury but believable — avoid "artificially staged" feel; no fabricated signage, vehicles, equipment, or scene details
- Tone: helpful, transparent about state changes/rollbacks; label final booking action "Request appointment", not confirmation; distinguish verified source from suggestion; label unapproved benefits "Benefits awaiting approval"
- HQ tools presented as organized business workspace (business overview, upcoming visits, customer booking records, site editing) — not yet the full CRM/CEO workspace discussed elsewhere

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Palette: midnight-emerald showroom surfaces, soft champagne accents/actions, warm ivory text, matte charcoal; warm sunset/natural Florida driveway imagery with real detailing gear
- Mobile-first planned layout at 390px: 20px margins, 72px emerald header (logo left, champagne-outlined Menu), ~220px driveway photo, tagline "Two Sets of Eyes. One Standard.", "We bring our own water & power", full-width champagne CTA, discreet Call/Text
- Packages: three stacked rows **Interior Only → Full Detail → Premium Full**, each with vehicle-based price, one difference, expandable inclusions; Family/Pet/Exterior/Maintenance under "Explore more options"; desktop uses aligned comparison surface
- Planned booking flow: service choice → ZIP/service-area + access check → time/contact → itemized pre-tax review → Request appointment
- Club plan (390px): current membership card → next milestone + qualifying-visit progress → one eligible offer with cap/expiry → "Compare tiers" expandable + separate Maintenance schedules row; no automatic card changes or rotating offers; one saving per visit, never stacked discounts
- Interaction pattern: user-opened details glide downward ~180ms with subtle fade; reduced motion opens instantly; restraint over animation generally
- Homepage polish (done this session, unverified visually): refined typography and actions while preserving garage background, logo, brand colors; mobile menu has clear **Menu** label and an **Owner Headquarters** sign-in link
- Approved scenes: `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png`, opening into `/scenes/emerald-showroom-depth.jpg`; headline beside/below vehicle, never overlaid; no dark page-wide veil; emerald reserved for garage interior; avoid zoom/parallax-swipe, carousels, animated prices, holiday styling
- Reuse: `PackageCard.tsx`, `BookSummary.tsx` `ReviewStep`, `PrecisionCompare.tsx` alignment; simplify `Collections.tsx`
- HQ: desktop schedule beside job sheet; on phone, vehicle heading + next action + save confirmation stay together; organized notifications (Needs attention / Upcoming / Completed)
- Responsive + reduced-motion checks at 320/390/1440, EN/ES

## Decisions, constraints & rationale

- Approved catalog authoritative: **$249 two-row SUV Full Detail before extras**; use private implementation prices, not local `src/data/prices.ts` or historical figures; keep owner overrides and assessment rules unchanged
- HQ job continuity: appointment carries the same service, vehicle, inclusions, and pre-tax quote the customer reviewed; later catalog changes never silently substitute (adapt `Dashboard` → `RequestDrawer`); My Garage shows the reference and pending appointment
- Two-owner completion: **Austin checked** / **Jayden checked** with times; "Signed off twice" only when both complete
- Club tiers verified in `src/data/club.ts` as earned (Emerald first qualifying visit, Champagne at 5, Black Label at 12) with stated credits/caps; all tier benefits provisional pending owner approval — no edits, purchases, or publishing
- Keep owner tools protected; preserve existing owner sign-in/auth and secure storage references — never store secrets
- Backend storage survives UI rollbacks (referral data, owner-booking security fix persist)
- Claude's booking correction already running — do not duplicate
- Nothing published this session; pricing and publishing untouched
- Provenance caveats: current files not traced to v43; image contents unverified

## Open questions & assumptions

- Does the approved driveway photograph actually show the natural Florida driveway and gear? Unverified before use
- Does private HQ already implement job-sheet continuity, notifications, two-owner signoff? Brief unread — handoffs are proposals; this session's HQ organization is not the full CRM/CEO workspace Austin referenced
- Club tier benefits: owner approval outstanding; Emerald `visits: 0` conflicts with first-visit wording — needs clarification; live eligibility unverified
- Homepage refinements and HQ organization unverified visually and signed-in; owner to check EN/ES at 320/390/1440 (expanded menus, reduced motion, fixed-bar visibility)
- Version History restore remains the fallback for wrong restores
- Assumes booking form stays functional across versions; dashboard and referral features are desired, not experimental
- GitHub connection (ajw2817-cloud/Austin) and private-session access unconfirmed