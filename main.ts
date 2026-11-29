// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261129.
//
// Reads /input/<id>/cube.txt for every instance id and writes
// /output/<id>/solution.txt. Local runs use MAKEFUN_INPUT_DIR /
// MAKEFUN_OUTPUT_DIR, as the kit starter shows.
//
// The solver (solver.mjs) is a two-phase Kociemba search with a third
// phase-1 pruning table (twist+flip) and a fixed node budget per cube, so
// the run is deterministic: it never reads the clock, never uses randomness
// and never varies with the environment. Every solution is verified by
// replaying it on the cube before it is written; if the deep search found
// nothing, a first-solution search is the fallback, so every instance is
// always answered with a verified solving move string.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './solver.mjs';

/** Fixed search work per cube, in nodes. The whole set stays far inside the 60 s wall on one CPU. */
const NODES_PER_CUBE = 20000000;
/** The longest solution the deep search accepts (the house baseline stops at 22; we search the same bound, deeper). */
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let moves = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE, order: false }).moves;
  if (moves === null) {
    moves = solve(cube, { maxLength: MAX_LENGTH, nodes: 10000000, first: true, order: false }).moves;
  }
  if (moves === null) {
    moves = solve(cube, { maxLength: 24, first: true, order: false }).moves;
  }
  if (moves === null) throw new Error(`${id}: no solution found`);
  // Verify by replaying on the cube before writing: a wrong answer scores 0.
  if (!cube.clone().apply(moves).isSolved()) throw new Error(`${id}: solution does not solve the cube`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
