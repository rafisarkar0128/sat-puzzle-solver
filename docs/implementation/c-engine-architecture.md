# C Engine — Architecture Overview

Status: parsing and CLI only. `main()` reads and reports a DIMACS file; the
`// TODO: Call DPLL or Brute Force here` in `main.c` marks where the solver
itself still needs to be wired in. This doc describes what currently exists.

## Data structures

```c
typedef struct {
    int num_variables;
    int num_clauses;
    int** clauses;      // clauses[i] is a malloc'd array of literals (clause i)
    int* clause_sizes;  // clause_sizes[i] is the length of clauses[i]
} Formula;

typedef struct {
    int* values;   // size num_variables + 1 (1-indexed; values[0] unused)
    int size;
} Assignment;
```

`Formula` is a jagged 2D array: `clauses` is an array of pointers, each pointing to its own separately `malloc`'d array of literals. `Assignment` is declared for the eventual solver but not yet used anywhere.

```c
typedef struct {
    int run_brute, run_dpll, show_timer, show_full;
    char* filepath;
} Options;
```

Plain flag struct, filled in by `parse_args`.

## `parse_args` → `Options`

Scans `argv`, matching each `--flag` string and setting the corresponding field. A non-flag argument is treated as the file path. If neither `--brute` nor `--dpll` is given, both default to on (matching the JS CLI's behavior). Exits with the usage message on a missing or unrecognized argument.

## `parse_dimacs` → populates `Formula`

1. Opens the file; bails out (returns 0) if it can't.
2. Reads line by line with `fgets`. Comment (`c`), blank, `%`, and `0`-leading lines are skipped.
3. On the header line (`p cnf V C`), allocates the two top-level arrays — `clauses` (an array of `V`... actually `C` pointers) and `clause_sizes` — sized from the declared clause count.
4. On every other (clause) line: builds one clause using the classic C growable-array pattern — start with a small guess (`capacity = 10`), `malloc` it, and `realloc` (doubling) whenever it fills up while tokens remain. `strtok` splits on whitespace; each token becomes a literal via `atoi` until a `0` terminator is seen.
5. A successfully terminated, non-empty clause is stored into `formula->clauses[clause_count]`; an unterminated line's partial buffer is freed to avoid a leak.
6. Closes the file, returns success.

## `main`

Parses options, parses the file, prints the variable/clause counts, then (currently) goes straight to cleanup: frees each clause buffer, then the two top-level arrays.

## Ownership summary

- Each `clauses[i]` buffer is owned by `Formula` and freed exactly once, in `main`'s cleanup loop.
- The `clauses` pointer-array and `clause_sizes` array are likewise owned by `Formula`.
- See `c-memory-safety-notes.md` for where this ownership currently has gaps.

## Next steps

- Split into `parser.c`/`parser.h`, `dpll.c`/`dpll.h`, `structures.h` per the README's planned layout.
- Actually call the DPLL (or brute-force) solver from `main`, using `opts.run_dpll`/`opts.run_brute`.
- Fix the issues in `c-memory-safety-notes.md` before relying on this for the benchmark comparison.
