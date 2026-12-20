import { canonicalLines } from './snapshot.mjs';

export function checkTrace(rawText) {
  const errors = [];
  const lines = canonicalLines(rawText);
  const stations = [];
  let peak = null;
  let capacity = null;
  let unmet = null;
  let reportedStreak = null;
  let action = null;
  let handoff = null;

  for (const line of lines) {
    let m = line.match(/^Station\s+(\d+):\s+(?:(FULL),\s*)?onboard\s+(\d+),\s*left behind\s+(\d+)$/i);
    if (m) {
      stations.push({ number: Number(m[1]), full: Boolean(m[2]), onboard: Number(m[3]), left: Number(m[4]) });
      continue;
    }
    m = line.match(/^Peak load:\s*(\d+)\s+of\s+(\d+)$/i);
    if (m) { peak = Number(m[1]); capacity = Number(m[2]); continue; }
    m = line.match(/^Unmet boardings:\s*(\d+)$/i);
    if (m) { unmet = Number(m[1]); continue; }
    m = line.match(/^Longest full streak:\s*(\d+)\s+stations$/i);
    if (m) { reportedStreak = Number(m[1]); continue; }
    m = line.match(/^Action:\s*(.+)$/i);
    if (m) { action = m[1].trim(); continue; }
    m = line.match(/^Handoff:\s*(.+)$/i);
    if (m) { handoff = m[1].trim(); continue; }
  }

  if (stations.length !== 8) errors.push('expected 8 station lines, found ' + stations.length);
  if (capacity === null || peak === null) errors.push('missing peak/capacity line');
  if (unmet === null) errors.push('missing unmet boardings line');
  if (reportedStreak === null) errors.push('missing longest full streak line');
  if (action === null) errors.push('missing action line');
  if (handoff === null) errors.push('missing terminal handoff line');

  if (stations.length > 0) {
    for (let i = 0; i < stations.length; i += 1) {
      if (stations[i].number !== i + 1) errors.push('station sequence broken at position ' + (i + 1));
    }
    if (capacity !== null) {
      for (const s of stations) {
        if (s.onboard > capacity) errors.push('station ' + s.number + ' exceeds capacity ' + capacity);
        if (s.left < 0) errors.push('station ' + s.number + ' has negative left-behind count');
        if (s.full !== (s.left > 0)) errors.push('station ' + s.number + ' FULL marker does not match left-behind count');
      }
    }
    const maxLoad = Math.max(...stations.map((s) => s.onboard));
    if (peak !== null && peak !== maxLoad) errors.push('peak ' + peak + ' does not equal max load ' + maxLoad);
    const sumLeft = stations.reduce((sum, s) => sum + s.left, 0);
    if (unmet !== null && unmet !== sumLeft) errors.push('unmet total ' + unmet + ' does not equal sum of left-behind counts ' + sumLeft);
    let run = 0;
    let longest = 0;
    for (const s of stations) {
      run = s.left > 0 ? run + 1 : 0;
      if (run > longest) longest = run;
    }
    if (reportedStreak !== null && reportedStreak !== longest) {
      errors.push('reported streak ' + reportedStreak + ' does not match computed ' + longest);
    }
    let expectedAction = 'current headway is healthy.';
    if (longest >= 3) expectedAction = 'add a relief coach before station 4.';
    else if (sumLeft > 20) expectedAction = 'shorten headway on this run.';
    if (action !== null && action !== expectedAction) {
      errors.push('action [' + action + '] does not match expected [' + expectedAction + ']');
    }
    if (stations[stations.length - 1].left !== 0) errors.push('passenger queue is not cleared at the terminal');
  }
  if (handoff !== null && handoff !== 'queue cleared at terminal.') {
    errors.push('handoff should confirm the queue cleared at the terminal');
  }
  return errors;
}

export function runTraceMutationSelfTests(snapshotText) {
  const original = canonicalLines(snapshotText);
  const mutations = [
    { name: 'over-capacity load', edit: (lines) => { lines[3] = 'Station 4: FULL, onboard 56, left behind 5'; } },
    { name: 'unmet total mismatch', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Unmet boardings:')); lines[i] = 'Unmet boardings: 44'; } },
    { name: 'peak mismatch', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Peak load:')); lines[i] = 'Peak load: 54 of 55'; } },
    { name: 'streak mismatch', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Longest full streak:')); lines[i] = 'Longest full streak: 3 stations'; } },
    { name: 'action mismatch', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Action:')); lines[i] = 'Action: current headway is healthy.'; } },
    { name: 'missing station line', edit: (lines) => { lines.splice(7, 1); } },
    { name: 'missing handoff', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Handoff:')); if (i >= 0) lines.splice(i, 1); } },
    { name: 'wrong handoff', edit: (lines) => { const i = lines.findIndex((l) => l.startsWith('Handoff:')); if (i >= 0) lines[i] = 'Handoff: stranded queue needs station staff.'; } }
  ];
  for (const mutation of mutations) {
    const copy = original.slice();
    mutation.edit(copy);
    if (checkTrace(copy.join('\n')).length === 0) {
      throw new Error('trace self-test missed mutation: ' + mutation.name);
    }
  }
  return mutations.length;
}
