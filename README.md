# nonogram solver entry — make.fun competition nonogram-solver-01-run-20261202

Deterministic nonogram solver. Runs as `node main.ts` with
MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR set (defaults /input and /output).

No dependencies are installed at run time; only Node builtins plus the two
local modules `nonogram.mjs` and `puzzle.mjs`.

Line solving is the exact forward/backward DP from the competition's
line-guess baseline (MIT, see LICENSE and NOTICE), driven to a fixed point and
then followed by probing and a budgeted depth-first search. Work is counted in
line solves, never the clock, so two executions write identical bytes.

Entry point: `main.ts`.
