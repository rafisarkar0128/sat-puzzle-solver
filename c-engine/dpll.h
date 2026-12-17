/**
 * @file dpll.h
 * @brief Declares the dpll SAT evaluator.
 */

#ifndef DPLL_H
#define DPLL_H

#include <stdbool.h>

#include "structures.h"

/**
 * @brief Checks if a single clause is satisfied under the current assignment.
 * @param clause Pointer to the array of literals in the clause.
 * @param clause_size The number of literals in the clause.
 * @param assignment Pointer to the Assignment struct holding variable values.
 * @return true if the clause is satisfied, false otherwise.
 */
bool is_clause_satisfied(const int16_t* clause, uint16_t clause_size, const Assignment* assignment);

/**
 * @brief Evaluates a single assignment against the CNF formula.
 * @param formula Pointer to the Formula struct to evaluate.
 * @param assignment Pointer to the Assignment struct holding variable values.
 * @return true if every clause has at least one true or unassigned literal, false otherwise.
 */
bool check_assignment(const Formula* formula, const Assignment* assignment);

/**
 * @brief Scans clauses for unit literals (clauses with only one unassigned variable).
 * Applies forced assignments to a fixpoint in one pass, instead of
 * returning after a single unit and making the caller re-scan everything.
 * @param formula Pointer to the Formula struct to evaluate.
 * @param assignment Pointer to the Assignment struct holding variable values.
 * @return true if a unit literal is found and assigned, false otherwise.
 */
bool unit_propagate(const Formula* formula, Assignment* assignment);

/**
 * @brief Eliminates pure literals from the formula.
 * A variable appearing with only one polarity across unsatisfied clauses can be fixed outright.
 * @param formula Pointer to the Formula struct to evaluate.
 * @param assignment Pointer to the Assignment struct holding variable values.
 * @return true if a pure literal is found and eliminated, false otherwise.
 */
bool pure_literal_elimination(const Formula* formula, Assignment* assignment);

/**
 * @brief DPLL algorithm implementation. A recursive backtracking algorithm that applies unit propagation and pure
 * literal elimination.
 * @param formula Pointer to the Formula struct to solve.
 * @param assignment Pointer to the Assignment struct to populate with the solution.
 * @return true if a satisfying assignment was found, false if UNSAT.
 */
bool dpll_solve(const Formula* formula, Assignment* assignment);

#endif  // DPLL_H