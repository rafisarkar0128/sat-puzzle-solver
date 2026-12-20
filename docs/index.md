# SAT Puzzle Solver

A dual-engine Boolean Satisfiability (SAT) solver implemented in **JavaScript (Node.js)** and **C (GNU11)**, featuring both **Brute Force** truth-table evaluation and the **DPLL** (Davis–Putnam–Logemann–Loveland) backtracking algorithm with unit propagation and pure literal elimination.

Built as a Discrete Mathematics (CSE173) project at North South University to bridge formal propositional logic with low-level systems performance and reproducible benchmarking.

---

## Highlights

- **Dual Engines:** Identical algorithms implemented in JavaScript (`src/`) and C (`c-engine/`) for direct algorithmic verification and runtime comparison.
- **100% SATLIB Agreement:** Verified across 100 random `uf20`, `uf50`, and `uuf50` instances with 0 status or assignment mismatches.
- **Automated Benchmark Harness:** Custom CLI tool (`benchmark/`) with glob resolution, shuffling, `--max-vars` filtering, isolated per-file timing, and JSON/table reporting.
- **Measured Speedup:** C achieves **1.77×** faster mean DPLL solve times (`4.02 ms` vs. `7.10 ms`) and **12.24×** faster mean Brute Force solve times (`11.73 ms` vs. `143.60 ms`).

---

## Quick Start

```bash
# Run the JavaScript CLI
node src/main.js --dpll ./tests/sample.cnf

# Build and run the C Engine
cd c-engine && make
./sat-solver --dpll ../tests/sample.cnf

# Run the comparative benchmark harness
pnpm benchmark --both --mode both --random --limit 100
```

---

## Documentation Map

| Section            | Document                                                               | Description                                                               |
| :----------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| **Overview**       | [Architecture Overview](./architecture.md)                             | System-wide design across JS, C, and the benchmark harness                |
| **Overview**       | [Project Structure](./project-structure.md)                            | File-by-file breakdown of `src/`, `c-engine/`, `benchmark/`, and `docs/`  |
| **Theory**         | [Propositional Logic & CNF](./theory/propositional-logic-and-cnf.md)   | Variables, literals, clauses, and Conjunctive Normal Form                 |
| **Theory**         | [Truth Tables & Brute Force](./theory/truth-tables-and-brute-force.md) | Exhaustive $2^n$ search, bitmask enumeration, and complexity              |
| **Theory**         | [The DPLL Algorithm](./theory/dpll-algorithm.md)                       | Unit propagation, pure literal elimination, branching, and backtracking   |
| **Implementation** | [DIMACS Format](./implementation/dimacs-format.md)                     | Supported CNF syntax, empty clauses, and parser boundaries                |
| **Implementation** | [JS DPLL Walkthrough](./implementation/js-dpll-walkthrough.md)         | Function-by-function trace of `src/dpll.js` and immutability tradeoffs    |
| **Implementation** | [C Engine Architecture](./implementation/c-engine-architecture.md)     | Modular GNU11 layout, fixed-width types, and `--auto` output protocol     |
| **Implementation** | [C Memory Safety](./implementation/c-memory-safety.md)                 | Allocation ownership, backtracking snapshots, and ASan/Valgrind checks    |
| **Benchmarks**     | [JS vs. C Performance](./benchmarks/benchmarking.md)                   | Hardware specs, isolated timing methodology, and 100-file SATLIB results  |
| **Benchmarks**     | [Benchmark CLI Reference](./benchmarks/cli-reference.md)               | All `pnpm benchmark` flags, conflict rules, and the `--auto` IPC protocol |
