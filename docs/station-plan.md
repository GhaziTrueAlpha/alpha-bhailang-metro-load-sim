# Metro coach load plan

This scenario simulates one 55-seat coach on an eight-station corridor.

| Station | Exits | New arrivals |
| --- | --- | --- |
| 1 | 2 | 12 |
| 2 | 3 | 18 |
| 3 | 5 | 14 |
| 4 | 4 | 22 |
| 5 | 10 | 15 |
| 6 | 6 | 9 |
| 7 | 7 | 11 |
| 8 | 30 | 6 |

The coach starts with 8 passengers aboard.

## Operating rules

- Passengers alight before new arrivals board.
- A full coach leaves the overflow in the waiting queue for the next station.
- Unmet boardings count waiting passengers left behind after each station departure.
- A relief coach is recommended when the coach is full for three or more consecutive stations.
- If the full streak stays below three but unmet boardings exceed 20, shorten headway instead.
- The terminal handoff must report whether the waiting queue cleared.

## Running

    npm install -g bhailang
    bhailang apps/metro_load.bhai
    node tools/check.mjs

Set BHAILANG_BIN if the interpreter binary has a different name or path.
