# Benchmark Harness — CLI Reference

The `benchmark/` subsystem is a Node.js CLI (`pnpm benchmark`) that orchestrates, times, and compares the JavaScript and C engines on identical DIMACS CNF file lists.

## Execution Pipeline

```mermaid
flowchart TD
    Args[parseArguments + applyDefaults] --> Val[validateArguments]
    Val --> Build{C engine enabled?}
    Build -->|Yes| Make["ensureCSolver: check binary / run make"]
    Build -->|No| Resolve
    Make --> Resolve["resolveCnfFiles: --file, --dir, or glob"]
    Resolve --> Filter["Shuffle --random → Filter --max-vars → Truncate --limit"]
    Filter --> Loop[Per-File Benchmark Loop]
    Loop --> JS["runJs: in-process performance.now"]
    Loop --> C["runC: spawn sat-solver --auto"]
    JS --> Stats["calculateStats: min / median / mean / max / total"]
    C --> Stats
    Stats --> Out{Output Mode}
    Out -->|Default| Table["printHumanSummary: block or matrix table"]
    Out -->|"--json"| Stdout[JSON to stdout]
    Out -->|"--output"| File[Write full JSON to disk]
```

## Usage

```bash
pnpm benchmark [options]
```

## CLI Options

| Flag               | Value                       | Default   | Description                                                                                        |
| :----------------- | :-------------------------- | :-------- | :------------------------------------------------------------------------------------------------- |
| `--file <path>`    | File path                   | —         | Benchmark a single `.cnf` file.                                                                    |
| `--dir <path>`     | Dir or glob                 | `./tests` | Recursively discover `.cnf` files in a directory or quoted glob pattern (e.g., `"tests/*/*.cnf"`). |
| `--engine <js\|c>` | `js` \| `c`                 | `js`      | Run a single solver engine.                                                                        |
| `--both`           | Boolean                     | `false`   | Run both JS and C sequentially on the exact same resolved file list.                               |
| `--mode <mode>`    | `dpll` \| `brute` \| `both` | `dpll`    | Solver algorithm(s) to execute.                                                                    |
| `--limit <n>`      | Positive int                | `10`      | Maximum number of files to benchmark after filtering.                                              |
| `--max-vars <n>`   | Positive int                | Unlimited | Exclude files whose DIMACS header declares more than `n` variables.                                |
| `--random`         | Boolean                     | `false`   | Fisher–Yates shuffle the resolved file list before applying `--limit`.                             |
| `--json`           | Boolean                     | `false`   | Print summary JSON to `stdout` instead of the human-readable table.                                |
| `--detailed`       | Boolean                     | `false`   | Include per-file results and assignments in JSON output.                                           |
| `--output <path>`  | File path                   | —         | Write detailed JSON results to a file (appends `.json` if omitted). Parent directory must exist.   |
| `--verbose`        | Boolean                     | `false`   | Print per-file progress, assignments, and timing logs.                                             |
| `--help`, `-h`     | Boolean                     | —         | Print usage instructions and exit.                                                                 |

## Validation & Conflict Rules

`validateArguments()` enforces these constraints before any solver runs:

- `--file` and `--dir` cannot be combined.
- `--both` and `--engine` cannot be combined.
- `--json` and `--output` cannot be combined (`--json` writes to `stdout`; `--output` writes to disk while still printing the human summary).
- `--detailed` requires either `--json` or `--output`.
- `--limit` and `--max-vars` must be positive integers.
- If `--engine c` or `--both` is requested and `c-engine/sat-solver` (or `sat-solver.exe` on Windows) is missing, `ensureCSolver()` automatically runs `make` inside `c-engine/`.

## Timing Isolation & Dynamic Precision

- **Per-file isolation:** JS timings (`performance.now()`) wrap only `dpll()` / `bruteForceSolve()`, excluding file I/O and `parseDimacs()`. C timings (`clock_gettime(CLOCK_MONOTONIC)`) are measured inside the C binary around `solver_func()`, excluding subprocess spawn and `parse_dimacs()`.
- **Skipped runs:** Brute force skips any formula with $> 25$ variables on both engines. `SKIPPED` and `ERROR` entries are counted in the summary but excluded from `min`, `median`, `mean`, `max`, and `total` timing calculations.
- **Benchmark Time:** Wraps the full benchmark loop, reflecting total wall-clock time including JS parsing, C subprocess spawning, and harness overhead.
- **Dynamic decimal precision (`determinePrecision`):** Automatically chooses between **3 and 6 decimal places** based on the smallest non-zero timing in the table so microsecond-scale C timings remain legible next to millisecond-scale JS timings.

## C Engine `--auto` IPC Protocol

When `runners.js` spawns the C binary (`sat-solver --dpll|--brute --auto <file>`), `c-engine/util.c` suppresses ANSI colors and banners and emits a single semicolon-delimited line per run:

```text
<filepath>;<solver>;<status>;<elapsed_ms>;<json_assignment_or_empty>
```

Examples:

```text
../tests/sample.cnf;dpll;SAT;0.042100;{"1": true, "2": false, "3": true}
../tests/uuf50-0846.cnf;brute;SKIPPED;0.000000;
```

## Common Recipes

```bash
# Full JS vs. C comparison across 100 random SATLIB files
pnpm benchmark --both --mode both --random --limit 100 --output results/random.json

# C DPLL only on 50-variable UNSAT instances
pnpm benchmark --dir ./tests/uuf50.218 --engine c --mode dpll --limit 100

# Machine-readable JSON summary + per-file data to stdout
pnpm benchmark --random --limit 25 --json --detailed
```
