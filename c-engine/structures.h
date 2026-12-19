/**
 * @file structures.h
 * @brief Defines core data structures for the SAT solver.
 *
 * This header contains structures for representing a CNF formula,
 * variable assignments, and command-line options.
 * Uses fixed-width integer types from <stdint.h> to minimize memory footprint.
 */

#ifndef STRUCTURES_H
#define STRUCTURES_H

#include <stdbool.h>
#include <stdint.h>

/**
 * @brief Represents a CNF formula in DIMACS format.
 */
typedef struct {
    uint16_t num_variables; /** The number of variables (max 65,535). */
    uint16_t num_clauses;   /** The number of clauses (max 65,535). */
    int16_t** clauses;      /** Array of arrays of literals (e.g., [[1, -2], [3]]). */
    uint16_t* clause_sizes; /** Array storing the length of each clause. */
} Formula;

/**
 * @brief Represents a truth assignment for the variables.
 *
 * The values array is 1-indexed to match variable names in DIMACS files.
 * 0 means unassigned, 1 means true, -1 means false.
 */
typedef struct {
    int8_t* values; /** Array of size num_variables, 0-indexed. 0 = unassigned, 1 = true, -1 = false. */
    uint16_t size;  /** The number of variables. */
} Assignment;

/**
 * @brief Stores command-line arguments parsed from the CLI.
 */
typedef struct {
    bool run_brute;  /** Flag: Run the brute-force solver. */
    bool run_dpll;   /** Flag: Run the DPLL solver. */
    bool show_timer; /** Flag: Show live execution timer. */
    bool show_full;  /** Flag: Print full assignment without truncation. */
    bool auto_mode;  /** Flag: Emit one CSV line per solver instead of colored human output. */
    char* filepath;  /** Path to the input .cnf file. */
} Options;

/**
 * @brief Initializes a Formula struct to a safe, empty state.
 * @param formula Pointer to the Formula struct to initialize.
 */
void init_formula(Formula* formula);

/**
 * @brief Frees all memory associated with a Formula struct.
 * @param formula Pointer to the Formula struct to free.
 */
void free_formula(Formula* formula);

#endif  // STRUCTURES_H