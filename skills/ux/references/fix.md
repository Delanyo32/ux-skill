# fix — apply the changes

Walk the audit's ranked issues and edit real code. Output: `.ux/fixes.json` + `.ux/fixes.html`.

## 1. Verify the audit is fresh (it edits real files)

Before applying anything, confirm `audit.json` still reflects the current code:

- Missing `audit.json` (or `profile.json`) → re-run `profile` + `audit` for the target, then continue.
- Present → spot-check the files the issues reference against the profile's recorded `current` values. If code has changed under the audit (files edited, states added/removed), it's **stale** → re-run `profile` + `audit`, then continue.
- Record the outcome in `fixes.json` `meta.staleCheck`: `fresh` | `re-ran`.

## 2. Walk issues in priority order (`1..N`)

For each issue:

- Show the proposed change (file + the concrete edit, current → ideal).
- Apply it **on the user's OK**. Record it in `applied[]` with the files touched; a decline goes to `skipped[]` with the reason.
- Fixes follow the principle, not taste: add the confirm (11), add the failure feedback (4), give the page an exit (5), right-size the container (12), de-emphasize/cut noise info (8), apply the ideal viz (10), wire the missing link (13).

## 3. Pause with a real question ONLY for product calls

Use `AskUserQuestion` **only** where the skill must not guess (the audit's `asks` fields — principles 7, 14, 15):

- *"What is the primary action of `/editor`?"* when `primaryAction` is `UNDETERMINABLE`.
- Resolving two states/pages that claim the same primary action (15).

Everything objective is applied without asking. Record each Q&A in `asked[]` with the resolution.

## 4. Close out

- Run the project's **build** and **test** suite if either exists (detect from the repo — `package.json` scripts, `Makefile`, etc.). Record results in `fixes.json` `build`/`tests`. If something the edits broke fails, fix it or flag it.
- **Re-run `profile` + `audit`** and record the gap `delta` (before → after, e.g. `9 → 2`).
- Write `fixes.json` (contract in `model.md`), render `fixes.html` from `report-template.md`, and print the delta.
