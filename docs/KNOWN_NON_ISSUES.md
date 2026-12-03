# Known non-issues

Reviewers, human and automated, keep flagging some patterns in this repo that are deliberate. Each entry here records one of them and why it is fine, so the next review doesn't raise it and nobody "fixes" it.

Read this file in two situations:

1. **Before acting on a review comment** that matches an entry: the answer is a reply, not a commit.
2. **Before writing code** in one of these areas, so you match the convention the first time.

Add an entry when a finding is rejected with a reason that will hold next time. If you disagree with an entry, change the convention deliberately and update the entry; don't fork it in one file.

## Dependencies

**Every package is in `devDependencies`.** The Netlify adapter bundles the server code into the functions it deploys, so production never installs `dependencies`. Moving a package to `dependencies` changes nothing at runtime. (`package.json`)

**TypeScript is held at 6 and zod at 3, behind their latest majors.** SvelteKit 3 and svelte-check don't accept TypeScript 7 yet, and `src/lib/server/jwk.ts` builds on `@atproto`'s JWK schema, which is zod 3. Move them when those packages do.

**Node is pinned at 24, not the latest.** Netlify functions run Node 22 or 24 only, so `.prototools`, the workflows' `nodejs_24` and `@types/node` stay on 24 to match production. Move them when Netlify offers a newer runtime.

## Auth

**In development the OAuth `client_id` is `http://localhost?…` while the app runs on `127.0.0.1`.** That is ATProto's loopback client format: the `client_id` host must be `localhost` and the redirect URI must use `127.0.0.1`. (`src/lib/server/auth/client.ts`)

**The handle resolver with public DNS fallbacks is only used in development.** Without `PUBLIC_BASE_URL` the app is a loopback client and resolves handles itself; in production the OAuth client's default resolver is used. (`src/lib/server/auth/client.ts`)

## Wrapped data

**A Wrapped is stored as one JSON column, with no column per stat.** A new stat needs no migration; readers treat new fields as optional instead, because Wrappeds saved before the change don't have them until they are recalculated. (`src/lib/server/db/schema.ts`, `AGENTS.md`)

**The calculate stream slows itself down.** `ensureMinDuration` makes each progress step last at least 200 ms so the user can read each message; it is not a leftover debug delay. (`src/routes/api/calculate/+server.ts`)
