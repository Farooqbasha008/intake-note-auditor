# Stage 6 — Review

Bugs found while building, in the order they were found, with what each one taught. All seven were found by running the eval and reading the failures, not by re-reading the code.

## 1. Trailing punctuation made half the claims invisible

`tokens("No fever.")` returned `["fever."]`, which is not `"fever"`, so no claim matched and every such sentence came back `unchecked`.

**Cause:** the tokeniser stripped everything except letters, digits, space and `.` — keeping the full stop.
**Fix:** strip all non-alphanumerics, and keep single-digit tokens (`"3"` was being dropped by a `length > 1` filter, which silently removed every one-digit duration).
**Lesson:** a normaliser bug looks like a clinical-logic bug. Two of the remaining failures disappeared the moment this was fixed.

## 2. Sentence-level negation inverted correct notes

"Cough for 1 week, no other complaints" was read as a denial of the cough, so a correct note was marked `contradicted`. Same for "loose motion 6 times today and no urine since morning".

**Cause:** negation was a property of the sentence, not of the term.
**Fix:** `isTermNegated(sentence, term)` — the negation must sit within two words before the term, or immediately after it (for `fever no`, the Tanglish word order after normalisation).
**Lesson:** the most confident wrong answers came from a rule that was right 80% of the time.

## 3. A question outranked its answer

Evidence selection took the highest term overlap. In `Any cough?` / `No cough.` both score 1.0, and the first line won, so a note that correctly recorded the denial was marked contradicted by the question that produced it.

**Fix:** tie-break by polarity agreement between the claim and the candidate line.
**Lesson:** tie-breaks are where a scoring function quietly becomes wrong.

## 4. A danger-sign rule was too wide

`uncontrolled_bleeding` accepted `bleeding` + `since morning`, so a pregnancy case fired two rules instead of one and the eval reported a false positive.

**Fix:** the second group is now `not stopping | continuous | soaking | heavy` — qualifiers that mean uncontrolled, not just timing.
**Lesson:** rules written from memory are wider than the guidance they claim to follow.

## 5. Durations in different units compared as equal

"Knee pain for 4 days" against "for 2 weeks" passed as supported, because the comparison only ran within a unit.

**Fix:** durations normalise to days before comparison (hour 1/24, day 1, week 7, month 30, year 365).
**Lesson:** any measure with more than one unit needs one canonical unit, not a per-unit loop.

## 6. Severity inflation was invisible

"Mild abdominal pain" became "severe abdominal pain" and nothing objected.

**Fix:** severe/moderate/mild are compared between the claim and its evidence line, and a mismatch is a contradiction.
**Lesson:** the cheapest clinical claim to fabricate is a severity adjective.

## 7. A case was mislabelled, not the engine

Case c02 put "Headache for 5 days, no vomiting" in one sentence, so the correct verdict for the sentence (contradicted, because of the duration) did not match the expectation for the fragment "no vomiting".

**Fix:** the case was rewritten as two sentences — a test bug, fixed in the case, not in the engine.
**Lesson:** when a case fails, decide first whether the expectation or the engine is wrong, and never change the expectation to make the engine green.

## What is still weak

- **Paraphrase without shared vocabulary** is not caught. "Patient is not herself today" against a transcript about confusion is a miss. A concept table covers the paraphrases that appear in the 26 cases; it will not cover the ones that appear in a real clinic.
- **Evidence is a line, not an exchange.** A claim about a denial often reads better against the question and the answer together.
- **The case set is self-authored.** 100% on it means the rules and the cases agree, not that the tool works.
- **The glossary is 40 words.** It covers what a Chennai front desk actually types in the cases here; it is not a translator.
