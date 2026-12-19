# 🧠 SAT Puzzle Solver

A dual-engine Boolean Satisfiability (SAT) Solver developed for **CSE173 — Discrete Mathematics** in the **Department of Electrical & Computer Engineering** at **North South University**. It parses DIMACS Conjunctive Normal Form (CNF) formulas and solves them using both **Brute Force** truth-table evaluation and the **DPLL** algorithm across **JavaScript** and **C**.

## ✅ Project Status

> **Complete — Verified & Benchmarked**
> Both the JavaScript engine (`src/`) and the GNU11 engine (`c-engine/`)—including DIMACS parsing, Brute Force, and DPLL (with fixpoint Unit Propagation and Pure Literal Elimination)—are fully implemented and verified with **100% status and assignment agreement** across 100 random SATLIB instances (`uf20`, `uf50`, `uuf50`).

## 🎯 Project Goals & Scope

1. **Core Algorithmic Engine:** Parse standard DIMACS `.cnf` files and implement both exhaustive truth-table search and the DPLL backtracking algorithm (Unit Propagation, Pure Literal Elimination, and recursive backtracking).
2. **Cross-Language Systems Comparison:** Port the exact solver algorithms from JavaScript (Node.js) to C (`gcc -O3`) to measure the real-world performance impact of manual memory management, fixed-width types, and static compilation on an NP-Complete problem.
3. **Automated Benchmarking:** Build a reproducible CLI benchmark harness (`pnpm benchmark`) to run both engines on identical SATLIB subsets with isolated per-file timing, statistical aggregation, and JSON/table reporting.

## 🛠️ Tech Stack

| Component                            | Stack & Key Details                                                                              |
| :----------------------------------- | :----------------------------------------------------------------------------------------------- |
| **JS Engine (`src/`)**               | Node.js (ES Modules), `chalk` (CLI styling), `pnpm`, `Prettier`                                  |
| **C Engine (`c-engine/`)**           | GNU11 (`gcc -O3`), `<stdint.h>` fixed-width types, `Makefile`, POSIX `clock_gettime` & `isatty`  |
| **Benchmark Harness (`benchmark/`)** | Node.js CLI, `glob`, `child_process` (`--auto` protocol), dynamic precision tables & JSON export |
| **Test Format**                      | DIMACS CNF (`.cnf`) + SATLIB benchmark datasets (`uf20.91`, `uf50.218`, `uuf50.218`)             |

## 📚 Learning Outcomes

- **Propositional Logic & CNF:** Encoding Boolean formulas into Conjunctive Normal Form and parsing real-world SATLIB DIMACS `.cnf` files.
- **Inference Rules in Code:** Implementing unit propagation (computational _modus ponens_ / disjunctive syllogism), pure literal elimination, and exhaustive backtracking proof-by-contradiction.
- **Systems-Level C (`gnu11`):** Applying fixed-width types (`<stdint.h>`), manual memory lifecycles, backtracking snapshots, and sanitizer-verified memory safety.
- **Cross-Language Benchmarking:** Building a dedicated Node.js benchmark harness (`pnpm benchmark`) with isolated per-file timing, automated `make` builds, and statistical reporting to quantify JS vs. C performance.
- **CLI & Architecture:** Designing modular CLIs with TTY-aware ANSI colors, machine-readable `--auto` output, and clean separation of theory, implementation, and benchmark docs.

## 🗂️ Project Structure

```text
sat-puzzle-solver/
├── src/            # JavaScript solver engine & CLI (parser, brute force, DPLL)
├── c-engine/       # C (gnu11) solver engine, Makefile, TTY/auto output helpers
├── benchmark/      # Automated Node.js benchmark harness (JS vs. C comparison)
├── tests/          # Hand-written test fixtures & extracted SATLIB datasets (gitignored)
├── archive/        # Compressed SATLIB benchmark archives (.tar.gz)
├── results/        # Generated benchmark summaries and JSON outputs
├── docs/           # Theory, implementation walkthroughs, and benchmark analysis
├── package.json    # Project metadata, scripts, and dependencies
└── README.md       # Project overview
```

