# C Engine — Architecture Overview

The C engine (`c-engine/`) is a modular, standalone implementation of both the Brute Force and DPLL solvers, designed to mirror the JavaScript engine's behavior while minimizing memory footprint and execution overhead.

## Module Layout

```mermaid
flowchart TD
    M[main.c<br/>CLI, Timer, Orchestration] --> P[parser.c / .h<br/>DIMACS Parser]
    M --> U[util.c / .h<br/>TTY Detection & --auto Output]
    M --> B[brute.c / .h<br/>Bitmask Brute Force]
    M --> D[dpll.c / .h<br/>DPLL Solver]
    P --> S[structures.c / .h<br/>Formula, Assignment, Options]
    B --> S
    D --> S
    U --> S
```

## Core Data Structures (`structures.h`)

Fixed-width integer types from `<stdint.h>` are used to keep cache footprint small:

```c
typedef struct {
    uint16_t num_variables; // Max 65,535
    uint16_t num_clauses;   // Max 65,535
    int16_t** clauses;      // Jagged 2D array of signed literals
    uint16_t* clause_sizes; // Length of each clause
} Formula;

typedef struct {
    int8_t* values; // 0-indexed array: 0 = unassigned, 1 = true, -1 = false
    uint16_t size;  // Number of variables
} Assignment;
```

## DPLL Execution Flow (`dpll.c`)

```mermaid
flowchart TD
    Start([dpll_solve]) --> Eval{check_assignment}
    Eval -- Contradiction --> RetFalse([Return false / UNSAT])
    Eval -- No contradiction --> AllSat{All clauses satisfied?}
    AllSat -- Yes --> Fill[Set unassigned vars to -1] --> RetTrue([Return true / SAT])
    AllSat -- No --> Snap[malloc + memcpy snapshot]
    Snap --> UP{unit_propagate}
    UP -- Forced vars --> RecUP[Recurse dpll_solve]
    RecUP --> RestoreUP[Restore snapshot if UNSAT & return]
    UP -- None --> PLE{pure_literal_elimination}
    PLE -- Found pure --> RecPLE[Recurse dpll_solve]
    RecPLE --> RestorePLE[Restore snapshot if UNSAT & return]
    PLE -- None --> Branch[Pick first unassigned var]
    Branch --> TryT[Try var = 1 -> dpll_solve]
    TryT -- SAT --> RetTrue
    TryT -- UNSAT --> TryF[Restore snapshot, try var = -1 -> dpll_solve]
    TryF -- SAT --> RetTrue
    TryF -- UNSAT --> Backtrack[Restore snapshot, free, return false]
```

## Output Modes (`util.c`)

- **Interactive TTY:** Automatically detects `isatty(STDOUT_FILENO)` once at startup and enables ANSI colors (`colors.h`) only for human terminals.
- **Machine-Readable (`--auto`):** Suppresses colors and banners, emitting a single semicolon-delimited line per solver run (`filepath;solver;status;elapsed_ms;{json}`) consumed directly by `benchmark/runners.js`.

## Memory Ownership

- `Formula` owns `clauses`, each `clauses[i]`, and `clause_sizes`, all released via `free_formula()`.
- `main.c` allocates `Assignment.values` via `calloc` per solver run and frees it immediately after reporting.
- `dpll_solve()` allocates a per-frame `int8_t* snapshot` for backtracking and frees it on every return path.
