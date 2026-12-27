#!/usr/bin/env node
/**
 * Guards the promise in the README: the app audits notes locally and sends
 * nothing anywhere. A dependency or an outbound call would quietly break that,
 * so CI fails on either.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
  const value = pkg[field];
  if (value && Object.keys(value).length) problems.push(`package.json declares ${field}: ${Object.keys(value).join(', ')}`);
}

function walk(dir) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else if (/\.(mjs|js|html)$/.test(entry.name)) check(path);
  }
}

function check(path) {
  const source = readFileSync(join(ROOT, path), 'utf8');
  const lines = source.split('\n');
  lines.forEach((line, index) => {
    // Outbound calls are the thing to catch: a fetch of a same-origin case file
    // from this repository is fine, a fetch of anything remote is not.
    if (/\b(XMLHttpRequest|WebSocket|sendBeacon|EventSource)\b/.test(line)) {
      problems.push(`${path}:${index + 1} uses a network API`);
    }
    if (/\bfetch\(/.test(line) && /https?:/.test(line)) {
      problems.push(`${path}:${index + 1} fetches a remote URL`);
    }
    if (/https?:\/\/(?!localhost|www\.w3\.org|github\.com\/Farooqbasha008)/.test(line) && !line.trim().startsWith('*') && !line.trim().startsWith('//')) {
      problems.push(`${path}:${index + 1} references a remote URL`);
    }
  });
}

walk('src');
walk('assets');

if (problems.length) {
  console.error('Static check failed:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log('Static check passed: no dependencies, no outbound calls.');
