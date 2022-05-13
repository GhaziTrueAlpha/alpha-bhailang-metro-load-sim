// Structural lint for authentic BhaiLang source files.
const BANNED = ['function', 'let', 'const', 'var', 'class', 'while', 'for', 'return', 'console', 'require', 'import'];

export function stripForStructure(source, errors) {
  let out = '';
  let i = 0;
  let depth = 0;
  let paren = 0;
  let quote = null;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (quote) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === quote) { quote = null; out += ' '; i += 1; continue; }
      if (ch === '\n') { errors.push('unterminated string literal'); quote = null; out += '\n'; i += 1; continue; }
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue; }
    if (ch === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    if (ch === '}') { depth -= 1; if (depth < 0) errors.push('unmatched closing brace'); }
    if (ch === '(') paren += 1;
    if (ch === ')') { paren -= 1; if (paren < 0) errors.push('unmatched closing parenthesis'); }
    out += ch;
    i += 1;
  }
  if (quote) errors.push('unterminated string literal');
  if (depth !== 0) errors.push('unbalanced braces');
  if (paren !== 0) errors.push('unbalanced parentheses');
  return out;
}

export function lint(source) {
  const errors = [];
  const cleaned = stripForStructure(source, errors);
  const lines = cleaned.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines[0] !== 'hi bhai') errors.push('program must start with hi bhai');
  if (lines[lines.length - 1] !== 'bye bhai') errors.push('program must end with bye bhai');
  const count = (pattern) => (cleaned.match(pattern) || []).length;
  if (count(/\bhi bhai\b/g) !== 1) errors.push('hi bhai must appear exactly once');
  if (count(/\bbye bhai\b/g) !== 1) errors.push('bye bhai must appear exactly once');
  if (count(/\bbhai ye hai\b/g) < 1) errors.push('missing variable declaration (bhai ye hai)');
  if (count(/\bbol bhai\b/g) < 1) errors.push('missing output statement (bol bhai)');
  if (count(/\bagar bhai\b/g) < 1) errors.push('missing conditional (agar bhai)');
  if (count(/\bjab tak bhai\b/g) < 1) errors.push('missing loop (jab tak bhai)');
  for (const word of BANNED) {
    if (new RegExp('\\b' + word + '\\b').test(cleaned)) errors.push('JavaScript keyword outside BhaiLang: ' + word);
  }
  if (cleaned.includes('=>')) errors.push('arrow functions are not BhaiLang syntax');
  return errors;
}

const FIXTURES = [
  {
    name: 'minimal valid program',
    ok: true,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  },
  {
    name: 'missing entry marker',
    ok: false,
    source: ['bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  },
  {
    name: 'missing exit marker',
    ok: false,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }'].join('\n')
  },
  {
    name: 'missing loop',
    ok: false,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x; }', 'bye bhai'].join('\n')
  },
  {
    name: 'javascript keyword leak',
    ok: false,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'function bad() {}', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  },
  {
    name: 'unbalanced braces',
    ok: false,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x;', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  },
  {
    name: 'unterminated string',
    ok: false,
    source: ['hi bhai', 'bhai ye hai x = 1;', 'bol bhai "oops;', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  },
  {
    name: 'duplicate entry marker',
    ok: false,
    source: ['hi bhai', 'hi bhai', 'bhai ye hai x = 1;', 'agar bhai (x == 1) { bol bhai x; }', 'jab tak bhai (x < 2) { x += 1; }', 'bye bhai'].join('\n')
  }
];

export function runLintSelfTests() {
  for (const fixture of FIXTURES) {
    const errors = lint(fixture.source);
    if ((errors.length === 0) !== fixture.ok) {
      throw new Error('lint self-test failed: ' + fixture.name + ' -> ' + errors.join('; '));
    }
  }
  return FIXTURES.length;
}
