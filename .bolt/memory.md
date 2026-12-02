# Project memory

## Product intent & audience

- Premium car detailing booking application (Twofold), customer-facing booking flow plus owner/management capabilities
- Referral program ("Twofold Club", Refer & Gift page, "referred by" field on booking form) aimed at growth
- Owner dashboard exists for managing bookings/accounts behind the scenes
- Version History feature available to users (restore prior versions)

## Brand personality & voice

- High-end, luxurious presentation; "premium look" is an explicit recurring user priority
- Tone is helpful, transparent, and reassuring when explaining state changes/rollbacks

## Visual design & UX direction

- Tech stack: Vite + React, JSX, Tailwind CSS, Lucide React icons, `@/` path alias to `src/`
- Home page "original high-end look" (user-approved): dark gold-lit garage/studio opening with a car; scrolling opens a glowing doorway into an emerald showroom; layered background photos (studio, platform, sunset) cross-fading on scroll
- Header has three buttons: "Book Your Detail", "Join the Twofold Club", phone number
- User disliked a slow-zoom/swiping background effect — avoid zoom/parallax-swipe background animations
- Sections include Florida seasons and a value comparison; a bright sunset garage photo was rejected and removed
- Holiday styling kept toned-down (not loud)
- Club and Maintenance pages reorganized into a structure the user accepted
- No extra UI/icon packages beyond Lucide React unless explicitly requested

## Decisions, constraints & rationale

- Referral system stores "referred by" data backend-side even when UI is rolled back
- Owner-only booking details are protected by a security fix that persists across rollbacks
- Backend storage survives UI rollbacks; only rendered pages/features are removed
- Home page restored to original version per user request; prior home page changes treated as rejected direction

## Open questions & assumptions

- User should verify pages on mobile; assistant cannot visually inspect rendered pages
- If restored version isn't the exact one remembered, Version History restore is the fallback
- Assumes booking form remains functional across versions
- Assumes owner dashboard and referral features are desired product features (not experimental)