# Truth tables and brute-force SAT solving

`src/evaluator.js` implements a direct, complete method for deciding whether
a Boolean formula in conjunctive normal form (CNF) is satisfiable. It
enumerates assignments, evaluates the formula for each one, and returns the
first satisfying assignment. If no assignment satisfies the formula, it
returns `null`.

## Formula and assignment representation

A CNF formula is an AND of clauses, and each clause is an OR of literals. A
literal is either a variable or its negation. The code represents literals as
signed integers and represents a formula as an array of clauses:

| Integer | Logical meaning |
| ------: | --------------- |
|     `1` | x1              |
|    `-1` | NOT x1          |
|     `3` | x3              |
|    `-3` | NOT x3          |

For example:

```js
const clauses = [
    [1, -2],
    [2, 3],
    [-1, -3],
];
```

represents the formula

```txt
(x1 OR NOT x2) AND (x2 OR x3) AND (NOT x1 OR NOT x3)
```

An assignment is an object keyed by variable number. For example,

```js
{ 1: true, 2: false }
```

means:

```txt
x1 = true and x2 = false.
```

## Evaluating an assignment

`evaluateAssignment(clauses, assignment)` checks each clause in order. Within
a clause, it checks literals until it finds one that is true. Since a clause
is an OR, one true literal is enough to satisfy it. Since the whole formula
is an AND, every clause must be satisfied.

For each literal, the evaluator obtains its variable number using
`Math.abs(literal)`. It reads the variable's value from the assignment, using
`false` when the variable is missing (`assignment[varNum] ?? false`). A
positive literal has the variable's value; a negative literal has its
opposite. If no literal in a clause is true, the evaluator returns `false`
immediately. It returns `true` only after every clause has passed.

For example, consider `[[1, -2], [2, 3]]` and the assignment
`{ 1: false, 2: false, 3: true }`:

| Clause           | Literal values         | Clause satisfied? |
| ---------------- | ---------------------- | ----------------- |
| `[1, -2]`        | `x1 = F`, `NOT x2 = T` | Yes               |
| `[2, 3]`         | `x2 = F`, `x3 = T`     | Yes               |
| Complete formula | Both clauses are true  | **Yes**           |

Changing the second clause to `[2, -3]` makes both literals in that clause
false for the same assignment. Evaluation then returns `false` without needing
to inspect any later clauses.

An empty clause is handled explicitly: it immediately makes the formula
false. This matches the logical meaning of an OR with no terms. Conversely,
an empty list of clauses is true: there are no clauses that can fail the AND.

## Generating all assignments

For `n` variables there are `2^n` possible assignments, since each variable
can independently be true or false. `bruteForceSolve` loops from `i = 0` to
`i = 2 ** numVariables - 1`. For each `i`, it builds an assignment by testing
one bit per variable:

```js
(i & (1 << (v - 1))) !== 0;
```

Variable 1 uses bit 0 (the least-significant bit), variable 2 uses bit 1, and
so on. A set bit means `true`; an unset bit means `false`. Therefore, variable
1 changes fastest as the loop advances.

For three variables, the generated assignments are:

| `i` | Bits (`x3 x2 x1`) | `x1`  | `x2`  | `x3`  |
| --: | :---------------: | :---: | :---: | :---: |
|   0 |       `000`       | false | false | false |
|   1 |       `001`       | true  | false | false |
|   2 |       `010`       | false | true  | false |
|   3 |       `011`       | true  | true  | false |
|   4 |       `100`       | false | false | true  |
|   5 |       `101`       | true  | false | true  |
|   6 |       `110`       | false | true  | true  |
|   7 |       `111`       | true  | true  | true  |

At each row, the solver calls `evaluateAssignment`. It returns immediately
when a row satisfies the formula, so later rows are not examined. If every
row is rejected, the function returns `null`.

## Worked search example

Let the formula be `[[1, 2], [-1, 2]]`, equivalent to
`(x1 OR x2) AND (NOT x1 OR x2)`, with two variables. The
solver checks rows in this order:

| `i` | Assignment `{1, 2}`    | Clause `[1, 2]` | Clause `[-1, 2]` | Search result             |
| --: | ---------------------- | --------------- | ---------------- | ------------------------- |
|   0 | `{1: false, 2: false}` | false           | true             | Reject row                |
|   1 | `{1: true, 2: false}`  | true            | false            | Reject row                |
|   2 | `{1: false, 2: true}`  | true            | true             | Return this assignment    |
|   3 | `{1: true, 2: true}`   | true            | true             | Not checked after success |

The formula is satisfiable, and this implementation returns
`{ 1: false, 2: true }`: the first satisfying assignment in its enumeration
order. It does not promise to return a particular solution other than the
first one encountered.

## Boundary cases and assumptions

| Case                            | Behavior                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| No clauses (`[]`)               | Every assignment satisfies the formula. The first generated assignment is returned. |
| Empty clause (`[[]]`)           | Every assignment fails; the solver returns `null`.                                  |
| Variable absent from assignment | Treated as `false` by `evaluateAssignment`.                                         |
| Zero variables                  | One row is considered (`i = 0`); the formula is evaluated with an empty assignment. |

The solver expects a nonnegative variable count and well-formed clauses whose
literal identifiers refer to variables in the intended range. The assignment
generation uses JavaScript bitwise operators, which operate on 32-bit integer
values; this bit-based enumeration is consequently intended for small
instances. Exhaustive search becomes impractical well before large variable
counts because the number of rows doubles with every added variable.

## Complexity

Let (n) be the number of variables and (L) the total number of literal
occurrences in the formula. There are (2^n) rows. For each row, building
the assignment takes (O(n)) time and evaluating all clauses takes at most
(O(L)) time (often less, because evaluation stops as soon as a clause
fails). The worst-case running time is therefore
(O(2^n \* (n + L))). The current assignment uses (O(n)) additional space,
not counting the input formula.

Brute force is complete: it finds a satisfying assignment if one exists, and
it can confirm that none exists by checking every row. Its simplicity makes
it useful for small examples, teaching, and tests, while its exponential
running time limits its use on larger SAT problems.
