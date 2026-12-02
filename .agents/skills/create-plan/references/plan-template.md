# Plan: <Title>

## Goal

<1-3 sentences: what this plan delivers and why.>

## Behaviour

<What the system does once the plan is done, one observable rule per line. No file names, no phases: a rule survives a change of implementation. `execute-plan` fills in each rule's proving test as it goes.>

- **B1.** <e.g. "A user lists only their own orders; another user's id answers 403."> — _proved by:_
- **B2.** ...

## Context

### Sources

<Links to the brief, designs and the code it builds on, with one line on what each holds.>

### Key files

| Area | Files                        |
| ---- | ---------------------------- |
| ...  | [path/to/file](path/to/file) |

### Terms

<The glossary changes agreed while planning, each with its definition, its code identifier, the glossary it goes in and the phase that writes it. Drop the section if there are none.>

- **<Term>** (new): <definition>. Code: `<Identifier>`. Glossary: `<path>`. Phase N.
- **<Term>** (backfill): <definition>. Code: `<Identifier>`. Glossary: `<path>`. Phase 1.
- **<Term>** (updated): <new definition, and what changed>. Glossary: `<path>`. Phase 1.
- **<Term>** (renamed from `<OldIdentifier>`): <definition>. Glossary: `<path>`. Phase 1, the rename phase; or `Rename pending` when the rename is deferred.

### Contracts

<Only the kinds that apply: pages and form actions, server endpoints, share images, the OAuth surface, the stored `Wrapped` shape, the database, environment variables.>

- **<Kind>:** ...

### Dependencies

<Only if there are any: other PRs, plans or work that must land first, and which phase each blocks.>

## Open questions and risks

<Unresolved items from planning. `execute-plan` checks the `Open` ones that affect a phase before starting it. Drop the section if there are none.>

| #   | Question or risk | Source | Affects | Status |
| --- | ---------------- | ------ | ------- | ------ |
| 1   | ...              | ...    | Phase 2 | Open   |

<!-- Status: Open, Resolved or Deferred (left out on purpose, with why). -->

## Phase 1: <Short imperative title>

> Skills: <skills to load before this phase, or drop this line>
> Design: <link to the design for this phase, or drop this line>

**Description:** <1-2 sentences on what this phase delivers, and why it comes now.>

**Checks** (drop for pure refactors and docs-only phases):

- [ ] Unit test (B1): <the pure function and the case; Vitest, written before the code>
- [ ] Manual check (B2, B3): <steps on the local app at http://127.0.0.1:5173, and what to observe>

**To-do:**

- [ ] <Concrete action, e.g. "Add column X to table Y">
- [ ] <Next action>
- [ ] Write this phase's **Terms** to their glossary (drop when it has none)

**Verify:**

- [ ] `pnpm run qa` and the unit tests pass; `pnpm run build` too when the phase touches config or environment variables.
- [ ] <Acceptance criterion this phase delivers>

## Phase 2: <Short imperative title>

...

## Next step

Phase 1: <one sentence on what to do next>. Run `/execute-plan <plan folder>`.
