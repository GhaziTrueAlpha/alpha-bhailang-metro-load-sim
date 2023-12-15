import { spawnSync } from 'node:child_process';

function stripAnsi(text) {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

export function programLines(text) {
  const raw = stripAnsi(text).split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const prefixed = raw.filter((line) => /^>\s*/.test(line));
  const source = prefixed.length > 0 ? prefixed.map((line) => line.replace(/^>\s*/, '').trim()) : raw;
  return source
    .filter((line) => !/shandaar bhai/i.test(line))
    .filter((line) => !/^https?:\/\//i.test(line))
    .map((line) => line.replace(/\s+([,:])/g, '$1'));
}

export function compactLines(text) {
  return programLines(text).map((line) => line.replace(/\s+/g, ''));
}

export function canonicalLines(text) {
  return programLines(text);
}

export function runBhailang(programPath, expectedText) {
  const bin = process.env.BHAILANG_BIN || 'bhailang';
  const run = spawnSync(bin, [programPath], { encoding: 'utf8' });
  if (run.error && run.error.code === 'ENOENT') {
    console.log('skip interpreter run: bhailang CLI not found; set BHAILANG_BIN or run npm i -g bhailang');
    return { failures: 0, actualText: null };
  }
  if (run.error) {
    console.error('FAIL interpreter launch: ' + run.error.message);
    return { failures: 1, actualText: null };
  }
  const actualText = (run.stdout || '') + '\n' + (run.stderr || '');
  if (run.status !== 0) {
    console.error('FAIL interpreter exited with status ' + run.status + ': ' + actualText.trim());
    return { failures: 1, actualText };
  }
  const expected = compactLines(expectedText);
  const actual = compactLines(actualText);
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    console.log('ok interpreter snapshot (' + expected.length + ' logical lines)');
    return { failures: 0, actualText };
  }
  let mismatch = 'line count ' + actual.length + ' vs expected ' + expected.length;
  const limit = Math.max(expected.length, actual.length);
  for (let i = 0; i < limit; i += 1) {
    if (expected[i] !== actual[i]) {
      mismatch = 'line ' + (i + 1) + ': expected [' + (expected[i] || '') + '] got [' + (actual[i] || '') + ']';
      break;
    }
  }
  console.error('FAIL interpreter snapshot mismatch: ' + mismatch);
  return { failures: 1, actualText };
}
