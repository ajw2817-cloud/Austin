# Project memory

## Product intent & audience

- Premium car detailing booking app (Twofold): customer booking flow, owner/HQ management, referral program ("Twofold Club", Refer & Gift, "referred by" field)
- Austin wants Bolt to lead the package design from the original project; the private implementation (`van-glow-booking-studio`) receives handoffs only. Bolt stays coordination-only: no edits, restores, syncs, publishing, or data access; handoffs are given in chat
- Handoff brief: `docs/TWOFOLD-Bolt-Master-Brief.md` on branch `design/bolt-v43-handoff` in the private repo (not inspected in-session)
- v43 ("Simplify navigation and membership tiers") is the confirmed visual reference version. GitHub account: ajw2817-cloud/Austin (connection unverified)

## Brand personality & voice

- High-end, luxurious, but **believable** — avoid "artificially staged" homepage feel, overlays covering the vehicle, fabricated scene details
- Tone: helpful, transparent, reassuring around state changes and rollbacks; distinguish verified source from suggestions in handoffs

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Palette/mood: warm sunset garage imagery, matte charcoal surfaces, emerald accents, champagne rules/actions, crisp ivory text
- Approved scenes: `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png`, opening into `/scenes/emerald-showroom-depth.jpg`. Never fabricate signage/vehicles/equipment; headline sits beside/below the vehicle, not overlaid; no dark page-wide veil; emerald reserved for garage interior; avoid zoom/parallax-swipe and holiday styling
- Packages (customer side): lead with **Interior Only → Full Detail → Premium Full**; each with its own selected-vehicle price, one concise difference, expandable area-by-area inclusions. Phone: three stacked rows with natural push-down; desktop: shared comparison surface, aligned columns, common inclusions shown once. One "Explore more options" disclosure holds Family, Pet, Exterior, Maintenance
- Reuse from source: `PackageCard.tsx` (price, "Best for", expandable inclusions, separate exclusions), `Collections.tsx` (simplify — tabs crowd), `BookSummary.tsx` `ReviewStep` for vehicle/service/extras/pre-tax summary; `PrecisionCompare.tsx` alignment minus mobile scrolling
- Avoid: carousels, animated prices, competing cards, horizontal-scroll comparison on mobile
- HQ (owner side): desktop schedule beside job sheet; on phone the vehicle heading, next action, and save confirmation stay together; organized notifications (Needs attention / Upcoming / Completed) that open the exact job; keep CRM, Content Planning, Van Inventory as distinct destinations
- Responsive + reduced-motion checks at 320/390/1440, EN/ES; operational screens stay still under reduced motion

## Decisions, constraints & rationale

- Approved catalog authoritative: **$249 two-row SUV Full Detail before extras**; use the private implementation's current prices, not local `src/data/prices.ts` older defaults (e.g. $289) or historical prices/protection claims
- HQ job continuity: next appointment carries the **same service, selected car, customer-seen inclusions, and pre-tax quote** the customer saw; preserve the reviewed version rather than silently replacing it when catalog changes (adapt `Dashboard` → `RequestDrawer`)
- Two-owner completion: inspections recorded separately (**Austin checked** / **Jayden checked** with times); receipt shows "Signed off twice" only when both are complete — never inferred from job Completed status
- Backend storage survives UI rollbacks (referral data, owner-booking security fix persist); only rendered features are removed
- Keep authentication requirements and references to secure storage for owner access; never store secrets
- Claude's booking correction is already running — do not duplicate it
- Provenance caveats: current files not conclusively traced to v43; reference links and approved image contents unverified

## Open questions & assumptions

- Does an approved photograph actually contain the sunset driveway, real sign, and open van? Unverified before use
- Does the private repo's Headquarters already implement job-sheet continuity, notifications, and two-owner signoff? The brief on `design/bolt-v43-handoff` is unread; those handoffs are proposals, not verified state
- Mobile rendering unverified; owner to check EN/ES at 320/390/1440 (expanded menus, reduced motion, visibility between fixed bars)
- Version History restore remains the fallback if a restored version isn't the remembered one
- Assumes booking form stays functional across versions; owner dashboard and referral features are desired, not experimental
- GitHub connection and access to private sessions/links unconfirmed