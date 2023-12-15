#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lint, runLintSelfTests } from './lint.mjs';
import { runBhailang } from './snapshot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROGRAM = path.join(ROOT, 'apps', 'metro_load.bhai');
const SNAPSHOT = path.join(ROOT, 'tests', 'metro.expected.txt');
let failures = 0;

try {
  const count = runLintSelfTests();
  console.log('ok lint self-tests (' + count + ' fixtures)');
} catch (error) {
  console.error('FAIL ' + error.message);
  failures += 1;
}

const source = readFileSync(PROGRAM, 'utf8');
const errors = lint(source);
if (errors.length === 0) {
  console.log('ok BhaiLang structure');
} else {
  for (const error of errors) console.error('FAIL structure: ' + error);
  failures += errors.length;
}

if (!existsSync(SNAPSHOT)) {
  console.error('FAIL missing snapshot ' + SNAPSHOT);
  failures += 1;
} else {
  const expectedText = readFileSync(SNAPSHOT, 'utf8');
  const result = runBhailang(PROGRAM, expectedText);
  failures += result.failures;
}

if (failures > 0) {
  console.error('FAILED: ' + failures + ' problem(s)');
  process.exit(1);
}
console.log('PASS metro load simulator');
