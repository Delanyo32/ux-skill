# `/ux` — UX Design Skill

One skill, three chained modes that catalog, assess, and fix the UX of an app
by reading its code (and, optionally, watching it run).

```
/ux profile [target] [--url localhost:3000]
/ux audit   [target]
/ux fix     [target]
```

- **target** — a route, folder, or page name. Matches are inclusive: if a
  string matches more than one thing (a route *and* a folder), all matches are
  profiled. Omit it to cover the whole app.
- **--url** — a running instance, for live state observation (profile only).
- Reports are written to `<repo>/.ux/` (gitignored by default), each as a
  machine-readable `.json` plus a styled `.html` view.

---

## Pipeline

The three modes chain. Each reads the prior mode's artifact; if it's missing,
run that mode first. Re-running after code changes is the user's call — the
modes don't watch for staleness. The one exception: `fix` edits real code, so
it verifies the audit still reflects the current code before applying anything.

```
profile  ─────────▶  audit  ─────────▶  fix
build the model      count the gaps     apply the changes
(current + ideal)    (severity + rank)  (in priority order)
```

| Mode | Reads | Writes | Judgment? |
|------|-------|--------|-----------|
| `profile` | code, screenshots (+ optional live app) | `.ux/profile.{json,html}` | derives the ideal, never guesses intent |
| `audit` | `profile.json` | `.ux/audit.{json,html}` | diff + rank |
| `fix` | `audit.json` + code | `.ux/fixes.{json,html}` + edits code | applies, asks on product calls |

Each mode writes two files: a `.json` — the data the next mode reads — and a
self-contained `.html` styled view for you. Data and presentation stay
separate, so restyling a report can't break the pipeline.

---

## `profile` — build the UX model

Catalogs every page, its states, its actions, and the connections between
them — then derives *what should exist*.

**Sources**

1. **Static code (authoritative).** Route definitions, components, state
   handling, feedback/notification calls, guards — read to infer each page's
   final rendered states. Framework- and platform-agnostic: the signals named
   here (loading/error flags, toast calls) are illustrative, not a React
   assumption. This is the full catalog — it reaches pages that are unsafe or
   impossible to visit live.
2. **Screenshots (optional).** User-supplied images, or captures taken during
   the `--url` walk. Ground the derived states in what the page actually looks
   like.
3. **Live browser (optional, `--url`).** Observes real loading / error /
   success states. Only walks actions statically tagged **safe** (view, open,
   filter). **Destructive** actions (delete, pay, send) are code-only unless
   you whitelist them. No `--url` → static only; the report says so.

**Deriving the ideal — never guess intent**

- Objective ideals are *derived*: a destructive action should have a confirm; a
  failed action should have error feedback. These follow from the principles,
  not from product knowledge.
- Intent-dependent ideals are *not fabricated*. If a state's primary action
  isn't determinable from the UI, that un-determinability is recorded as a
  finding — `fix` will ask you. The skill never invents a primary action.

---

## `audit` — count the gaps

Diffs current vs. ideal from the profile. Each gap lands in a fixed severity
tier (same gap → same tier) and the result is a **count per tier, per page**
plus an issue list ranked by the step-17 rule: unique, sequential priorities
`1..N`, no two the same. No 0–100 score — raw counts don't floor at zero and
can't average a broken page away behind good ones.

**Severity tiers** (fixed per principle):

| Tier | Gaps |
|------|------|
| **critical** | no way to leave the page; destructive action with no confirm; no feedback on failure |
| **major** | primary action unclear / not determinable; two pages share a primary action; state persistence missing or unclear; actions that should link don't; distinct goals tangled together; info priority buries the primary action |
| **minor** | missing or weak visualization; wrong container size; no loading / success feedback; low-priority info not de-emphasized |

```
/users     3 critical  5 major  2 minor
/checkout  0 critical  1 major  0 minor
/settings  1 critical  0 major  4 minor

total      4 critical  6 major  6 minor
```

---

## `fix` — apply the changes

First verifies the audit still reflects the current code (it edits real files);
re-runs `profile` + `audit` if it's stale. Then walks the issue list in
priority order (`1..N`).

- For each issue: shows the proposed change, applies it on your OK.
- Pauses with a real question **only** for product calls the skill must not
  guess: *"What is the primary action of `/editor`?"*, or resolving two pages
  that claim the same primary action.
