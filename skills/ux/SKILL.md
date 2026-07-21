---
name: ux
description: Catalog, audit, and fix the UX of an app by reading its code (and optionally watching it run). Three chained modes — profile builds a UX model of every page/state/action, audit counts and ranks the gaps against the ideal, fix applies the changes in priority order. Use when the user runs /ux, or asks to profile, audit, assess, review, or improve/fix the UX, user flows, page states, actions, feedback, confirmations, or information design of an app or a specific route/folder/page.
---

# /ux — UX design skill

Three chained modes that model, assess, and repair an app's UX from its code.

```
/ux profile [target] [--url localhost:3000]   build the model (current + ideal)
/ux audit   [target]                          count + rank the gaps
/ux fix     [target]                          apply the changes
```

## Parse the invocation

`args` is a string like `profile /users --url localhost:3000`.

1. **mode** = first token: `profile` | `audit` | `fix`. Missing/unknown → print the usage block above and stop.
2. **target** = the non-flag tokens that follow: a route, folder, or page name. Matches are **inclusive** — if the string matches a route *and* a folder, cover all matches. Omit → whole app.
3. **`--url <host>`** = a running instance for live observation. **profile only**; ignored (with a note) for audit/fix.

## Run the mode

Before executing a mode, read `references/model.md` (the shared backbone — 17 principles, catalog schema, JSON contract) **and** the mode's own file:

- `profile` → read `references/profile.md`
- `audit` → read `references/audit.md`
- `fix` → read `references/fix.md`

## Pipeline — the modes chain

Each mode reads the prior mode's artifact. If it's missing, run that mode first (same target), then continue.

```
profile ──▶ audit ──▶ fix
```

- **audit** needs `profile.json`. Missing → run `profile` first.
- **fix** needs `audit.json` **and** edits real code, so it first verifies the audit still reflects current code (see `references/fix.md`); stale or missing → re-run `profile` + `audit`, then apply.

Re-running after code changes is the user's call — modes don't watch for staleness (except `fix`, above).

## Output convention

Every mode writes two files to `<repo>/.ux/`:

| Mode | Writes |
|------|--------|
| profile | `.ux/profile.json` + `.ux/profile.html` |
| audit | `.ux/audit.json` + `.ux/audit.html` |
| fix | `.ux/fixes.json` + `.ux/fixes.html` |

- The **`.json`** is the data the next mode reads — the pipeline contract in `references/model.md`. Write it first.
- The **`.html`** is a self-contained styled view for the human — build it from `references/report-template.md`. Data and presentation stay separate so restyling can't break the pipeline.
- Ensure `.ux/` is gitignored: if a `.gitignore` exists and lacks it, append `.ux/`; if none exists, create one with `.ux/`. (Skip silently if not a git repo.)

## The one rule the skill never breaks

**Derive the ideal, never guess intent.** Objective ideals follow from the principles (a destructive action needs a confirm; a failed action needs error feedback). Intent-dependent ideals (what *is* the primary action of this screen?) are **never fabricated** — record un-determinability as a finding, and let `fix` ask the user.
