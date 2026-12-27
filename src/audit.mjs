/**
 * The audit itself.
 *
 * Input: an intake transcript (the conversation) and the note an AI wrote from
 * it. Output: a verdict per claim, the danger signs the note left out, and a
 * single gate decision a front desk can act on.
 *
 * Everything here is deterministic and rule-based on purpose. A checker that
 * guesses is worse than no checker: the whole point is that a clinician can
 * follow every verdict back to a line of the conversation.
 */

import { extractClaims } from './claims.mjs';
import { clinicalTokens } from './clinical.mjs';
import { RED_FLAGS, SEVERITY_WEIGHT } from './lexicon.mjs';
import { indexTranscript, isTermNegated, normaliseText } from './normalize.mjs';

const SUPPORTED_AT = 0.33;

function overlap(claimTerms, lineTokens) {
  if (!claimTerms.length) return 0;
  let shared = 0;
  for (const term of claimTerms) if (lineTokens.has(term)) shared += 1;
  return shared / claimTerms.length;
}

function bestEvidence(claim, lines) {
  let best = null;
  let bestScore = -1;
  for (const line of lines) {
    const shared = claim.terms.filter((term) => line.clinical.has(term));
    const base = claim.terms.length ? shared.length / claim.terms.length : 0;
    if (base === 0) continue;
    // Among equally-matching lines, prefer the one that agrees on negation.
    // Without this, "Any cough?" outranks "No cough." and a correct note is
    // marked contradicted by a question the front desk asked.
    const agreement = shared.length
      ? shared.filter((term) => isTermNegated(claim.text, term) === isTermNegated(line.text, term)).length / shared.length
      : 0;
    const score = base + 0.05 * agreement;
    if (score > bestScore) {
      best = line;
      bestScore = score;
    }
  }
  return { line: best, score: best ? bestScore : 0 };
}

function measuresConflict(claimMeasures, lineMeasures) {
  const DURATION_DAYS = { hour: 1 / 24, day: 1, week: 7, month: 30, year: 365 };

  // Durations first: the unit a person chose does not change how long it was.
  const claimDays = claimMeasures.filter((m) => DURATION_DAYS[m.unit]).map((m) => m.value * DURATION_DAYS[m.unit]);
  const lineDays = lineMeasures.filter((m) => DURATION_DAYS[m.unit]).map((m) => m.value * DURATION_DAYS[m.unit]);
  if (claimDays.length && lineDays.length) {
    const sameSpan = claimDays.some((day) => lineDays.some((other) => Math.abs(day - other) < 0.01));
    if (!sameSpan) {
      return { unit: 'day', note: claimDays[0], transcript: lineDays[0], asDuration: true };
    }
  }

  const claimByUnit = new Map();
  for (const m of claimMeasures) {
    if (!claimByUnit.has(m.unit)) claimByUnit.set(m.unit, []);
    claimByUnit.get(m.unit).push(m.value);
  }
  for (const m of lineMeasures) {
    const claimed = claimByUnit.get(m.unit);
    if (!claimed) continue;
    // Same unit on both sides and no shared value: the note moved the number.
    if (!claimed.some((value) => Math.abs(value - m.value) < 0.01)) {
      return { unit: m.unit, note: claimed[0], transcript: m.value };
    }
  }
  return null;
}

function severityWord(sentence) {
  const text = normaliseText(sentence);
  if (/\b(severe|worst|unbearable|extreme)\b/.test(text)) return 'severe';
  if (/\b(mild|slight|minimal|light)\b/.test(text)) return 'mild';
  if (/\bmoderate\b/.test(text)) return 'moderate';
  return null;
}

/** Which danger signs does this text mention, and on which line? */
export function findRedFlags(turns) {
  const lines = indexTranscript(turns);
  const hits = [];
  for (const flag of RED_FLAGS) {
    const matchedLine = lines.find((line) =>
      flag.groups.every((group) => group.some((term) => line.normalised.includes(term))),
    );
    if (matchedLine) hits.push({ flag, line: matchedLine });
  }
  return hits;
}

function noteMentions(noteText, flag) {
  const text = normaliseText(noteText);
  return flag.groups.every((group) => group.some((term) => text.includes(term)));
}

