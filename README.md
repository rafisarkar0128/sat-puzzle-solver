# 🧠 SAT Puzzle Solver

A visual Boolean Satisfiability (SAT) Solver developed as part of the **CSE173 - Discrete Mathematics** course in the **Department of Electrical & Computer Engineering** at **North South University**. This project encodes combinatorial puzzles into Conjunctive Normal Form (CNF) and utilizes the DPLL algorithm to find satisfying truth assignments.

## 🧪 Project Status

> **🚧 Active Development (Phase 1: Core Logic)** 🚧
> _The DIMACS parser, brute-force validation engine, and the core DPLL algorithm (with Unit Propagation and Pure Literal Elimination) are fully implemented and passing SATLIB benchmarks via CLI. **The C engine parser is now working and will be modularized into separate files (`parser.c`, `dpll.c`) in the next phase.** Web Worker integration is currently in development._

## 🎯 Project Goals & Scope

The objective of this project is to design, implement, and visualize a Boolean Satisfiability (SAT) Solver capable of determining if a given logical formula can be satisfied, and if so, providing the valid truth assignments.

### 1. The Core Engine (Algorithmic)

- **DIMACS Parsing:** Build a robust parser capable of reading standard DIMACS `.cnf` (Conjunctive Normal Form) files, correctly interpreting variables, clauses, and negations.
- **DPLL Implementation:** Implement the Davis-Putnam-Logemann-Loveland (DPLL) algorithm. This includes:
    - Unit Propagation
    - Pure Literal Elimination
    - Recursive Backtracking Search

### 2. The Visual Interface (Interactive)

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
- **Benchmarking:** We will run identical `.cnf` files through both the (Planned) JS Web Worker and the C engine to record and visualize the time complexity differences.

> [!NOTE]
> The C engine is currently a monolithic implementation with all logic in `main.c`. It will be modularized into separate files (`parser.c`, `dpll.c`) in the next phase to improve maintainability and readability.
> Also there will be aggressive optimizations to keep the memory usages low and stuff like `<stdint.h>` will be used to reduce memory footprint. The C engine will also be benchmarked against the (Planned) JS Web Worker implementation to analyze performance differences.

### 🗂️ Current Folder Structure

```text
sat-puzzle-solver/
├── src/                        # Core solver logic (JavaScript)
│   ├── main.js                 # CLI entry point for testing
│   ├── parser.js               # DIMACS CNF file parser
│   ├── evaluator.js            # Brute-force boolean logic evaluation
│   └── dpll.js                 # DPLL algorithm implementation
├── ui/                         # Frontend interface (In Progress, Still in Planning Phase)
│   ├── index.html
│   ├── style.css
│   └── app.js
├── c-engine/                   # [Partially Implemented] C implementation of the DPLL algorithm
│   ├── main.c                  # Only handles CLI arguments and calling functions (Acts as a monolithic entry point for now)
│   ├── structures.h            # Contains the `typedef struct` definitions
│   ├── parser.c                # Contains the file reading logic
│   ├── parser.h                # Declares the parser functions
│   ├── dpll.c                  # Contains the DPLL logic
│   ├── dpll.h                  # Declares the DPLL functions
│   └── Makefile                # Compiles all .c files together
├── tests/                      # DIMACS test cases (.cnf files)
│   ├── sample.cnf              # Basic 3-variable test
│   ├── sample2.cnf             # 2-variable unique solution test
│   ├── benchmark.cnf           # 10-variable benchmark test (chain)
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

## 🗺️ Development Roadmap (Target Deadline: Dec 20)

Given the tight schedule here is our focused, week-by-week execution plan:

- **Week 1 (Nov 16 - Nov 22): Setup & Foundation**
    - [x] Initialize GitHub repo, licenses, and folder structure.
    - [x] Implement DIMACS `.cnf` parser (Read file, parse variables, and clauses).
    - [ ] Build basic UI skeleton (Input box, display area, Solve button).
- **Week 2 (Nov 23 - Nov 29): The Brute Force & DPLL Core**
    - [x] Implement brute-force solver (to validate parser).
    - [x] Begin DPLL algorithm implementation in JavaScript.
    - [ ] Wire up the Web Worker to connect the UI to the Core.
- **Week 3 (Nov 30 - Dec 6): Algorithm Polish & Testing**
    - [x] Implement Unit Propagation in DPLL.
    - [x] Implement Pure Literal Elimination in DPLL.
    - [x] Add backtracking logic (Already implemented, but can refine).
    - [x] Test against standard SATLIB benchmark files.
- **Week 4 (Dec 7 - Dec 13): The C Shadow Build & UI Polish**
    - [x] Port DPLL algorithm to C. (Monolithic `main.c` for now, will modularize later.)
    - [ ] Benchmark JS vs C solver times.
    - [ ] Finalize UI visualizations (show variable assignments clearly).
- **Week 5 (Dec 14 - Dec 19): Documentation & Final Submission**
    - [ ] Write final report and architecture docs.
    - [ ] Record demo video / prepare final presentation.
    - [ ] Clean up GitHub commits and submit!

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
```

### Testing

_Nothing is implemented yet._

```bash
# Run the test suite (if implemented)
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
- [Makefile Tutorial](https://www.gnu.org/software/make/manual/make.html)

> [!NOTE]
> There will be dedicated documentation for the DPLL algorithm, including pseudocode, flowcharts, and complexity analysis, in the `docs/` folder. This will be updated as the project progresses.

> [!IMPORTANT]
> This project is a part of the **CSE173 - Discrete Mathematics** course at **North South University**. It is intended for educational purposes and to demonstrate the practical application of theoretical concepts in computer science. Software design, algorithmic efficiency, and code readability are prioritized over production-level robustness. And all copyright and intellectual property rights belong to the respective authors and contributors.

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
