# Plan: Sky Wrapped 2026

## Goal

Launch the 2026 edition of Sky Wrapped with the new design: home, calculating screen, slides at `/2026/<handle>`, share images, and the 404, error and legal pages. Every 2025 Wrapped keeps its URL and its look, so the links people already shared keep working as they were.

## Behaviour

- **B1.** A stored 2025 Wrapped at `/2025/<handle>` shows the same slides, colours and layout as before, and `/2025/<handle>/og.png` renders the same image as before. — _proved by:_ manual check (phase 2), run by Claude: 2025 slides at 390×844 and 1440×900 and the og.png screenshotted before and after the move and compared pixel by pixel; re-checked in phase 7.
- **B2.** `/2025/<handle>` and `/2025/<handle>/og.png` for a handle with no 2025 Wrapped answer 404, whether or not it has a 2026 one. — _proved by:_ manual check (phase 2), run by Claude: `curl` on `/2025/nobody.example` and its `og.png` answers 404.
- **B3.** The home page and the calculating screen show the 2026 design, on phone and desktop. — _proved by:_ manual check (phase 7): Claude in Playwright-driven Chrome on the home page at 390×844, 375×667, 768×1024, 1366×768 and 1440×900 (no overflow; the bad-handle error in the new style; 390×844 compared with the artboard); the user on desktop and a real phone, and the calculating screen on desktop while signing in.
- **B4.** Signing in builds a Wrapped for 2026 and lands on `/2026/<handle>`. — _proved by:_ manual check (phase 7), signed in by the user with only a 2025 Wrapped stored: every step ran and it landed on `/2026/<handle>`; Claude read the new 2026 row from the local database.
- **B5.** A 2026 Wrapped younger than 24 hours is reused instead of recalculated; a 2025 Wrapped never counts as one. — _proved by:_ manual check (phase 7), run by the user: the first sign-in, with a 2025 Wrapped stored, recalculated; the second said "Retrieving your existing Wrapped…" and landed on the same page.
- **B6.** `/2026/<handle>` shows the 2026 slides. On a phone a slide fills the screen and taps or swipes move between slides; on desktop the slide sits in a phone-sized card with previous and next buttons, and the arrow keys move too. `/2026/<handle>` for a handle with no 2026 Wrapped answers 404. — _proved by:_ manual check (phase 3, slides 1–3): Claude in Playwright-driven Chrome at 390×844, 375×667, 1366×768 and 1440×900, the user on desktop and a real phone; slides 4–8 in phase 5, run the same way; slides 9–13 in phase 6: Claude at the same sizes, the user in Safari on desktop and on a real phone.
- **B7.** A slide with no data is skipped by the same rules as 2025: languages when there are none, hashtags when there are none, emojis below three champions, top post when there is none, crew when there are no connections. When the year has no posts, replies, reposts or quotes, the poster type, best time and activity-by-day slides are skipped too; intro, profile, engagement and outro still show. — _proved by:_ languages and hashtags: manual check (phase 5), run by Claude: with both set to `[]` the deck has 6 slides and the counter reads "x / 6"; the rest: manual check (phase 6), run by Claude: with `connections` `[]`, two emoji champions and no `topPost` the deck goes from 13 to 10 slides, without emojis, top post and crew; with no posts, replies, reposts or quotes and `byDay` `{}` it has 7: intro, profile, activity, languages, hashtags, engagement and outro.
- **B8.** Slide and page backgrounds move, and stand still when the device asks for reduced motion. — _proved by:_ manual check (phase 3): reduced motion emulated by Claude and set on the user's phone; motion smooth on the user's phone.
- **B9.** `/2026/<handle>/og.png` and the site's `/og.png` render the 2026 design: still rings, the title, and for a Wrapped its display name and handle. — _proved by:_ manual check (phase 8): Claude rendered both at 1200×628 and compared them with the artboard; the user approved them after the dark band was added behind the text; `/2026/nobody.example/og.png` answers 404 (Claude).
- **B10.** "Download slide" on a 2026 slide saves an image of that slide with its background, text and avatars, without the navigation buttons, stamped with "skywrapped.app". — _proved by:_ manual check (phase 3, slides 1–3): Claude in Playwright-driven Chrome (images opened), the user on desktop and a real phone; slides 4–8 in phase 5, run the same way; slides 9–13 in phase 6: Claude in Playwright-driven Chrome (images opened, external avatars and the post image included), the user on a real phone.
- **B11.** The 404 page, the error page (`/error` and any thrown error), the Terms of Service and the Privacy Policy show the 2026 design, with their current text. — _proved by:_ manual check (phase 9): Claude in Playwright-driven Chrome (404 and `/error` at 390×844 and 1440×900, legal pages at 375×667 and 1440×900; the legal text compared word for word with the old pages, which differed only in the back link, "1." numbering and the footer's full stop); approved by the user.
- **B12.** The share buttons on the last 2026 slide share or copy `/2026/<handle>`, and "Make yours" goes to the home page. — _proved by:_ manual check (phase 6), run by Claude in Playwright-driven Chrome: "Share on Bluesky" opens `bsky.app/intent/compose` with the `/2026/<handle>` URL in the text, "Copy link" copies that URL and says "Link copied", "Make yours" lands on `/`.
- **B13.** Every 2026 slide fits on screen from 375×667 up, and the desktop card fits a 1366×768 window. — _proved by:_ manual check (phase 3, slides 1–3): Claude in Playwright-driven Chrome at 390×844, 375×667, 1366×768 and 1440×900, the user on desktop and a real phone (overflow measured); slides 4–8 in phase 5, run the same way, also with 100%, "12 PM" and a 25-character hashtag; slides 9–13 in phase 6: Claude at the same sizes (overflow measured; the crew and the outro needed a short-slide layout below 760 px), the user on desktop and a real phone.
- **B14.** Counts under 100,000 show exactly ("18,450"); from 100,000 up they show compact ("123K", "1.2M"). Long names, handles and hashtags wrap or end in "…", never past the edge of the slide or the share image. — _proved by:_ counts: `src/lib/components/2026/formatCount.test.ts`, "formatCount shows … exactly / compact"; wrapping: manual check (phase 3, Claude): a 40-character name wraps on the intro slide, 1,234,567 followers shows "1.2M"; hashtags: manual check (phase 5, Claude): a 25-character first hashtag wraps; crew names and outro lists end in "…" and 1,234,567 likes received shows "1.2M": manual check (phase 6, Claude); share image: manual check (phase 8, Claude): a 40-character display name fits, a 64-character one ends in "…" and keeps "’s year on Bluesky".
- **B15.** "Share this slide" on a 2026 slide shares the image of that slide (as "Download slide" saves it) with the `/2026/<handle>` link, where the browser can share files; elsewhere it downloads the image, copies the link and says so. — _proved by:_ manual check (phase 6): the user in Safari on macOS (WebKit): the share sheet opens with "1 Link and 1 Image"; Claude in Playwright-driven Chrome with `navigator.share` stubbed: it receives the slide's PNG and the `/2026/<handle>` link, and with `canShare` off the image downloads, the link is copied and the button says "Image saved, link copied"; the user on a real phone over plain HTTP on the local network, where the browser offers no sharing or clipboard: the image is saved and it says "Image saved, but couldn't copy the link". After the launch, the user on a real phone on skywrapped.app: the share sheet opens with the slide image (risk 11).
- **B16.** A Wrapped counts the posts, replies, reposts and quotes the person made in its year and the likes they gave in it, by when they acted: a repost or like of an older post counts in the year it was made, and nothing from another year counts or ends the count early. Days and hours use the same dates. — _proved by:_ `src/lib/server/actionDates.test.ts` ("feedItemActedAt", "pickYear": a repost of an older post, the next year, New Year in UTC, likes by when they were given); `src/lib/server/calculateWrapped.test.ts` ("counts activity per day of the year, on the day the person posted, reposted or liked", "times a repost by when it was reposted, not by the reposted post"); the live fetch: manual check (phase 4), signed in by the user, the stored row read by Claude: the user's 2025 Wrapped counts 38 posts, 81 replies, 78 reposts, 13 quotes and 380 likes over 205 days, where it counted 0 before.

## Context

### Sources

- The user's request (in conversation, 2026-12-03): prepare the site for 2026 with the new design; keep the old design for 2025 Wrappeds at their 2025 URLs; anyone entering the site gets the new home and builds a 2026 Wrapped.
- The design canvas: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2). Artboards: home (phone, desktop), calculating (phone), slide on desktop, slides 1–13 (phone), share image, and "Other pages": 404 (phone, desktop), error (phone), and the Terms layout shared by Terms and Privacy. Each artboard's markup holds the exact colours, sizes and copy; the moving backgrounds are CSS there (`.rings`, `.liquid`, `.tunnel` with `@property` animations). The data on it is sample data.
- `AGENTS.md`: how a Wrapped is built, and the "year lives in two places" section this plan replaces.

