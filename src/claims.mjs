/**
 * Turning an AI-written intake note into checkable claims.
 *
 * A note is prose; an audit needs units. Each sentence becomes one claim with a
 * category, its measures (durations, temperatures), its polarity, and the terms
 * that must be traceable to the transcript.
 */

import { extractMeasures, isNegated, splitSentences } from './normalize.mjs';
import { clinicalTokens } from './clinical.mjs';

const CATEGORY_KEYWORDS = {
  symptom: [
    'pain', 'fever', 'cough', 'cold', 'vomit', 'vomiting', 'diarrhoea', 'diarrhea',
    'loose motion', 'dizziness', 'giddiness', 'rash', 'swelling', 'breathless',
    'breathlessness', 'headache', 'weakness', 'bleeding', 'discharge', 'burning',
    'itching', 'nausea', 'appetite', 'sleep', 'weight loss', 'sore throat',
    'abdominal', 'abdomen', 'chest', 'urine', 'stool', 'itching',
  ],
  duration: ['for', 'since', 'days', 'weeks', 'months', 'hours', 'ago'],
  medication: [
    'tablet', 'tablets', 'medicine', 'medicines', 'syrup', 'injection', 'dose',
    'mg', 'ml', 'paracetamol', 'dolo', 'antibiotic', 'insulin', 'metformin',
    'amlodipine', 'telmisartan', 'pantoprazole', 'cetirizine',
  ],
  allergy: ['allergy', 'allergic', 'reaction', 'intolerance'],
  vitals: [
    'bp', 'blood pressure', 'temperature', 'pulse', 'spo2', 'saturation',
    'weight', 'sugar', 'hba1c', 'systolic', 'diastolic',
  ],
  history: [
    'history of', 'known case', 'known diabetic', 'known hypertensive',
    'diabetic', 'hypertensive', 'previous', 'past history', 'surgery',
    'operation', 'family history', 'smoker', 'alcohol',
  ],
  plan: [
    'advise', 'advised', 'review', 'refer', 'referred', 'admit', 'admitted',
    'prescribe', 'prescribed', 'start', 'started', 'follow up', 'come back',
    'test', 'tests', 'scan', 'x-ray', 'ecg', 'cbc', 'admit to', 'shift to',
  ],
};

function classify(sentence) {
  const text = sentence.toLowerCase();
  const scores = {};
  for (const [category, words] of Object.entries(CATEGORY_KEYWORDS)) {
    scores[category] = words.reduce((sum, word) => (text.includes(word) ? sum + 1 : sum), 0);
  }
  let best = 'general';
  let bestScore = 0;
  for (const [category, score] of Object.entries(scores)) {
    if (score > bestScore) {
      best = category;
      bestScore = score;
    }
  }
  // A plan sentence with clinical content is still a plan: the advice itself is
  // not something the transcript can support, only the problem behind it can.
  if (scores.plan > 0 && scores.symptom === 0) return 'plan';
  return best;
}

export function extractClaims(note) {
  return splitSentences(note).map((text, index) => {
    const terms = clinicalTokens(text);
    const category = classify(text);
    return {
      id: `c${index + 1}`,
      text,
      category: category === 'plan' ? 'plan' : terms.length ? category : 'narrative',
      negated: isNegated(text),
      measures: extractMeasures(text),
      terms,
    };
  });
}
