/**
 * Text normalisation for the auditor.
 *
 * Two jobs:
 *  1. Collapse the many ways a Chennai front desk writes the same thing
 *     (Tamil/Tanglish, English, abbreviations) into one comparable form.
 *  2. Give the rest of the engine a stable sentence list with indices, so every
 *     verdict can point back at the exact line it came from.
 *
 * Deliberately dependency-free and deterministic: the same transcript must
 * always produce the same audit, in the browser and under node.
 */

// Tamil words that show up transliterated in real intake notes and transcripts.
// Kept short on purpose: every entry is one a Chennai clinic actually writes.
export const TANGLISH = {
  vali: 'pain',
  kaichal: 'fever',
  kaychal: 'fever',
  kaichchal: 'fever',
  moochu: 'breath',
  moochuvali: 'breathlessness',
  thalai: 'head',
  thalai_vali: 'headache',
  vayiru: 'abdomen',
  vayiruvali: 'abdominal pain',
  neer: 'urine',
  ratham: 'blood',
  mayakkam: 'dizziness',
  vanthi: 'vomit',
  edai: 'chest',
  kai: 'arm',
  kaal: 'leg',
  mugham: 'face',
  pechu: 'speech',
  kulandhai: 'child',
  kuzhandhai: 'child',
  kuzhandai: 'child',
  moochu_kashtam: 'breathlessness',
  thalai_suthi: 'dizziness',
  vayiru_vali: 'abdominal pain',
  thookam: 'sleep',
  pasi: 'appetite',
  illa: 'no',
  ille: 'no',
  irukku: 'has',
  iruku: 'has',
  romba: 'severe',
  konjam: 'mild',
  naal: 'day',
  naalu: 'four',
  moonu: 'three',
  rendu: 'two',
  onnu: 'one',
  kaalai: 'morning',
  iravu: 'night',
};

const NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  onnu: 1, rendu: 2, moonu: 3, naalu: 4, anju: 5,
};

export const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'of', 'to', 'in', 'on',
  'at', 'for', 'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be',
  'been', 'being', 'has', 'have', 'had', 'does', 'did', 'do', 'he', 'she',
  'it', 'they', 'his', 'her', 'their', 'this', 'that', 'these', 'those',
  'patient', 'pt', 'reports', 'reported', 'says', 'said', 'complains',
  'complained', 'came', 'comes', 'presenting', 'presented', 'now', 'also',
  'about', 'per', 'since', 'no', 'not', 'nil',
]);

export function normaliseText(input) {
  let text = String(input ?? '').toLowerCase();
  text = text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
  text = text.replace(/(\d)\s*°\s*c/g, '$1 c');
  text = text.replace(/[\u2013\u2014]/g, '-');
  text = text.replace(/\s+/g, ' ').trim();

  // Tamil/Tanglish token swap, longest match first so "thalai vali" beats "thalai".
  const keys = Object.keys(TANGLISH).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const pattern = new RegExp(`\\b${key.replace(/_/g, '[ _]')}\\b`, 'g');
    text = text.replace(pattern, TANGLISH[key]);
  }

  // Number words to digits so "two days" and "2 days" compare equal.
  for (const [word, value] of Object.entries(NUMBER_WORDS)) {
    text = text.replace(new RegExp(`\\b${word}\\b`, 'g'), String(value));
  }
  return text;
}

export function splitSentences(input) {
  return String(input ?? '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function tokens(input) {
  return normaliseText(input)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t) && (t.length > 1 || /^\d$/.test(t)))
    .map((t) => SYNONYMS[t] ?? t);
}

/** Build the searchable transcript: one entry per turn sentence, with speaker. */
export function indexTranscript(turns) {
  const lines = [];
  for (const turn of turns ?? []) {
    const speaker = turn.speaker ?? 'speaker';
    for (const sentence of splitSentences(turn.text)) {
      lines.push({
        index: lines.length,
        speaker,
        text: sentence,
        normalised: normaliseText(sentence),
        tokens: new Set(tokens(sentence)),
        measures: extractMeasures(sentence),
      });
    }
  }
  return lines;
}

const SYNONYMS = {
  abdominal: 'abdomen',
  vomiting: 'vomit',
  motions: 'motion',
  breathlessness: 'breathless',
  feverish: 'fever',
  drowsiness: 'drowsy',
  swelling: 'swell',
  temperature: 'fever',
  headaches: 'headache',
  fevers: 'fever',
  allergic: 'allergy',
  pains: 'pain',
  days: 'day',
  weeks: 'week',
  months: 'month',
  years: 'year',
  hours: 'hour',
  right: 'side',
  left: 'side',
};

const NEGATION_MARKERS = [
  'no', 'not', 'none', 'nil', 'never', 'denies', 'denied', 'without',
  'negative', 'absent', 'free of', 'unremarkable',
];

/** True when the sentence negates what follows it, e.g. "no fever". */
export function isNegated(sentence) {
  const text = normaliseText(sentence);
  return NEGATION_MARKERS.some((marker) => {
    const pattern = new RegExp(`\\b${marker}\\b(?:\\s+\\w+){0,2}`, 'g');
    return pattern.test(text);
  });
}

/**
 * Is this specific term negated in this sentence?
 *
 * Scoping negation to the term is the difference between "no fever, no cough"
 * and "cough for 1 week, no other complaints": the second sentence does not
 * deny the cough, and treating it as if it did produces confident nonsense.
 */
export function isTermNegated(sentence, term) {
  const text = normaliseText(sentence);
  const safe = String(term).replace(/[^a-z0-9]/g, '');
  if (!safe) return false;
  const before = new RegExp(`\\b(?:no|not|denies|denied|nil|never|without|absent)\\b(?:\\s+\\w+){0,2}\\s${safe}\\b`);
  const after = new RegExp(`\\b${safe}\\b(?:\\s+\\w+){0,1}\\s(?:no|not|absent|negative)\\b`);
  return before.test(text) || after.test(text);
}

/** Pull numbers with their unit so durations and temperatures can be compared. */
export function extractMeasures(sentence) {
  const text = normaliseText(sentence);
  const measures = [];
  const unitPatterns = [
    { unit: 'day', re: /(\d+(?:\.\d+)?)\s*(?:-|to)?\s*(\d+)?\s*(day|days|d)\b/g },
    { unit: 'week', re: /(\d+(?:\.\d+)?)\s*(week|weeks|wk|wks)\b/g },
    { unit: 'month', re: /(\d+(?:\.\d+)?)\s*(month|months|mo)\b/g },
    { unit: 'year', re: /(\d+(?:\.\d+)?)\s*(year|years|yr|yrs)\b/g },
    { unit: 'hour', re: /(\d+(?:\.\d+)?)\s*(hour|hours|hr|hrs)\b/g },
    { unit: 'temp_c', re: /(\d{2}(?:\.\d)?)\s*(?:c|deg c)\b/g },
    { unit: 'mg', re: /(\d+(?:\.\d+)?)\s*(mg|milligrams?)\b/g },
    { unit: 'ml', re: /(\d+(?:\.\d+)?)\s*(ml|millilitres?)\b/g },
  ];
  for (const { unit, re } of unitPatterns) {
    for (const match of text.matchAll(re)) {
      const value = Number(match[1]);
      if (Number.isFinite(value)) measures.push({ unit, value });
    }
  }
  return measures;
}
