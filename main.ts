// nonogram entry (v12): line solving to a fixed point, probing, then depth-first search with probing,
// each instance given a large work budget of its own. Work is counted in line solves, never the clock,
// so two executions write identical bytes. Runs as: node /bot/main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lineSolve, probe, search, verify } from './nonogram.mjs';
import { gridText, readPuzzle } from './puzzle.mjs';

const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Work is counted in line solves, never the clock, so two runs write identical bytes. The whole set must
// finish inside 60 s on one CPU in the grading sandbox; measured here is roughly 45 line solves per ms,
// and a ceiling of 900,000 leaves more than half the wall unused as margin on a slower box.
const CEILING = 900_000;
let spent = 0;

const ids = readdirSync(IN).sort();
for (const id of ids) {
  const puzzle = readPuzzle(readFileSync(join(IN, id, 'puzzle.txt'), 'utf8'));
  const budget = Math.max(20_000, CEILING - spent);
  let grid = new Int8Array(puzzle.width * puzzle.height);
  try {
    const r = lineSolve(puzzle, grid, budget);
    spent += r.work;
    if (r.status === 'stuck') {
      const p = probe(puzzle, grid, budget - r.work);
      spent += p.work;
      if (p.status === 'stuck') {
        const s = search(puzzle, { limit: 1, budget: budget - r.work - p.work, probing: true });
        spent += s.work;
        if (s.solutions.length > 0) grid = s.solutions[0];
      }
    }
  } catch {
    // keep the partial grid: a valid, unrewarded answer
  }
  if (!verify(puzzle, grid)) {
    // leave the partial grid; unknown cells print as empty
  }
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'solution.txt'), gridText(puzzle, grid));
}