- At the end, runs the project's build and test suite (if either exists) to
  catch anything the edits broke, then re-runs `profile` + `audit` to show the
  gap delta (e.g. 9 gaps → 2).

---

## The 17 principles, mapped

Every principle from the original spec, and where it lives.

| # | Principle | profile | audit | fix |
|---|-----------|:-------:|:-----:|:---:|
| 1 | Catalog all pages from code | ● | | |
| 2 | Catalog actions per state as user stories | ● | | |
| 3 | Catalog info each action needs | ● | | |
| 4 | Catalog feedback (success/fail/user-error/loading/notify) | ● | ● counts missing | ● |
| 5 | Can the user leave the page? | ● records | ● no-exit = critical | ● |
| 6 | Does state need to persist? when? | ● records | ● unclear = major | ● |
| 7 | Primary action front and center — **per state** | ● determinability | ● buried/unclear = major | ● asks |
| 8 | Prioritize info; cut what's shown but not needed | ● shown vs needed | ● over-display / bad priority | ● |
| 9 | Catalog every page state (a page can have many) | ● | | |
| 10 | For displayed **data**: type → can it be visualized → what state prompts action → pick a viz | ● derives | ● weak/missing = minor | ● |
| 11 | Action needs confirmation? | ● tags destructive | ● missing confirm = critical | ● |
| 12 | Container sizing (page / drawer / modal) | ● | ● wrong = minor | ● |
| 13 | Link actions that lead to each other | ● | ● broken links = major | ● |
| 14 | How easy is the main action to determine? (per state) | ● rates | ● unclear = major | ● asks |
| 15 | One primary action per **state**; dedupe across states/pages | | ● duplicate = major | ● resolves |
| 16 | Distinct goals exist independently | ● | ● tangled = major | ● |
| 17 | Priority numbering: unique, sequential, no ties | | ● ranking rule | |

---

## Catalog template

This is the shape of what `profile` records, per page. **Review this — it's
the thing everything else is built on.** A worked example follows.

### Schema (per page)

A page owns global concerns (can you leave, what persists) and a set of
**states**. Each state is its own context — a stepper's steps, or empty /
loading / loaded / error — with **its own primary action, info priority, and
actions**.

```
page
├── route, file, title
├── canLeave             { yes/no, how }              # principle 5
├── persistence          { what, when } | "none"      # principle 6
├── connectsTo           [ other pages ]              # principle 13
├── globalActions[]      actions present in every state (nav, leave, help)
└── states[]             # principle 9 — a page can have MANY
    ├── name             empty | loading | loaded | error …
    │                    …or a stepper: step-1-details | step-2-payment | step-3-review
    ├── primaryAction    { value | "UNDETERMINABLE", determinability: high|low, note }  # 7, 14 — PER STATE
    ├── infoPriority[]   ordered, unique 1..N, no ties — what matters most here  # 8, 17
    └── actions[]        actions available in THIS state
        ├── userStory    "As a __, I want to __ so that __."      # principle 2
        ├── infoNeeded   [ what the user must KNOW to do it ]     # principle 3 — the ideal
        ├── shown[]      [ what the UI currently DISPLAYS here ]  # principles 8 & 10
        │   └── item     label,
        │                needed: yes/no,          ← shown & not needed = clutter (8)
        │                kind: data | information,
        │                #  if kind == data:        (values — can be visualized)
        │                type: number|date|status|count|series|…
        │                visualizable: y/n
        │                actionState: the value that should prompt the user to act
        │                viz: { current, ideal }  table|badge|sparkline|gauge|…   # 10
        │                #  if kind == information: (text/context — judged, not charted)
        │                necessity: essential | helpful | noise                    # 8
        ├── class         safe | destructive                       # principle 11
        ├── needsConfirm  { current, ideal }                       # principle 11
        ├── container     { current, ideal }  page|modal|drawer|inline  # principle 12
        ├── connectsTo    [ action/page, reason: attention|new-info|input ]  # principle 13
        └── feedback                                               # principle 4
            ├── success   { current, ideal }
            ├── failure   { current, ideal }
            ├── userError { current, ideal }
            ├── loading   { current, ideal }
            └── notify    { current, ideal }
```

**data vs. information** — both are `shown`, judged differently:

