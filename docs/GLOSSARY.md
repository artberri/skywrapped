# Glossary

The agreed names for Sky Wrapped's domain concepts: what each one means, and the identifier the code uses for it. Plans, pull requests and code use each term exactly as written here.

## Adding or changing a term

- An entry is a definition, the code identifier with its file, and any names to avoid. Point at the file, not a line: lines move.
- One `###` heading per term, in alphabetical order, so `grep '^### '` lists them.
- A kind, state or other member of a set belongs to its concept's entry, not an entry of its own.
- Where the product's word and the code's differ, the entry names both and says which to write.
- A rename agreed before the code follows takes the agreed name as its heading and a `**Rename pending:**` line naming the identifiers still on the old name and the plan that renames them. Code and glossary disagreeing without that line is a bug in the glossary.
- A term defined before any code exists goes under `## Planned terms`, with its definition and no identifier, until the code that builds it moves it to `## Terms`.
- Two names for one concept that nobody has settled go under `## Open naming decisions`, with a proposal, until a plan settles them.
- The change that introduces a concept's code writes its entry in the same commit, so the glossary only describes code that exists.

## Terms

### Current year

The year `/calculate` builds a Wrapped for and the home page offers. Code: `CURRENT_YEAR` ([src/lib/server/constants.ts](../src/lib/server/constants.ts)). Avoid a bare _year_ when the current year is meant: a Wrapped also has its own year.

### Edition

One year's design and routes of Sky Wrapped, such as the 2025 edition at `/2025/<handle>`. An edition owns `src/routes/<year>/` and `src/lib/components/<year>/`, and pins its year in `src/routes/<year>/edition.ts`; once the next edition launches, the past one is frozen so the links people shared keep their look. Code: `EDITION_YEAR` ([src/routes/2025/edition.ts](../src/routes/2025/edition.ts)). Avoid _version_ and _theme_.

### Wrapped

One account's year in review for one year, computed by `calculateWrapped` and stored as JSON in the `wrapped` table, keyed by DID and year. Code: `Wrapped` ([src/lib/server/domain/wrapped.ts](../src/lib/server/domain/wrapped.ts)).
