# Intake Note Auditor

An AI assistant writes the clinic note. This checks it.

You give it two things: the conversation the front desk actually had, and the note an AI wrote from it. It marks every clinical claim in the note as **supported**, **unsupported** or **contradicted**, with the transcript line as evidence, lists the **danger signs the note left out**, and gates the note to **needs clinician review** or **pass**.

**Live demo:** https://farooqbasha008.github.io/intake-note-auditor/

No API key, no backend, no network calls. The page imports the same modules the tests and the eval harness run.

---

## Why this exists

Voice intake is now good enough that clinics will let it write the note. The failure mode is not a wrong diagnosis; it is a note that reads perfectly and says something the patient never said. A duration drifts from three days to five. A patient says "I am sweating" and the note says "chest discomfort". A mother says the baby is two months old with fever, and the note records poor feeding.

None of those are caught by reading the note. They are caught by putting the note next to the conversation, line by line, every time, including the times when nothing is wrong. That is a job for a machine with a rulebook a clinician can argue with.

## What it does, precisely

For each sentence in the note:

1. **Extract the clinical content.** A small lexicon decides which words carry clinical meaning, so filler like "household contact" does not create noise. Tamil/Tanglish words that a Chennai front desk types (`kaichal`, `moochu kashtam`, `vayiru vali`, `illa`) are mapped to their English concept before anything else happens.
2. **Find the best transcript line.** Overlap on clinical terms, with a tie-break for lines that agree on negation, so a question ("Any cough?") never outranks an answer ("No cough.").
3. **Check three things that go wrong in practice:**
   - **Polarity** per term, not per sentence: "cough for 1 week, no other complaints" does not deny the cough.
   - **Numbers**: durations across units (2 weeks vs 4 days), temperature, dose, weight.
   - **Severity**: "mild" in the conversation does not become "severe" in the note.
4. **Score the verdict.** Supported, contradicted, unsupported, or unchecked when the sentence is advice ("advise review in 2 days") that the conversation cannot confirm either way.

Separately, the transcript is scanned against 14 danger-sign rules. Anything found there and missing from the note is a **missed red flag**, which gates the note to review regardless of how clean the rest of it is.

## Run it

```bash
node --test tests/*.test.mjs        # 15 unit tests, no dependencies
node scripts/eval.mjs     # 26 labelled cases, prints metrics, fails under threshold
npm run serve             # static server on :8080 for the UI
```

Node 20 or newer. There is nothing to install: no dependencies, no build step.

## Results

From `node scripts/eval.mjs --write` (also in `reports/eval.md`):

| Metric | Result | Threshold |
| --- | --- | --- |
| Red-flag recall | 100% (11/11) | 100% |
| Red-flag false positives | 0 | 0 |
| Gate accuracy | 100% (26/26) | 95% |
| Claim accuracy | 100% (37/37) | 90% |

**Read those numbers honestly.** The 26 cases were written by the same person who wrote the rules, in the same style, so they measure regression, not real-world accuracy. Red-flag recall is the metric that matters and it is the one most likely to drop on real transcripts, where a danger sign arrives split across three turns in Tanglish. The next step is a set written by someone else, from real anonymised conversations, before this goes anywhere near a patient.

## Layout

```
index.html            the app (static, GitHub Pages)
assets/               styles and the UI wiring
src/normalize.mjs     Tanglish, numbers, sentences, per-term negation
src/clinical.mjs      what counts as a clinical term, concept expansion
src/lexicon.mjs       14 danger-sign rules, each with a named source
src/claims.mjs        note sentence -> claim with category and measures
src/audit.mjs         the audit: verdicts, missed flags, gate, score
data/cases/           26 labelled cases (transcript, note, expected)
scripts/eval.mjs      eval harness + thresholds
tests/                node:test unit tests
docs/                 one document per lifecycle stage, plus the evidence pack
```

## Limits

- Rules are lexical. A paraphrase with no shared clinical word ("patient is not herself today") is not caught.
- Severity comparison understands severe/moderate/mild only.
- English and Tamil/Tanglish only; the glossary is ~40 words, not a translator.
- Not a medical device, not clinical advice. The gate says "a human should read this", which is the only safe thing a tool like this can say.

MIT licensed.
