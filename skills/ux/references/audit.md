# audit — count the gaps

Diff current vs. ideal from `profile.json`. Output: `.ux/audit.json` + `.ux/audit.html`. Needs `profile.json` — missing → run `profile` first (same target).

## What a gap is

For every page/state/action in the profile, compare `current` against `ideal`. A difference is a gap. Two info gaps to name explicitly (principle 8/10):

- **missing** — in `infoNeeded` but `shown` has it `present:false`. The user can't act.
- **over-display** — in `shown` with `needed:false`. Cut or shrink it.

Also diff: `canLeave` (5), `persistence` (6), `primaryAction` determinability (7/14), duplicate primary actions across states/pages (15), `needsConfirm` (11), broken `connectsTo` links (13), `container` (12), tangled goals (16), each `feedback` channel (4), and each data item's `viz` (10).

## Tier every gap

Assign the fixed tier from `model.md` (**same gap → same tier**, always):

- **critical** — no way to leave; destructive with no confirm; no failure feedback.
- **major** — primary unclear/not determinable; two pages share a primary; persistence missing/unclear; should-link doesn't; goals tangled; info priority buries the primary.
- **minor** — weak/missing viz; wrong container; no loading/success feedback; low-priority info not de-emphasized.

## Count, don't score

Produce a **count per tier, per page**, plus a total. **No 0–100 score** — raw counts don't floor at zero and can't average a broken page away behind good ones.

```
/users     3 critical  5 major  2 minor
/checkout  0 critical  1 major  0 minor
total      4 critical  6 major  6 minor
```

## Rank the issues (principle 17)

Emit one flat `issues[]` list with **unique, sequential priorities `1..N`, no two the same**. Order:

1. All **critical**, then all **major**, then all **minor**.
2. Within a tier, order by blast radius: gaps that block a whole page/flow before gaps on one action; more-used states before edge states.
3. Assign `1..N` top to bottom. No ties, no gaps in the numbering.

For each issue record: `route`, `state`, `action`, `principle`, `tier`, `gap`, `current`, `ideal`, and `asks` — non-null **only** for intent-dependent gaps the skill must not guess (7, 14, 15), phrased as the question `fix` will pose.

## Then

Write `audit.json` (contract in `model.md`), render `audit.html` from `report-template.md` (the count table + the ranked issue list), and print the count table.
