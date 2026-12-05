# Architecture Overview

## 1. Parsing (`src/parser.js`)

Reads the DIMACS `.cnf` format and converts it into a JavaScript object containing the number of variables, the number of clauses, and an array of clauses.

## 2. Evaluation (`src/evaluator.js`)

A brute-force solver used for validation. It tests every possible combination of True/False (\(2^n\)) against the parsed clauses. This is only viable for small inputs due to exponential time complexity.

## 3. DPLL Algorithm (`src/dpll.js`)

The primary solver. It uses:

- **Unit Propagation:** If a clause has only one unassigned literal, it is forced to `True`.
- **Pure Literal Elimination:** If a variable appears only as positive (or only as negative) in the formula, it is assigned the value that makes it `True`.
- **Recursive Backtracking:** If a branch leads to a contradiction, the algorithm backtracks and tries the opposite assignment.

This drastically reduces the search space compared to brute force.

## 4. User Interface (`ui/`)

A web-based frontend that utilizes Web Workers to run the solver without freezing the browser.
