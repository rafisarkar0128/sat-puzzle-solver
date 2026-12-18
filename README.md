# 🧠 SAT Puzzle Solver

A Boolean Satisfiability (SAT) Solver developed as part of the **CSE173 - Discrete Mathematics** course in the **Department of Electrical & Computer Engineering** at **North South University**. This project encodes combinatorial puzzles into Conjunctive Normal Form (CNF) and utilizes the DPLL algorithm to find satisfying truth assignments.

## 🧪 Project Status

> **✅ Phase 1 & Phase 2 Complete — Final Refinement & Submission** 🚧
> _Both the JavaScript core logic and the C shadow build (DIMACS parser, brute-force solver, and DPLL with Unit Propagation + Pure Literal Elimination) are **fully implemented, tested, and benchmarked against SATLIB instances**. The project is now in its final refinement phase: CLI output ergonomics (file output / TTY-aware colors), README trimming, documentation sync, IEEE style report finalization, and submission preparation._

## 🎯 Project Goals & Scope

The objective of this project is to design, implement, and visualize a Boolean Satisfiability (SAT) Solver capable of determining if a given logical formula can be satisfied, and if so, providing the valid truth assignments.

### 1. The Core Engine (Algorithmic)

- **DIMACS Parsing:** Build a robust parser capable of reading standard DIMACS `.cnf` (Conjunctive Normal Form) files, correctly interpreting variables, clauses, and negations.
- **DPLL Implementation:** Implement the Davis-Putnam-Logemann-Loveland (DPLL) algorithm. This includes:
    - Unit Propagation
    - Pure Literal Elimination
    - Recursive Backtracking Search

### 2. The Visual Interface (Interactive) — ❌ Cancelled

_A web-based UI with step-by-step visualization and Web Workers was scoped early on but dropped; the CLI is the sole deliverable._

### 3. The Performance Benchmark (Experimental)

- **Cross-Language Comparison:** To demonstrate engineering trade-offs, the core solver logic will also be implemented in C. We will benchmark the JavaScript CLI implementation against the C CLI implementation to analyze the performance gap between high-level and low-level languages when dealing with NP-Complete problems.

## 🛠️ Tech Stack & Architecture

Our project is split into two distinct phases: a functional group prototype and an experimental performance benchmark.

### Phase 1: The Group Prototype

- **Core Logic:** JavaScript (Node.js) using ES Modules.
- **Package Manager:** `pnpm` for fast, disk-efficient dependency management.
- **Code Formatting:** `Prettier` for consistent code style.
- **CLI Output:** `Chalk` for readable terminal logs during testing.
- **Data Format:** Standard DIMACS CNF (`.cnf` files).
- **CLI Architecture:** Accepts file paths via command-line arguments (`process.argv`) with built-in validation and error handling.

### Phase 2: The Performance Experiment (Shadow Build)

- **Core Logic:** C compiled with `gcc -O3` to demonstrate low-level memory management and execution speed.
- **Memory Discipline:** Fixed-width integer types (`<stdint.h>`) and manual lifecycle management (`init_formula` / `free_formula`) to minimize memory footprint.
- **Architecture:** Modular C sources (`main.c`, `parser.c`, `structures.c`, `brute.c`, `dpll.c`) with shared headers.
- **Benchmarking:** Identical `.cnf` files are run through both the JavaScript CLI and the C engine to record and compare time complexity differences.

## 📚 Learning Outcomes

- **Propositional logic & CNF:** Translating logical formulas into Conjunctive Normal Form and representing them as DIMACS clauses.
- **Inference rules in practice:** Implementing unit propagation as a direct computational analogue of _modus ponens_ and _disjunctive syllogism_, and recognizing how pure literal elimination exploits polarity.
- **Exhaustive proof by contradiction:** Implementing backtracking search to construct an UNSAT proof by exhaustively showing every branch leads to a contradiction.
- **Algorithmic implementation:** Implementing the DPLL algorithm with Unit Propagation and Pure Literal Elimination in both JavaScript and C.
- **Low-level programming:** Writing a memory-efficient C engine (fixed-width integers, manual lifecycle management) and benchmarking it against the JavaScript implementation.
- **File parsing:** Building a robust DIMACS CNF parser that handles real-world SATLIB benchmark files in both languages.
- **CLI design:** Creating a modular command-line interface with argument parsing (`--brute`, `--dpll`, `--full`), safety guards, and truncation control.
- **Cross-language benchmarking:** Automating batch execution through a dedicated Node.js benchmark runner (`pnpm benchmark`) with engine selection, file limits, output redirection, and ANSI-cleaned logs for comparing JavaScript vs C performance on identical SATLIB instances.
- **Software architecture:** Structuring the codebase to separate core logic, CLI, and the C shadow build into modular files.
- **Documentation:** Writing clear, accessible technical documentation for complex algorithms (theory, implementation, and benchmarks).

