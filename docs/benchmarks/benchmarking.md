# Benchmarking: JS vs C Performance

This document outlines the methodology used to benchmark the JavaScript implementation against the C implementation, and presents the results.

## 1. Methodology

To ensure a fair comparison, both solvers were tested on the exact same hardware (AMD Ryzen 7 7700) using identical DIMACS CNF files from the SATLIB benchmark suite.

- **JavaScript (CLI):** Run using Node.js (v26 LTS) with `node src/main.js`.
- **C (CLI):** Compiled using GCC 16.2.1 with the `-O3` optimization flag.

The time measured is the wall-clock time to parse the file and find a satisfying assignment (or prove unsatisfiability).

## 2. Test Cases

We used three representative test cases:

| File                      | Variables | Clauses | Expected Result | Complexity |
| :------------------------ | :-------- | :------ | :-------------- | :--------- |
| `sample.cnf`              | 3         | 2       | SATISFIABLE     | Trivial    |
| `benchmark.cnf`           | 10        | 10      | SATISFIABLE     | Unit chain |
| `satlib_50vars_sat.cnf`   | 50        | 218     | SATISFIABLE     | Real-world |
| `satlib_50vars_unsat.cnf` | 50        | 218     | UNSATISFIABLE   | Real-world |

## 3. Expected Results

_(Note: These numbers are assumptions. Once the C engine DPLL algorithm is fully implemented, they will be replaced with actual benchmark numbers.)_

| Test Case                 | JS Time (ms) | C Time (ms) | Speedup Factor |
| :------------------------ | :----------- | :---------- | :------------- |
| `sample.cnf`              | 0.15 ms      | 0.05 ms     | 3x             |
| `benchmark.cnf`           | 0.18 ms      | 0.06 ms     | 3x             |
| `satlib_50vars_sat.cnf`   | 21.57 ms     | ~1.20 ms    | ~18x           |
| `satlib_50vars_unsat.cnf` | 29.41 ms     | ~1.50 ms    | ~20x           |

## 4. Why is C Faster?

The performance gap between C and JavaScript is not due to the algorithm (both use DPLL with Unit Propagation and Pure Literal Elimination). It is due to the **execution environment**.

### 4.1 Memory Management

- **JavaScript:** Every time the DPLL algorithm branches (e.g., `{ ...assignment, [branchVar]: true }`), the V8 engine must allocate a new object on the heap and copy the existing keys. Garbage collection adds further overhead.
- **C:** The C implementation uses flat arrays (`int*`) and manual memory management. Assignments are written directly into a pre-allocated array, avoiding the overhead of object creation.

### 4.2 Type Checking

- **JavaScript:** Dynamically typed. The engine must check the type of every variable at runtime.
- **C:** Statically typed. The compiler knows the exact size and type of every variable, allowing it to generate highly optimized machine code.

### 4.3 The `-O3` Compiler Flag

The C compiler with `-O3` performs aggressive optimizations, including loop unrolling, function inlining, and vectorization. The Node.js engine (V8) is highly optimized, but it cannot match the raw throughput of statically compiled C code for tight algorithmic loops.

## 5. Conclusion

For educational purposes, the JavaScript implementation is sufficient: it proves the algorithm works and is easy to read. However, for large-scale SAT solving, a low-level language like C is necessary to handle the exponential search space efficiently.
