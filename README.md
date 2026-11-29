[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

# Rubik's Cube solver

A strong two-phase (Kociemba) Rubik's Cube solver for make.fun's
“Build the best Rubik's Cube solver, 29 November 2026” bounty.

`main.ts` reads `/input/<id>/cube.txt` (a 54-letter Kociemba facelet string)
for every instance of a 10-cube set and writes a solving move string to
`/output/<id>/solution.txt`. It runs on Node 22 with nothing installed and
no network, in one run for the whole set.

## How it works

- **Two-phase search** (`solver.mjs`): phase 1 reaches the subgroup
  `<U, D, R2, F2, L2, B2>`, phase 2 solves inside it, by iterative deepening
  with pruning tables. The coordinate, move-table and pruning-table code is
  adapted from make.fun's two-phase 1.0.0 baseline (cubejs 1.3.2, MIT; see
  `NOTICE`).
- **A third phase-1 pruning table** (twist+flip, Kociemba's third table),
  built deterministically at startup, so phase 1 prunes on the max of three
  pairwise tables instead of two.
- **Fixed work budget**: 20,000,000 search nodes per cube — never the clock —
  so the two graded executions write byte-identical outputs. Every solution
  is verified by replaying it on the cube before it is written; if the deep
  search found nothing, a first-solution search is the fallback, so every
  instance is always answered with a verified solving move string.

## Local test results

Practice set (kit `practice/`, 10 cubes, single CPU):

| | mean moves | score |
| --- | --- | --- |
| this solver | 19.30 | 670,078 |
| house baseline (two-phase 1.0.0) | ~21.8 | 564,967 |

Per-cube practice solutions: 16, 20, 19, 20, 19, 20, 20, 19, 20, 20 moves
(par 14–16). Wall clock 14.7 s for the whole set on one CPU, far inside the
60 s budget. A second run on the same set produced byte-identical outputs.

Three freshly drawn 10-cube sets (kit generator, 16–18-move scrambles):

| set | mean moves | score | baseline score |
| --- | --- | --- | --- |
| fresh 01 | 19.60 | 692,067 | 617,888 |
| fresh 02 | 19.30 | 723,241 | 605,603 |
| fresh 03 | 19.30 | 691,053 | 589,453 |

## Files

- `main.ts` — the entrypoint: reads the set, solves each cube, verifies and writes the answers.
- `solver.mjs` — the two-phase search and its tables.
- `cube.mjs` — the cubie model and move names (from the kit baseline, MIT).
- `NOTICE` — attribution for the baseline code this builds on.
- `LICENSE` — MIT.
