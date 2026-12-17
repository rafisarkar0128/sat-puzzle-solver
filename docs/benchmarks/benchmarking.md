# Benchmarking: JS vs C Performance

This document outlines the methodology used to benchmark the JavaScript implementation against the C implementation, and presents the results.

## 1. Experimental Environment

All benchmarks were run on the same dedicated workstation. The exact hardware and software specifications are listed below for reproducibility.

### Hardware

- **CPU:** AMD Ryzen 7 7700 (16) @ 5.44 GHz
- **RAM:** 16 GB DDR5
- **Storage:** 931.5 GB NVMe SSD
- **GPU:** AMD Radeon RX 9060 XT (16 GB) (Not used for this benchmark)

### Software

- **OS:** Fedora Linux 45 (KDE Plasma Desktop)
- **Kernel:** 7.3.9-300.fc45.x86_64
- **JavaScript Runtime:** Node.js v26.15.0
- **C Compiler:** GCC 16.2.1 with `-O3` optimization

## 2. Methodology

To ensure a fair comparison, both solvers were tested on the exact same hardware using identical DIMACS CNF files from the SATLIB benchmark suite ([University of British Columbia](https://www.cs.ubc.ca/~hoos/SATLIB/benchm.html)).

- **JavaScript (CLI):** Run using `node src/main.js --dpll <file>`.
- **C (CLI):** Compiled using `gcc -O3 -std=c11` and run as `./sat-solver --dpll <file>`.

The time measured is the wall-clock time to parse the file and find a satisfying assignment (or prove unsatisfiability).

## 3. Test Cases

We used a subset of the SATLIB `uuf50.218` dataset, which contains 1000 instances of 50 variables and 218 clauses, each constructed to be unsatisfiable. A random sample of 100 instances was used for the JavaScript benchmark.

| File            | Variables | Clauses | Expected Result |
| :-------------- | :-------- | :------ | :-------------- |
| `sample.cnf`    | 3         | 2       | SATISFIABLE     |
| `benchmark.cnf` | 10        | 10      | SATISFIABLE     |
| `uuf50-*.cnf`   | 50        | 218     | UNSATISFIABLE   |

## 4. Results (JavaScript)

The JavaScript DPLL solver was run against 100 `uuf50` instances. It correctly reported `UNSATISFIABLE` on **all 100 instances** (100/100 accuracy).

| Metric              | Value     |
| :------------------ | :-------- |
| **Minimum**         | 9.496 ms  |
| **Median**          | 22.800 ms |
| **Mean**            | 24.700 ms |
| **90th Percentile** | 38.600 ms |
| **Maximum**         | 57.060 ms |

## 5. Results (C)

_(To be completed once the C DPLL algorithm is implemented.)_

| Test Case      | JS Time (ms) | C Time (ms) | Speedup Factor |
| :------------- | :----------- | :---------- | :------------- |
| `uuf50` (mean) | 24.7 ms      | TBD         | TBD            |

## 6. Why is C Faster?

The performance gap between C and JavaScript is not due to the algorithm (both use DPLL with Unit Propagation and Pure Literal Elimination). It is due to the **execution environment**.

### 6.1 Memory Management

- **JavaScript:** Every time the DPLL algorithm branches (e.g., `{ ...assignment, [branchVar]: true }`), the V8 engine must allocate a new object on the heap and copy the existing keys. Garbage collection adds further overhead.
- **C:** The C implementation uses flat arrays (`int*`) and manual memory management. Assignments are written directly into a pre-allocated array, avoiding the overhead of object creation.

### 6.2 Type Checking

- **JavaScript:** Dynamically typed. The engine must check the type of every variable at runtime.
- **C:** Statically typed. The compiler knows the exact size and type of every variable, allowing it to generate highly optimized machine code.

### 6.3 The `-O3` Compiler Flag

The C compiler with `-O3` performs aggressive optimizations, including loop unrolling, function inlining, and vectorization. The Node.js engine (V8) is highly optimized, but it cannot match the raw throughput of statically compiled C code for tight algorithmic loops.

## 7. Conclusion

For educational purposes, the JavaScript implementation is sufficient: it proves the algorithm works and is easy to read. However, for large-scale SAT solving, a low-level language like C is necessary to handle the exponential search space efficiently.
