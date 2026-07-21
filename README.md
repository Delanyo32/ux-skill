# `/ux` — UX design skill

One skill, three chained modes that catalog, assess, and fix the UX of an app
by reading its code (and, optionally, watching it run).

```
/ux profile [target] [--url localhost:3000]   build the model (current + ideal)
/ux audit   [target]                          count + rank the gaps
/ux fix     [target]                          apply the changes
```

- **target** — a route, folder, or page name. Matches are inclusive; omit it to cover the whole app.
- **--url** — a running instance, for live state observation (profile only).
- Reports are written to `<repo>/.ux/` (gitignored by default), each as a
  machine-readable `.json` plus a self-contained styled `.html` view.

```
profile ──▶ audit ──▶ fix
build the model   count the gaps   apply the changes
```

Each mode reads the prior mode's artifact; if it's missing, that mode runs
first. `fix` also re-checks the audit against current code before editing.

## Install

Via the [skills](https://www.skills.sh) CLI (works with Claude Code, Cursor, etc.):

```
npx skills add Delanyo32/ux-skill
```

Or copy the skill folder into your Claude skills directory by hand:

```
cp -r skills/ux ~/.claude/skills/ux
```

Then invoke it with `/ux …` from any repo you want to profile.

## Layout

```
skills/ux/
├── SKILL.md                 router: parse args, chain modes, output convention
└── references/
    ├── model.md             17 principles + mapping, severity tiers, catalog schema, JSON contract
    ├── profile.md           build the model
    ├── audit.md             count + rank the gaps
    ├── fix.md               apply in priority order
    └── report-template.md   shared self-contained HTML shell
```

Design rationale and worked examples live in [`spec.md`](spec.md).
