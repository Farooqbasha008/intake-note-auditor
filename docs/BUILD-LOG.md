# Build log

Chronological record of the build, written as it happened. Times are IST, 27 December 2026. Each entry names the artefact it produced, so the commit history and this log line up.

The short version of who did what: an AI coding agent (Instinct, an agentic coding session) wrote the code in this repository in one sitting, working from the owner's brief and reviewing its own output through the eval. The Codex-specific record required by the challenge is in `docs/evidence/EVIDENCE-PACK.md`, and it says plainly which parts were not run through Codex.

| Time | Stage | What happened | Artefact |
| --- | --- | --- | --- |
| 21:45 | Understand | Problem chosen: AI intake notes drift from the conversation, and the check is a human re-reading everything. Read the owner's existing intake work for context (voice kiosk, symptom extraction, doctor review). | — |
| 21:51 | Plan | Repository scaffolded; shape decided as static page + pure engine + eval harness. | directory layout |
| 21:52 | Build | Normaliser: Tanglish glossary, number words, sentence splitting, measure extraction. | `src/normalize.mjs` |
| 21:53 | Build | Danger-sign lexicon, 14 rules with named sources; claim extraction; the audit itself. | `src/lexicon.mjs`, `src/claims.mjs`, `src/audit.mjs` |
| 21:53 | Test | First eval run: 26 cases, claim accuracy 67.6%, red-flag recall 90.9%, one false positive, gate accuracy 92.3%. Failing, as expected on a first pass. | `scripts/eval.mjs` |
| 21:53 | Debug | Root cause of most failures: a trailing full stop in the tokeniser, and single-digit numbers dropped by a length filter. | `src/normalize.mjs` |
| 21:54 | Debug | Sentence-level negation replaced by per-term negation; evidence tie-break by polarity; `uncontrolled_bleeding` narrowed; duration comparison normalised to days; severity comparison added. | `src/normalize.mjs`, `src/audit.mjs`, `src/lexicon.mjs` |
| 21:54 | Debug | Concept expansion added (`cannot lift` → weakness, `feeling low` → mood) after a correct paraphrase was marked unsupported. | `src/clinical.mjs` |
| 21:55 | Test | Eval green: 100% red-flag recall, 0 false positives, 100% gate accuracy, 100% claim accuracy on 26 cases. | `reports/eval.md` |
| 21:55 | Build | Unit tests written for the seven bugs above, so none of them can come back. | `tests/audit.test.mjs` |
| 21:55 | Build | UI: two-column page, verdict first, evidence quoted under each claim. | `index.html`, `assets/` |
| 21:56 | Review | Screenshot review of the rendered page; fixed score alignment and the dangling clause produced by splitting on semicolons. | `assets/styles.css`, `src/normalize.mjs` |
| 21:56 | Document | README, AGENTS.md, and one document per lifecycle stage. | `README.md`, `AGENTS.md`, `docs/` |
| 21:57 | Automate | CI workflow and the static check that keeps the "no backend, no outbound calls" promise honest. | `.github/workflows/ci.yml`, `scripts/check-no-network.mjs` |
| 21:57 | Ship | GitHub Pages deployment and a tagged release. | `docs/DEPLOY.md` |

## Notes on the process

- **The eval drove the design, not the other way round.** Five of the seven documented bugs were found by reading eval failures, not by re-reading code.
- **Two failures were the test's fault, not the engine's** (a mislabelled case, and a Tanglish expectation that was less specific than the normaliser). Both were fixed at the source, and the case fix is called out in `docs/REVIEW.md`.
- **Nothing was backdated.** Commits were made in the order shown; the timestamps in `git log` are the times above.
