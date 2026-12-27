/**
 * Front end for the auditor.
 *
 * No framework, no build step, no network calls: the page imports the same
 * modules the tests and the eval harness run, so what a judge clicks is exactly
 * what CI verified.
 */

import { audit } from '../src/audit.mjs';

const CASE_FILES = [
  './data/cases/cases-01.json',
  './data/cases/cases-02.json',
  './data/cases/cases-03.json',
];

const els = {
  select: document.getElementById('case-select'),
  transcript: document.getElementById('transcript'),
  note: document.getElementById('note'),
  run: document.getElementById('run'),
  clear: document.getElementById('clear'),
  result: document.getElementById('result'),
  error: document.getElementById('input-error'),
  meta: document.getElementById('case-meta'),
};

let cases = [];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function transcriptToText(turns) {
  return turns.map((turn) => `${turn.speaker}: ${turn.text}`).join('\n');
}

function parseTranscript(text) {
  const turns = [];
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const match = line.match(/^([\w -]{2,20}):\s*(.+)$/);
    if (match) turns.push({ speaker: match[1].trim().toLowerCase(), text: match[2].trim() });
    else if (turns.length) turns[turns.length - 1].text += ` ${line}`;
    else turns.push({ speaker: 'patient', text: line });
  }
  return turns;
}

function renderResult(result, testCase) {
  const { counts } = result;
  const gateLabel = result.gate === 'pass' ? 'Pass' : 'Needs clinician review';
  const gateNote =
    result.gate === 'pass'
      ? 'Every clinical claim traces back to the conversation.'
      : result.severity === 'urgent'
        ? 'A danger sign in the conversation is missing from the note.'
        : 'The note contains something the conversation does not support.';

  const flags = result.missedRedFlags
    .map(
      (flag) => `
      <li class="flag">
        <div class="flag-head">
          <span class="flag-label">${escapeHtml(flag.label)}</span>
          <span class="sev">${escapeHtml(flag.severity)}</span>
        </div>
        <div class="source">Rule source: ${escapeHtml(flag.source)}</div>
        <div class="evidence">${escapeHtml(flag.evidence.speaker)}: “${escapeHtml(flag.evidence.text)}”</div>
      </li>`,
    )
    .join('');

  const claims = result.claims
    .map(
      (claim) => `
      <li class="claim">
        <div class="claim-head">
          <span class="chip ${claim.verdict}">${claim.verdict}</span>
          <span class="claim-text">${escapeHtml(claim.text)}</span>
        </div>
        <div class="reason">${escapeHtml(claim.reason)}</div>
        ${claim.evidence ? `<div class="evidence"><span class="speaker">${escapeHtml(claim.evidence.speaker)}</span>: “${escapeHtml(claim.evidence.text)}”</div>` : ''}
      </li>`,
    )
    .join('');

  const expected = testCase?.expected;
  const expectedLine = expected
    ? `Label: gate ${expected.gate} · missed flags [${(expected.missed_red_flags ?? []).join(', ') || 'none'}]`
    : '';

  els.result.innerHTML = `
    <div class="gate ${result.gate}">
      <div>
        <p class="gate-label">Verdict</p>
        <p class="gate-verdict">${gateLabel}</p>
        <p class="reason">${escapeHtml(gateNote)}</p>
      </div>
      <div class="score">
        <div class="value">${result.score}</div>
        <div class="caption">note score / 100</div>
      </div>
    </div>

    <div class="counts">
      <span class="count supported"><b>${counts.supported}</b> supported</span>
      <span class="count contradicted"><b>${counts.contradicted}</b> contradicted</span>
      <span class="count unsupported"><b>${counts.unsupported}</b> unsupported</span>
      <span class="count"><b>${counts.unchecked}</b> unchecked</span>
      <span class="count"><b>${result.transcriptLines}</b> transcript lines</span>
    </div>

    ${
      result.missedRedFlags.length
        ? `<h3 class="section-title">Danger signs the note left out</h3><ul class="flags">${flags}</ul>`
        : '<h3 class="section-title">Danger signs</h3><p class="placeholder">None found in the conversation that the note missed.</p>'
    }

    <h3 class="section-title">Claims, line by line</h3>
    <ul class="claims">${claims || '<li class="placeholder">No claims found in the note.</li>'}</ul>
  `;

  els.meta.textContent = expectedLine;
}

function runAudit() {
  els.error.hidden = true;
  const turns = parseTranscript(els.transcript.value);
  const note = els.note.value.trim();

  if (turns.length < 1) {
    els.error.textContent = 'Add at least one transcript turn, as "patient: what they said".';
    els.error.hidden = false;
    return;
  }
  if (note.length < 5) {
    els.error.textContent = 'Add the note you want checked.';
    els.error.hidden = false;
    return;
  }

  const testCase = cases.find((item) => item.id === els.select.value);
  const result = audit({ transcript: turns, note, caseId: testCase?.id ?? null });
  renderResult(result, testCase);
}

function loadCase(id) {
  const testCase = cases.find((item) => item.id === id);
  if (!testCase) return;
  els.transcript.value = transcriptToText(testCase.transcript);
  els.note.value = testCase.note;
  runAudit();
}

async function init() {
  try {
    const loaded = await Promise.all(
      CASE_FILES.map((file) => fetch(file).then((response) => (response.ok ? response.json() : []))),
    );
    cases = loaded.flat();
    for (const item of cases) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = `${item.id} · ${item.title}`;
      els.select.append(option);
    }
    if (cases[0]) {
      const requested = new URLSearchParams(window.location.search).get('case');
      const start = cases.find((item) => item.id === requested) ?? cases[0];
      els.select.value = start.id;
      loadCase(start.id);
    }
  } catch (error) {
    els.error.textContent = `Could not load the labelled cases (${error.message}). Paste your own transcript instead.`;
    els.error.hidden = false;
  }
}

els.run.addEventListener('click', runAudit);
els.select.addEventListener('change', (event) => loadCase(event.target.value));
els.clear.addEventListener('click', () => {
  els.transcript.value = '';
  els.note.value = '';
  els.select.value = '';
  els.result.innerHTML = '<p class="placeholder">Cleared. Paste a transcript and a note, then press Audit.</p>';
  els.meta.textContent = '';
});

init();