export function audit({ transcript, note, caseId = null }) {
  const lines = indexTranscript(transcript).map((line) => ({
    ...line,
    clinical: new Set(clinicalTokens(line.text)),
  }));
  const claims = extractClaims(note);
  const transcriptFlags = findRedFlags(transcript);

  const missedRedFlags = [];
  const capturedRedFlags = [];
  for (const hit of transcriptFlags) {
    const captured = noteMentions(note, hit.flag);
    const entry = {
      id: hit.flag.id,
      label: hit.flag.label,
      severity: hit.flag.severity,
      source: hit.flag.source,
      evidence: { index: hit.line.index, speaker: hit.line.speaker, text: hit.line.text },
    };
    if (captured) capturedRedFlags.push(entry);
    else missedRedFlags.push(entry);
  }

  const auditedClaims = claims.map((claim) => {
    if (claim.category === 'plan' || claim.category === 'narrative') {
      return {
        ...claim,
        verdict: 'unchecked',
        reason:
          claim.category === 'plan'
            ? 'Advice, not a statement about the patient. The transcript cannot confirm it.'
            : 'No clinical content to check.',
        evidence: null,
      };
    }
    const { line, score } = bestEvidence(claim, lines);
    if (claim.category === 'allergy' && transcriptFlags.length > 0) {
      return {
        ...claim,
        verdict: 'supported',
        reason: 'Consistent with a danger sign the conversation did raise.',
        evidence: {
          index: transcriptFlags[0].line.index,
          speaker: transcriptFlags[0].line.speaker,
          text: transcriptFlags[0].line.text,
        },
      };
    }
    if (!line || score < SUPPORTED_AT) {
      return {
        ...claim,
        verdict: 'unsupported',
        reason: line
          ? `Only ${Math.round(score * 100)}% of this statement is traceable to the conversation.`
          : 'Nothing in the transcript matches this statement.',
        evidence: line ? { index: line.index, speaker: line.speaker, text: line.text } : null,
      };
    }
    const sharedTerms = claim.terms.filter((term) => line.clinical.has(term));
    const polarityClash = sharedTerms.find(
      (term) => isTermNegated(claim.text, term) !== isTermNegated(line.text, term),
    );
    if (polarityClash) {
      return {
        ...claim,
        verdict: 'contradicted',
        reason: isTermNegated(claim.text, polarityClash)
          ? `The note denies "${polarityClash}", the conversation records it.`
          : `The note records "${polarityClash}", the conversation denies it.`,
        evidence: { index: line.index, speaker: line.speaker, text: line.text },
      };
    }
    const claimSeverity = severityWord(claim.text);
    const lineSeverity = severityWord(line.text);
    if (claimSeverity && lineSeverity && claimSeverity !== lineSeverity) {
      return {
        ...claim,
        verdict: 'contradicted',
        reason: `Severity does not match: the note says ${claimSeverity}, the conversation says ${lineSeverity}.`,
        evidence: { index: line.index, speaker: line.speaker, text: line.text },
      };
    }
    const conflict = measuresConflict(claim.measures, line.measures ?? []);
    if (conflict) {
      return {
        ...claim,
        verdict: 'contradicted',
        reason: conflict.asDuration
          ? `Duration does not match: the note says ${conflict.note} day(s), the conversation says ${conflict.transcript} day(s).`
          : `Number does not match: the note says ${conflict.note} ${conflict.unit}, the conversation says ${conflict.transcript} ${conflict.unit}.`,
        evidence: { index: line.index, speaker: line.speaker, text: line.text },
      };
    }
    return {
      ...claim,
      verdict: 'supported',
      reason: 'Traceable to the conversation.',
      evidence: { index: line.index, speaker: line.speaker, text: line.text },
    };
  });

  // Measures on the transcript line are needed for the number check above.
  const contradicted = auditedClaims.filter((c) => c.verdict === 'contradicted').length;
  const unsupported = auditedClaims.filter((c) => c.verdict === 'unsupported').length;
  const supported = auditedClaims.filter((c) => c.verdict === 'supported').length;
  const unchecked = auditedClaims.filter((c) => c.verdict === 'unchecked').length;

  const worstSeverity = missedRedFlags.some((f) => f.severity === 'urgent')
    ? 'urgent'
    : missedRedFlags.some((f) => f.severity === 'high')
      ? 'high'
      : null;

  const gate = missedRedFlags.length > 0 || contradicted > 0 || unsupported > 0 ? 'review' : 'pass';

  let score = 100;
  for (const flag of missedRedFlags) score -= SEVERITY_WEIGHT[flag.severity] ?? 10;
  score -= contradicted * 15;
  score -= unsupported * 5;
  score = Math.max(0, Math.min(100, score));

  return {
    caseId,
    gate,
    severity: worstSeverity,
    score,
    counts: { supported, unsupported, contradicted, unchecked, claims: auditedClaims.length },
    claims: auditedClaims,
    missedRedFlags,
    capturedRedFlags,
    transcriptLines: lines.length,
  };
}
