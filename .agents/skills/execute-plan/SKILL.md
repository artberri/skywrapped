---
name: execute-plan
description: >-
  Execute an implementation plan written by `create-plan`, one phase at a time, proving each behaviour rule with a
  unit test or a manual check, in small commits, and archive it when the last phase is done. Use whenever the user wants to execute, run, resume or continue a plan:
  `/execute-plan`, "execute the plan", "run the plan", "continue the plan", "work on the next phase", or when they
  point at a plan folder or file and ask to start implementing it. For creating a plan, use `create-plan`.
argument-hint: "[plan folder | plan file]"
metadata:
  template-revision: "3"
---

# Execute a plan

Carries out a plan from `create-plan`, phase by phase. Each phase is a vertical slice: when it's done, `pnpm run qa` passes, its checks are done, and the plan's checkboxes and ✅ markers say so.

**The critical rule:** execute only the **current phase** per invocation. When it's done, stop and ask before starting the next. Each phase stays atomic and reviewable.

Plans live in **`.agents/plans/`**, the plans folder. Completed plans are archived under its `done/` folder, which is never searched for an active plan.

## Step 1: Find the plan

| The user gave                   | What to do                                                                |
| ------------------------------- | ------------------------------------------------------------------------- |
| A plan folder, or its `plan.md` | Execute `plan.md`.                                                        |
| A topic                         | List the plan folders (not `done/`), pick the best match, and confirm it. |
| Nothing                         | List the plan folders (not `done/`) and ask which one.                    |

## Step 2: Find the current phase

The current phase is the **first** phase whose title doesn't end with ✅. Completed phases are never re-executed, amended or "cleaned up". If every phase is ✅ but the plan isn't archived yet, go to step 7.

The **Next step** section should agree. If it doesn't (it points at a phase already marked ✅), raise the inconsistency before going on.

Before starting the phase:

- **Open questions:** if **Open questions and risks** has `Open` items that affect this phase, list them and ask whether to resolve them now, defer them, or go ahead.
- **Phase metadata:** a `> Skills:` line names skills to load first. A `> Design:` line links the design for this phase: read it with the tools available before building UI.

## Step 3: Check the branch

This project commits straight to `main`: there are no feature branches or pull requests. Before starting, check you're on `main` and the working tree holds nothing but this plan's unfinished work (see **Resuming mid-phase**); anything else, ask before going on.

**Never push.** Every push to `main` migrates the production database and deploys, so the user pushes when they're ready.

## Step 4: Execute the phase

Work through the phase's **Checks** and **To-do** top to bottom, in baby steps:

1. **Unit tests** (Vitest), for the pure functions the phase marks as complex or critical: write the failing test first in `<file>.test.ts` next to the code, run it with `pnpm exec vitest run <file>`, and check it fails for the right reason. Write the minimum code to pass it, then refactor with the tests green.
2. **Manual checks**, once the code they cover is in: start the app with `pnpm run local` and follow the phase's steps at `http://127.0.0.1:5173` (never `localhost`). Check endpoints and SSE events yourself with `curl`. Anything that needs a Bluesky sign-in or a visual judgement (slides, swiping, share images) goes to the user: ask them to run it and confirm before ticking it.
3. Follow the project's procedure when a to-do needs one; the details are in `AGENTS.md`:
   - **Database schema change:** edit `src/lib/server/db/schema.ts`, run `pnpm run db:generate --name=<short_name>`, read the SQL it writes to `drizzle/`, and apply it locally with `pnpm run db:migrate`. CI migrates production before it deploys, so the live code briefly runs against the new schema: keep migrations additive (new columns nullable or with defaults, no drops or renames in the same push).
   - **New or renamed environment variable:** declare it in `src/env.ts` and add it to `.env.example`, then tell the user to set it in Tangled (as a secret if it's sensitive) and in Netlify before they push. You can't set it there yourself.
   - **New edition:** follow "Editions" in `AGENTS.md`: build `src/routes/<year>/` (with `edition.ts`) and `src/lib/components/<year>/` first, then set `CURRENT_YEAR` with the home page and the calculating screen in one commit; never change a past edition's files.

4. Commit **small, stable units**: one atomic change per commit, not one commit per phase.
5. Don't silently expand scope. If you find something the phase doesn't cover, raise it with the user instead of tacking it on.

**Check in on large phases.** With fewer than 5 to-dos, work straight through. With more, pause every 5 or so: summarise what's done (files changed, decisions made) and ask "Continue?".

## Step 5: Before each commit

The pre-commit hook runs Prettier on the staged files, so formatting takes care of itself.

- [ ] `pnpm run qa` passes: svelte-check, type-aware oxlint and the unit tests.
- [ ] `pnpm run build` passes too, when the commit touches `vite.config.ts`, `src/env.ts` or dependencies: some problems, like a missing `static` environment variable or a leftover `$lib` import in a hidden folder, only show at build time.
- [ ] Update the plan file:
  - Tick the to-dos and checks this commit completes.
  - For each **Behaviour** rule this commit proves, fill in its _proved by:_ with the test file and name, or "manual check" and who ran it.
  - Mark the phase title with ✅ only when every item in the phase is ticked.
  - Update **Next step** when you cross a to-do boundary or finish the phase.
- [ ] Commit the plan file together with the code: progress and code travel together.

Commit with the `commit` skill if it's available.

Messages follow Conventional Commits without a scope, as in the history: `<type>: <imperative summary>` (`feat`, `fix`, `test`, `docs`, `chore`).

If a check or test fails, fix it before committing; don't mark anything done until the phase's **Verify** items pass.

## Step 6: End of the phase: stop

When the phase title has its ✅:

1. Summarise the phase: the commits, the files touched, and any deviation from the plan.
2. Raise anything surprising: tests you had to rework, scope the plan didn't foresee, follow-ups for later phases. A follow-up the user agrees to defer goes in the plan's **Open questions and risks** as `Deferred`.
3. If this was the plan's last phase, go to step 7. Otherwise **ask whether to start the next phase**; don't continue on your own. If the user agrees, go back to step 2.

## Step 7: End of the plan: archive

When every phase of the plan is ✅, archive it in the same commit that closes the last phase: move the plan's folder into `done/`, prefixed with today's date:

```sh
git mv <plans folder>/<name> <plans folder>/done/$(date +%Y-%m-%d)-<name>
```

Use `git mv`, never `mv` or `rm`, so history records a rename. Then tell the user the plan is complete and where it was archived.

A completed plan found unarchived (every phase ✅) gets archived in a commit of its own.

## Edge cases

- **Plan not found:** list what's in the plans folder and ask.
- **Resuming mid-phase:** the working tree has uncommitted changes that belong to the current phase. Don't stash or discard anything: read the plan, work out which to-do you were on, and continue. Ask if unsure.
- **Several phases in one go:** confirm explicitly first. Even then, commit and ✅ each phase on its own.
- **The plan no longer matches the code** (someone already made a change): don't redo the work blindly. Raise the mismatch and ask how to reconcile it before editing anything.
