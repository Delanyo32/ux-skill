# The UX model — principles, schema, and JSON contract

Shared backbone read by all three modes. `profile` writes this shape, `audit` and `fix` read it.

## The 17 principles, mapped to modes

| # | Principle | profile | audit | fix |
|---|-----------|:-------:|:-----:|:---:|
| 1 | Catalog all pages from code | ● | | |
| 2 | Catalog actions per state as user stories | ● | | |
| 3 | Catalog info each action needs | ● | | |
| 4 | Catalog feedback (success/fail/user-error/loading/notify) | ● | ● counts missing | ● |
| 5 | Can the user leave the page? | ● records | ● no-exit = **critical** | ● |
| 6 | Does state need to persist? when? | ● records | ● unclear = **major** | ● |
| 7 | Primary action front and center — **per state** | ● determinability | ● buried/unclear = **major** | ● asks |
| 8 | Prioritize info; cut what's shown but not needed | ● shown vs needed | ● over-display / bad priority | ● |
| 9 | Catalog every page state (a page can have many) | ● | | |
| 10 | Displayed **data**: type → visualizable? → action-state → pick a viz | ● derives | ● weak/missing = **minor** | ● |
| 11 | Action needs confirmation? | ● tags destructive | ● missing confirm = **critical** | ● |
| 12 | Container sizing (page / drawer / modal / inline) | ● | ● wrong = **minor** | ● |
| 13 | Link actions that lead to each other | ● | ● broken links = **major** | ● |
| 14 | How easy is the main action to determine? (per state) | ● rates | ● unclear = **major** | ● asks |
| 15 | One primary action per **state**; dedupe across states/pages | | ● duplicate = **major** | ● resolves |
| 16 | Distinct goals exist independently | ● | ● tangled = **major** | ● |
| 17 | Priority numbering: unique, sequential, no ties | | ● ranking rule | |

## Severity tiers (fixed — same gap always lands in the same tier)

| Tier | Gaps |
|------|------|
| **critical** | no way to leave the page; destructive action with no confirm; no feedback on failure |
| **major** | primary action unclear / not determinable; two pages share a primary action; state persistence missing or unclear; actions that should link don't; distinct goals tangled together; info priority buries the primary action |
| **minor** | missing or weak visualization; wrong container size; no loading / success feedback; low-priority info not de-emphasized |

## Catalog schema (per page)

A page owns global concerns (can you leave, what persists) and a set of **states**. Each state is its own context — a stepper's steps, or empty/loading/loaded/error — with **its own primary action, info priority, and actions**.

```
page
├── route, file, title
├── canLeave             { value, how }                    # 5
├── persistence          { what, when, current } | "none"  # 6
├── connectsTo           [ other pages ]                   # 13
├── globalActions[]      actions present in every state (nav, leave, help)
└── states[]             # 9 — a page can have MANY
    ├── name             empty | loading | loaded | error … | step-1-details …
    ├── primaryAction    { value | "UNDETERMINABLE", determinability: high|low, note }  # 7,14 — PER STATE
    ├── infoPriority[]   ordered, unique 1..N, no ties  # 8,17
    └── actions[]
        ├── userStory    "As a __, I want to __ so that __."   # 2
        ├── class        safe | destructive                    # 11
        ├── infoNeeded   [ what the user must KNOW to act ]     # 3 — the ideal
        ├── shown[]      [ what the UI currently DISPLAYS ]     # 8 & 10
        │   └── item     label, needed(y/n), kind: data | information, present(y/n)
        │                # kind==data:        type, visualizable, actionState, viz{current,ideal}   # 10
        │                # kind==information: necessity: essential | helpful | noise                # 8
        ├── needsConfirm { current, ideal }                    # 11
        ├── container    { current, ideal }  page|modal|drawer|inline   # 12
        ├── connectsTo   [ { to, reason: attention|new-info|input } ]    # 13
        └── feedback     { success, failure, userError, loading, notify } each { current, ideal }   # 4
```