- **data** = structured values (numbers, dates, statuses, counts, series). Can
  often be *visualized*; principle 10 picks a viz that surfaces the state that
  should prompt action (e.g. a red badge on `suspended`).
- **information** = text and context (labels, descriptions, help, metadata).
  Judged on *necessity*, not visualization. `noise`-tier information is clutter.
- **The two gaps** audit looks for: in `infoNeeded` but not `shown` → missing,
  the user can't act. `shown` but `needed: no` → over-display, cut or shrink it.

### Worked example — `/users` (an admin table)

Page-level facts, then the states — each state carries its own primary action,
info priority, and actions.

```
page: /users
  route:        /users
  file:         src/pages/Users.tsx
  title:        "Team members"
  canLeave:     yes — top nav + breadcrumb
  persistence:  { what: search + filter, when: on navigate away }
                current: NOT persisted → audit: major
  connectsTo:   /users/:id (row click), /users/invite (Invite)
  globalActions: [ back to dashboard, help ]

  states:
    • loading  primaryAction: n/a (transient)
    • empty    primaryAction: "Invite a member"  (determinability: high)
    • error    primaryAction: "Retry"            (determinability: high)
    • loaded   primaryAction: UNDETERMINABLE      (determinability: low)
               note: Invite / Export / row-menu compete → audit: major, fix asks
               infoPriority: 1 member list  2 seats remaining  3 export button
```

Actions inside the **loaded** state:

```
  ┌───────────────────────────────────────────────────────────────────────┐
  │ Invite a member                                             class: safe │
  │  userStory : As an admin, I want to invite a teammate so they get access.│
  │  infoNeeded: seats remaining, allowed roles                             │
  │  shown[]   :                                                            │
  │     • "Invite" button        data?   no  · information · needed: yes    │
  │     • seats remaining        —  MISSING (in infoNeeded, not shown) → minor
  │  container : current inline-panel / ideal drawer (form is heavy) → minor│
  │  connectsTo: /users/invite (reason: input)                             │
  │  feedback  : success toast ✓ · failure NONE → CRITICAL · loading none → minor
  ├───────────────────────────────────────────────────────────────────────┤
  │ Delete a member                                      class: destructive │
  │  userStory : As an admin, I want to remove a teammate so they lose access.│
  │  needsConfirm: current NO / ideal YES → CRITICAL (fix adds confirm)     │
  │  feedback  : success toast ✓ · failure NONE → CRITICAL                  │
  ├───────────────────────────────────────────────────────────────────────┤
  │ Scan the member list                                       class: safe  │
  │  userStory : As an admin, I want to spot members needing action.        │
  │  shown[]   :                                                            │
  │     • status (active/invited/suspended)  kind: DATA                     │
  │         visualizable: yes · actionState: "suspended"                    │
  │         viz: current plain text / ideal red badge → minor               │
  │     • last-login timestamp     kind: DATA        · needed: yes          │
  │     • internal user UUID       kind: information · needed: NO → over-display,
  │                                  cut it (principle 8) → minor           │
  │     • "Members can be invited by admins" help copy                      │
  │                                kind: information · necessity: noise → minor
  └───────────────────────────────────────────────────────────────────────┘
```

### Worked example — `/checkout` (a stepper: one page, three states)

Shows change #1 directly — each state is its own context with its own primary
action. Principle 15 holds *per state*, and no two steps share a primary purpose.

```
page: /checkout
  states:
    • step-1-details  primaryAction: "Continue to payment"  (high)
    • step-2-payment  primaryAction: "Pay now"              (high) class: destructive → needsConfirm
    • step-3-review   primaryAction: "Place order"          (high)
  Each step exposes a different action set and a different info priority.
```

### Connections diagram (rendered per page in the HTML)

```mermaid
stateDiagram-v2
    [*] --> loading
    loading --> loaded: rows arrive
    loading --> empty: no members
    loading --> error: fetch fails
    loaded --> detail: click row  (→ /users/:id)
    loaded --> invite: Invite      (→ /users/invite)
    empty --> invite: Invite
    error --> loading: retry
```

---

## Open items for review

- **Tier assignments** (which gaps are critical / major / minor) are a first
  draft — adjust any before we build.
- **Screenshot capture** during the `--url` walk isn't spec'd yet — for now,
  screenshots are whatever the user supplies.
