# 🧠 SAT Puzzle Solver

A visual Boolean Satisfiability (SAT) Solver developed as part of the **CSE173 - Discrete Mathematics** course in the **Department of Electrical & Computer Engineering** at **North South University**. This project encodes combinatorial puzzles into Conjunctive Normal Form (CNF) and utilizes the DPLL algorithm to find satisfying truth assignments.

## 🧪 Project Status

> **🚧 Active Development (Phase 1.5: Refinement & C Engine)** 🚧
> _The JavaScript core logic (DIMACS parser, brute-force evaluator, and DPLL with Unit Propagation + Pure Literal Elimination) is **fully complete and passing SATLIB benchmarks**. The C engine now includes a working DIMACS parser and brute-force solver, with the DPLL algorithm in progress. Current focus is on finalizing the C DPLL port, running cross-language benchmarks, and preparing the final report._

## 🎯 Project Goals & Scope

The objective of this project is to design, implement, and visualize a Boolean Satisfiability (SAT) Solver capable of determining if a given logical formula can be satisfied, and if so, providing the valid truth assignments.

### 1. The Core Engine (Algorithmic)

- **DIMACS Parsing:** Build a robust parser capable of reading standard DIMACS `.cnf` (Conjunctive Normal Form) files, correctly interpreting variables, clauses, and negations.
- **DPLL Implementation:** Implement the Davis-Putnam-Logemann-Loveland (DPLL) algorithm. This includes:
    - Unit Propagation
    - Pure Literal Elimination
    - Recursive Backtracking Search

### 2. The Visual Interface (Interactive)

_(This is a **planned goal** and is subject to time constraints. The core CLI-based solver is the primary deliverable.)_

- **User Input:** Provide a web-based interface where users can manually type in logic clauses or upload `.cnf` files.
- **Visualization:** Display the step-by-step execution of the algorithm. Users should be able to see which variables are being assigned `True` or `False`, and watch the algorithm backtrack when it hits a contradiction.
- **Performance:** Utilize Web Workers to offload the heavy computation, ensuring the browser UI never freezes during complex problem solving.

### 3. The Performance Benchmark (Experimental)

- **Cross-Language Comparison:** To demonstrate engineering trade-offs, the core solver logic will also be implemented in C. We will benchmark the JavaScript Web Worker implementation against the C implementation to analyze the performance gap between high-level and low-level languages when dealing with NP-Complete problems.

## 🛠️ Tech Stack & Architecture

Our project is split into two distinct phases: a functional group prototype and an experimental performance benchmark.

### Phase 1: The Group Prototype

- **Core Logic:** JavaScript (Node.js) using ES Modules.
- **Package Manager:** `pnpm` for fast, disk-efficient dependency management.
- **Code Formatting:** `Prettier` for consistent code style.
- **CLI Output:** `Chalk` for readable terminal logs during testing.
- **Frontend UI:** HTML5, CSS3, and Vanilla JavaScript.
- **Concurrency:** HTML5 **Web Workers** to run the solver in the background.
- **Data Format:** Standard DIMACS CNF (`.cnf` files).
- **CLI Architecture:** Accepts file paths via command-line arguments (`process.argv`) with built-in validation and error handling.

> [!NOTE]
> The main function displays a beautiful CLI interface to get started. The `--timer` option will show a live progress timer, and the `--full` option will display the complete variable assignment without truncation.

### Phase 2: The Performance Experiment (Shadow Build)

- **Core Logic:** C compiled with `gcc -O3` to demonstrate low-level memory management and execution speed.
- **Benchmarking:** We will run identical `.cnf` files through both the JavaScript CLI and the C engine to record and visualize the time complexity differences.

> [!NOTE]
> The C engine is currently a monolithic implementation with all logic in `main.c`. It will be modularized into separate files (`parser.c`, `dpll.c`) in the next phase to improve maintainability and readability.
> Also there will be aggressive optimizations to keep the memory usages low and stuff like `<stdint.h>` will be used to reduce memory footprint. The C engine will be benchmarked directly against the JavaScript CLI implementation to analyze performance differences.

## 📚 Learning Outcomes

- **Algorithmic implementation:** Implementing the DPLL algorithm with Unit Propagation and Pure Literal Elimination.
- **Low-level programming:** Writing a memory-efficient C engine to benchmark against the JavaScript implementation.
- **File parsing:** Building a robust DIMACS CNF parser that handles real-world SATLIB benchmark files.
- **CLI design:** Creating a modular command-line interface with argument parsing, live timers, and safety guards.
- **Software architecture:** Structuring the codebase to separate the core logic, the CLI, and the (planned) UI.
- **Documentation:** Writing clear, accessible technical documentation for complex algorithms.

