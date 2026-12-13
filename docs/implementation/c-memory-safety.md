# Manual Memory Management Notes

JavaScript's garbage collector means a stray reference just gets cleaned up
later. C has none of that: every `malloc` needs exactly one matching `free`,
called only after nothing will read that memory again. Get this wrong and the
bug doesn't always show up where you made the mistake — it can crash later,
somewhere unrelated, or only on a different machine or input. That's the
"Russian roulette" quality of C memory bugs, and it's the main thing this
project asks you to reason about that the JS side doesn't.

## Bugs currently present in `parse_dimacs` / `main`

**1. Freeing uninitialized pointers.**
`formula->clauses` is allocated for `num_clauses` pointers, from the file's
declared header count. But only `clause_count` of them actually get a real,
`malloc`'d clause assigned to them during parsing. If the file has fewer
well-formed clause lines than its header claims (or any line is malformed),
the remaining slots hold whatever bytes were already in that memory — `malloc`
does not zero it. `main`'s cleanup loop then calls `free()` on every slot up
to `num_clauses`, garbage pointers included. Calling `free` on a pointer that
was never returned by `malloc` is undefined behavior: anything from an
immediate crash to silent heap corruption that surfaces minutes later in
unrelated code.

_Fix:_ either `calloc` the pointer array (zero-initializes to `NULL`, and
`free(NULL)` is a guaranteed safe no-op), or store the real `clause_count` in
`Formula` and have the cleanup loop use that bound instead of `num_clauses`.

**2. No bounds check against the declared clause count.**
`formula->clauses[clause_count] = current_clause;` never checks
`clause_count < formula->num_clauses`. A hand-edited or malformed `.cnf` file
with more clause lines than its header promises causes this write to land
past the end of the `malloc`'d array — a heap buffer overflow.

_Fix:_ check the bound before writing; treat an overflow as a parse error.

**3. Unchecked `realloc`.**

```c
current_clause = (int*)realloc(current_clause, capacity * sizeof(int));
```

If `realloc` fails (returns `NULL`, e.g. out of memory), this line discards
the only pointer to the original, still-valid block — a leak — and the very
next line writes through a `NULL` pointer.

_Fix:_ `realloc` into a temporary pointer, check it's non-`NULL`, and only
then overwrite `current_clause`.

**4. No guard if the header line is missing or out of order.**
`formula->clauses` and `clause_sizes` start `NULL` (set in `main`'s
`{0, 0, NULL, NULL}`). If a clause line appears before the `p cnf` header in a
malformed file, the write happens through a `NULL` pointer.

## General rules worth adopting from here

- **One `malloc`, one `free`**, reachable on every code path including error paths.
- **Check every `malloc`/`realloc`/`calloc` return value** before dereferencing it.
- **Never free the same pointer twice**, and never touch a pointer after it's freed. Setting a pointer to `NULL` right after freeing it is a cheap habit that turns a use-after-free into a safe, loud `NULL` dereference instead of silent corruption.
- **Prefer `calloc` for arrays of pointers** — a zeroed array makes "this slot was never filled" an explicit, checkable `NULL` rather than garbage.
- **Track how many entries were actually populated**, separately from how many were requested, so cleanup only ever frees real allocations.

## Catching these automatically (do this before the demo)

- **AddressSanitizer:** `gcc -fsanitize=address -g -O1 -o sat-solver *.c`, then run normally. It reports the exact line of any invalid read/write, double free, or use-after-free the instant it happens.
- **Valgrind:** `valgrind --leak-check=full ./sat-solver tests/sample.cnf` — reports leaks and invalid accesses once the program exits.
- **Test with a deliberately malformed `.cnf`** (wrong declared clause count, missing header, truncated last clause) to confirm the parser fails with a clean error message instead of crashing.
