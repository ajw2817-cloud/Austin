# Project memory

## Product intent & audience

- Premium car detailing booking app (Twofold): customer booking flow, owner/HQ management, referral program ("Twofold Club", Refer & Gift, "referred by" field)
- Dec 20 direction (Austin): earlier Bolt craftsmanship is the minimum standard; the final private Claude website/app must exceed it. Claude is the sole implementation — no edits, builds, publishes, merges, data access, or spending in this Bolt project; coordination only.

## Brand personality & voice

- High-end, luxurious presentation; "premium look" is an explicit recurring priority
- Tone: helpful, transparent, reassuring (especially around state changes/rollbacks)

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind, Lucide React only; `@/` alias to `src/`
- Approved home look: dark gold-lit garage/studio opening, scroll into emerald showroom, layered cross-fading photos; avoid zoom/parallax-swipe backgrounds; bright sunset garage photo rejected; holiday styling toned down
- Header: "Book Your Detail", "Join the Twofold Club", phone number
- v44/v42 craftsmanship (verified in source, the standard to carry forward):
  - `PackageCard`: hierarchy of price/vehicle size → "Best for" → coverage chips → noticeable results → expandable scope by area; separate "Not included" and "What your price covers" sections
  - `PrecisionCompare`: aligned side-by-side inclusion rows (known gaps: horizontal scroll on narrow screens, uses starting prices rather than selected vehicle price)
  - `Header`: grouped menu (Services & Prices, Maintenance/Club, About & Help, Garage/booking), three slim lines, smoked glass, faint edge reflection, active location, Escape/expanded-state announcements; focus return and mobile active-location treatment not established
- Refinements proposed (Claude to implement): warm photograph behind localized smoked-glass surfaces with quiet champagne rules, not page-wide dark veil; full-detail inclusions shown once with aligned differences (desktop columns, wrapping compact rows on mobile); no scroller, competing cards, automatic movement, or extra Quick screen; matched 320/390/1440 EN/ES capture checks incl. expanded menus, reduced motion, visibility between fixed bars
- Carry same hierarchy/restraint into Garage, Club (earned finishes), booking, receipt, and HQ

## Decisions, constraints & rationale

- Approved catalog is authoritative: **$249 two-row SUV Full Detail before extras**; do not import historical prices or protection claims
- Backend storage survives UI rollbacks (referral data, owner-booking security fix persist); only rendered features are removed
- Home page restored to user-approved original; prior home changes are rejected direction
- Claude's booking correction is already running — do not duplicate it
- Reference links provided (Bolt v44/v42/v43, GitHub evidence, Lovable threads, ChatGPT checklist) were not opened/verified in-session

## Open questions & assumptions

- Mobile rendering unverified; owner should check pages (and EN/ES captures at 320/390/1440)
- Version History restore is the fallback if a restored version isn't the remembered one
- Assumes booking form stays functional across versions; owner dashboard and referral features are desired, not experimental
- Access to private sessions/links unconfirmed; some cited evidence may be inaccessible