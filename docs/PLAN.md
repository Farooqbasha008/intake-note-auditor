# Stage 2 — Plan

## Shape chosen

One static page, one pure engine, one eval harness. The page and the harness import the same modules, so the thing a judge clicks is the thing CI tested.

Rejected on purpose:

- **A server with an LLM judge.** It would catch more paraphrases and would be unexplainable, non-deterministic, and would need a key to demo. The whole value here is that the verdict can be argued with.
- **A Python/Streamlit app.** Correct for a data audience, wrong for "open a link and see it".
- **A React build.** Adds a toolchain and a minute of build time to save an hour of DOM code. The UI is one screen.

## Work breakdown

| # | Piece | Why it comes first |
| --- | --- | --- |
| 1 | `normalize.mjs` — Tanglish, numbers, sentences, per-term negation | Every later bug is a normalisation bug wearing a costume |
| 2 | `clinical.mjs` — the definition of a clinical term | Decides precision vs noise; needs to exist before scoring |
| 3 | `lexicon.mjs` — 14 danger signs with sources | The part that makes the tool worth running |
| 4 | `claims.mjs` — note sentence to claim | Small, and it forces the claim model to be explicit |
| 5 | `audit.mjs` — verdicts, gate, score | The decision, kept free of I/O |
| 6 | `data/cases/` — 26 labelled cases | Written against the engine's intended behaviour, not its output |
| 7 | `scripts/eval.mjs` — metrics and thresholds | Turns "seems right" into a number that can fail |
| 8 | UI | Last, because the engine is the product |
| 9 | Docs, CI, release | The part that makes it a submission rather than a script |

## Order of risk

1. **Red-flag recall on Tanglish.** If a danger sign stated in Tamil does not fire, the tool is decoration. Mitigation: the glossary is applied before any rule, and every rule is tested on a code-mixed line.
2. **False "pass".** A clean gate on a bad note is worse than a noisy gate. Mitigation: any missed flag, contradiction or unsupported claim gates to review; "pass" is the narrow case.
3. **Over-triggering.** A tool that flags everything gets switched off in a week. Mitigation: rules require all their groups, and false positives are a build failure.

## Time budget

Two evenings. Evening one: engine, cases, eval to green. Evening two: UI, docs, CI, deploy, and a second pass over the eval with fresh cases.

## Definition of done

- `node --test` green, `node scripts/eval.mjs` green.
- A live URL that works with no key.
- Every stage of the build has a document, including this one, and a log entry.
