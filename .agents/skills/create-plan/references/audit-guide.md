# Auditing a plan

Loaded by `create-plan` when the user accepts the audit offered in step 6, or runs `audit <folder>`. The audit probes a written plan for gaps, wrong assumptions and hidden risks before execution starts, so `execute-plan` can follow it literally.

## What to audit

- **A plan folder:** its `plan.md`.
- **Nothing:** the plan just written in this conversation; otherwise list the plan folders (not `done/`) and ask.

Phases whose title ends with ✅ are already done: read them for context, but don't audit or change them.

## How it works

Walk through the plan in the passes below, one dimension at a time. Within a pass, settle the decisions others depend on first.

**Answer from the code before asking.** If opening a file, searching for a symbol or reading a spec settles a question, do that and report what you found. Ask the user only for what needs their judgement or knowledge the project doesn't hold.

### Pass 1: Scope

- Does the plan cover what the sources (brief, designs, the conversation) ask for, and nothing they don't?
- Is every requirement in the sources captured as a **Behaviour** rule, and is each rule something a caller can observe rather than an implementation step?
- If the plan changes shared code, what else uses it, and does the plan account for that?
- Is any phase too big (well over ~15 files or ~10 to-dos), doing two things, or too small to stand on its own?

### Pass 2: Dependencies and ordering

- Does any phase rely on work from a later phase? A rename phase comes before every phase that uses the new name.
- Is each phase a true vertical slice: committable on its own, with `pnpm run qa` and the tests passing and the build green, and safe to deploy, since every push to `main` deploys?
- Are there outside dependencies (another team's API, a migration, design assets, a release) that could block a phase? Are they in **Dependencies**?
- Within a phase, are the to-dos in an order that works?

### Pass 3: Feasibility against the code

- Open the files, symbols, packages and contracts the plan names: do they exist, with those exact names? A wrong identifier is the most common plan defect.
- Do the names the plan introduces follow its **Terms** and the glossary? A domain concept the plan touches that the glossary lacks, or defines otherwise, is unsettled: settle it as in step 3 of `create-plan`.
- Does each type or contract change list its whole ripple: schemas, generated files, consumers, wiring?
- Does the plan follow the patterns the code already uses for the same kind of thing, and the conventions in `AGENTS.md` / `CLAUDE.md`?
- Anything costly at run time the plan ignores: large data sets, N+1 queries, heavy renders, bundle size?

### Pass 4: Edge cases and states

- Calculation states: each SSE progress step of `/api/calculate`, a failure in the middle of the stream, and a Wrapped younger than 24 hours being reused instead of recalculated.
- Thin and large accounts: an account with no posts, likes or followers in the year hides the affected slides through `show`; a very large one means many pages from the Bluesky API, and rate limits.
- Sessions: signed out, an expired or revoked OAuth session, and users on a PDS other than bsky.social.
- Handle versus DID: a user who changes handle, and the unique index on handle and year.
- Year and time: posts near the year boundary, and the user's timezone in hour and day stats.
- Netlify limits: function timeouts on the long-running `/api/calculate` stream, and what satori supports when rendering `og.png`.
- Mobile: touch swiping through the slides, and small screens.
- Failure paths: what each new or changed operation does on invalid input, a missing record, a permission denied, or a dependency that's down.
- Existing data: does a schema or format change work for records that already exist?
- Compatibility: can callers of a changed API, event or CLI keep working during the rollout?

### Pass 5: Tests

- Is every **Behaviour** rule proved by a check in some phase: a unit test or a manual check with written steps?
- Are unit tests kept to pure functions that are complex or critical, and does each phase write them before the code they prove?
- Is each manual check specific enough to repeat: the page, the account state it needs and what to observe?

### Pass 6: Open questions and risks

- Can any `Open` item be answered now, from the code or the sources?
- Are there risks the plan doesn't list?
- Is anything marked `Resolved` that isn't, or `Deferred` without a reason?

## How to interact

Present the findings one pass at a time, numbered and grouped, and classify each one:

- **Question:** needs the user's decision.
- **Suggestion:** a concrete change you propose, which the user accepts or rejects.
- **FYI:** something you checked that is fine, but worth knowing.

```
**Pass 2: Dependencies and ordering**
1. Question: Phase 2 calls `GET /orders/{id}/items`, which doesn't exist yet and isn't in any phase. Is another team shipping it, or should Phase 2 add it?
2. Suggestion: Phase 3's migration is needed by Phase 2's tests. Move it to the start of Phase 2.
3. FYI: Phase 1 changes `formatTotal`, which `InvoiceView` also uses. The change is backwards compatible.
```

Skip a pass that finds nothing, saying so in one line. After each pass, wait for the user's answers before moving to the next.

## After the audit

1. **Summarise** the changes agreed during the audit.
2. **Show the diff** to the plan files and wait for approval. Follow the rules in [revision-guide.md](revision-guide.md): completed phases stay locked and phase numbers stay as they are. Settled questions become `Resolved`; new ones go in **Open questions and risks**.
3. **Save** the plan files, then go back to step 6 of `create-plan` to hand off.
