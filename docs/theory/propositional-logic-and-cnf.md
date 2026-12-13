# Propositional Logic and CNF

This document explains the core concepts of Boolean satisfiability (SAT) and the Conjunctive Normal Form (CNF) format used throughout this project.

## 1. Variables and Truth Values

In Boolean logic, a **variable** (often represented as `x`, `y`, or `x1`, `x2`) can hold exactly one of two values:

- `True`
- `False`

An **assignment** is a mapping of variables to their truth values. For example, `{ x1: True, x2: False }` is an assignment.

## 2. Literals

A **literal** is either a variable or its negation:

- **Positive literal:** `x` (meaning "x is True")
- **Negative literal:** `¬x` (meaning "x is False")

In this project's code, literals are represented as signed integers:

- `1` represents `x1`
- `-1` represents `¬x1`

## 3. Clauses

A **clause** is a disjunction (an OR) of literals. A clause is satisfied if _at least one_ of its literals is true.

- Example: `(x1 OR ¬x2 OR x3)`
- In code: `[1, -2, 3]`

A **unit clause** is a clause with exactly one literal. It forces that variable to a specific value. For example, `[5]` means `x5` must be True.

An **empty clause** (a clause with no literals) is always false. In code, this is represented as an empty array `[]`.

## 4. Conjunctive Normal Form (CNF)

A formula is in **Conjunctive Normal Form (CNF)** if it is a conjunction (an AND) of clauses.

For example:

```text
(x1 OR ¬x2) AND (x2 OR x3) AND (¬x1 OR ¬x3)
```

In this project, a CNF formula is represented as an array of clauses (which are arrays of integers):

```javascript
[
    [1, -2],
    [2, 3],
    [-1, -3],
];
```

### Why CNF?

Many problems (like Sudoku, scheduling, and circuit verification) can be translated into CNF. Once a problem is in CNF, a SAT solver can determine if a solution exists. This is why CNF is the standard input format for SAT solvers (including the DIMACS format used here).

## 5. Satisfiability (SAT)

A formula is satisfiable (SAT) if there exists at least one assignment of True/False to its variables that makes the entire formula evaluate to True.

For the formula `(x1 OR ¬x2) AND (x2 OR x3)`:

- The assignment `{ x1: True, x2: True, x3: False }` satisfies it.
- The assignment `{ x1: False, x2: True, x3: False }` does not satisfy it (because the first clause is false).

If no assignment can satisfy the formula, it is unsatisfiable (UNSAT).

## Summary

| Term     | Meaning                         | Code Representation   |
| -------- | ------------------------------- | --------------------- |
| Variable | A boolean value                 | `1`, `2`, `3`         |
| Literal  | A variable or its negation      | `1`,`-1`              |
| Clause   | An OR of literals               | `[1, -2]`             |
| CNF      | An AND of clauses               | `[[1, -2], [2]]`      |
| SAT      | There exists a valid assignment | `{1: true, 2: false}` |
| UNSAT    | No valid assignment exists      | `null`                |
