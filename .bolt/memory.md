# Project memory

## Product intent & audience

- Booking-focused application with owner/management capabilities and a customer-facing booking flow
- Includes referral program (Refer & Gift page, "referred by" field on booking form) aimed at user growth
- Owner dashboard exists for managing bookings/accounts behind the scenes
- Version History feature available to users (restore prior versions)

## Brand personality & voice

- Premium, high-end visual presentation (project titled "Premium Design Upgrade")
- Tone is helpful, transparent, and reassuring when explaining state changes/rollbacks

## Visual design & UX direction

- Tech stack: Vite + React, JSX, Tailwind CSS, Lucide React icons, `@/` path alias to `src/`
- Production-quality, non-templated UI expected
- Key UI surfaces: booking form, owner dashboard, Refer & Gift page, menu, footer with links
- No extra UI/icon packages beyond Lucide React unless explicitly requested
- Prefer `@/` imports over deep relative paths

## Decisions, constraints & rationale

- Referral system stores "referred by" data backend-side even when UI is rolled back
- Owner-only booking details are protected by a security fix that persists across rollbacks
- Backend storage (owner account space, referral field) survives UI rollbacks; only rendered pages/features are removed
- Rollback to earlier versions can remove UI pages without deleting underlying data/structure

## Open questions & assumptions

- Project state appears to have rolled back; unclear if intentional or accidental
- User intent behind "H" is unknown — may be incomplete input or new request
- If rollback was accidental, "rebuild it" is offered as a recovery path
- Assumes booking form remains functional across versions
- Assumes owner dashboard and referral features are desired product features (not experimental)