### 🗂️ Current Folder Structure

```text
sat-puzzle-solver/
├── src/                        # Core solver logic (JavaScript)
│   ├── main.js                 # CLI entry point for testing
│   ├── parser.js               # DIMACS CNF file parser
│   ├── evaluator.js            # Brute-force boolean logic evaluation
│   └── dpll.js                 # DPLL algorithm implementation
├── ui/                         # [Stretch Goal] Frontend interface (Pending time constraints)
│   ├── index.html
│   ├── style.css
│   └── app.js
├── c-engine/                   # [Partially Implemented] C implementation of the DPLL algorithm
│   ├── main.c                  # CLI entry point and orchestrator
│   ├── structures.c            # Lifecycle functions for Formula struct
│   ├── structures.h            # Contains the `typedef struct` definitions
│   ├── parser.c                # DIMACS file reading logic
│   ├── parser.h                # Declares the parser functions
│   ├── brute.c                 # Brute-force truth-table solver
│   ├── brute.h                 # Declares the brute-force functions
│   ├── dpll.c                  # DPLL algorithm implementation (Placeholder)
│   ├── dpll.h                  # Declares the DPLL functions
│   ├── colors.h                # ANSI color codes (optional terminal styling)
│   └── Makefile                # Compiles all .c files together
├── results/                    # Benchmark output files (Gitignored)
│   ├── js_results_10.txt       # Example: JS benchmark results
│   └── c_results_10.txt        # Example: C benchmark results
├── runall.sh                   # Automated benchmark runner script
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
├── package.json                # Project metadata and dependencies
├── pnpm-lock.yaml              # Locked dependency versions
├── README.md
├── LICENSE
└── .gitignore
```

## 🗺️ Development Roadmap (Target Deadline: Dec 20, 2026)

Given the tight schedule here is our focused, week-by-week execution plan:

- **Week 1 (Nov 16 - Nov 22): Setup & Foundation**
    - [x] Initialize GitHub repo, licenses, and folder structure.
    - [x] Implement DIMACS `.cnf` parser (Read file, parse variables, and clauses).
    - [ ] (Stretch Goal) Build basic UI skeleton (Input box, display area, Solve button).
- **Week 2 (Nov 23 - Nov 29): The Brute Force & DPLL Core**
    - [x] Implement brute-force solver (to validate parser).
    - [x] Begin DPLL algorithm implementation in JavaScript.
    - [ ] (Stretch Goal) Wire up the Web Worker to connect the UI to the Core.
- **Week 3 (Nov 30 - Dec 6): Algorithm Polish & Testing**
    - [x] Implement Unit Propagation in DPLL.
    - [x] Implement Pure Literal Elimination in DPLL.
    - [x] Add backtracking logic (Already implemented, but can refine).
    - [x] Test against standard SATLIB benchmark files.
- **Week 4 (Dec 7 - Dec 13): The C Shadow Build & UI Polish**
    - [x] Port DPLL algorithm to C. (Brute-force complete; DPLL in progress.)
    - [x] Implement automated benchmarking script (`runall.sh`).
    - [ ] Benchmark JS vs C solver times.
    - [ ] (Stretch Goal) Finalize UI visualizations (show variable assignments clearly).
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

### Benchmark Test Cases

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

- **[Md. Rafi Sarkar](https://github.com/rafisarkar0128)** - Lead Architect & Core Algorithm Developer (JavaScript DPLL & C Benchmark)
- **[Team Member 2 Name]** - Frontend UI Developer <!--(HTML/CSS/React & Visualization)-->
- **[Team Member 3 Name]** - Integration & Documentation <!--(Web Worker bridging, Testing, & Final Report)-->

## 🚀 Quick Start

_Note: The project is currently in active development. Full installation instructions will be updated as code is pushed._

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

# Run only DPLL with the live timer enabled
node src/main.js --dpll --timer ./tests/satlib_50vars_sat.cnf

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

> [!NOTE]
> The C engine behaves identically to the JavaScript engine for all error cases. The only difference is that the C engine does not currently support the live timer (--timer), as that would require multi-threading.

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

### 📊 Automated Benchmarking

The project includes a shell script (`runall.sh`) to run the solver against a directory of `.cnf` files and capture the results.

**Usage:**

```bash
# Run 100 tests from the uf20.91 directory using the C engine
./runall.sh ./tests/uf20.91 --limit 10 --engine c --output results/c_results.txt

# Run 100 tests from the uuf50.218 directory using the JavaScript engine
./runall.sh ./tests/uuf50.218 --limit 10  --engine js --output results/js_results.txt
```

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

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
