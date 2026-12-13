/**
 * @file brute.h
 * @brief Declares the brute-force SAT evaluator.
 *
 * Provides truth-table evaluation and exhaustive search over all 2^n
 * possible assignments for a CNF formula.
 */

#ifndef BRUTE_H
#define BRUTE_H

#include <stdbool.h>

#include "structures.h"

/**
 * @brief Evaluates a single assignment against the CNF formula.
 * @param formula Pointer to the Formula struct to evaluate.
 * @param assignment Pointer to the Assignment struct holding variable values.
 * @return true if every clause has at least one true literal, false otherwise.
 */
bool evaluate_assignment(const Formula* formula, const Assignment* assignment);

/**
 * @brief Finds a satisfying assignment by exhaustive search.
 * @param formula Pointer to the Formula struct to solve.
 * @param solution Pointer to an Assignment struct to populate with the solution.
 * @return true if a satisfying assignment was found, false if UNSAT.
 */
bool brute_force_solve(const Formula* formula, Assignment* solution);

#endif  // BRUTE_H