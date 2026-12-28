Badge artwork supplied by the user as two gallery screenshots.

`gallery-one.png` contains the first six unique badges in its first two rows.
`gallery-two.png` contains the remaining eighteen unique badges.

The app displays circular viewports into these original images using
`src/components/cricket/MascotBadge.tsx`. The images are kept intact; no new
artwork is generated. Badge ordering and stable saved IDs live in
`src/types/teamBadge.ts`.

The third supplied gallery sheet contains nine additional mascots. It is
displayed through circular viewports in `src/components/cricket/MascotBadge.tsx`.
