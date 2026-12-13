# DPLL Algorithm

## The purpose of DPLL

DPLL is a search procedure for determining whether a propositional formula is satisfiable. A formula is satisfiable if at least one assignment of `True` and `False` to its variables makes the formula true.

The SAT solver in this project represents formulas in **conjunctive normal form (CNF)**. A CNF formula is an AND of clauses, and each clause is an OR of literals. A literal is a variable or its negation:

- `x` is a positive literal
- `¬x` is a negative literal

For example:

```text
(x OR y) AND (¬x OR z) AND (¬y OR ¬z)
```

The DPLL search only succeeds when every clause contains at least one true literal.

## The four main ideas

DPLL combines exhaustive search with three simplification rules:

1. **Unit propagation** assigns variables from clauses that have only one possible literal.
2. **Pure literal elimination** assigns variables that occur with only one sign.
3. **Branching** guesses a value for a variable when no simplification remains.
4. **Backtracking** returns from a bad guess and tries the opposite value.

These rules avoid much of the work that a plain truth-table search would require.

## 1. Unit propagation

A **unit clause** is a clause that has exactly one unassigned literal.

If the remaining literal is `x`, then `x` must be `True`: assigning `False` would make the unit clause false. If the literal is `¬x`, then `x` must be `False`.

Consider:

```text
(¬x OR y) AND (x) AND (¬y)
```

The clause `(x)` forces `x = True`. Because `¬y` is another unit clause, it also forces `y = False`. The propagation step should then continue until no unit clauses remain.

A conflict occurs if a variable is forced to opposite values. For example, a branch cannot satisfy both `(x)` and `(¬x)`. Unit propagation discovers this immediately and marks the branch as unsatisfiable.

The implementation can use a queue or repeatedly scan the clauses. A queue is generally more efficient because it propagates a newly assigned variable only once, and scans clauses affected by that variable.

## 2. Pure literal elimination

A literal is **pure** when its variable never appears with the opposite sign in the remaining formula.

For example, if `x` appears only as `¬x`, the literal `¬x` can be made true by setting `x = False`. This always satisfies every clause that contains `¬x`, and removing those clauses cannot prevent a solution elsewhere.

Pure literals are safe because they do not force a relation against any positive occurrence of the same variable. If a variable appears as both `x` and `¬x`, it is not pure and must be handled by branching or propagation.

A branch may therefore contain a loop such as:

```text
scan clauses
if no unit clauses and no conflicts:
    find pure literals
    assign each literal's value
    repeat
```

## 3. Branching

After unit propagation and pure literal elimination, DPLL chooses an unassigned variable and tries each possible truth value.

For example, if `x` is the chosen variable:

```text
try x = True
try x = False if the True branch fails
```

Each branch creates a copy or a saved state of the current assignment. The solver continues by simplifying clauses and propagating units in that branch.

Good variable selection can greatly reduce the search. A common strategy is to choose a variable that appears in many unresolved clauses or in short clauses, because assigning it is likely to create further propagation or expose conflicts early.

The project may use a specific heuristic for choosing variables. Any heuristic is valid when it is deterministic and eventually branches on every unassigned variable.

## 4. Backtracking

Backtracking restores the state before a guess and tries the alternative. It is essential because the guess is an option, not a consequence of the clauses.

Suppose DPLL tries `x = True` and later finds a contradiction. It must undo assignments made from that guess, restore `x` to unassigned, then try `x = False`.

A recursive description is simple:

```text
solve(formula, assignment):
    if every clause is satisfied:
        return SAT with assignment

    if any clause is false:
        return UNSAT

    assignment = propagate_units(formula, assignment)
    if there is a conflict:
        return UNSAT

    assignment = assign_pure_literals(formula, assignment)

    if every clause is satisfied:
        return SAT with assignment

    choose an unassigned variable v

    result = solve(formula, assignment with v = True)
    if result is SAT:
        return result

    return solve(formula, assignment with v = False)
```

Each recursive call represents one branch in the search tree. The base cases stop the call as soon as a solution is found or a contradiction is proven.

## Clause simplification

