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

## Codex replay (owner to complete)

If the build is replayed or extended through Codex, record one row per session here. The repository is arranged so each stage can be re-driven from its document.

| Session | Stage | Command / prompt used | Model | Reasoning effort | What changed |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — |

Suggested replay, one session per row, in this order:

1. **Understand + Plan** — open the repo, run `/init` if `AGENTS.md` needs regenerating, ask Codex to read `docs/BRIEF.md` and critique the scope. Record the model and effort shown by `/status`.
2. **Build** — ask for one module at a time (`src/normalize.mjs` first), with the unit tests written before the implementation.
3. **Test** — ask Codex to run `node --test tests/` and `node scripts/eval.mjs`, and to fix failures without editing expected verdicts. This is the session where reasoning effort matters most; the eval is where the subtle bugs are.
4. **Review** — ask for a review of `src/audit.mjs` against `docs/TEST-PLAN.md` and record the issues it finds, including the ones it misses.
5. **Automate** — ask for the CI workflow to be checked against the three commands it runs.

Record `/status` output (model and reasoning effort) in each row at the time of the session; do not reconstruct it afterwards.

## Provenance

- Repository: https://github.com/Farooqbasha008/intake-note-auditor
- Live: https://farooqbasha008.github.io/intake-note-auditor/
- Eval report at release: `reports/eval.md`
- Commit history: one commit per row of `docs/BUILD-LOG.md`, in the same order.
