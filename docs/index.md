# SAT Puzzle Solver Documentation

Welcome to the documentation for the SAT Puzzle Solver, a project developed for CSE173 (Discrete Mathematics) at North South University.

This solver takes a Boolean formula in Conjunctive Normal Form (CNF) and determines if it is satisfiable (SAT) or unsatisfiable (UNSAT) using the DPLL algorithm.

## 🚀 Quick Start

To run the JavaScript CLI:

```bash
node src/main.js --dpll ./tests/sample.cnf
```

## Architecture Overview

Here is a high-level overview of the architecture of the SAT Puzzle Solver:

- [Architecture Overview](./architecture.md)

## 📚 Documentation Structure

This documentation is split into three main sections:

### 1. Theory

- [Propositional Logic and CNF](./theory/propositional-logic-and-cnf.md)
- [Truth Tables and Brute Force](./theory/truth-tables-and-brute-force.md)
- [The DPLL Algorithm](./theory/dpll-algorithm.md)

### 2. Implementation

- [The DIMACS Format](./implementation/dimacs-format.md)
- [JavaScript DPLL Walkthrough](./implementation/js-dpll-walkthrough.md)
- [C Engine Architecture](./implementation/c-engine-architecture.md)
- [C Memory Safety](./implementation/c-memory-safety.md)

### 3. Benchmarks

- [Performance Analysis](./benchmarks/benchmarking.md)