A DPLL implementation normally keeps three kinds of clause state:

- **Satisfied:** at least one literal is true
- **Unresolved:** no literal is true and at least one literal is unassigned
- **False:** every literal is false

For a partial assignment, a clause can be updated as follows:

- If any literal is true, mark the clause satisfied and ignore it for propagation.
- If no literal is true and exactly one literal is unassigned, the literal must be true.
- If no literal is true and zero literals are unassigned, the clause is false.

For example, with `x = False`:

```text
(x OR y) becomes (y)
(¬x OR z) becomes (¬x OR z) and is already true
(x) becomes false
```

This simplification is the main bridge between the abstract DPLL rules and the project's source code.

## Formal search procedure

```text
DPLL(formula, assignment):
    1. Repeatedly apply unit propagation.
    2. If a conflict or empty clause is found:
           return UNSAT.
    3. If all clauses are satisfied:
           return SAT with the current assignment.
    4. Optionally apply pure literal elimination.
    5. Choose an unassigned variable.
    6. Try that variable as True.
    7. If the True branch is UNSAT:
           restore the prior state and try False.
    8. Return UNSAT if both branches fail.
```

## Worked example

Solve:

```text
(x OR y) AND (¬x OR z) AND (¬y OR ¬z) AND (¬x)
```

1. `(¬x)` is unit, so assign `x = False`.
2. `(x OR y)` becomes `(y)`, so assign `y = True`.
3. `(¬y OR ¬z)` becomes `(¬z)` after `y = True`, so assign `z = False`.
4. `(¬x OR z)` is true because `¬x` is true.
5. All clauses are satisfied; the formula is satisfiable with:

```text
x = False
 y = True
 z = False
```

## SAT and UNSAT results

A SAT result should include the satisfying assignment found by DPLL. Variables not needed to satisfy the formula may have a default value, such as `False`, provided that every clause remains true.

An UNSAT result means DPLL has proved that every possible branch leads to a contradiction or a false clause. This is stronger than a timeout or an unknown result: the search has exhaustively considered the relevant choices.

## Complexity and practical performance

DPLL has exponential worst-case time complexity. In the worst case, the solver may need to explore a very large portion of the search tree. However, unit propagation and good branching choices often eliminate whole regions of that tree.

Memory use depends on implementation. Recursive implementations store the assignments and call stack for one branch at a time. Iterative implementations may keep their own stack of states. In both designs, propagations and restored assignments must not leak across sibling branches.

## Implementation invariants

A correct DPLL implementation should maintain these invariants:

- Every assignment must give a variable exactly one value in each branch.
- An assignment is never contradictory: a variable cannot be both true and false.
- Unit propagation must be rerun after assignments are changed.
- A false clause makes the current branch fail.
- Backtracking restores assignments and clause state completely.
- Branches must not share mutable assignment data unless it is explicitly copied or restored.
- A SAT answer must be checked against every original clause.

## Mapping DPLL to this project

The source code in `src/` should contain the following conceptual parts:

- parsing the puzzle or input into variables and CNF clauses,
- storing a mapping or array of assigned values,
- checking clauses against that mapping,
- propagating unit clauses,
- applying pure literal elimination if the implementation uses it,
- choosing the next variable,
- recursively or iteratively searching True and False branches,
- restoring state while backtracking,
- returning a satisfying assignment or reporting UNSAT.

Exact function names and data structures may differ, but these responsibilities are the essential DPLL structure. In particular, state restoration matters for puzzle solvers: assignments from one puzzle branch must not remain active when DPLL tries another branch.

## Key terminology

- **Assignment:** a value of `True`, `False`, or unassigned for variables.
- **Clause:** an OR of literals.
- **CNF:** a formula represented as an AND of clauses.
- **Conflict:** a clause is false or one variable is forced to two values.
- **Literal:** a variable or its negation.
- **Pure literal:** a literal whose variable appears with no opposite sign.
- **SAT:** satisfiable; at least one assignment satisfies every clause.
- **UNSAT:** unsatisfiable; no assignment satisfies every clause.
- **Unit clause:** a clause with one unassigned literal and no true literal.
