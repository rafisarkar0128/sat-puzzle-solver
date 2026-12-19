# DPLL (JavaScript) — Code Walkthrough

This walks through `src/dpll.js` function by function. For the mathematical background, see [The DPLL Algorithm](../theory/dpll-algorithm.md).

## Execution Flow

```mermaid
flowchart TD
    Start([dpll]) --> Eval{evaluateFormula}
    Eval -- false --> UNSAT([return null])
    Eval -- true --> Fill[Default unassigned vars to false] --> SAT([return full assignment])
    Eval -- null --> UP{unitPropagate}
    UP -- new assignment --> RecUP[return dpll propagated]
    UP -- null --> PLE{pureLiteralElimination}
    PLE -- new assignment --> RecPLE[return dpll pure]
    PLE -- null --> Branch[Pick first unassigned var]
    Branch --> TryT[dpll with var = true]
    TryT -- non-null --> SAT
    TryT -- null --> TryF[dpll with var = false]
    TryF -- non-null --> SAT
    TryF -- null --> UNSAT
```

## Data Representation

- **Clauses:** `Array<Array<number>>` where positive integers (`v`) represent $x_v$ and negative integers (`-v`) represent $\neg x_v$.
- **Assignment:** A plain object `{ [varNum]: boolean }`. An omitted key (`undefined`) represents an **unassigned** variable, giving the three-state logic (`true` / `false` / `undefined`) needed to distinguish a contradiction from an incomplete branch.

## Function-by-Function Breakdown

### 1. `evaluateFormula(clauses, assignment)`

Scans every clause once and returns a three-way signal:

- **`false` (Contradiction):** Immediately returned if any clause is empty (`[]`) or has no satisfied literals and no unassigned literals.
- **`true` (Satisfied):** Returned only if every clause has at least one literal evaluating to `true`.
- **`null` (Incomplete):** No contradiction yet, but at least one clause remains unresolved.

### 2. `unitPropagate(clauses, assignment)`

A _unit clause_ has no satisfied literal and exactly one unassigned literal, forcing that variable's truth value.

- Loops (`while (changed)`) to a **fixpoint** so chains of forced assignments resolve in a single pass rather than re-entering `dpll()`.
- Returns the updated assignment object if any variable was forced, or `null` if no unit clauses existed.

### 3. `pureLiteralElimination(clauses, assignment)`

A variable is _pure_ if it appears with only one polarity across all currently unsatisfied clauses.

- Skips already-satisfied clauses, then collects unassigned variables into `positive` and `negative` `Set`s.
- Any variable present in only one set is assigned the value that satisfies all its occurrences. Returns `null` if none are found.

### 4. `dpll(clauses, numVariables, assignment = {})`

The recursive driver:

1. Evaluates the current assignment (`false` → `null`; `true` → fills any remaining unassigned variables up to `numVariables` with `false` and returns).
2. Runs `unitPropagate()`; if it changes anything, recurses immediately (forced step, no branching).
3. Runs `pureLiteralElimination()`; if it changes anything, recurses immediately.
4. Picks the lowest-numbered unassigned variable and branches using nullish coalescing:
    ```js
    return (
        dpll(clauses, numVariables, { ...assignment, [branchVar]: true }) ??
        dpll(clauses, numVariables, { ...assignment, [branchVar]: false })
    );
    ```

## Design Tradeoff: Immutable Object Spreads

Cloning `{ ...assignment, [v]: val }` on forced steps and branches guarantees that sibling branches can never leak state into one another, at the cost of $O(n)$ object copies and GC pressure. Production solvers use a mutable array with an undo trail (closer to the C engine's `int8_t*` snapshot approach). For a course project, immutability keeps the logic easy to verify—and as shown in [JS vs. C Performance](../benchmarks/benchmarking.md), it still solves 50-variable, 218-clause SATLIB instances in a few milliseconds.