> For a file-by-file breakdown of every module, see [Project Structure](./docs/project-structure.md) and [Architecture Overview](./docs/architecture.md).

## 🗺️ Development Roadmap (Target Deadline: Dec 20, 2026)

- **Week 1 (Nov 16 – Nov 22): Setup & Foundation**
    - [x] Initialize GitHub repo, license, and project structure.
    - [x] Implement DIMACS `.cnf` parser.
- **Week 2 (Nov 23 – Nov 29): Brute Force & DPLL Core**
    - [x] Implement Brute Force truth-table solver (parser validation).
    - [x] Begin DPLL algorithm implementation in JavaScript.
- **Week 3 (Nov 30 – Dec 6): Algorithm Polish & Testing**
    - [x] Implement fixpoint Unit Propagation, Pure Literal Elimination, and backtracking.
    - [x] Verify against standard SATLIB benchmark suites.
- **Week 4 (Dec 7 – Dec 13): C Engine & Benchmarking**
    - [x] Port DIMACS parser, Brute Force, and DPLL to C (`gnu11`).
    - [x] Build automated Node.js benchmark harness (`pnpm benchmark`) replacing `runall.sh`.
    - [x] Run 100-file comparative SATLIB benchmarks (JS vs. C).
- **Week 5 (Dec 14 – Dec 19): Documentation & Final Submission**
    - [x] Sync architecture, memory-safety, and benchmark documentation.
    - [ ] Finalize IEEE-style report, presentation, and submit.

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v24 LTS or higher) and [pnpm](https://pnpm.io/)
- [Git](https://git-scm.com/)
- _(Optional, for C engine)_ GCC with `-std=gnu11` support and `make`

### Installation

```bash
git clone [https://github.com/rafisarkar0128/sat-puzzle-solver.git](https://github.com/rafisarkar0128/sat-puzzle-solver.git)
cd sat-puzzle-solver
pnpm install
```

### JavaScript CLI Usage

```bash
# Run both Brute Force (if <= 25 vars) and DPLL
node src/main.js ./tests/sample.cnf

# Run only DPLL and print the complete assignment (no truncation)
node src/main.js --dpll --full ./tests/satlib_50vars_sat.cnf

# Run multiple files in one invocation
node src/main.js ./tests/sample.cnf ./tests/sample2.cnf
```

### Smoke Tests

Runs Node's built-in `assert` suite to verify the parser, both solvers, and empty-clause handling:

```bash
pnpm test
```

### C Engine Compilation

```bash
cd c-engine
make

# Run on a DIMACS CNF file
./sat-solver --dpll --full ../tests/satlib_50vars_sat.cnf

# Machine-readable output (used by the benchmark harness)
./sat-solver --dpll --auto ../tests/sample.cnf

# Clean build artifacts
make clean
```

### 📦 Extracting the SATLIB Dataset

The raw SATLIB suites are stored as compressed archives under `archive/` to keep the repository lightweight. Extract them into `tests/` before running large benchmarks:

```bash
cd archive/
mkdir -p ../tests/uf20-91 ../tests/uf50-218 ../tests/uuf50-218
tar -xzf uf20-91.tar.gz -C ../tests/uf20-91/
tar -xzf uf50-218.tar.gz -C ../tests/uf50-218/
tar -xzf uuf50-218.tar.gz -C ../tests/uuf50-218/
```

### 📊 Automated Benchmarking (`pnpm benchmark`)

The Node.js benchmark harness runs either or both engines on the exact same resolved file list, auto-building the C binary via `make` if needed:

```bash
# View all CLI flags and options
pnpm benchmark --help

# Compare both JS and C across both solvers on 100 random SATLIB files
pnpm benchmark --both --mode both --random --limit 100 --output results/random.json

# Benchmark C DPLL on 50-variable UNSAT instances
pnpm benchmark --dir ./tests/uuf50.218 --engine c --mode dpll --limit 100

# Output summary + per-file results as JSON to stdout
pnpm benchmark --random --limit 25 --json --detailed
```

> For all CLI flags, validation rules, and the C `--auto` IPC protocol, see the [Benchmark CLI Reference](./docs/benchmarks/cli-reference.md).

## ❌ Error Handling & Test Cases

| Scenario                   | Behavior                                                        |
| :------------------------- | :-------------------------------------------------------------- |
| **File not found**         | Prints an error message and exits / skips file.                 |
| **Missing file path**      | Prints usage instructions and exits with status `1`.            |
| **Empty clause (`0`)**     | Preserved as `[]` and immediately evaluated as `UNSATISFIABLE`. |
| **Variables > 25**         | Skips Brute Force with a warning (`SKIPPED` in benchmark mode). |
| **Unmatched clause count** | Accepted without error (accommodates SATLIB trailing metadata). |

### Core Test Fixtures

| File                      | Variables | Clauses | Expected Result | Solver |
| :------------------------ | :-------: | :-----: | :-------------: | :----: |
| `sample.cnf`              |     3     |    2    |  `SATISFIABLE`  |  Both  |
| `sample2.cnf`             |     2     |    2    |  `SATISFIABLE`  |  Both  |
| `benchmark.cnf`           |    10     |   10    |  `SATISFIABLE`  |  Both  |
| `empty_clause.cnf`        |     2     |    2    | `UNSATISFIABLE` |  Both  |
| `satlib_50vars_sat.cnf`   |    50     |   218   |  `SATISFIABLE`  |  DPLL  |
| `satlib_50vars_unsat.cnf` |    50     |   218   | `UNSATISFIABLE` |  DPLL  |

> For the full 100-file SATLIB (`uf20`, `uf50`, `uuf50`) JS vs. C comparative results, see [Performance Analysis](./docs/benchmarks/benchmarking.md).

## 📖 Project Documentation

> **Live Site:** [rafisarkar0128.github.io/sat-puzzle-solver](https://rafisarkar0128.github.io/sat-puzzle-solver/)

- [Documentation Home](./docs/index.md) · [Architecture Overview](./docs/architecture.md) · [Project Structure](./docs/project-structure.md)
- **Theory:** [Propositional Logic & CNF](./docs/theory/propositional-logic-and-cnf.md) · [Truth Tables & Brute Force](./docs/theory/truth-tables-and-brute-force.md) · [The DPLL Algorithm](./docs/theory/dpll-algorithm.md)
- **Implementation:** [DIMACS Format](./docs/implementation/dimacs-format.md) · [JS DPLL Walkthrough](./docs/implementation/js-dpll-walkthrough.md) · [C Engine Architecture](./docs/implementation/c-engine-architecture.md) · [C Memory Safety](./docs/implementation/c-memory-safety.md)
- **Benchmarks:** [JS vs. C Performance](./docs/benchmarks/benchmarking.md) · [Benchmark CLI Reference](./docs/benchmarks/cli-reference.md)

## 🤝 Team Members

- **[Md. Rafi Sarkar](https://github.com/rafisarkar0128)**
- **[Irfan Chowdhury](https://github.com/IrfanGalib)**
- **[Saffat Wahid](https://github.com/saffat111)**

## 📚 References & Further Reading

- [DIMACS CNF Format](https://jix.github.io/varisat/manual/0.2.0/formats/dimacs.html)
- [SATLIB Benchmark Problems](https://www.cs.ubc.ca/~hoos/SATLIB/benchm.html)
- [DPLL Algorithm — Wikipedia](https://en.wikipedia.org/wiki/DPLL_algorithm)
- [Handbook of Satisfiability](https://www.iospress.com/catalog/books/handbook-of-satisfiability) (Biere et al.) & [MiniSat](http://minisat.se/)

## 🔭 Future Work

- **Web Visualizer:** A browser-based frontend using the existing JS solver modules and Web Workers for step-by-step DPLL visualization.
- **Solver Optimizations:** Two-watched literals (2WL) for faster unit propagation and Conflict-Driven Clause Learning (CDCL).
- **Parser Hardening:** Strict multi-line clause support and incremental SAT solving.

> [!IMPORTANT]
> Developed for **CSE173 — Discrete Mathematics** at **North South University** for educational purposes, prioritizing algorithmic clarity, clean architecture, and empirical comparison over production-scale SAT solving.

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
