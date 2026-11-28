# Architecture Overview

The SAT Puzzle Solver is built using a modular architecture to separate concerns.

## 1. Parsing (`src/parser.js`)

Reads the DIMACS `.cnf` format and converts it into a JavaScript object containing the number of variables, the number of clauses, and an array of clauses.

## 2. Evaluation (`src/evaluator.js`)

A brute-force solver used for validation. It tests every possible combination of True/False (\(2^n\)) against the parsed clauses. This is only viable for small inputs due to exponential time complexity.

## 3. DPLL Algorithm (`src/dpll.js`)

The primary solver. It uses recursive backtracking, unit propagation, and pure literal elimination to drastically reduce the search space compared to brute force.

## 4. User Interface (`ui/`)

A web-based frontend that utilizes Web Workers to run the solver without freezing the browser.
