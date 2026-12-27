/**
 * What counts as a clinical term.
 *
 * Claim checking only scores the words that carry clinical meaning. Without
 * this filter, a sentence like "household contact with a child who had a cold"
 * gets marked unsupported because the note writer used different filler words
 * than the patient did, and the auditor cries wolf until nobody reads it.
 *
 * Numbers stay in scope: a duration or a dose is always checkable.
 */

import { RED_FLAGS } from './lexicon.mjs';
import { tokens } from './normalize.mjs';

const SYMPTOMS = [
  'pain', 'fever', 'cough', 'cold', 'vomit', 'diarrhoea', 'diarrhea', 'motion',
  'dizziness', 'giddiness', 'rash', 'swelling', 'breathless', 'breathlessness',
  'headache', 'weakness', 'bleeding', 'discharge', 'burning', 'itching', 'nausea',
  'appetite', 'sleep', 'weight', 'throat', 'chest', 'abdomen', 'abdominal',
  'urine', 'stool', 'seizure', 'fits', 'convulsion', 'confusion', 'confused',
  'drowsy', 'unconscious', 'sweating', 'palpitation', 'cramp', 'bloating',
  'constipation', 'jaundice', 'wound', 'injury', 'burn', 'sprain', 'fracture', 'swell',
  'ache', 'tired', 'tiredness', 'fatigue', 'mood', 'anxiety', 'stress', 'depressed',
  'depression', 'reaction', 'food', 'loose', 'shaking', 'episode', 'droop', 'slurred',
  'day', 'week', 'month', 'year', 'hour', 'times', 'feeding', 'feed',
];

const MEDICATION = [
  'tablet', 'medicine', 'syrup', 'injection', 'dose', 'mg', 'ml', 'paracetamol',
  'dolo', 'antibiotic', 'insulin', 'metformin', 'amlodipine', 'telmisartan',
  'pantoprazole', 'cetirizine', 'ors', 'salbutamol', 'steroid',
];

const VITALS = [
  'bp', 'pressure', 'temperature', 'pulse', 'spo2', 'saturation', 'sugar',
  'hba1c', 'systolic', 'diastolic', 'weight', 'kg',
];

const HISTORY = [
  'diabetic', 'hypertensive', 'asthma', 'surgery', 'operation', 'smoking',
  'smoker', 'alcohol', 'allergy', 'allergic', 'pregnant', 'pregnancy', 'antenatal',
  'gestation', 'known', 'history',
];

const BODY = [
  'head', 'face', 'eye', 'ear', 'nose', 'mouth', 'tongue', 'lip', 'throat',
  'neck', 'chest', 'arm', 'leg', 'knee', 'back', 'joint', 'hand', 'foot',
  'stomach', 'liver', 'kidney', 'heart', 'lung', 'lips', 'face',
];

/**
 * Concept expansion.
 *
 * Notes and conversations describe the same thing with different words: the
 * patient says "I cannot lift my right arm", the note says "weakness of the
 * right side". A bag of words misses that. These patterns add the canonical
 * concept when the sentence carries its everyday phrasing.
 */
const CONCEPTS = [
  { term: 'weakness', patterns: [/cannot lift/, /unable to lift/, /no power/, /weakness/] },
  { term: 'mood', patterns: [/feeling low/, /feel low/, /low mood/, /depress/, /crying/, /no interest/] },
  { term: 'feeding', patterns: [/feeding/, /eating/, /appetite/, /not eating/] },
  { term: 'breathless', patterns: [/breath/, /cannot breathe/, /gasping/] },
  { term: 'confused', patterns: [/confus/, /not making sense/, /disorient/, /drowsy/] },
  { term: 'bleeding', patterns: [/bleed/, /spotting/, /blood/] },
  { term: 'fever', patterns: [/fever/, /temperature/, /hot to touch/] },
];

function wordsFromFlagGroups() {
  const words = [];
  for (const flag of RED_FLAGS) {
    for (const group of flag.groups) {
      for (const term of group) words.push(...term.split(/\s+/));
    }
  }
  return words;
}

export const CLINICAL_TERMS = new Set([
  ...SYMPTOMS, ...MEDICATION, ...VITALS, ...HISTORY, ...BODY, ...wordsFromFlagGroups(),
].map((word) => word.toLowerCase()));

/** Tokens that carry clinical meaning, plus bare numbers. */
export function clinicalTokens(sentence) {
  const found = tokens(sentence).filter(
    (token) => CLINICAL_TERMS.has(token) || /^\d+(\.\d+)?$/.test(token),
  );
  const text = sentence.toLowerCase();
  for (const concept of CONCEPTS) {
    if (concept.patterns.some((pattern) => pattern.test(text)) && !found.includes(concept.term)) {
      found.push(concept.term);
    }
  }
  return found;
}
