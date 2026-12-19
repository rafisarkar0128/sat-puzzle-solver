# Project Structure

This document provides a file-by-file overview of the repository layout. For system-wide data flow and design decisions, see [Architecture Overview](./architecture.md).

## Directory Tree

```text
sat-puzzle-solver/
├── src/                        # JavaScript solver engine & CLI
│   ├── main.js
│   ├── parser.js
│   ├── evaluator.js
│   └── dpll.js
├── c-engine/                   # C (gnu11) solver engine & Makefile
│   ├── main.c
│   ├── structures.h / .c
│   ├── parser.h / .c
│   ├── brute.h / .c
│   ├── dpll.h / .c
│   ├── util.h / .c
│   ├── colors.h
│   └── Makefile
├── benchmark/                  # Automated JS vs. C benchmark harness
│   ├── index.js
│   ├── parser.js
│   ├── validate.js
│   ├── runners.js
│   ├── stats.js
│   ├── util.js
│   └── index.d.ts
├── tests/                      # Hand-written fixtures & extracted SATLIB suites
│   ├── sample.cnf
│   ├── sample2.cnf
│   ├── benchmark.cnf
│   ├── empty_clause.cnf
│   ├── satlib_50vars_sat.cnf
│   ├── satlib_50vars_unsat.cnf
│   ├── uf20.91/                # Gitignored (extracted from archive/)
│   ├── uf50.218/               # Gitignored (extracted from archive/)
│   └── uuf50.218/              # Gitignored (extracted from archive/)
├── archive/                    # Compressed SATLIB datasets (.tar.gz)
├── results/                    # Saved benchmark summaries and JSON exports
├── docs/                       # Documentation site source
│   ├── index.md
│   ├── architecture.md
│   ├── project-structure.md
│   ├── theory/
│   ├── implementation/
│   └── benchmarks/
├── package.json
├── pnpm-lock.yaml
├── .prettierrc.json
├── README.md
└── LICENSE
```

## Module Breakdown

### JavaScript Engine (`src/`)

| File           | Responsibility                                                                                                           |
| :------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `main.js`      | CLI entry point; parses flags (`--brute`, `--dpll`, `--full`), runs solvers, and formats colored output with truncation. |
| `parser.js`    | Line-oriented DIMACS CNF parser returning `{ numVariables, numClauses, clauses }`.                                       |
| `evaluator.js` | Exhaustive $2^n$ truth-table evaluator and bitmask brute-force solver.                                                   |
| `dpll.js`      | Recursive DPLL solver with fixpoint unit propagation, pure literal elimination, and immutable object assignments.        |

### C Engine (`c-engine/`)

| File                | Responsibility                                                                                                 |
| :------------------ | :------------------------------------------------------------------------------------------------------------- |
| `main.c`            | CLI entry point, argument parsing, `CLOCK_MONOTONIC` solver timing, and orchestration.                         |
| `structures.h / .c` | Fixed-width `Formula`, `Assignment`, and `Options` structs plus `init_formula()` / `free_formula()`.           |
| `parser.h / .c`     | DIMACS `.cnf` file reader populating the jagged 2D `clauses` array.                                            |
| `brute.h / .c`      | `uint32_t` bitmask brute-force search and clause evaluator.                                                    |
| `dpll.h / .c`       | Recursive DPLL with `int8_t*` backtracking snapshots, fixpoint unit propagation, and pure literal elimination. |
| `util.h / .c`       | Cached `isatty(STDOUT_FILENO)` TTY detection, color suppression (`col()`), and `--auto` output formatting.     |
| `colors.h`          | ANSI escape-code macros for terminal styling.                                                                  |
| `Makefile`          | Compiles all `.c` units with `gcc -O3 -std=gnu11` into `sat-solver`.                                           |

### Benchmark Harness (`benchmark/`)

| File          | Responsibility                                                                                                        |
| :------------ | :-------------------------------------------------------------------------------------------------------------------- |
| `index.js`    | Main CLI orchestrator: resolves/shuffles/filters files, loops over engines and modes, and dispatches output.          |
| `parser.js`   | Parses benchmark CLI flags and wraps `src/parser.js` with error handling.                                             |
| `validate.js` | Enforces flag/path constraints and auto-builds `c-engine/sat-solver` via `make` when missing.                         |
| `runners.js`  | Executes JS solvers in-process (`runJs`) and spawns the C binary in `--auto` mode (`runC`).                           |
| `stats.js`    | Accumulates per-engine counts and computes `min`, `median`, `mean`, `max`, and `total` over non-skipped runs.         |
| `util.js`     | Usage text, default values, glob resolution, header variable counting, dynamic precision, and matrix table rendering. |
| `index.d.ts`  | TypeScript declarations for JSDoc type checking across the benchmark modules.                                         |

### Documentation (`docs/`)

| Path                   | Content                                                                                             |
| :--------------------- | :-------------------------------------------------------------------------------------------------- |
| `index.md`             | Landing page and documentation map.                                                                 |
| `architecture.md`      | System-wide architecture and Mermaid subsystem diagram.                                             |
| `project-structure.md` | File-by-file repository map (this page).                                                            |
| `theory/`              | Propositional logic & CNF, truth tables & brute force, and DPLL theory.                             |
| `implementation/`      | DIMACS format boundaries, JS DPLL walkthrough, C engine architecture, and C memory safety.          |
| `benchmarks/`          | JS vs. C performance analysis (`benchmarking.md`) and benchmark CLI reference (`cli-reference.md`). |
