# C Engine — Memory Safety & Ownership

Unlike JavaScript's garbage collector, C requires explicit ownership for every heap allocation: every `malloc`/`calloc` must have exactly one matching `free` on every execution path—including early returns and error exits.

## Ownership Model

```mermaid
flowchart LR
    subgraph FormulaLifecycle["Formula (structures.c)"]
        F1[init_formula] --> F2[parse_dimacs<br/>allocates clauses & clause_sizes]
        F2 --> F3[free_formula<br/>frees each clause, clauses, clause_sizes]
    end

    subgraph SolverLifecycle["Assignment (main.c)"]
        A1[calloc num_variables] --> A2[solver_func]
        A2 --> A3[free solution.values]
    end

    subgraph DPLLLifecycle["Backtrack Snapshot (dpll.c)"]
        S1[malloc snapshot] --> S2[memcpy values]
        S2 --> S3[Recurse / Restore on UNSAT]
        S3 --> S4[free snapshot on every return]
    end
```

### 1. `Formula` (`structures.c`, `parser.c`)

- `init_formula()` zeroes counts and sets `clauses` and `clause_sizes` to `NULL` so `free_formula()` is always safe to call, even if parsing fails midway.
- `free_formula()` iterates over `num_clauses`, frees each `clauses[i]`, frees the pointer array and `clause_sizes`, and resets all pointers to `NULL` to prevent double-frees or dangling pointers.

### 2. `Assignment` (`main.c`)

- `run_solver_with_timer()` allocates `solution->values` with `calloc(formula->num_variables, sizeof(int8_t))`, guaranteeing all variables start in the `0` (unassigned) state.
- `main()` frees `solution.values` immediately after each solver finishes.

### 3. Backtracking Snapshots (`dpll.c`)

- Before mutating `assignment->values` via unit propagation, pure literal elimination, or branching, `dpll_solve()` allocates a per-frame `int8_t* snapshot` and copies the current state with `memcpy`.
- If a recursive branch returns `false` (`UNSAT`), `memcpy` restores the exact prior state and `free(snapshot)` executes before returning.

## Real-World Bugs Caught During Development

1. **Stack Buffer Overflow in `pure_literal_elimination()` (`dpll.c`):**
    - _Cause:_ The stack arrays `positive[num_variables]` and `negative[num_variables]` were sized for unique variables, but the initial loop pushed a variable on every _occurrence_ across unsatisfied clauses.
    - _Fix:_ Added deduplication checks before appending so each array holds at most one entry per unique variable.
2. **Redundant Subtree Exploration After Unit Propagation (`dpll.c`):**
    - _Cause:_ Falling through to pure literal elimination and branching after a failed forced unit propagation caused exponential wasted work (~800× slowdown) and unnecessary snapshot allocations.
    - _Fix:_ Returning immediately after unit propagation or pure literal elimination recurses, restoring the snapshot only on failure.

## Known Scope & Tradeoffs

- **Variable-Length Arrays (VLAs):** `pure_literal_elimination()` uses stack VLAs sized to `formula->num_variables`. This is fast for typical SATLIB instances (20–1000 variables), though empty (`0`-variable) formulas or massive variable counts would require heap allocation.
- **Fixed-Width Limits:** `int16_t` literals cap variable IDs at `32,767`, and `brute_force_solve()` uses `uint32_t` bitmasks (guarded at `> 25` variables in `main.c`).

## Verification with Sanitizers

Before releases or demos, build and test with AddressSanitizer or Valgrind:

```bash
# AddressSanitizer + UndefinedBehaviorSanitizer
gcc -fsanitize=address,undefined -g -O1 -std=gnu11 -o sat-solver *.c
./sat-solver --dpll ../tests/sample.cnf

# Valgrind leak check
valgrind --leak-check=full ./sat-solver --dpll ../tests/sample.cnf
```
