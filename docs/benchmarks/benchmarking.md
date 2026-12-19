# Benchmarking: JS vs C Performance

This document outlines the methodology used to benchmark the JavaScript implementation against the C implementation and presents the comparative results.

## 1. Experimental Environment

All benchmarks were run on the same dedicated workstation for reproducibility.

| Component              | Specification                                          |
| :--------------------- | :----------------------------------------------------- |
| **CPU**                | AMD Ryzen 7 7700 (16 threads) @ 5.44 GHz               |
| **RAM**                | 16 GB DDR5                                             |
| **Storage**            | 931.5 GB NVMe SSD                                      |
| **OS / Kernel**        | Fedora Linux 45 (KDE Plasma) / `7.3.9-300.fc45.x86_64` |
| **JavaScript Runtime** | Node.js v26.15.0                                       |
| **C Compiler**         | GCC 16.2.1 (`-O3 -std=gnu11`)                          |

## 2. Methodology & Pipeline

Both engines are benchmarked sequentially on the exact same resolved file list using the custom CLI harness (`pnpm benchmark --both --mode both --random --limit 100`).

```mermaid
flowchart LR
    A[Resolve .cnf files] --> B[Shuffle / Filter / Limit]
    B --> C{Per-File Loop}
    C --> D[JS Engine In-Process]
    C --> E[C Engine Subprocess --auto]
    D --> D1[performance.now around solver]
    E --> E1[clock_gettime CLOCK_MONOTONIC]
    D1 --> F[Aggregate Stats & Verify]
    E1 --> F
    F --> G[Human Table / JSON Output]
```

- **Isolated per-file timing:** In JS, `performance.now()` wraps only `dpll()` or `bruteForceSolve()` (excluding file I/O and `parseDimacs`). In C, `clock_gettime(CLOCK_MONOTONIC)` wraps only `dpll_solve()` or `brute_force_solve()` (excluding process spawn and DIMACS parsing).
- **Brute-force guard:** Instances with $> 25$ variables are automatically marked `SKIPPED` on both engines and excluded from timing statistics.
- **Total Benchmark Time:** Measures the full wall-clock run, including JS parsing, C subprocess spawning, and harness overhead.

## 3. Comparative Results (100-File Random SATLIB Sample)

Tested across 100 randomly sampled SATLIB instances (`uf20`, `uf50`, and `uuf50` — 71 `SAT`, 29 `UNSAT`). Both engines achieved **100% agreement** on status and variable assignments across every executed file (0 errors).

| Engine | Mode  | Files | SAT | UNSAT | Skip | Min (ms) | Median (ms) | Mean (ms) | Max (ms) | Total (ms) |
| :----- | :---- | :---: | :-: | :---: | :--: | :------: | :---------: | :-------: | :------: | :--------: |
| **JS** | DPLL  |  100  | 71  |  29   |  0   |  0.0473  |   3.0442    |  7.1014   | 39.5575  |  710.1423  |
| **C**  | DPLL  |  100  | 71  |  29   |  0   |  0.0234  |   1.8565    |  4.0167   | 22.1344  |  401.6731  |
| **JS** | BRUTE |  100  | 38  |   0   |  62  | 21.5558  |  153.2190   | 143.6005  | 268.4388 | 5456.8188  |
| **C**  | BRUTE |  100  | 38  |   0   |  62  |  1.7132  |   13.7527   |  11.7318  | 23.6414  |  445.8098  |

> **Full Wall-Clock Benchmark Time:** `7.3502 s` (`7014.44 ms` pure solver time + `335.75 ms` harness/spawn/parsing overhead).

### Speedup Summary

| Mode                                | JS Mean (ms) | C Mean (ms) | Speedup (C vs. JS) |
| :---------------------------------- | :----------: | :---------: | :----------------: |
| **DPLL** (100 files)                |    7.1014    |   4.0167    |  **1.77x faster**  |
| **Brute Force** (38 files, 20 vars) |   143.6005   |   11.7318   | **12.24x faster**  |

## 4. Why is C Faster?

Both engines implement the exact same algorithms (truth-table brute force and DPLL with fixpoint unit propagation and pure literal elimination). The gap comes from the execution model:

- **Memory Layout & Allocation:** JS DPLL copies plain objects (`{ ...assignment, [v]: val }`) on every branch and forced step, triggering heap allocations and GC pressure. C operates on a flat, contiguous `int8_t*` array with `memcpy` snapshots on backtrack.
- **Tight Loops in Brute Force:** Brute force has no branching overhead—it is a pure inner loop over $2^{20}$ bitmasks. Static typing and GCC `-O3` optimizations (inlining, loop unrolling, register allocation) yield a **12.2x** advantage over V8 here.
- **Why DPLL's Gap is Smaller (1.77x):** V8's JIT compiler optimizes hot functions well, and both DPLL implementations still perform linear clause scans without watched literals, narrowing the relative gap compared to brute force.
