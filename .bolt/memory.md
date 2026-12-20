# Project memory

## Product intent & audience

- Premium car detailing booking app (Twofold): customer booking flow, owner/HQ management, referral program ("Twofold Club", Refer & Gift, "referred by" field)
- Austin has returned to the original Bolt project as the visual reference track; the private Claude implementation (`van-glow-booking-studio`) receives handoffs only. Bolt remains coordination/no-implementation: no edits, restores, syncs, publishing, or data access.
- v43 ("Simplify navigation and membership tiers") is the confirmed visual reference version. GitHub account: ajw2817-cloud/Austin (connection status unverified).

## Brand personality & voice

- High-end, luxurious, but **believable** — Austin's recurring critique: homepage feels "artificially staged"; avoid staged-looking veils, overlays covering the vehicle, or fabricated scene details
- Tone: helpful, transparent, reassuring (especially around state changes/rollbacks)

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Approved scenes: `GarageEntrance.tsx` → `/scenes/hero-gold-studio.png`, opening into `/scenes/emerald-showroom-depth.jpg`. Desired qualities (approved asset permitting): real TWOFOLD sign, sunset driveway into garage, natural light, quiet open van at the edge — only if actually in the photograph; never fabricate signage/vehicles/equipment
- Homepage composition (agreed handoff): photograph framed naturally; headline in quiet space beside/below the vehicle, not overlaid on it; one champagne booking action; no dark page-wide veil; emerald reserved for the garage interior; avoid zoom/parallax-swipe backgrounds, holiday styling
- Package presentation (agreed handoff):
  - Lead with **Interior Only → Full Detail → Premium Full**; show selected-vehicle price, short suitability line, expandable inclusions grouped by area
  - Phone: three stacked compact rows; expanded content pushes down naturally. Laptop: one shared comparison surface, three aligned columns; shared inclusions shown once, differences highlighted
  - Below: selected vehicle with discreet "Change size"; one "More options" disclosure revealing Family/Pet/Exterior care
  - Avoid: carousels, animated prices, competing cards, horizontal-scroll comparison on mobile
- Keep from existing source: `PackageCard.tsx` (vehicle price, "Best for", expandable inclusions, separate exclusions), `PrecisionCompare.tsx` alignment principle (minus its mobile scrolling); simplify `Collections.tsx` (tabs/secondary choices cause crowding)
- Provenance caveat: current files could not be conclusively traced to v43; archived `home-sunset-open-garage.webp` link is a candidate reference, not a verified local asset
- Carry the same hierarchy/restraint into Garage, Club (earned finishes), booking, receipt, and HQ; responsive + reduced-motion checks at 320/390/1440, EN/ES

## Decisions, constraints & rationale

- Approved catalog is authoritative: **$249 two-row SUV Full Detail before extras**; use the private implementation's current prices. Local `src/data/prices.ts` holds older defaults (e.g. $289 SUV Full Detail) and must not override
- Do not import historical prices or protection claims
- Backend storage survives UI rollbacks (referral data, owner-booking security fix persist); only rendered features are removed
- Claude's booking correction is already running — do not duplicate it
- Reference links (Bolt v44/v42/v43, GitHub evidence, Lovable threads) were not opened/verified in-session; historical attribution and approved image contents remain unverified

## Open questions & assumptions

- Does an approved photograph actually contain the sunset driveway, real sign, and open van? Unconfirmed — verify before using
- Mobile rendering unverified; owner should check pages (EN/ES captures at 320/390/1440, incl. expanded menus, reduced motion, visibility between fixed bars)
- Version History restore is the fallback if a restored version isn't the remembered one
- Assumes booking form stays functional across versions; owner dashboard and referral features are desired, not experimental
- GitHub connection and access to private sessions/links unconfirmed; some cited evidence may be inaccessible