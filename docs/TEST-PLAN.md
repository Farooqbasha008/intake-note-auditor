# Stage 5 — Test plan

## Two layers, different jobs

**Unit tests** (`node --test tests/*.test.mjs`) pin behaviour of one function or one decision. Fast, exact, no fixtures.

**Eval** (`node scripts/eval.mjs`) measures the whole pipeline against 26 labelled cases and fails the build on four thresholds.

| Layer | Answers | Runs |
| --- | --- | --- |
| Unit tests | "Does per-term negation still work?" | Every commit |
| Eval | "How many danger signs does the tool still let through?" | Every commit, and in CI |

## Thresholds and why they are where they are

| Metric | Threshold | Reasoning |
| --- | --- | --- |
| Red-flag recall | **100%** | A missed danger sign is the failure that hurts a patient. There is no acceptable rate of it on a set this small. |
| Red-flag false positives | **0** | A tool that flags a benign cough as an emergency gets switched off within a day. |
| Gate accuracy | **95%** | One wrong gate in twenty is tolerable; more means the gate is not trustworthy enough to be the headline. |
| Claim accuracy | **90%** | Verdict-level accuracy on claims; a paraphrase miss is expected and documented. |

## Case design

26 cases across four families:

1. **Clean** (c01, c09, c14, c15, c20, c26) — the note is right. Guards against a checker that always complains.
2. **Danger sign missed** (c03, c04, c05, c06, c07, c08, c13, c16, c17, c18, c19) — the conversation contains a red flag, the note does not. One per rule family, so a broken rule shows up as a named failure.
3. **Fabricated or drifted claim** (c02, c10, c11, c12, c21, c22, c23, c24, c25) — duration drift, polarity flip, invented allergy, invented blood pressure, invented denial, unit change, temperature, dose, severity.
4. **Code-mixed** (c15, c16) — Tanglish in the transcript, English in the note, both directions (caught and missed).

Each case carries `expected.claims` (substring → verdict), `expected.missed_red_flags` (rule ids) and `expected.gate`.

## What the eval deliberately does not test

- **Paraphrase with no shared clinical term.** Not caught by design; documented in the README.
- **Turn-level attribution.** Evidence is a line, not an exchange.
- **Anything about the UI.** The UI is verified by looking at it, not by a test; there is no DOM test layer.
- **Real transcripts.** Every case is synthetic, written by the author of the rules. This is the single biggest weakness and it is stated in the README rather than buried.

## Manual checks before each release

1. Open the live page with no cache, pick three cases, confirm the verdicts match `reports/eval.md`.
2. Paste a transcript with a speaker name the parser does not know; confirm it still audits.
3. Load a case, clear it, audit an empty input; confirm the error message instead of a crash.
4. Resize to 390 px wide; confirm the verdict is above the fold and readable.
