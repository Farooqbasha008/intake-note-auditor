# Evidence pack

This pack records what actually happened during the build, stage by stage. Where a field could not be filled truthfully it is left empty and marked, rather than filled with a plausible value. The Codex replay section at the end is for the owner to complete from real Codex sessions.

## Stage record

| Stage | Artefact | Work done | Tool | Model | Reasoning effort |
| --- | --- | --- | --- | --- | --- |
| 1 Understand | `docs/BRIEF.md` | Problem framing, user, existing alternatives, constraints, scope cuts | AI coding agent (Instinct session) | — | — |
| 2 Plan | `docs/PLAN.md` | Shape decision (static page + pure engine + eval), work breakdown, risk order, time budget | AI coding agent (Instinct session) | — | — |
| 3 Design | `docs/DESIGN.md` | Data flow, module boundaries, five design calls with the rejected alternative | AI coding agent (Instinct session) | — | — |
| 4 Build | `src/*.mjs`, `assets/*`, `index.html` | Engine, lexicon, UI | AI coding agent (Instinct session) | — | — |
| 5 Test | `tests/audit.test.mjs`, `scripts/eval.mjs`, `data/cases/` | 15 unit tests, 26 labelled cases, metric thresholds | AI coding agent (Instinct session) | — | — |
| 6 Review | `docs/REVIEW.md` | Seven bugs found and fixed from eval failures; limits stated | AI coding agent (Instinct session) | — | — |
| 7 Ship | `docs/DEPLOY.md`, GitHub Pages, release | Static deploy with no build step | AI coding agent (Instinct session) | — | — |
| 8 Automate | `.github/workflows/ci.yml`, `scripts/check-no-network.mjs` | CI gate on tests, eval thresholds, and the no-dependency promise | AI coding agent (Instinct session) | — | — |

**Why the model and reasoning-effort columns are empty:** this build was not run through Codex. The challenge asks for the Codex model and reasoning effort used at each stage; there were none, so the columns stay empty. Filling them in from memory, or by inference from what a typical Codex session would use, would make this pack a fiction, and the whole project is about not doing that.

## Codex sessions (owner to complete)

Run in Codex inside ChatGPT against this repository; the six tasks, with the model and reasoning effort to select for each, are in `docs/evidence/CODEX-REPLAY.md`. Record one row per task here from what the task actually shows.

| Task | Stage | Codex task link | Model | Reasoning effort | What changed | Merged commit |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Understand and Plan | — | — | — | — | — |
| 2 | Build | — | — | — | — | — |
| 3 | Test | — | — | — | — | — |
| 4 | Review | — | — | — | — | — |
| 5 | Debug and Automate | — | — | — | — | — |
| 6 | Ship and Document | — | — | — | — | — |

Fill the model and reasoning-effort columns from the task itself when it runs. Do not reconstruct them afterwards, and do not fill a row for a task that was not run.

## Provenance

- Repository: https://github.com/Farooqbasha008/intake-note-auditor
- Live: https://farooqbasha008.github.io/intake-note-auditor/
- Eval report at release: `reports/eval.md`
- Commit history: one commit per row of `docs/BUILD-LOG.md`, in the same order.
- Codex task records: `docs/evidence/CODEX-REPLAY.md` (the tasks) and the table above (what happened).
