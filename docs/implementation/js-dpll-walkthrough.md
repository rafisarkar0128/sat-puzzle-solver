# DPLL (JavaScript) — Code Walkthrough

This walks through `src/dpll.js` function by function. Theory background: `../theory/dpll-algorithm.md`.

## Data representation

- A clause is an array of integers (literals): positive = variable, negative = its negation.
- An assignment is a plain object: `{ [varNum]: boolean }`. A variable missing from the object is unassigned — not false, genuinely unknown. This three-state distinction (true / false / unassigned) is what lets `evaluateFormula` tell "contradiction" apart from "not yet decided."

## `evaluateFormula(clauses, assignment)`

Walks every clause once. For each clause it checks every literal:

- If the literal's variable is assigned and evaluates to true, the clause is satisfied — stop checking this clause.
- If the variable is unassigned, note `hasUnassigned = true` and keep scanning (a later literal in the same clause might already be satisfied).

After checking all literals in a clause: if the clause isn't satisfied and had no unassigned literals, every literal in it evaluated to false — that's a logical contradiction, so the whole formula returns `false` immediately (no point checking the rest).

If every clause got through without triggering that early return, the function returns `true` only if every clause was fully satisfied; otherwise `null` — meaning "undetermined, keep deciding variables."

This three-way return (`true` / `false` / `null`) is the control signal the rest of `dpll()` branches on.

## `unitPropagate(clauses, assignment)`

A _unit clause_ is a clause with exactly one unassigned literal and no already-true literal — that literal **must** be true, or the clause fails. This is the same logical step as disjunctive syllogism: from `(¬a ∨ b)` and `a`, conclude `b`.

The function loops (`while (changed)`) rather than returning after the first unit found, because fixing one variable can turn another clause into a unit clause. Looping to a fixpoint here means `dpll()` doesn't have to re-enter the whole function just to pick up the next forced step — one call to `unitPropagate` resolves a whole chain of forced assignments.

Each assignment update uses `{ ...current, [v]: val }` rather than mutating `current` in place. This means every assignment object in the recursion tree is its own immutable snapshot — a sibling branch (the `false` branch, if the `true` branch fails) never sees changes made by the other branch. The cost is an object copy per forced step; see the note at the bottom on why that's an accepted tradeoff here.

## `pureLiteralElimination(clauses, assignment)`

A variable is _pure_ if, across every clause that isn't already satisfied, it only ever appears with one polarity (always positive, or always negative). If so, it can be fixed to the value that makes that polarity true — no remaining clause needs the opposite.

The function first skips any clause that's already satisfied (its literals don't constrain purity), then, for each remaining clause, buckets each unassigned variable's literal into a `positive` or `negative` set. A variable in exactly one of the two sets is pure.

## `dpll(clauses, numVariables, assignment = {})`

The driver, following the numbered steps in the source:

1. **Evaluate** the current (possibly partial) assignment.
2. If it's a contradiction (`false`), return `null` — this branch of the search is dead. This is the recursive base case for failure.
3. If it's fully satisfied (`true`), fill in any variable that never appeared in any clause (defaulting to `false`, since it's unconstrained) and return the complete assignment. This uses `numVariables` from the DIMACS header rather than scanning the clauses, so a declared-but-unused variable still ends up in the result.
4. Otherwise (`null`, undetermined), try **unit propagation**. If it forces any assignment, recurse immediately on the updated assignment — this is not a new branch point, just following a forced chain.
5. If no unit was found, try **pure literal elimination**, same pattern.
6. If neither rule fires, we've run out of "free" deductions and must **branch**: pick the first unassigned variable, recurse once assuming it's `true`. If that whole subtree returns `null` (UNSAT), the `??` operator falls through to recursing with it `false` instead. If both return `null`, this function also returns `null` — which is exactly what propagates back up as "UNSAT" once every branch has been tried.

An `UNSAT` result bubbling all the way up therefore means every leaf of this binary search tree hit a contradiction — a constructive proof by exhaustive case analysis, which is the connection to proof-by-contradiction made in the theory doc.

## Known tradeoff: object-spread assignments

Every forced step and every branch copies the whole assignment object (`{ ...assignment, [v]: val }`). This is simple and correct — nothing in one branch can leak into another — at the cost of an O(n) copy per step. Production solvers use a single mutable array plus an undo trail on backtrack instead. We kept the copy-based approach here because it's far easier to reason about and verify, which matters more for a course project than raw throughput; the benchmark numbers in `docs/implementation/benchmarks.md` show it's fast enough for 50-variable, 218-clause instances regardless.
