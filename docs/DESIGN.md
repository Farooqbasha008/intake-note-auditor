# Stage 3 — Design

## The decision that shapes everything

**Rules, not a second model.**

An LLM asked "does this note match this transcript?" will answer fluently and wrongly, in the same direction as the model that wrote the note, and it cannot be cross-examined. A clinician who disagrees with a rule can read it, change it, and re-run the eval. That property is worth more than the recall it costs.

Consequence: the tool catches what lexical rules can catch — polarity, numbers, severity, missing danger signs — and misses paraphrase with no shared vocabulary. That limit is stated in the README instead of hidden.

## Data flow

```
transcript ──► indexTranscript ──► lines[] (speaker, text, normalised, tokens, clinical, measures)
                                         │
                                         ├──► findRedFlags ──► hits[]
                                         │                        │
note ──► extractClaims ──► claims[]      │                        ├─ note mentions? → captured
             │                            │                        └─ note silent?  → missed (gates)
             └──► bestEvidence ◄──────────┘
                     │
                     ├─ no match        → unsupported
                     ├─ polarity clash  → contradicted
                     ├─ severity clash  → contradicted
                     ├─ number clash    → contradicted
                     └─ otherwise       → supported
```

Plan sentences are `unchecked`: "advise review in 2 days" is advice, and the transcript cannot confirm or deny advice. Pretending otherwise would put noise in the one number a doctor looks at.

## Module boundaries

| Module | Owns | Must not |
| --- | --- | --- |
| `normalize.mjs` | text → comparable form | know about verdicts |
| `clinical.mjs` | which words count, concept expansion | know about the DOM or the note structure |
| `lexicon.mjs` | danger-sign rules and their sources | contain matching logic |
| `claims.mjs` | note sentence → claim | decide verdicts |
| `audit.mjs` | verdicts, gate, score | do I/O, formatting or DOM |
| `assets/app.js` | rendering | contain clinical logic |
| `scripts/eval.mjs` | measurement and thresholds | import the UI |

## Key design calls, with the alternative that lost

**Per-term negation instead of sentence negation.**
Sentence-level negation turned "cough for 1 week, no other complaints" into a denial of the cough. Per-term scoping costs one regex and removes a whole class of false contradictions.

**Concept expansion instead of embeddings.**
"cannot lift his right arm" and "weakness of the right side" share no token. A seven-entry pattern table (`cannot lift` → weakness) covers the paraphrases that actually appear in intake without dragging in a model. The alternative, a sentence-embedding model, would need a 20 MB download and would still be unexplainable.

**Gate on any defect, not on a score threshold.**
A score lets a bad note with a high number pass. The gate is a boolean over three facts: any missed flag, any contradiction, any unsupported claim. The score exists only for sorting.

**Danger signs as `groups`, all of which must match.**
`chest pain` alone is a complaint; `chest pain` + `sweating` is a rule. Requiring every group is what keeps false positives at zero on the case set, and the failure mode of a too-narrow rule (a miss) is caught by the eval instead of by a patient.

**Tie-break evidence by polarity agreement.**
Among lines with equal term overlap, prefer the one that agrees on negation. Without it, "Any cough?" outranks "No cough." and a correct note is marked contradicted by a question.

## The score

```
100 − 25 per missed urgent flag − 15 per missed high flag
    − 15 per contradicted claim − 5 per unsupported claim     (floor 0)
```

Deliberately crude. It is a sort key for a queue, not a probability, and the README says so.

## UI

Two columns: inputs left, verdict right. Verdict first, then danger signs, then claims with their evidence quoted in monospace. Every claim shows the line it came from, because the argument is the product. Mobile stacks to one column; the verdict stays above the fold.

## What would change with more time

1. A second case set written by someone else, from anonymised real conversations — the current set is authored by the same hand as the rules.
2. Turn-aware evidence: today a claim cites a line; it should cite the exchange.
3. Rule confidence tiers, so a "possible" danger sign gates to review without being called urgent.
