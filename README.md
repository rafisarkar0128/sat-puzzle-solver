# 🧠 SAT Puzzle Solver

A visual Boolean Satisfiability (SAT) Solver developed as part of the **CSE173 - Discrete Mathematics** course in the **Department of Electrical & Computer Engineering** at **North South University**. This project encodes combinatorial puzzles into Conjunctive Normal Form (CNF) and utilizes the DPLL algorithm to find satisfying truth assignments.

## 🧪 Project Status

> **🚧 Active Development (Phase 1: Prototype)** 🚧
> _This repository is currently in the initial setup and architecture phase. The core group implementation will be built in JavaScript, with a parallel C++ performance-rewrite scheduled for later in the semester._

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

- **Cross-Language Comparison:** To demonstrate engineering trade-offs, the core solver logic will also be implemented in C++. We will benchmark the JavaScript Web Worker implementation against the C++ implementation to analyze the performance gap between high-level and low-level languages when dealing with NP-Complete problems.

## 🛠️ Tech Stack & Architecture

Our project is split into two distinct phases: a functional group prototype and an experimental performance benchmark.

### Phase 1: The Group Prototype

- **Core Logic:** JavaScript (Node.js) for fast iteration and easier group collaboration.
- **Frontend UI:** HTML5, CSS3, and Vanilla JavaScript (or React, pending team decision).
- **Concurrency:** HTML5 **Web Workers** to run the solver in the background, preventing the browser from freezing during heavy recursion.
- **Data Format:** Standard DIMACS CNF (`.cnf` files).

### Phase 2: The Performance Experiment (Shadow Build)

- **Core Logic:** C++ compiled with `g++` to demonstrate low-level memory management and execution speed.
- **Benchmarking:** We will run identical `.cnf` files through both the JS Web Worker and the C++ engine to record and visualize the time complexity differences.

### 🗂️ Planned Folder Structure

To keep the repository organized, we will adhere to the following structure:

```text
sat-puzzle-solver/
├── src/                  # Core solver logic (JavaScript)
│   ├── parser.js         # DIMACS CNF file parser
│   ├── dpll.js           # DPLL algorithm implementation
│   └── evaluator.js      # Boolean logic evaluation
├── ui/                   # Frontend interface
│   ├── index.html        # Main UI layout
│   ├── style.css         # Styling
│   └── app.js            # Web Worker integration & UI logic
├── cpp-engine/           # (Phase 2) High-performance C++ Solver
│   ├── main.cpp          # C++ DPLL implementation
│   └── Makefile          # Build instructions
├── tests/                # DIMACS test cases (.cnf files)
├── docs/                 # Additional documentation and algorithm explanations
├── README.md             # Project overview (This file)
├── LICENSE               # MIT License
└── .gitignore            # Node.js and C++ ignore rules
```

## 🗺️ Development Roadmap (Target Deadline: Dec 20)

Given the tight schedule here is our focused, week-by-week execution plan:

- **Week 1 (Nov 16 - Nov 22): Setup & Foundation**
    - [x] Initialize GitHub repo, licenses, and folder structure.
    - [ ] Implement DIMACS `.cnf` parser (Read file, parse variables, and clauses).
    - [ ] Build basic UI skeleton (Input box, display area, Solve button).
- **Week 2 (Nov 23 - Nov 29): The Brute Force & DPLL Core**
    - [ ] Implement brute-force solver (to validate parser).
    - [ ] Begin DPLL algorithm implementation in JavaScript.
    - [ ] Wire up the Web Worker to connect the UI to the Core.
- **Week 3 (Nov 30 - Dec 6): Algorithm Polish & Testing**
    - [ ] Implement Unit Propagation and Pure Literal Elimination in DPLL.
    - [ ] Add backtracking logic.
    - [ ] Test against standard SATLIB benchmark files.
- **Week 4 (Dec 7 - Dec 13): The C++ Shadow Build & UI Polish**
    - [ ] Port DPLL algorithm to C++.
    - [ ] Benchmark JS vs C++ solver times.
    - [ ] Finalize UI visualizations (show variable assignments clearly).
- **Week 5 (Dec 14 - Dec 19): Documentation & Final Submission**
    - [ ] Write final report and architecture docs.
    - [ ] Record demo video / prepare final presentation.
    - [ ] Clean up GitHub commits and submit!

## 🤝 Team Members

This project is collaboratively developed by:

- **[Md. Rafi Sarkar](https://github.com/rafisarkar0128)** - Lead Architect & Core Algorithm Developer <!--(JavaScript DPLL & C++ Benchmark)-->
- **[Team Member 2 Name]** - Frontend UI Developer <!--(HTML/CSS/React & Visualization)-->
- **[Team Member 3 Name]** - Integration & Documentation <!--(Web Worker bridging, Testing, & Final Report)-->

## 🚀 Quick Start

_Note: The project is currently in active development. Full installation instructions will be updated as code is pushed._

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)
- _(Optional for C++ engine)_ GCC / G++ Compiler

### Installation

```bash
# Clone the repository
git clone https://github.com/rafisarkar0128/sat-puzzle-solver.git

# Navigate into the directory
cd sat-puzzle-solver

# (Coming soon) Install dependencies
# npm install
```

## 📚 References & Resources

- [DIMACS CNF Format](https://jix.github.io/varisat/manual/0.2.0/formats/dimacs.html)
- [DPLL Algorithm Explained](https://en.wikipedia.org/wiki/DPLL_algorithm)
- [SATLIB - Benchmark Problems](https://www.cs.ubc.ca/~hoos/SATLIB/benchm.html)

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
