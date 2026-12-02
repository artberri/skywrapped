Sky Wrapped is a year-in-review web app for Bluesky users: SvelteKit 3 with Svelte 5 and TypeScript, Tailwind CSS, a Turso (LibSQL) database through Drizzle ORM, ATProto OAuth sign-in, and Netlify hosting. Users sign in with their Bluesky account, and the app stores their OAuth sessions and a summary of their year's activity. Every push to `main` runs production migrations and deploys, so there is no later review: auth, session and database defects reach users directly. Prettier owns formatting, and svelte-check and type-aware oxlint run in CI, so leave style and type errors to them.

Before raising any finding, read these files:

- docs/KNOWN_NON_ISSUES.md: settled conventions. A finding that matches an entry there is not a defect; do not raise it.
- docs/PRE_PR_REVIEW.md: the defect types this repo prioritises. The "Always" list applies to every change.

Check these against the diff: scan their headings and read only the entries for areas the change touches.

- docs/FOOTGUNS.md: runtime pitfalls that pass review and type checks.

Conventions from AGENTS.md that look like defects to an outside reviewer but are deliberate: `src/lib` is imported as `#lib/<path>` with the file extension, and environment variables come from `$app/env/private` and `$app/env/public` as declared in `src/env.ts` (SvelteKit 3, not the SvelteKit 2 `$lib` and `$env` modules); a stored Wrapped younger than 24 hours is reused instead of recalculated; unit tests (Vitest) are written only for pure functions that are complex or critical, so a missing test elsewhere is not a finding.
