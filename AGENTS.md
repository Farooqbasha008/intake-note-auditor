# AGENTS.md

Instructions for any coding agent working in this repository. Read this before the first edit, and follow it over your own habits.

## What this project is

A static web app plus a small, dependency-free JavaScript engine that audits an AI-written clinical intake note against the conversation it came from. It is a safety tool: a false "pass" is much worse than a false "review".

## Hard rules

1. **No patient data, ever.** Cases in `data/cases/` are synthetic. Do not add real transcripts, names, phone numbers, hospital names or anything that could identify a person, even anonymised. If a case must come from a real conversation, rewrite it until no detail survives.
2. **No network calls from the app.** The page must work offline, from `file://`-equivalent static hosting, with no API key. If a change needs a model, it does not belong in this repo.
3. **No dependencies.** Node's standard library and the browser only. A pull request that adds a package needs to explain why the standard library cannot do it.
4. **Deterministic output.** `audit()` must return the same result for the same input, every time, in the browser and in node. No `Date.now()`, no `Math.random()`, no locale-dependent sorting.
5. **Every verdict must be explainable.** A claim verdict without a `reason` and an evidence line is a bug. Do not add a verdict type without a sentence a clinician can read.
6. **Safety over precision on red flags.** A missed danger sign fails the build. A false positive is tolerated at zero only because the rule set is small; if you widen a rule, prove it with a case.

## Commands

```bash
node --test tests/*.test.mjs          # unit tests, must pass
node scripts/eval.mjs       # eval gate, must pass
node scripts/eval.mjs --write   # refresh reports/eval.md after a deliberate change
```

Both commands must pass before any commit that touches `src/`. If you change a rule or a threshold, the eval report must be regenerated in the same commit and the change explained in the commit message.

## Where things live

- `src/normalize.mjs` — text in, comparable tokens out. Tanglish glossary, number words, sentence splitting, per-term negation. Change here first when a real transcript is misread.
- `src/clinical.mjs` — the definition of a clinical term and the concept expansion (`cannot lift` → weakness). This is the precision/recall dial: widening it makes more claims checkable and more noise possible.
- `src/lexicon.mjs` — danger signs. Each rule is `groups`, where every group needs one alternative present. Add the source when you add a rule.
- `src/claims.mjs` — note sentence to claim.
- `src/audit.mjs` — the decision. Keep this file boring: no I/O, no formatting, no DOM.
- `assets/app.js` — rendering only. It may not contain clinical logic; if it does, move it into `src/`.

## Style

- ES modules, named exports, no default exports.
- Plain functions, no classes, no state outside the arguments.
- Comments explain *why* a rule exists, not what the line does. The existing comments are the model.
- British spelling in prose and in user-facing strings ("normalise", "haemorrhage"), matching the files already here.
- Keep the UI text short. The audience is a busy front desk.

## When you change a rule

1. Write or update a case in `data/cases/` that fails before the change.
2. Make the smallest change that passes it.
3. Run the eval; if any other case moved, say so in the commit message.
4. Never edit an expected verdict to make a change pass. If the expectation was wrong, fix it in its own commit and say why.

## What not to touch

- `docs/evidence/` records what happened during the build. Do not rewrite history there; add to it.
- `reports/` is generated. Regenerate, do not hand-edit.