### 🗂️ Folder Structure (Tentative, subject to change with refinement)

> [!NOTE]
> _This will made to be more consise and give overview of the folder not the files inside, which will be moved to docs/project-structure.md in future._

```text
sat-puzzle-solver/
├── src/                        # Core solver logic (JavaScript)
│   ├── main.js                 # CLI entry point for testing
│   ├── parser.js               # DIMACS CNF file parser
│   ├── evaluator.js            # Brute-force boolean logic evaluation
│   └── dpll.js                 # DPLL algorithm implementation
├── c-engine/                   # C implementation of the solver (shadow build)
│   ├── main.c                  # CLI entry point and orchestrator
│   ├── structures.c            # Lifecycle functions for Formula struct
│   ├── structures.h            # Contains the `typedef struct` definitions
│   ├── parser.c                # DIMACS file reading logic
│   ├── parser.h                # Declares the parser functions
│   ├── brute.c                 # Brute-force truth-table solver
│   ├── brute.h                 # Declares the brute-force functions
│   ├── dpll.c                  # DPLL algorithm implementation
│   ├── dpll.h                  # Declares the DPLL functions
│   ├── colors.h                # ANSI color codes (optional terminal styling subject to change)
│   └── Makefile                # Compiles all .c files together
├── results/                    # Benchmark output files (subject to change with new benchmark runner)
│   ├── js_results_10.txt       # Example: JS benchmark results
│   └── c_results_10.txt        # Example: C benchmark results
├── benchmark/                  # [Planning] Automated benchmarking scripts
│   ├── index.js                # Entry point: parses flags, finds files, runs engine
│   ├── runner.js               # Spawns JS or C solver, captures timing, cleans output
│   └── reporter.js             # Writes results to file, strips ANSI, prints summary
├── runall.sh                   # Automated benchmark runner script (will be deprecated in favor of benchmark/index.js)
├── tests/                      # DIMACS test cases (.cnf files)
│   ├── sample.cnf              # Basic 3-variable test
│   ├── sample2.cnf             # 2-variable unique solution test
│   ├── benchmark.cnf           # 10-variable benchmark test (chain)
│   ├── empty_clause.cnf        # Empty line (with only 0) test file
│   ├── satlib_50vars_sat.cnf   # SATLIB 50-variable (Satisfiable)
│   ├── satlib_50vars_unsat.cnf # SATLIB 50-variable (Unsatisfiable)
│   ├── uf20.91/                # Raw SATLIB 20-var dataset (Gitignored)
│   ├── uf50.218/               # Raw SATLIB 50-var dataset (Gitignored)
│   └── uuf50.218/              # Raw SATLIB 50-var UNSAT dataset (Gitignored)
├── docs/                       # Documentation and algorithm explanations
├── archive/                    # Archived SATLIB datasets (compressed tar.gz format)
├── package.json                # Project metadata and dependencies
├── pnpm-lock.yaml              # Locked dependency versions
├── .prettierrc.json            # Prettier configuration
├── .prettierignore             # Prettier ignore patterns
├── README.md                   # Project overview and landing page
├── LICENSE
├── .gitattributes
└── .gitignore

```

## 🗺️ Development Roadmap (Target Deadline: Dec 20, 2026)

Given the tight schedule here is our focused, week-by-week execution plan:

- **Week 1 (Nov 16 - Nov 22): Setup & Foundation**
    - [x] Initialize GitHub repo, licenses, and folder structure.
    - [x] Implement DIMACS `.cnf` parser (Read file, parse variables, and clauses).
    - [ ] (cancelled) Build basic UI skeleton (Input box, display area, Solve button).
- **Week 2 (Nov 23 - Nov 29): The Brute Force & DPLL Core**
    - [x] Implement brute-force solver (to validate parser).
    - [x] Begin DPLL algorithm implementation in JavaScript.
    - [ ] (cancelled) Wire up the Web Worker to connect the UI to the Core.