**data vs. information** (both live in `shown[]`, judged differently):
- **data** = structured values (number, date, status, count, series). Often *visualizable*; principle 10 picks a viz that surfaces the value that should prompt action (e.g. a red badge on `suspended`).
- **information** = text/context (labels, help, metadata). Judged on *necessity*; `noise` is clutter.
- **The two audit gaps:** in `infoNeeded` but `present:false` → **missing** (user can't act). In `shown` with `needed:false` → **over-display** (cut/shrink).

## JSON contract

### profile.json

```json
{
  "meta": { "mode": "profile", "target": "/users", "sources": ["static-code", "screenshots", "live:localhost:3000"], "coverage": "static + live", "note": "" },
  "pages": [{
    "route": "/users",
    "file": "src/pages/Users.tsx",
    "title": "Team members",
    "canLeave": { "value": true, "how": "top nav + breadcrumb" },
    "persistence": { "what": "search + filter", "when": "on navigate away", "current": "not-persisted" },
    "connectsTo": ["/users/:id", "/users/invite"],
    "globalActions": ["back to dashboard", "help"],
    "states": [{
      "name": "loaded",
      "primaryAction": { "value": "UNDETERMINABLE", "determinability": "low", "note": "Invite / Export / row-menu compete" },
      "infoPriority": [ { "rank": 1, "item": "member list" }, { "rank": 2, "item": "seats remaining" }, { "rank": 3, "item": "export button" } ],
      "actions": [{
        "name": "Invite a member",
        "userStory": "As an admin, I want to invite a teammate so they get access.",
        "class": "safe",
        "infoNeeded": ["seats remaining", "allowed roles"],
        "shown": [
          { "label": "Invite button", "needed": true, "kind": "information", "present": true, "necessity": "essential" },
          { "label": "seats remaining", "needed": true, "kind": "data", "present": false, "type": "count", "visualizable": true, "actionState": "0 seats", "viz": { "current": "none", "ideal": "counter" } }
        ],
        "needsConfirm": { "current": false, "ideal": false },
        "container": { "current": "inline-panel", "ideal": "drawer" },
        "connectsTo": [ { "to": "/users/invite", "reason": "input" } ],
        "feedback": {
          "success":   { "current": "toast", "ideal": "toast" },
          "failure":   { "current": "none",  "ideal": "error toast" },
          "userError": { "current": "none",  "ideal": "inline validation" },
          "loading":   { "current": "none",  "ideal": "spinner" },
          "notify":    { "current": "none",  "ideal": "none" }
        }
      }]
    }],
    "diagram": "stateDiagram-v2\n  [*] --> loading\n  loading --> loaded: rows arrive\n  loading --> empty: no members\n  loading --> error: fetch fails\n  loaded --> invite: Invite (→ /users/invite)\n  error --> loading: retry"
  }]
}
```

### audit.json

```json
{
  "meta": { "mode": "audit", "target": "/users", "reads": ".ux/profile.json" },
  "summary": {
    "perPage": [ { "route": "/users", "critical": 3, "major": 5, "minor": 2 } ],
    "total":   { "critical": 4, "major": 6, "minor": 6 }
  },
  "issues": [{
    "priority": 1,
    "route": "/users", "state": "loaded", "action": "Delete a member",
    "principle": 11, "tier": "critical",
    "gap": "destructive action with no confirm",
    "current": "deletes immediately", "ideal": "confirm dialog before delete",
    "asks": null
  }, {
    "priority": 4,
    "route": "/users", "state": "loaded", "action": null,
    "principle": 7, "tier": "major",
    "gap": "primary action not determinable",
    "current": "Invite / Export / row-menu compete", "ideal": "one primary action per state",
    "asks": "What is the primary action of /users (loaded)?"
  }]
}
```

`asks` is non-null only for intent-dependent gaps the skill must not guess (principles 7, 14, 15). `fix` surfaces these as real questions.

### fixes.json

```json
{
  "meta": { "mode": "fix", "target": "/users", "reads": ".ux/audit.json", "staleCheck": "fresh" },
  "applied": [ { "priority": 1, "issue": "Delete a member — no confirm", "change": "added confirm dialog before delete", "files": ["src/pages/Users.tsx"], "status": "applied" } ],
  "asked":   [ { "priority": 4, "question": "What is the primary action of /users (loaded)?", "answer": "Invite a member", "resolution": "promoted Invite; demoted Export to overflow menu" } ],
  "skipped": [ { "priority": 9, "issue": "…", "reason": "user declined" } ],
  "build":   { "ran": true, "result": "pass" },
  "tests":   { "ran": true, "result": "pass" },
  "delta":   { "before": { "critical": 4, "major": 6, "minor": 6 }, "after": { "critical": 0, "major": 2, "minor": 3 } }
}
```
