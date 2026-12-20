# BhaiLang Metro Coach Load Sim

Transit planners need a quick way to see where a single metro coach overfills and strands riders. This authentic BhaiLang simulation carries a waiting queue across eight stations, reports passenger-station turnaways, and recommends a relief coach when full-coach streaks get unsafe.

**Stack:** BhaiLang  
**Edition:** Public  
**Maintainer:** Alpha Insiders

## Features
- Authentic BhaiLang only: hi bhai, bhai ye hai, bol bhai, agar/nahi to/warna bhai, jab tak bhai
- Carry-over waiting queue with alight-first and capacity clamping rules
- Peak load, unmet boardings, full-coach streak and relief recommendation
- Node checker with structural lint, interpreter snapshot compare, trace invariants and mutation tests

## Quick start
```bash
Install the interpreter with npm i -g bhailang, then run bhailang apps/metro_load.bhai. Run node tools/check.mjs to lint the source, validate the snapshot and trace invariants, and compare live output when the bhailang CLI is available (or set BHAILANG_BIN).
```

## Project layout
- `CHANGELOG.md`
- `LICENSE`
- `README.md`
- `VERSION`
- `apps/metro_load.bhai`
- `docs/DEVLOG.md`
- `docs/station-plan.md`
- `tests/metro.expected.txt`
- `tools/check.mjs`
- `tools/lint.mjs`
- `tools/snapshot.mjs`
- `tools/trace.mjs`

## Versioning
This repository follows a versioned commit timeline: each commit in the history records a concrete milestone, starting from 0.1.0 up to v1.0.0. See `CHANGELOG.md` for the full release timeline.

## License
MIT © 2026 Alpha Insiders
