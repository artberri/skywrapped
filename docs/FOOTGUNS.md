# Footguns

Non-obvious pitfalls in this codebase: code that passes review and type checks but misbehaves at runtime. Each entry shows the wrong way, what happened, and the right way.

Add an entry when you lose real time to a subtle bug the next person would also hit. Keep each heading a short description of the trap, so a reviewer can scan the headings and read only the entries that match what a change touches.

## `redirect()` and `error()` throw, so a `catch` swallows them

SvelteKit's `redirect()` and `error()` work by throwing. Called inside a `try`, the surrounding `catch` receives them as if they were failures. A redirect to another site also needs `{ external: true }` in SvelteKit 3.

**Wrong**

```ts
try {
	const url = await ctx.oauthClient.authorize(handle);
	redirect(302, url.toString());
} catch (err) {
	return fail(400, { error: "Invalid handle" });
}
```

Every sign-in shows "Invalid handle" instead of going to Bluesky.

**Right**

```ts
let url: URL;
try {
	url = await ctx.oauthClient.authorize(handle);
} catch (err) {
	return fail(400, { error: "Invalid handle" });
}
redirect(302, url.toString(), { external: true });
```

## Opening the app on `localhost` breaks sign-in

Without `PUBLIC_BASE_URL` the app is an ATProto loopback client, whose redirect URI must be `127.0.0.1`, and the dev server listens on `127.0.0.1` only (`vite.config.ts`). The sign-in flow and its cookies all live on that origin.

**Wrong**

```
http://localhost:5173
```

Sign-in fails, or the page doesn't load at all where `localhost` resolves to `::1`.

**Right**

```
http://127.0.0.1:5173
```

## A missing `static` environment variable fails the build, not the start

Variables marked `static` in `src/env.ts` (`PUBLIC_BASE_URL`, `PORT`, `LOG_LEVEL`, `COOKIE_SECRET`, `PRIVATE_KEYS`) are inlined at build time, so SvelteKit validates them when `vite build` runs.

**Wrong**

```yaml
# .tangled/workflows/deploy.yml, with COOKIE_SECRET not in the Tangled secrets
environment:
  PUBLIC_BASE_URL: "https://skywrapped.app"
```

The deploy fails at the build step with `env_invalid`, after QA has passed.

**Right**

Set every `static` variable wherever the app is built: `.env` locally, the workflow or its secrets in CI.

## A short `COOKIE_SECRET` only fails at sign-in

iron-session requires a password of at least 32 characters, but only checks it when a session is read or written. The app starts and serves every public page with a short or empty secret.

**Wrong**

```sh
COOKIE_SECRET=""
```

Pages load; sign-in and `/calculate` fail.

**Right**

```sh
openssl rand -base64 33   # paste the output as COOKIE_SECRET in .env
```

## ripgrep skips `src/routes/.well-known/`

ripgrep, and the search tools built on it, skip hidden folders by default, and the JWKS route lives in one. A search-and-replace across `src` silently leaves it behind.

**Wrong**

```sh
rg -l '\$lib/' src
```

During the SvelteKit 3 migration this missed `src/routes/.well-known/jwks.json/+server.ts`; only the build caught the leftover `$lib` import.

**Right**

```sh
rg -l --hidden '\$lib/' src
```

## Nixery doesn't have every nixpkgs package

The Tangled workflows build their image from `nixery.tangled.sh`, whose package set lags nixpkgs: a name that exists on search.nixos.org can be missing there, and the whole pipeline fails at the image pull before any step runs.

**Wrong**

```yaml
dependencies:
  nixpkgs:
    - pnpm_12
```

`Could not find Nix packages: [pnpm_12]`, and nothing deploys.

**Right**

Check a package exists on Nixery before adding it to a workflow; a 200 means it does:

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://nixery.tangled.sh/v2/<package>/manifests/latest
```
