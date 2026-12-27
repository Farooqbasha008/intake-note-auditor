#!/usr/bin/env node
/**
 * Eval harness.
 *
 * The auditor is a safety tool, so the number that matters most is not overall
 * accuracy: it is how many danger signs it lets through. This script runs every
 * labelled case, prints per-case results, and fails the build when red-flag
 * recall drops below 1.0, gate accuracy below 0.95, or claim accuracy below 0.90.
 *
 * Usage: node scripts/eval.mjs [--json] [--write]
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit } from '../src/audit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CASE_DIR = join(ROOT, 'data', 'cases');

export function loadCases() {
  return readdirSync(CASE_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .flatMap((file) => JSON.parse(readFileSync(join(CASE_DIR, file), 'utf8')));
}

function normalise(text) {
  return String(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

export function scoreCase(testCase) {
  const result = audit({
    transcript: testCase.transcript,
    note: testCase.note,
    caseId: testCase.id,
  });

  const claimResults = (testCase.expected.claims ?? []).map((expected) => {
    const found = result.claims.find((claim) =>
      normalise(claim.text).includes(normalise(expected.contains)),
    );
    return {
      contains: expected.contains,
      expected: expected.verdict,
      actual: found ? found.verdict : 'missing',
      pass: Boolean(found) && found.verdict === expected.verdict,
    };
  });

  const expectedFlags = new Set(testCase.expected.missed_red_flags ?? []);
  const actualFlags = new Set(result.missedRedFlags.map((flag) => flag.id));
  const missedFlagsCaught = [...expectedFlags].filter((id) => actualFlags.has(id));
  const falseFlags = [...actualFlags].filter((id) => !expectedFlags.has(id));

  return {
    id: testCase.id,
    title: testCase.title,
    gate: { expected: testCase.expected.gate, actual: result.gate, pass: result.gate === testCase.expected.gate },
    score: result.score,
    claims: claimResults,
    redFlags: {
      expected: [...expectedFlags],
      actual: [...actualFlags],
      caught: missedFlagsCaught,
      falsePositives: falseFlags,
      pass: expectedFlags.size === actualFlags.size && falseFlags.length === 0,
    },
  };
}

export function summarise(results) {
  const claimTotal = results.reduce((n, r) => n + r.claims.length, 0);
  const claimPass = results.reduce((n, r) => n + r.claims.filter((c) => c.pass).length, 0);
  const flagCases = results.filter((r) => r.redFlags.expected.length > 0);
  const flagCaught = flagCases.reduce((n, r) => n + r.redFlags.caught.length, 0);
  const flagExpected = flagCases.reduce((n, r) => n + r.redFlags.expected.length, 0);
  const falsePositives = results.reduce((n, r) => n + r.redFlags.falsePositives.length, 0);
  const gatePass = results.filter((r) => r.gate.pass).length;

  return {
    cases: results.length,
    claimAccuracy: claimTotal ? claimPass / claimTotal : 1,
    claimPass,
    claimTotal,
    redFlagRecall: flagExpected ? flagCaught / flagExpected : 1,
    redFlagCaught: flagCaught,
    redFlagExpected: flagExpected,
    redFlagFalsePositives: falsePositives,
    gateAccuracy: gatePass / results.length,
    gatePass,
  };
}

export const THRESHOLDS = {
  redFlagRecall: 1,
  gateAccuracy: 0.95,
  claimAccuracy: 0.9,
};

function toMarkdown(results, summary) {
  const pct = (value) => `${(value * 100).toFixed(1)}%`;
  const lines = [];
  lines.push('# Eval report');
  lines.push('');
  lines.push(`Cases: ${summary.cases}`);
  lines.push('');
  lines.push('| Metric | Result | Threshold |');
  lines.push('| --- | --- | --- |');
  lines.push(`| Red-flag recall | ${pct(summary.redFlagRecall)} (${summary.redFlagCaught}/${summary.redFlagExpected}) | 100% |`);
  lines.push(`| Red-flag false positives | ${summary.redFlagFalsePositives} | 0 |`);
  lines.push(`| Gate accuracy | ${pct(summary.gateAccuracy)} (${summary.gatePass}/${summary.cases}) | 95% |`);
  lines.push(`| Claim accuracy | ${pct(summary.claimAccuracy)} (${summary.claimPass}/${summary.claimTotal}) | 90% |`);
  lines.push('');
  lines.push('| Case | Gate | Claims | Red flags |');
  lines.push('| --- | --- | --- | --- |');
  for (const result of results) {
    const claimCell = result.claims.map((c) => `${c.pass ? 'ok' : 'FAIL'} ${c.expected}->${c.actual}`).join('<br>');
    const flagCell = result.redFlags.pass
      ? 'ok'
      : `expected [${result.redFlags.expected.join(', ')}] got [${result.redFlags.actual.join(', ')}]`;
    lines.push(`| ${result.id} ${result.title} | ${result.gate.pass ? 'ok' : `FAIL ${result.gate.expected}->${result.gate.actual}`} | ${claimCell || '-'} | ${flagCell} |`);
  }
  lines.push('');
  return lines.join('\n');
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const cases = loadCases();
  const results = cases.map(scoreCase);
  const summary = summarise(results);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ summary, results }, null, 2));
  } else {
    for (const result of results) {
      const claims = result.claims.map((c) => `${c.pass ? 'ok  ' : 'FAIL'} ${c.contains}: ${c.expected} -> ${c.actual}`);
      const flags = result.redFlags.pass ? 'ok' : `FAIL expected [${result.redFlags.expected}] got [${result.redFlags.actual}]`;
      console.log(`${result.gate.pass ? 'ok  ' : 'FAIL'} ${result.id} gate=${result.gate.actual} score=${result.score}`);
      for (const line of claims) console.log(`       ${line}`);
      console.log(`       flags: ${flags}`);
    }
    const pct = (v) => `${(v * 100).toFixed(1)}%`;
    console.log('');
    console.log(`cases             ${summary.cases}`);
    console.log(`claim accuracy    ${pct(summary.claimAccuracy)} (${summary.claimPass}/${summary.claimTotal})`);
    console.log(`red-flag recall   ${pct(summary.redFlagRecall)} (${summary.redFlagCaught}/${summary.redFlagExpected})`);
    console.log(`red-flag FP       ${summary.redFlagFalsePositives}`);
    console.log(`gate accuracy     ${pct(summary.gateAccuracy)} (${summary.gatePass}/${summary.cases})`);
  }

  if (process.argv.includes('--write')) {
    mkdirSync(join(ROOT, 'reports'), { recursive: true });
    writeFileSync(join(ROOT, 'reports', 'eval.md'), toMarkdown(results, summary));
    writeFileSync(join(ROOT, 'reports', 'eval.json'), JSON.stringify({ summary, results }, null, 2));
    console.log('\nwrote reports/eval.md and reports/eval.json');
  }

  const failures = [];
  if (summary.redFlagRecall < THRESHOLDS.redFlagRecall) failures.push(`red-flag recall ${summary.redFlagRecall}`);
  if (summary.redFlagFalsePositives > 0) failures.push(`red-flag false positives ${summary.redFlagFalsePositives}`);
  if (summary.gateAccuracy < THRESHOLDS.gateAccuracy) failures.push(`gate accuracy ${summary.gateAccuracy}`);
  if (summary.claimAccuracy < THRESHOLDS.claimAccuracy) failures.push(`claim accuracy ${summary.claimAccuracy}`);
  if (failures.length) {
    console.error(`\nthreshold not met: ${failures.join(', ')}`);
    process.exit(1);
  }
}
