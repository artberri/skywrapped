# AGENTS.md

This file provides guidance to coding agents working in this repository.

Sky Wrapped is a year-in-review app for Bluesky users: a SvelteKit (Svelte 5) app in TypeScript with Tailwind CSS, a Turso (LibSQL) database through Drizzle ORM, ATProto OAuth sign-in, and Netlify hosting. Packages are managed with pnpm; `proto install` pins Node and pnpm from `.prototools`.

This is SvelteKit 3, which differs from the SvelteKit 2 most examples show: configuration lives in the `sveltekit()` plugin in `vite.config.ts`, `src/lib` is imported as `#lib/<path>` with the file extension, and environment variables are declared in `src/env.ts` and imported from `$app/env/private` or `$app/env/public`. A variable missing from `src/env.ts` cannot be imported, and the `static` ones must be set at build time.

## Setup and running

1. `proto install && pnpm install`
2. Create `.env` from `.env.example`. `node bin/gen-jwk` generates the `PRIVATE_KEYS` that production OAuth needs.
3. `pnpm run db:start` starts a local Turso database (needs the Turso CLI); then `pnpm run db:migrate`.
4. `pnpm run local` runs the database and the dev server together.

Open the app at `http://127.0.0.1:5173`, never `localhost`: Bluesky OAuth fails on `localhost`.

## Checks

`pnpm run qa` (SvelteKit sync, `svelte-check`, type-aware oxlint and the Vitest unit tests) is the check to pass before finishing, and it is what CI runs on pull requests. Unit tests are written only for pure functions that are complex or critical, such as `calculateWrapped`; they live next to the code as `*.test.ts` and run in UTC. Everything else is checked by hand against the local app. The pre-commit hook formats staged files with Prettier.

## How a Wrapped is built

1. `src/hooks.server.ts` creates one `AppContext` (`src/lib/server/context.ts`) and puts it on `locals.ctx` for every request. Routes under `/calculate` also need an ATProto OAuth session; the hook puts its `Agent` on `locals.agent` or redirects to `/`.
2. `/calculate` opens a Server-Sent Events stream from `src/routes/api/calculate/+server.ts`. It fetches the user's feed, profile, followers, follows, likes and bookmarks through `BlueskyClient`, sending one progress event per step, then passes them to `calculateWrapped` (`src/lib/server/calculateWrapped.ts`), a pure function that returns the `Wrapped` domain object.
3. The `Wrapped` is saved as one JSON column in the `wrapped` table, keyed by DID and year, with a unique index on handle and year. A stored Wrapped younger than 24 hours is reused instead of being recalculated.
4. `/calculate` then sends the user to `/<year>/[handle]`, which loads the Wrapped of its edition's year by handle and shows the slides. `/<year>/[handle]/og.png` renders that edition's share image from the same data.

Server code reaches the database only through repository interfaces in `src/lib/server/domain/`, implemented in `src/lib/server/db/` and wired up in `AppContext`.

To add a stat, change it end to end: the `Wrapped` interface (`src/lib/server/domain/wrapped.ts`), `calculateWrapped`, then a slide in the current edition's `src/lib/components/<year>/slides/` registered in the `allSlides` list of `src/routes/<year>/[handle]/+page.svelte`, whose `show` flag hides the slide when there is no data for it. The data is stored as JSON, so a new field needs no migration, but Wrappeds saved before the change lack it until they are recalculated: read it as optional.

### Editions

Each year's design is an edition (see [docs/GLOSSARY.md](docs/GLOSSARY.md)) with a folder of its own: `src/routes/<year>/` for its routes and `src/lib/components/<year>/` for its components. `src/routes/<year>/og.png` renders the home page's share image for that edition, so its URL changes with each edition and Bluesky's link-card cache can't keep serving last year's image. `src/routes/<year>/edition.ts` exports its `EDITION_YEAR`, which its pages use to load their Wrapped, so a past edition's links keep showing that year's Wrapped in that year's design. An edition is frozen once the next one launches: don't change its files, so a change to the new edition can never alter a link people already shared. Shared primitives in `src/lib/components/` (`Avatar*`, `Badge`, `Button`, and so on) are used by both; a new edition builds its own where its design differs.

`CURRENT_YEAR` in `src/lib/server/constants.ts` is the year `/api/calculate` builds a Wrapped for, and `/calculate` sends the user to `/<CURRENT_YEAR>/<handle>` when it's done. To launch a new edition, build its folders first (its pages are reachable only by URL until the switch), then set `CURRENT_YEAR` together with the home page and the calculating screen in one commit.

## Deleting a user's data

For a GDPR erasure request, the user runs `pnpm run user:delete <handle-or-did>` (`bin/delete-user-data.ts`; how to run it: README.md, "Deleting a user's data"). It reads only `.env.prod` (`--env <file>` for another), deletes the account's Wrappeds for every year and its OAuth session, and with `--scrub-crew` removes it from the crew of other people's Wrappeds, matched by handle or by the DID in the avatar URL. It is a dry run unless given `--yes`. Never run it against production yourself.

## Database schema changes

1. Edit `src/lib/server/db/schema.ts`.
2. `pnpm run db:generate --name=<short_name>`, then review the SQL it writes to `drizzle/`.
3. `pnpm run db:migrate`.

Production migrations run in CI before each deploy.

## Deployment

A push to `main` runs `.tangled/workflows/deploy.yml`: QA, build, `db:migrate` against production, then `pnpm run deploy` (`netlify deploy --prod`). Netlify's own builds are off (`netlify.toml`). Production environment variables live in the Netlify dashboard and the Tangled workflow.

`pnpm run build` also bundles the server function with Netlify's bundler (`netlify functions:build`), so what `netlify deploy` would reject, such as the og renderer's `.wasm` imports, fails the build before CI migrates production.

CI runs in Nixery images, which have no pnpm 12 and can't run pnpm's glibc build, so each workflow starts with `bin/install-ci-pnpm`: it installs pnpm's static musl build, at the version in `packageManager` in `package.json`, into `$HOME/.local/pnpm`, and later steps put that on `PATH`. The pnpm version therefore lives in two places, `.prototools` for local use and `packageManager` for CI: change both together.

To test a workflow change before pushing, run its steps in a throwaway container from the same image: `docker run --rm -v "$PWD":/work -w /work nixery.tangled.sh/<the workflow's nixpkgs, joined by />/bash/coreutils/curl/gnutar/gzip bash -c '<steps>'`, with the workflow's `environment` passed as `-e` flags.

## Svelte MCP

The Svelte MCP server is configured in `.mcp.json` (Claude Code) and `.cursor/mcp.json` (Cursor). When its tools are available (`list-sections`, `get-documentation`, `svelte-autofixer`), look up Svelte 5 and SvelteKit APIs with them, and run `svelte-autofixer` on every Svelte file you write until it reports no issues. Offer `playground-link` only for code that is not written to the project.

## Review docs

- [docs/GLOSSARY.md](docs/GLOSSARY.md): the agreed names for the domain concepts and the identifiers the code uses for them. Use each term as written there.
- [docs/FOOTGUNS.md](docs/FOOTGUNS.md): runtime traps that pass review and type checks. Read it before changing auth, environment variables or routes.
- [docs/KNOWN_NON_ISSUES.md](docs/KNOWN_NON_ISSUES.md): patterns that look wrong but are deliberate. Read it before "fixing" one, or acting on a review comment that matches.
- [docs/PRE_PR_REVIEW.md](docs/PRE_PR_REVIEW.md): the checklist to run against your diff before pushing to `main`, which deploys.
