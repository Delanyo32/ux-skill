# profile — build the UX model

Catalog every page, its states, its actions, and the connections between them — then derive *what should exist*. Output: `.ux/profile.json` + `.ux/profile.html` (schema and shape in `model.md`).

## Sources

1. **Static code (authoritative).** Route definitions, components, state handling, feedback/notification calls, guards — read them to infer each page's final rendered states. **Framework- and platform-agnostic:** loading/error flags and toast calls are illustrative signals, not a React assumption — find the equivalents in whatever stack this is. This is the full catalog; it reaches pages unsafe or impossible to visit live.
2. **Screenshots (optional).** User-supplied images, or captures from the `--url` walk. Ground the derived states in what the page actually looks like.
3. **Live browser (optional, `--url`).** Observes real loading / error / success states. See the walk rules below. No `--url` → static only; say so in `meta.coverage` and `meta.sources`.

## Steps

1. **Enumerate pages** (principle 1). Find route definitions matching `target` (inclusive: a route *and* a folder that match are both in). No target → the whole app.
2. **Per page**, record the page-level facts: `route`, `file`, `title`, `canLeave` (5), `persistence` (6), `connectsTo` (13), `globalActions`.
3. **Enumerate states** (principle 9). A page has *many*: `empty`/`loading`/`loaded`/`error`, or a stepper's steps. Read the render logic to find every branch that produces a distinct screen.
4. **Per state**, derive `primaryAction` (7, 14) and `infoPriority` (8, 17 — unique ranks, no ties).
5. **Per action in the state**, fill the action schema: `userStory` (2), `class` (11 — safe|destructive), `infoNeeded` (3), `shown[]` (8, 10), `needsConfirm` (11), `container` (12), `connectsTo` (13), `feedback` (4).
6. **For each `shown` data item** (principle 10): record `type` → is it `visualizable`? → the `actionState` (the value that should prompt the user to act) → `viz {current, ideal}`.
7. **Build the state diagram** (`diagram`, mermaid `stateDiagram-v2`) capturing transitions between states and links out to other pages.

## Deriving the ideal — never guess intent

- **Objective ideals are derived** from the principles, not from product knowledge:
  - destructive action (`class: destructive`) → `needsConfirm.ideal: true` (11)
  - any action → `feedback.failure.ideal` present (4); no failure feedback is a **critical** gap
  - heavy form → `container.ideal: drawer|modal` (12)
  - data with an `actionState` → a viz that surfaces it (10)
- **Intent-dependent ideals are NOT fabricated.** If a state's primary action isn't determinable from the UI, set `primaryAction.value: "UNDETERMINABLE"`, `determinability: "low"`, and a `note` naming the competitors. That un-determinability is the finding — `audit` flags it (principle 7/14) and `fix` asks the user. **Never invent a primary action.**

## Live walk rules (`--url` only)

- Load the browser tools first (see the Chrome/agent-browser skill). Capture screenshots into `.ux/` and reference them.
- **Only walk actions statically tagged `class: safe`** (view, open, filter).
- **`class: destructive` actions (delete, pay, send) are code-only** — do not trigger them live unless the user explicitly whitelists them.
- Record what live observation adds (real loading/error/success states) against each state's `current` values; static inference fills the rest.

## Then

Write `profile.json` (contract in `model.md`), then render `profile.html` from `report-template.md` — one section per page, each with its actions and its mermaid diagram. Print a one-line summary: pages profiled, states found, and any `UNDETERMINABLE` primary actions.
