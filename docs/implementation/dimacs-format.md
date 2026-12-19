# DIMACS Format

This project uses the DIMACS **CNF** format for satisfiability problems. It is the format produced by puzzle encoders and consumed by the solver; the benchmark files under `tests/` contain this format directly.

> [!NOTE]
> This document describes what `src/parser.js` actually does, not the full DIMACS specification. Where the two differ, that's called out explicitly below.

## Supported representation

A DIMACS CNF file describes a formula as a conjunction of disjunction clauses:

```text
c comments begin with c
p cnf <number-of-variables> <number-of-clauses>
<literal> <literal> ... 0
<literal> <literal> ... 0
```

For example:

```text
c Three variables, one clause per line
p cnf 3 3
1 -3 0
2 3 0
-1 -2 0
```

This means:

- `p cnf 3 3` declares 3 variables (`1`, `2`, `3`) and 3 clauses.
- The first clause is `x1 OR NOT x3`.
- A positive literal means the variable is true.
- A negative literal means the variable is false.
- The clause is terminated by `0`.

## Grammar and whitespace

The parser reads the file **one line at a time**, and each non-comment,
non-header line becomes exactly one clause. Space, tab, and (within a line)
multiple spaces are all treated as separators.

**A clause does not span multiple lines.** This is the most important
practical rule for anything generating input for this parser: whatever
literals appear on one line become one clause, regardless of whether a `0`
terminator appears on that line or not. For example:

```text
p cnf 3 3
1 -3
0
2
3 0
-1 -2 0
```

This does **not** produce the same 3 clauses as the single-line version
above. It produces **five** clauses: `[1, -3]`, `[]`, `[2]`, `[3]`, and
`[-1, -2]` — the standalone `0` line becomes an empty clause `[]` (which
immediately forces `UNSAT`, see "Empty clauses" below), and `2` / `3 0`
become two separate unit clauses instead of one `2 OR 3` clause. **Always
keep one clause per line** when generating `.cnf` files for this project.

A line beginning with `c` (the whole trimmed line, not just a word
containing "c") is treated as a comment and skipped. A line beginning with
`%` is the mark of end of input in this implementation.

The header line contains exactly the CNF problem marker and declared counts:

```text
p cnf 3 3
 ^   ^  ^
 |   |  +-- declared clause count
 |   +----- declared variable count
 +--------- CNF problem type
```

The parser does **not** verify that the number of clauses it actually reads
matches the declared count, and does not require the header to appear before
any clause lines — whichever line is seen first simply sets
`numVariables`/`numClauses` when encountered.

## Literals and clauses

A literal is an integer whose absolute value is a variable index:

| Literal | Meaning               |
| ------- | --------------------- |
| `v`     | variable `v` is true  |
| `-v`    | variable `v` is false |
| `0`     | end-of-clause marker  |

The parser strips **every** `0` token out of a line before building that
line's clause — not just a trailing terminator. A clause may contain a
single literal (unit clause).

**No validation is performed.** The parser does not check that a literal's
absolute value is within the declared variable count, does not reject
duplicate literals, and does not flag a tautological clause (a variable and
its negation together, e.g. `1 -1 0`). All of these are silently accepted
and passed through to the solver as-is.

### Empty clauses

In standard DIMACS, a clause with no literals (just `0`) represents the constant **false**, and a formula containing one is immediately unsatisfiable.

This parser **correctly preserves** empty clauses. A line that reduces to zero literals is recorded as an empty clause `[]`. The evaluator and DPLL solver both treat an empty clause as a contradiction, returning `false` immediately.

Example:

```text
p cnf 2 2
1 2 0
0
```

## Header, comments, and line placement

Recommended form:

```text
c SAT encoding generated for a puzzle
p cnf 4 4
1 2 0
-1 2 0
1 -2 0
-1 -2 0
```

Comments are not part of the formula. Keep every comment on its own line
starting with `c` — this parser has no support for a trailing comment after
real content on the same line.

## Unit and tautological clauses

A unit clause constrains a variable directly:

```text
p cnf 2 2
1 0
-2 0
```

For the formula to be satisfied, `x1` must be true and `x2` must be false.

A clause containing both a variable and its negation is a tautology:

```text
1 -1 0
```

It is always true in standard logic, but as noted above, this parser does
not detect or simplify it — it's passed straight through as a two-literal
clause.

## Example puzzle encodings

### Exactly-one constraints

To require exactly one of variables `1`, `2`, and `3` to be true:

```text
c at least one
1 2 3 0
c at most one, pairwise
-1 -2 0
-1 -3 0
-2 -3 0
```

Comments are ignored by the parser regardless of placement. The complete
formula has 3 variables and 5 clauses.

### At-most-one constraints

If a puzzle disallows two choices from being true at the same time:

```text
p cnf 3 3
-1 -2 0
-1 -3 0
-2 -3 0
```

### Implication constraints

The statement "if `x1` is true, then `x2` is true" is encoded as:

```text
-1 2 0
```

## Scope of test data

When reviewing the project's own fixtures:

- Inspect source files under `src/` for input, parsing, and output behavior.
- Inspect files directly under `tests/` for format examples and supported edge cases.
- Do not treat files inside `tests/uf20.91/`, `tests/uf50.218/`, or
  `tests/uuf50.218/` as representative of this project's own encodings —
  these are SATLIB benchmark sets, used to verify solver correctness, not
  examples of the hand-written format described above. Which should be git-ignored if you are only interested in the puzzle solver itself.

Only the standard CNF problem header (`p cnf`) is handled by this parser.
DIMACS variants for weighted formulas (WCNF) or other problem types are not
supported unless explicitly added to `parser.js`.

## Limitations

Despite the name, this parser does not implement the full DIMACS specification, nor does it perform strict validation. It is a minimal implementation that focuses only on extracting the variables and clauses. **The parser assumes the input is well-formed and within the supported scope.**

The following validations are **not** performed by `parser.js`:

- **WCNF or other problem types:** Only the standard `p cnf` header is recognized. Weighted CNF (WCNF) or other problem variants are not supported.
- **Clause count verification:** The parser does not verify that the number of clauses it reads matches the `numClauses` declared in the header. This is intentional for SATLIB files, which sometimes contain trailing metadata.
- **Variable index validation:** The parser does not check if a literal's absolute value exceeds the declared `numVariables`. An out-of-bounds literal is passed through to the solver.
- **Duplicate literals:** A clause like `1 1 -2 0` is accepted as-is. The parser does not deduplicate literals.
- **Tautological clauses:** A clause containing a variable and its negation (e.g., `1 -1 0`) is accepted as-is. The parser does not detect or simplify it.
- **Malformed tokens:** Non-integer tokens are silently filtered out (they become `NaN` and are dropped). The parser does not throw an error.

**What the parser does handle:**

- **Empty clauses:** A line with only `0` is parsed and preserved as an empty array `[]`. The evaluator and solver correctly treat this as the constant `FALSE`.
- **Comments:** Lines starting with `c` are skipped.
- **End of input:** A line starting with `%` stops processing.
- **Trailing `0`:** The `0` terminator is stripped but not required. A line without a `0` is still parsed as a valid clause.
