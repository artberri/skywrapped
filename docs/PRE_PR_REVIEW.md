# Pre-push review

Check your own diff against this list before pushing to `main`. Every push to `main` deploys to production, so this is the last review a change gets: catching a mistake here costs a minute, in production an incident.

It doesn't replace `pnpm run qa` (svelte-check, type-aware oxlint and the unit tests). Run that first; this is the correctness pass on top.

**How to use it:** read your diff, then work through "Always" plus the sections matching what you touched. When a check turns up something deliberate, it probably belongs in [KNOWN_NON_ISSUES.md](./KNOWN_NON_ISSUES.md). Runtime traps that pass this list are in [FOOTGUNS.md](./FOOTGUNS.md).

## Always

- **The diff contains only this change.** No drive-by reformatting, unrelated files or reordered imports in files you didn't otherwise edit.
- **Every consumer of what you changed is updated in the same change.** Interfaces, exports, payloads, and the ones the compiler won't catch: the SSE events `/calculate` reads and the JSON stored in the `wrapped` table.
- **Docs that describe what you changed are updated in the same change.** After a rename, search the Markdown files too.

## When the diff touches the `Wrapped` data

- **A new `Wrapped` field is read as optional everywhere.** Wrappeds saved before the change lack it until they are recalculated; slides use their `show` flag to hide when it is missing. (`AGENTS.md`)
- **A past edition stays frozen.** The diff changes nothing under a past edition's `src/routes/<year>/` or `src/lib/components/<year>/`, and a new edition launches by setting `CURRENT_YEAR` together with the home page and the calculating screen. (`AGENTS.md`, "Editions")

## When the diff touches the database

- **Server code reaches the database only through a repository interface** in `src/lib/server/domain/`, implemented in `src/lib/server/db/`. (`AGENTS.md`)
- **A schema change ships with its generated migration in `drizzle/`, and its SQL has been read.** CI applies it to production before deploying. (`AGENTS.md`)

## When the diff touches environment variables

- **A new variable is declared in `src/env.ts` and set wherever the app is built or run:** `.env.example`, the Tangled workflow or its secrets, and the Netlify dashboard. A `static` variable missing in CI fails the deploy build.