- **Week 3 (Nov 30 - Dec 6): Algorithm Polish & Testing**
    - [x] Implement Unit Propagation in DPLL.
    - [x] Implement Pure Literal Elimination in DPLL.
    - [x] Add backtracking logic (complete).
    - [x] Test against standard SATLIB benchmark files.
- **Week 4 (Dec 7 - Dec 13): The C Shadow Build & UI Polish**
    - [x] Port DPLL algorithm to C. (complete)
    - [x] Implement automated benchmarking script (`runall.sh`).
    - [x] Benchmark JS vs C solver times.
    - [ ] (cancelled) Finalize UI visualizations (show variable assignments clearly).
- **Week 5 (Dec 14 - Dec 19): Documentation & Final Submission**
    - [ ] Write final report and architecture docs. (Partially done)
    - [ ] Record demo video / prepare final presentation.
    - [ ] Clean up GitHub commits and submit!

## ❌ Error Handling & Test Cases

The solver handles malformed inputs gracefully:

### Parser Errors

```txt
File not found → "Error: File not found at path: ..."
Invalid header → Silently accepted (clause count is not verified against declared count)
Empty clause → Treated as FALSE (formula is UNSATISFIABLE)
```

### CLI Errors

```txt
No file provided → Prints usage instructions and exits.
Unknown flag → Prints usage instructions and exits.
Variables > 25 → Skips brute-force solver (warns user).
```

### Benchmark Test Cases (Sample and is going to be expanded with more SATLIB instances)

| File                      | Variables | Clauses | Expected Result | Solver |
| ------------------------- | --------- | ------- | --------------- | ------ |
| `sample.cnf`              | 3         | 2       | SATISFIABLE     | Both   |
| `sample2.cnf`             | 2         | 2       | SATISFIABLE     | Both   |
| `benchmark.cnf`           | 10        | 10      | SATISFIABLE     | Both   |
| `satlib_50vars_sat.cnf`   | 50        | 218     | SATISFIABLE     | DPLL   |
| `satlib_50vars_unsat.cnf` | 50        | 218     | UNSATISFIABLE   | DPLL   |
| `empty_clause.cnf`        | 2         | 2       | UNSATISFIABLE   | Both   |

## 🤝 Team Members

This project is collaboratively developed by:

- **[Md. Rafi Sarkar](https://github.com/rafisarkar0128)**
- **[Irfan Chowdhury](https://github.com/IrfanGalib)**
- **Saffat Wahid**

## 🚀 Quick Start

> [!NOTE]
> _The project is currently in refinement phase. CLI options are subject to change behavior, more options could be added or removed._

### Prerequisites

- [Node.js](https://nodejs.org/) (v24 LTS or higher)
- [Git](https://git-scm.com/)
- _(Optional for C engine)_ GCC / G++ Compiler

### Installation

```bash
# Clone the repository
git clone https://github.com/rafisarkar0128/sat-puzzle-solver.git

# Navigate into the directory
cd sat-puzzle-solver

# Install dependencies
pnpm install # or npm install if you prefer
```

### Usage

```bash
# Run the solver with a DIMACS CNF file (runs both solvers)
node src/main.js path/to/your/file.cnf

# Show the full variable assignment (no truncation)
node src/main.js --dpll --full ./tests/satlib_50vars_sat.cnf

# Run multiple files at once
node src/main.js ./tests/sample.cnf ./tests/sample2.cnf
```

### Testing

The project includes a basic smoke test suite to verify the parser, both solvers, and the empty-clause handling. It uses Node.js's built-in `assert` module (no external dependencies).

```bash
# Run the smoke tests
pnpm test
```

### (Optional) C Engine Compilation

_Note: The C engine behaves identically to the JavaScript engine for all error cases._

```bash
# Navigate to the C engine directory
cd c-engine

# Compile the C engine
make

# Run the C engine with a DIMACS CNF file
./sat-solver [options] <path/to/your/file.cnf>

# Example:
./sat-solver --dpll --full ../tests/satlib_50vars_sat.cnf

# Clean up compiled binaries
make clean # or rm sat-solver
```

### 📦 Benchmark Dataset (SATLIB)

The full SATLIB benchmark suite is **not** included directly in this repository to keep the clone size small. Instead, the raw datasets are provided as compressed archives in the `archive/` folder.

**To run the automated benchmarks:**

```bash
# Linux only (requires tar)
cd archive/
tar -xzf uf20-91.tar.gz -C ../tests/
tar -xzf uf50-218.tar.gz -C ../tests/
tar -xzf uuf50-218.tar.gz -C ../tests/
```

> [!NOTE]
> _The benchmark datasets are provided for testing purposes only. Please ensure you have the necessary permissions to use these datasets._

### 📊 Automated Benchmarking (CLI, Subject to Change)

The project includes a shell script (`runall.sh`) to run the solver against a directory of `.cnf` files and capture the results.

**Usage:**

```bash
# Run 100 tests from the uf20.91 directory using the C engine
./runall.sh ./tests/uf20.91 --limit 10 --engine c --output results/c_results.txt

# Run 100 tests from the uuf50.218 directory using the JavaScript engine
./runall.sh ./tests/uuf50.218 --limit 10  --engine js --output results/js_results.txt
```

```bash
# get used to the cli
pnpm benchmark --help

# Run 10 tests from the uf20.91 directory using the C engine
pnpm benchmark ./tests/uf20.91 --limit 10 --engine js --output results/js_results.txt
```

> [!NOTE]
> _The `runall.sh` script is a temporary solution. A more robust Node.js benchmark runner is planned for future releases._

## 📚 References & Resources

- [DIMACS CNF Format](https://jix.github.io/varisat/manual/0.2.0/formats/dimacs.html)
- [DPLL Algorithm Explained](https://en.wikipedia.org/wiki/DPLL_algorithm)
- [SATLIB - Benchmark Problems](https://www.cs.ubc.ca/~hoos/SATLIB/benchm.html)
- [Web Workers Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
- [Node.js Documentation](https://nodejs.org/en/docs/)
- [Prettier Code Formatter](https://prettier.io/)
- [Chalk Terminal Styling](https://www.npmjs.com/package/chalk)
- [PNPM Package Manager](https://pnpm.io/)
- [GCC Compiler Documentation](https://gcc.gnu.org/onlinedocs/)
- [C11 Standard (ISO/IEC 9899:2011)](https://www.iso.org/standard/57853.html)
- [Makefile Tutorial](https://www.gnu.org/software/make/manual/make.html)

### 📖 Project Documentation

> [!NOTE]
> _This documentation is a work in progress and will be shifted to a website hosted with github.io domain. Also, most of the stuff shown here would be shifted to docs with more details._

- [Documentation Home](./docs/index.md)
- [Architecture Overview](./docs/architecture.md)

#### Theory

- [Propositional Logic and CNF](./docs/theory/propositional-logic-and-cnf.md)
- [Truth Tables and Brute Force](./docs/theory/truth-tables-and-brute-force.md)
- [The DPLL Algorithm](./docs/theory/dpll-algorithm.md)

#### Implementation

- [The DIMACS Format](./docs/implementation/dimacs-format.md)
- [JavaScript DPLL Walkthrough](./docs/implementation/js-dpll-walkthrough.md)
- [C Engine Architecture](./docs/implementation/c-engine-architecture.md)
- [C Memory Safety](./docs/implementation/c-memory-safety.md)

#### Benchmarks

- [Performance Analysis](./docs/benchmarks/benchmarking.md)

> [!TIP]
> For a deeper dive into modern SAT solving, see the [Handbook of Satisfiability](https://www.iospress.com/catalog/books/handbook-of-satisfiability) (Biere et al.) or the [MiniSat](http://minisat.se/) solver source code.

> [!IMPORTANT]
> This project is a part of the **CSE173 - Discrete Mathematics** course at **North South University**. It is intended for educational purposes and to demonstrate the practical application of theoretical concepts in computer science. Software design, algorithmic efficiency, and code readability are prioritized over production-level robustness. And all copyright and intellectual property rights belong to the respective authors and contributors.

## 🔭 Future Work

- **Web UI (preferred next step):** A browser-based visualizer using the existing JavaScript solver modules and Web Workers. Chosen over a native C GUI because HTML/JS gives layout, styling, and threading with far less boilerplate.
- **Native C GUI (alternative):** GTK or Qt binding to the C engine. Deferred because widget management and cross-platform packaging add significant overhead compared to the web approach.
- **Solver optimizations:** Watched-literal propagation and conflict-driven clause learning (CDCL).
- **Parser Improvements:** Support for incremental SAT solving and more robust error handling.

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
