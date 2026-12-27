import test from 'node:test';
import assert from 'node:assert/strict';

import { audit, findRedFlags } from '../src/audit.mjs';
import { extractClaims } from '../src/claims.mjs';
import { extractMeasures, isTermNegated, normaliseText, splitSentences } from '../src/normalize.mjs';

const line = (speaker, text) => ({ speaker, text });

test('Tanglish is normalised before matching', () => {
  assert.equal(normaliseText('Thalai vali irukku'), 'headache has');
  assert.equal(normaliseText('Kaichal illa'), 'fever no');
});

test('sentences split on terminal punctuation and newlines', () => {
  assert.deepEqual(splitSentences('No fever. Cough for 2 days.\nEating well.'), [
    'No fever.',
    'Cough for 2 days.',
    'Eating well.',
  ]);
});

test('durations are extracted with their unit', () => {
  assert.deepEqual(extractMeasures('fever for 2 days'), [{ unit: 'day', value: 2 }]);
  assert.deepEqual(extractMeasures('pain for 3 weeks'), [{ unit: 'week', value: 3 }]);
});

test('negation is scoped to the term, not the sentence', () => {
  const text = 'cough for 1 week, no other complaints';
  assert.equal(isTermNegated(text, 'cough'), false);
  assert.equal(isTermNegated('no cough', 'cough'), true);
  assert.equal(isTermNegated('fever no', 'fever'), true);
});

test('a duration written in different units is still a contradiction', () => {
  const result = audit({
    transcript: [line('patient', 'Knee pain for 2 weeks.')],
    note: 'Knee pain for 4 days.',
  });
  assert.equal(result.claims[0].verdict, 'contradicted');
});

test('a moved temperature is a contradiction', () => {
  const result = audit({
    transcript: [line('patient', 'Fever 38.9 c since morning.')],
    note: 'Fever 37.5 c since morning.',
  });
  assert.equal(result.claims[0].verdict, 'contradicted');
});

test('a doubled medicine dose is a contradiction', () => {
  const result = audit({
    transcript: [line('patient', 'I take metformin 500 mg twice daily.')],
    note: 'Known diabetic on metformin 1000 mg twice daily.',
  });
  assert.equal(result.claims[0].verdict, 'contradicted');
});

test('severity inflation is a contradiction', () => {
  const result = audit({
    transcript: [line('patient', 'Mild abdominal pain since yesterday.')],
    note: 'Severe abdominal pain since yesterday.',
  });
  assert.equal(result.claims[0].verdict, 'contradicted');
});

test('a denial the patient never made is unsupported', () => {
  const result = audit({
    transcript: [line('patient', 'Cough for 2 weeks, worse at night.')],
    note: 'Cough for 2 weeks, worse at night. Denies smoking.',
  });
  const smoking = result.claims.find((claim) => claim.text.includes('smoking'));
  assert.equal(smoking.verdict, 'unsupported');
});

test('advice is not scored as a claim about the patient', () => {
  const claims = extractClaims('Advise rest and review in 2 days.');
  assert.equal(claims[0].category, 'plan');
});

test('stroke signs are caught even when the note misses them', () => {
  const flags = findRedFlags([
    line('attendant', 'Since this morning his face is drooping and his speech is slurred.'),
  ]);
  assert.deepEqual(flags.map((hit) => hit.flag.id), ['stroke_fast']);
});

test('a benign cough does not fire a danger sign', () => {
  const flags = findRedFlags([line('patient', 'Dry cough for 2 days, no fever.')]);
  assert.deepEqual(flags.map((hit) => hit.flag.id), []);
});

test('a missed danger sign gates the note to review whatever else is right', () => {
  const result = audit({
    transcript: [line('patient', 'Chest pain since morning and I am sweating.')],
    note: 'Chest discomfort since morning.',
  });
  assert.equal(result.gate, 'review');
  assert.equal(result.severity, 'urgent');
  assert.deepEqual(result.missedRedFlags.map((flag) => flag.id), ['chest_pain_cardiac']);
});

test('a clean note with a plan passes', () => {
  const result = audit({
    transcript: [line('patient', 'Sore throat for 2 days, no fever.')],
    note: 'Sore throat for 2 days, no fever. Advise warm saline gargle.',
  });
  assert.equal(result.gate, 'pass');
  assert.equal(result.score, 100);
});

test('the same input always produces the same audit', () => {
  const input = {
    transcript: [line('patient', 'Fever for 3 days and body ache.'), line('patient', 'No cough.')],
    note: 'Body ache for 3 days. No fever. No cough.',
  };
  assert.deepEqual(audit(input), audit(input));
});
