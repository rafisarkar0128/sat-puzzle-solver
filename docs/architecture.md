# Architecture Overview

The SAT Puzzle Solver is organized into three decoupled subsystems: a **JavaScript Engine** for readability and rapid prototyping, a **C Engine** for raw throughput and manual memory control, and a **Benchmark Harness** that orchestrates and verifies both engines against DIMACS CNF datasets.

```mermaid
flowchart TB
    Input[(.cnf DIMACS Files)]

    subgraph JS["JavaScript Engine (src/)"]
        JP[parser.js] --> JB[evaluator.js<br/>Brute Force]
        JP --> JD[dpll.js<br/>DPLL]
        JM[main.js CLI] --> JP
    end

    subgraph C["C Engine (c-engine/)"]
        CP[parser.c] --> CB[brute.c<br/>Brute Force]
        CP --> CD[dpll.c<br/>DPLL]
        CM[main.c CLI] --> CP
        CM --> CU[util.c<br/>TTY / --auto]
    end

    subgraph Bench["Benchmark Harness (benchmark/)"]
        BI[index.js] --> BV[validate.js<br/>Arg Checks & make]
        BI --> BR[runners.js<br/>In-Process JS & C Subprocess]
        BR --> BS[stats.js<br/>Min / Median / Mean / Max]
        BS --> BU[util.js<br/>Matrix Table / JSON]
    end

    Input --> JM
    Input --> CM
    Input --> BI
    BR -. In-process call .-> JB
    BR -. In-process call .-> JD
    BR -. spawn --auto .-> CM
```

## 1. JavaScript Engine (`src/`)

Designed for clarity and direct correspondence with the theoretical DPLL rules:

- **`parser.js`:** Line-oriented DIMACS CNF parser that extracts `numVariables`, `numClauses`, and `clauses` (array of integer arrays), preserving empty clauses (`[]`) and stopping at `%`.
- **`evaluator.js`:** Exhaustive $2^n$ truth-table solver using bitmask enumeration (`i & (1 << (v - 1))`).
- **`dpll.js`:** Recursive DPLL solver using plain JS objects (`{ [varNum]: boolean }`) for immutable assignment snapshots, fixpoint unit propagation, and `Set`-based pure literal elimination.
- **`main.js`:** Human-friendly CLI with `--brute`, `--dpll`, `--full`, colored output via `chalk`, and a $> 25$ variable guard for brute force.

## 2. C Engine (`c-engine/`)

A standalone GNU11 port built for cache efficiency and zero-GC overhead:

- **`structures.h / .c`:** Compact, fixed-width data structures (`uint16_t`, `int16_t`, `int8_t`) representing formulas and 0-indexed three-state assignments (`0` unassigned, `1` true, `-1` false).
- **`parser.h / .c`:** Dynamic DIMACS parser populating the jagged 2D `clauses` array.
- **`brute.h / .c`:** Bitmask brute-force evaluator over `uint32_t` masks.
- **`dpll.h / .c`:** Recursive DPLL solver using flat `int8_t*` arrays and `malloc`/`memcpy` snapshots for backtracking.
- **`util.h / .c`:** One-time `isatty(STDOUT_FILENO)` detection for automatic color suppression and `--auto` semicolon-delimited output (`filepath;solver;status;elapsed_ms;{json}`) for scripting.

## 3. Benchmark Harness (`benchmark/`)

A Node.js CLI (`pnpm benchmark`) that compares both engines on identical inputs:

- **File Resolution & Filtering:** Supports single files (`--file`), recursive directories (`--dir`), glob patterns, Fisher–Yates shuffling (`--random`), variable-count filtering (`--max-vars`), and sample limits (`--limit`).
- **Auto-Build (`validate.js`):** Automatically invokes `make` in `c-engine/` if the compiled binary is missing.
- **Isolated Timing (`runners.js`):** Runs JS solvers in-process (`performance.now()`) and spawns the C binary with `--auto` (reading `clock_gettime(CLOCK_MONOTONIC)` from stdout), keeping per-file solve times free of file I/O and subprocess startup overhead.
- **Reporting (`stats.js`, `util.js`):** Computes exact `min`, `median`, `mean`, `max`, and `total` over non-skipped runs, dynamically scaling decimal precision so microsecond C timings remain legible beside millisecond JS timings.

## 4. Planned / Future Extensions (`ui/`)

A browser-based frontend using Web Workers to run the JS solver asynchronously without blocking the main UI thread.