### Key files

| Area           | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Year constant  | [src/lib/server/constants.ts](../../../src/lib/server/constants.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Calculation    | [src/routes/api/calculate/+server.ts](../../../src/routes/api/calculate/+server.ts), [src/routes/calculate/+page.svelte](../../../src/routes/calculate/+page.svelte)                                                                                                                                                                                                                                                                                                                                                                              |
| Fetching       | [src/lib/server/blueskyClient.ts](../../../src/lib/server/blueskyClient.ts) (`getFeedByYear`, `getLikesByYear`), [src/lib/server/calculateWrapped.ts](../../../src/lib/server/calculateWrapped.ts) (days and hours)                                                                                                                                                                                                                                                                                                                               |
| 2025 edition   | [src/routes/2025/[handle]/](../../../src/routes/2025/[handle]/), [src/lib/components/slides/](../../../src/lib/components/slides/), [src/lib/components/Slide.svelte](../../../src/lib/components/Slide.svelte), [src/lib/components/ProgressBar.svelte](../../../src/lib/components/ProgressBar.svelte), [src/lib/components/OG.svelte](../../../src/lib/components/OG.svelte), [src/lib/components/Butterfly.svelte](../../../src/lib/components/Butterfly.svelte), [src/lib/components/Cloud.svelte](../../../src/lib/components/Cloud.svelte) |
| Site pages     | [src/routes/+page.svelte](../../../src/routes/+page.svelte), [src/routes/+error.svelte](../../../src/routes/+error.svelte), [src/routes/error/+page.server.ts](../../../src/routes/error/+page.server.ts), [src/routes/terms-of-service/+page.svelte](../../../src/routes/terms-of-service/+page.svelte), [src/routes/privacy-policy/+page.svelte](../../../src/routes/privacy-policy/+page.svelte), [src/routes/+layout.svelte](../../../src/routes/+layout.svelte)                                                                              |
| Share images   | [src/routes/og.png/+server.ts](../../../src/routes/og.png/+server.ts), [src/routes/2025/[handle]/og.png/+server.ts](../../../src/routes/2025/[handle]/og.png/+server.ts)                                                                                                                                                                                                                                                                                                                                                                          |
| Storage        | [src/lib/server/db/schema.ts](../../../src/lib/server/db/schema.ts) (`wrapped` keyed by `did` + `year`, unique `handle` + `year`), [src/lib/server/db/drizzleWrappedRepository.ts](../../../src/lib/server/db/drizzleWrappedRepository.ts) (`get(handle, year)`, `getByDidAndYear`)                                                                                                                                                                                                                                                               |
| Slide download | [src/lib/utils.ts](../../../src/lib/utils.ts) (`downloadElementAsImage`, which strips the 2025 animation classes before capture; its private helpers `isExternalUrl`, `waitForImages`, `addWatermark`)                                                                                                                                                                                                                                                                                                                                            |

### Decisions

- **One folder per edition (option A).** Each edition owns its route folder and its components: `src/routes/2025/` with `src/lib/components/2025/`, `src/routes/2026/` with `src/lib/components/2026/`. An edition's files are frozen once the next one launches, so a change to 2026 can never alter a 2025 link. The cost, two copies of the slide navigation, is accepted. Primitives shared today (`Avatar*`, `Badge`, `Button`, `Input`, `AspectRatio`, `Progress`) stay where they are and are not changed by this plan; 2026 builds its own where its design differs.
- **The database needs nothing.** Rows are already keyed by year, so 2025 rows stay readable as 2025 and new rows are written as 2026.
- **The switch comes as soon as the slides are done.** Every push to `main` deploys, so phases 3, 5 and 6 add 2026 pages nobody reaches from the home page (phase 4 fixes the counting); phase 7 flips `CURRENT_YEAR`, the home page and the calculating screen in one commit. The share images (phase 8) and the other pages (phase 9) follow, each safe on its own; until phase 8, `/2026/<handle>` uses the site's `/og.png` as its `og:image`.
- **Each edition pins its year** in `src/routes/<year>/edition.ts`, exporting `EDITION_YEAR`; only `/api/calculate` reads `CURRENT_YEAR`.
- **2025 helpers stay untouched.** The 2026 download is its own function, `src/lib/components/2026/downloadSlide.ts`, built on `isExternalUrl`, `waitForImages` and `addWatermark`, which `src/lib/utils.ts` exports without changing them. It keeps the "skywrapped.app" watermark so people seeing a shared image learn the domain.
- **Backgrounds share one stylesheet.** `@property` rules are global in CSS, so `src/lib/components/2026/backgrounds.css`, imported once by the root layout, holds them with the keyframes; the `Rings`, `Liquid` and `Tunnel` components only set their colours.
- **Sizing.** A slide is a size container; headline and number sizes use `clamp()` with container units (`cqi`), so they scale with the slide, not the window (the desktop card is narrow inside a wide window). Large counts go through `formatCount` (`Intl.NumberFormat`, compact from 100,000). Phones use `100dvh` and the safe-area insets; the desktop card is `min(844px, 100dvh - margin)` tall at phone proportions.
- **Motion stays on mobile.** If a mid-range phone struggles, reduce blur and ring count on small screens; never switch motion off by default.
- **Fonts.** Unbounded (headlines and numbers) and Figtree (text) from `@fontsource/unbounded` and `@fontsource/figtree` (5.3.0), imported like Inter in the root layout, only the weights used (Unbounded 700, 800; Figtree 400, 500, 600, 700, 800); Inter stays for 2025. The share images load the same families with `GoogleFont` from `@ethercorps/sveltekit-og/fonts`.
- **The design is a nod to the genre, not a copy.** No Spotify logo, font, wording or exact colours.

### Terms

- **Wrapped** (backfill): one account's year in review for one year, computed by `calculateWrapped` and stored as JSON in the `wrapped` table. Code: `Wrapped` (src/lib/server/domain/wrapped.ts). Glossary: `docs/GLOSSARY.md` (new file). Phase 1.
- **Current year** (renamed from `YEAR`): the year `/calculate` builds a Wrapped for and the home page offers. Code: `CURRENT_YEAR` (src/lib/server/constants.ts). Glossary: `docs/GLOSSARY.md`. Phase 1, the rename phase.
- **Edition** (new): one year's design and routes of Sky Wrapped, such as the 2025 edition at `/2025/<handle>`. An edition owns `src/routes/<year>/` and `src/lib/components/<year>/`; past editions are frozen. Its year is `EDITION_YEAR` in `src/routes/<year>/edition.ts`. Avoid _version_ and _theme_. Glossary: `docs/GLOSSARY.md`. Phase 2.

### Contracts

- **Pages:** `/2025/[handle]` unchanged. `/2026/[handle]` new. `/`, `/calculate`, the 404 and error pages, `/terms-of-service` and `/privacy-policy` change design only. `/calculate` sends people to `/2026/<handle>` instead of `/2025/<handle>`. The home form action is unchanged (field `handle`, same errors).
- **Server endpoints:** `/api/calculate` builds the current year (2026 after phase 7); its SSE events (`step`, `message`, `progress`, `done`, `error`) are unchanged.
- **Share images:** `/2025/[handle]/og.png` unchanged. `/2026/[handle]/og.png` new, 1200×628. `/og.png` changes design in phase 8, same size.
- **Stored `Wrapped` shape, database, OAuth surface, environment variables:** no change.

## Open questions and risks

| #   | Question or risk                                                                                                                                                                                                                                                         | Source          | Affects | Status                                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `html-to-image` and the moving backgrounds: the capture may freeze the rings mid-animation or drop the blur. Fonts are self-hosted, so they embed. Fallback: pause the animations during capture; if the blur is lost, swap in a still background image for the capture. | Planning, audit | Phase 3 | Resolved: pausing is enough; downloads of slides 1–3 keep rings, blur and liquid (phase 3)                                            |
| 2   | Satori (the share images) has no `filter: blur` and limited gradients. Fallback: draw the rings once as an image in `static/` and use it as the share image's background.                                                                                                | Planning, audit | Phase 8 | Resolved: plain gradients drew almost no rings; the still ring image with a dark band behind the text, approved by the user (phase 8) |
| 3   | `@property` animations need Safari 16.4+ and Firefox 128+; older browsers show still rings, which is acceptable.                                                                                                                                                         | Planning        | Phase 3 | Resolved                                                                                                                              |
| 4   | Tablet widths and short screens: covered by B13 (desktop card from 768 px, card height fits the window).                                                                                                                                                                 | Planning, audit | Phase 3 | Resolved                                                                                                                              |
| 5   | The 404, error and legal pages: drawn on the canvas under "Other pages" (audit).                                                                                                                                                                                         | User request    | Phase 9 | Resolved                                                                                                                              |
| 6   | Motion on phones: blurred layers bigger than the screen repaint every frame. Check on a real mid-range phone; fallback is less blur and fewer rings on small screens.                                                                                                    | Audit           | Phase 3 | Resolved: smooth on the user's phone (phase 3)                                                                                        |
| 7   | A Wrapped made in early December misses the rest of the month until recalculated after 24 hours, as in 2025.                                                                                                                                                             | Audit           | —       | Deferred: existing behaviour, outside this plan                                                                                       |
| 8   | Time and day stats are in the server's UTC, as in 2025.                                                                                                                                                                                                                  | Audit           | —       | Deferred: existing behaviour, outside this plan                                                                                       |
| 9   | "Share this slide" shares the `/2026/<handle>` link; 2025 had no per-slide share, only a link on the last slide.                                                                                                                                                         | Phase 3         | Phase 6 | Resolved: it shares the slide image (user, 2026-12-03); B15, phase 6                                                                  |
| 10  | Counting stops early: the year's posts and likes are dated by the post, not by when the person acted, so a repost or like of an older post ends the scan. Found in phase 3: the user's local 2025 Wrapped counted 0 posts.                                               | Phase 3         | Phase 4 | Resolved: phase 4 added (user, 2026-12-03)                                                                                            |
| 11  | "Share this slide" on a phone's share sheet is untested: the phone could only reach the local app over plain HTTP, where sharing is off. WebKit (Safari on macOS) opened the share sheet. Check it on skywrapped.app after the launch.                                   | Phase 6         | Phase 7 | Resolved: the share sheet works on the user's phone on skywrapped.app (user, 2026-12-03, after the launch)                            |

## Phase 1: Rename YEAR to CURRENT_YEAR ✅

**Description:** A pure rename, first so every later phase uses the agreed name. Also starts the glossary.

**To-do:**

- [x] Rename `YEAR` to `CURRENT_YEAR` in `src/lib/server/constants.ts` and its imports in `src/routes/api/calculate/+server.ts`, `src/routes/2025/[handle]/+page.server.ts` and `src/routes/2025/[handle]/og.png/+server.ts` (search with `rg --hidden`, see FOOTGUNS).
- [x] Create `docs/GLOSSARY.md` with the shape from the glossary guide, holding **Wrapped** and **Current year**.
- [x] Add a line to `AGENTS.md` pointing at `docs/GLOSSARY.md`, and rename `YEAR` there.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass.
- [x] `rg --hidden '\bYEAR\b' src AGENTS.md` finds nothing.

## Phase 2: Freeze the 2025 edition ✅

**Description:** Make the 2025 routes independent of the current year and of shared components, so the later phases can't change them. No visible change.

**Checks:**

- [x] Manual check (B1): if the local database has no 2025 Wrapped, sign in at `http://127.0.0.1:5173` to make one (`/calculate` builds 2025 until phase 6). Before the change, at 390×844 and 1440×900, open the stored 2025 Wrapped at `http://127.0.0.1:5173/2025/<handle>`, screenshot every slide and `/2025/<handle>/og.png`; after it, compare: identical.
- [x] Manual check (B2): `/2025/nobody.example` and its `og.png` answer 404.

**To-do:**

- [x] Move `src/lib/components/slides/`, `Slide.svelte`, `ProgressBar.svelte`, `OG.svelte`, `Butterfly.svelte` and `Cloud.svelte` into `src/lib/components/2025/`, and update every import (the 2025 routes, `/og.png`, the home, calculate, error, terms and privacy pages, which keep the 2025 look until their phases).
- [x] Add `src/routes/2025/edition.ts` exporting `EDITION_YEAR = 2025`, and use it instead of `CURRENT_YEAR` in `src/routes/2025/[handle]/+page.server.ts` and `og.png/+server.ts`, in the queries and the log lines.
- [x] Write **Edition** to `docs/GLOSSARY.md`.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass; `pnpm run build` passes (the og route moved imports).
- [x] Nothing under `src/routes/2025/` imports `CURRENT_YEAR`.

## Phase 3: Add the 2026 slide page with slides 1–3 ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), artboards "Slide on desktop" and slides 1–3

**Description:** The 2026 design base and the `/2026/[handle]` page with its first three slides, reachable only by URL until phase 6. About 18 files, because the page, its backgrounds and its first slides only make sense together; the fonts' lockfile change and the three-line `utils.ts` export are most of the overflow.

**Checks:**

- [x] Unit test (B14): `formatCount` returns "0", "99,999", "100K", "1.2M" and "12M" for 0, 99,999, 100,000, 1,234,567 and 12,345,678. Vitest, written before the function.
- [x] Manual check (B6, B13): copy a local 2025 Wrapped to 2026 with `INSERT INTO wrapped (did, handle, year, data) SELECT did, handle, 2026, json_set(data, '$.year', 2026) FROM wrapped WHERE year = 2025;` (Drizzle Studio, `pnpm run db:studio`, or the Turso shell on the local database). Open `/2026/<handle>` at 390×844, 375×667 and in a 1366×768 window: slides fill the phone screen with nothing cut off, taps and swipes move; at 1440×900 and 1366×768 the card is centred, fits the window, and ← → buttons and arrow keys move. `/2026/nobody.example` answers 404.
- [x] Manual check (B8): turn on Reduce motion in macOS (Accessibility › Display) or in Chrome DevTools (Rendering › Emulate CSS prefers-reduced-motion): backgrounds stand still. Open the page on a real mid-range phone: the motion is smooth (risk 6).
- [x] Manual check (B10): download slides 1–3 and open the images: background, text and avatar present, no navigation buttons, "skywrapped.app" stamped. If not, apply risk 1's fallback.
- [x] Manual check (B14): in the copied row set `displayName` to 40 characters and `current.followers` to 1234567; the intro and profile slides wrap or truncate the name and show "1.2M".

**To-do:**

- [x] Add `@fontsource/unbounded` and `@fontsource/figtree` (devDependencies, see KNOWN_NON_ISSUES) and import the used weights in `src/routes/+layout.svelte`.
- [x] Add `src/lib/components/2026/backgrounds.css` (the `@property` rules and keyframes from the canvas, with `prefers-reduced-motion`) and import it in the root layout.
- [x] Add `src/lib/components/2026/themes.ts` (the four colour themes), `Rings.svelte`, `Liquid.svelte`, `Tunnel.svelte` and `Logo.svelte` (the butterfly mark).
- [x] Write the `formatCount` test, then `src/lib/components/2026/formatCount.ts`.
- [x] Export `isExternalUrl`, `waitForImages` and `addWatermark` from `src/lib/utils.ts` unchanged, and add `src/lib/components/2026/downloadSlide.ts` (pauses the backgrounds, hides `data-ui-overlay`, proxies images, keeps the "skywrapped.app" watermark).
- [x] Add `src/routes/2026/edition.ts` (`EDITION_YEAR = 2026`), `src/routes/2026/[handle]/+page.server.ts` (loads `get(handle, EDITION_YEAR)`; 404 when missing) and `+page.svelte`: slide list with `show` flags, progress segments, download, share, next, swipe, keys, the slide as a size container (`cqi` sizing), `100dvh` and safe areas on phones, the desktop card from 768 px, and `<svelte:head>` like 2025's with `/2026/` URLs and `/og.png` as `og:image` until phase 7.
- [x] Add slides 1–3 in `src/lib/components/2026/slides/`: Intro, Profile, Activity, from the canvas, fed by the `Wrapped` fields the 2025 slides use.
- [x] Run `svelte-autofixer` on every new Svelte file until it reports nothing.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass; `pnpm run build` passes (new dependencies).
- [x] `/2025/<handle>` still matches phase 2's screenshots: rerun of phase 2's script, identical except slide 8, which already differed between phase 2's two baselines.

## Phase 4: Count the year by when the person acted ✅

**Description:** `getFeedByYear` and `getLikesByYear` (`src/lib/server/blueskyClient.ts`) date each item by the post's `indexedAt` and stop at the first one before the year, so a repost or like of an older post ends the scan early. The user's 2025 Wrapped, calculated on 2026-12-02, counted 0 posts, replies, reposts, quotes and likes because a repost of a 2024 post sits among their 2026 items. For 2026 the scan would stop at the first repost of anything from 2025 or earlier, so most Wrappeds would come out short. Date each item by the person's own action, stop only when their own actions reach an earlier year, and date days and hours the same way. No change to the stored `Wrapped` shape, the slides or the database; safe to push on its own, so Wrappeds recalculated after it count correctly.

**Checks:**

- [x] Unit test (B16): a pure function that dates a feed item by the person's action (a post by its record's `createdAt`, through `getSortAtTimestamp`; a repost by its reason's `indexedAt`) and picks a page's items for the year, saying whether to stop. Pages with a repost of a 2024 post among 2026 items, items from the next year, and an item at New Year (UTC): the year's items, and no stop before the person's own actions reach an earlier year. Vitest, written first.
- [x] Unit test (B16): the same for likes, dated by the like record's `createdAt`.
- [x] Unit test (B16): `calculateWrapped` counts a repost and a like on the day they were made, not on the liked or reposted post's day; existing tests updated where they relied on the old dating.
- [x] Manual check (B16): delete the local `wrapped` rows, sign in at `http://127.0.0.1:5173` (`/calculate` builds 2025 until phase 7): the user's 2025 Wrapped counts posts, replies, reposts and likes. Then copy it to 2026 again with phase 3's `INSERT` for phases 5 and 6.

**To-do:**

- [x] Write the tests, then the dating and cut-off functions next to `blueskyClient.ts`, and use them in `getFeedByYear`.
- [x] Fetch likes from the account's like records (`com.atproto.repo.listRecords`, collection `app.bsky.feed.like`, newest first) for their `createdAt`, and the liked posts with `getPosts` in batches of 25, so `getLikesByYear` returns the year's likes with their dates.
- [x] In `calculateWrapped`, date days and hours by the action (post, repost or like), instead of the post's `indexedAt` or a like's `feedContext`.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass.

## Phase 5: Add 2026 slides 4–8 ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), slides 4–8

**Description:** Poster type, best time, activity by day, languages and hashtags.

**Checks:**

- [x] Manual check (B6, B13): on the copied row, slides 4–8 at 390×844, 375×667 and in a 1366×768 window and on desktop: nothing cut off.
- [x] Manual check (B7): set `languages` and `hashtags` to `[]` (`json_set`); reload: those slides are gone and the counter matches.
- [x] Manual check (B14): set the first hashtag to 25 characters: it wraps or truncates.
- [x] Manual check (B10): download slides 4–8 and check the images.

**To-do:**

- [x] Add PosterType, BestTime, ActivityByDay, Languages and Hashtags slides in `src/lib/components/2026/slides/` and register them with the 2025 `show` rules. Beyond the canvas: the language share, the hour and the top hashtag shrink when they're long, so "100%", "12 PM" and "#BlueskyWrapped" fit; "days out of N" counts up to when the Wrapped was calculated; noon shows as 12 PM; the activity calendar is a near-square grid, day after day, which the user preferred to the canvas's week strip.
- [x] Run `svelte-autofixer` on every new Svelte file.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass.

## Phase 6: Add 2026 slides 9–13 ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), slides 9–13

**Description:** Emojis, engagement, top post, crew and the outro with the summary card and share actions. Completes the deck, so the launch can follow.

**Checks:**

- [x] Manual check (B7): on the copied row set `connections` to `[]`, `emojis.champions` to two items and remove `topPost` (`json_set` / `json_remove`); reload: those three slides are gone. Then set `yearActivity.posts`, `replies`, `reposts`, `quotes` to 0 and `yearActivity.byDay` to `{}`: poster type, best time and activity by day are gone too; intro, profile, engagement and outro remain.
- [x] Manual check (B12): on the last slide, "Share on Bluesky" opens the compose intent with the `/2026/<handle>` URL, "Copy link" copies it, "Make yours" goes to `/`.
- [x] Manual check (B13, B14): slides 9–13 at 390×844, 375×667 and in a 1366×768 window; set `engagement.likes` to 1234567: "1.2M".
- [x] Manual check (B10): download slides 9–13 and check the images.
- [x] Manual check (B15), proved as the user chose: Safari on macOS for the share sheet, Playwright-driven Chrome for the shared file and the fallback, and the phone for the fallback over HTTP (see B15). On a phone, "Share this slide" on slides 1–12 opens the share sheet with the slide image and the `/2026/<handle>` link, and the image matches the downloaded one; on a desktop browser that can't share files, it downloads the image, copies the link and says so.

**To-do:**

- [x] Add Emojis, Engagement, TopPost, Crew and Outro slides in `src/lib/components/2026/slides/` and register them with the 2025 `show` rules plus B7's no-activity rule. Beyond the canvas: on a slide under 760 px tall (375×667, the 1366×768 card) the crew's avatar pile is a fifth smaller and the Outro's card header lower, so the list and the buttons fit.
- [x] The Outro builds the summary card (top crew, top hashtags, likes received, active days) and carries the share buttons in place of the bottom bar.
- [x] Make "Share this slide" share the slide image (B15): split `downloadSlide.ts` so the capture returns the image, share it as a PNG file with the link through `navigator.share` when `navigator.canShare({ files })` allows, and otherwise download it and copy the link with a short "Image saved, link copied" label.
- [x] Top post: keep `linkifyText`'s links and the link to the post; show the post's image when there is one. The 2026 slide splits the text on the same URL pattern and renders the links itself, as `svelte-autofixer` rejects `{@html}`.
- [x] Run `svelte-autofixer` on every new Svelte file.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass.

## Phase 7: Launch 2026 ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), artboards "Home — phone", "Home — desktop", "Calculating — phone"

**Description:** The switch: new home and calculating screen, and new Wrappeds are built for 2026. Right after the slides, as the user wants 2026 live as soon as possible.

**Checks:**

- [x] Manual check (B3): `/` at 390×844, 375×667 and 1440×900 matches the home artboards (dark band behind the title); a bad handle shows the form error in the new style.
- [x] Manual check (B4, B5): sign in with an account that has only a 2025 Wrapped: the calculating screen runs through every step (not "Retrieving your existing Wrapped…") and lands on `/2026/<handle>`. Sign in again: it says "Retrieving your existing Wrapped…" and lands on the same page.
- [x] Manual check (B1): `/2025/<handle>` for the same account still matches phase 2's screenshots. Phase 2's screenshots were gone; instead `git diff` shows no file the 2025 edition uses changed, and `/2025/<handle>` (rendered by Claude) and its `og.png` answer 200, `/2025/nobody.example` 404.

**To-do:**

- [x] Set `CURRENT_YEAR = 2026`.
- [x] Rebuild `src/routes/+page.svelte` from the home artboards, keeping the form, its action, the error display and the meta tags (title and description mention 2026). Beyond the canvas: on a phone under 700 px tall (375×667) the form sits higher and the title shrinks a little so "Sky Wrapped" stays on one line; there the form error scrolls the page by 13 px.
- [x] Rebuild `src/routes/calculate/+page.svelte` from the calculating artboard, keeping the stream handling, and send people to `/2026/<handle>`. Deviation: the page gets the year from `CURRENT_YEAR` through its `+page.server.ts` instead of a literal `2026`, so the next launch changes only `CURRENT_YEAR`.
- [x] Update `AGENTS.md`: replace "The year lives in two places" with how editions work (a folder per year with `edition.ts`, frozen when the next launches, `CURRENT_YEAR` for the calculation), and the `/2025/[handle]` mentions in "How a Wrapped is built".
- [x] Run `svelte-autofixer` on every changed Svelte file.

**Verify:**

- [x] `pnpm run qa` and the unit tests pass; `pnpm run build` passes.
- [x] `rg --hidden '/2025/' src` finds only the 2025 edition's own files, and `#lib/components/2025/` imports in `/og.png` (phase 8), the error page, Terms and Privacy (phase 9).

## Phase 8: Add the 2026 share images ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), artboard "Share image"

**Description:** The per-Wrapped and site share images in the 2026 design. After the launch, so the site's image never says 2026 while the site builds 2025. The 2025 per-Wrapped image keeps its frozen `OG`.

**Checks:**

- [x] Manual check (B9, B14): open `/2026/<handle>/og.png` and `/og.png`: 1200×628, rings, title, and the display name and handle on the first; a 40-character display name truncates. `/2026/nobody.example/og.png` answers 404. `/2025/<handle>/og.png` matches phase 2's screenshot. That screenshot was gone; the 2025 image still renders the 2025 design and none of its files changed. A 40-character name fits whole; the 64-character maximum truncates.

**To-do:**

- [x] Add `src/lib/components/2026/OG.svelte` (satori-safe: plain radial gradients, no blur; risk 2's fallback if they look harsh) and load Unbounded and Figtree with `GoogleFont`. Satori drew almost none of the rings, so risk 2's fallback: a still frame of the CSS rings with the home page's dark band behind the text, screenshotted in Chrome as `src/lib/components/2026/og-rings.jpg` (next to the component, not in `static/`) and inlined with `?inline`, so the function reads no file at runtime.
- [x] Add `src/routes/2026/[handle]/og.png/+server.ts` (reads `EDITION_YEAR`) and point `/og.png` at the 2026 component.
- [x] Point the `og:image` and `itemprop="image"` meta tags of `/2026/[handle]` at `/2026/<handle>/og.png`.

**Verify:**

- [x] `pnpm run qa` passes, and `pnpm run build` passes (Netlify bundling of the og renderer).

## Phase 9: Redesign the 404, error and legal pages ✅

> Design: [Sky Wrapped 2026](https://claude.ai/artifact/GHAcapMp8btc2uDV6VRDL2), "Other pages": 404 (phone, desktop), error (phone), Terms layout

**Description:** The pages outside the slides that people still reach, in the 2026 design, with their text unchanged. Terms and Privacy share one layout.

**Checks:**

- [x] Manual check (B11): `/does-not-exist` shows the 2026 404 with "Return to home"; `/error` shows the 2026 error page with its status and message; `/terms-of-service` and `/privacy-policy` show the Terms layout, readable at 375×667 and 1440×900, with the same text as before.

**To-do:**

- [x] Rebuild `src/routes/+error.svelte` from the 404 and error artboards, keeping the 404 / other-status split and the messages. Headings in the canvas's sentence case ("Lost in the sky", "Something went wrong", "Return to home"); on desktop the error page's liquid blobs are centred, as the canvas draws it only on a phone.
- [x] Rebuild the Terms of Service and Privacy Policy pages on the Terms layout (still rings in the header, dark ground, numbered Unbounded headings); text untouched. The layout is `src/lib/components/2026/LegalPage.svelte`; the back link shows "Sky Wrapped" with a chevron, keeping "Go back to Sky Wrapped" as its accessible name.
- [x] With this phase `Butterfly` and `Cloud` in `src/lib/components/2025/` are used only by the 2025 edition; check with `rg --hidden`.
- [x] Run `svelte-autofixer` on every changed Svelte file.

**Verify:**

- [x] `pnpm run qa` passes.

## Next step

None: every phase is done and the plan is archived.
