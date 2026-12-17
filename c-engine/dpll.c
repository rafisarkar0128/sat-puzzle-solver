/**
 * @file dpll.c
 * @brief Implementation of the dpll SAT evaluator.
 */

#include "dpll.h"

#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

bool is_clause_satisfied(const int16_t* clause, uint16_t clause_size, const Assignment* assignment) {
    for (size_t j = 0; j < clause_size; j++) {
        int16_t literal = clause[j];
        uint16_t var_index = (uint16_t)abs(literal) - 1;
        int8_t var_value = assignment->values[var_index];

        if (var_value == 0) continue;  // Unassigned, cannot satisfy yet

        bool bool_var_value = (var_value == 1);
        if ((literal < 0 ? !bool_var_value : bool_var_value) == true) {
            return true;  // This literal satisfies the clause
        }
    }
    return false;  // No literal satisfied the clause
}

bool check_assignment(const Formula* formula, const Assignment* assignment) {
    for (size_t i = 0; i < formula->num_clauses; i++) {
        int16_t* clause = formula->clauses[i];
        uint16_t clause_size = formula->clause_sizes[i];

        if (clause_size == 0) return false;  // Empty clause is always false

        if (!is_clause_satisfied(clause, clause_size, assignment)) {
            // Check if the clause has any unassigned literal
            bool has_unassigned = false;
            for (size_t j = 0; j < clause_size; j++) {
                uint16_t var_index = (uint16_t)abs(clause[j]) - 1;
                if (assignment->values[var_index] == 0) {
                    has_unassigned = true;
                    break;
                }
            }
            if (!has_unassigned) return false;  // Contradiction: all literals false
        }
    }

    return true;
}

bool unit_propagate(const Formula* formula, Assignment* assignment) {
    bool any_changed = false;
    bool changed = true;

    while (changed) {
        changed = false;

        for (size_t i = 0; i < formula->num_clauses; i++) {
            int16_t* clause = formula->clauses[i];
            uint16_t clause_size = formula->clause_sizes[i];

            bool satisfied = false;
            int16_t unassigned_literal = 0;
            uint16_t unassigned_count = 0;

            for (size_t j = 0; j < clause_size; j++) {
                int16_t literal = clause[j];
                // Map DIMACS variable (1-indexed) to array index (0-indexed)
                uint16_t var_index = (uint16_t)abs(literal) - 1;  // 1-indexed to match struct comment
                int8_t var_value = assignment->values[var_index];

                if (var_value != 0) {
                    bool bool_var_value = (var_value == 1);

                    // If the variable is assigned, check if it satisfies the clause
                    if ((literal < 0 ? !bool_var_value : bool_var_value) == true) {
                        satisfied = true;
                        break;
                    }
                } else {
                    // We found an unassigned literal and increment the count
                    unassigned_count++;
                    unassigned_literal = literal;
                }
            }

            if (!satisfied && unassigned_count == 1) {
                // DIMACS variables are 1-indexed, but our assignment array is 0-indexed.
                uint16_t var_index = (uint16_t)abs(unassigned_literal) - 1;

                // Direct O(1) assignment instead of looping
                assignment->values[var_index] = (unassigned_literal < 0) ? -1 : 1;

                changed = true;
                any_changed = true;
            }
        }
    }

    return any_changed;
}

bool pure_literal_elimination(const Formula* formula, Assignment* assignment) {
    bool pure_literal_found = false;

    // Use fixed-size arrays for positive literals
    uint16_t positive[formula->num_variables];
    uint16_t positive_count = 0;

    // Use fixed-size arrays for negative literals
    uint16_t negative[formula->num_variables];
    uint16_t negative_count = 0;

    for (size_t i = 0; i < formula->num_clauses; i++) {
        int16_t* clause = formula->clauses[i];
        uint16_t clause_size = formula->clause_sizes[i];
        bool satisfied = false;

        for (size_t j = 0; j < clause_size; j++) {
            int16_t literal = clause[j];
            uint16_t var_index = (uint16_t)abs(literal) - 1;
            int8_t var_value = (assignment->values[var_index]);

            if (var_value != 0) {
                bool bool_var_value = (var_value == 1);
                if ((literal < 0 ? !bool_var_value : bool_var_value) == true) {
                    satisfied = true;
                    break;
                }
            }
        }

        // If the clause is satisfied, we skip it for pure literal analysis (everything afterwards is irrelevant)
        if (satisfied) continue;

        // If the clause is not satisfied, we check for unassigned literals to determine purity
        for (size_t k = 0; k < clause_size; k++) {
            int16_t literal = clause[k];
            uint16_t var_index = (uint16_t)abs(literal) - 1;
            int8_t var_value = assignment->values[var_index];

            // If the variable is already assigned, we skip it
            if (var_value != 0) continue;

            // BUGFIX: positive[]/negative[] are sized to num_variables (one slot per
            // unique variable), but a variable can appear unassigned in many clauses.
            // The original code pushed once per *occurrence*, which overflows these
            // stack arrays on any formula where a variable appears in more than one
            // unsatisfied clause (i.e. almost every real instance) - a stack buffer
            // overflow / undefined behavior. Guard against re-adding a variable
            // that's already recorded, so each array holds at most one entry per
            // unique variable, matching its declared size.
            if (literal > 0) {
                bool already_recorded = false;
                for (size_t p = 0; p < positive_count; p++) {
                    if (positive[p] == var_index) {
                        already_recorded = true;
                        break;
                    }
                }
                if (!already_recorded) positive[positive_count++] = var_index;
            } else {
                bool already_recorded = false;
                for (size_t n = 0; n < negative_count; n++) {
                    if (negative[n] == var_index) {
                        already_recorded = true;
                        break;
                    }
                }
                if (!already_recorded) negative[negative_count++] = var_index;
            }
        }
    }

    // 1. Check for pure literals in the positive set
    for (size_t i = 0; i < positive_count; i++) {
        uint16_t var_index = positive[i];
        bool found_in_negative = false;

        // for each variable in the positive set,
        for (size_t j = 0; j < negative_count; j++) {
            if (negative[j] == var_index) {
                found_in_negative = true;
                break;
            }
        }

        // If not found in the negative set, it is a pure literal
        if (!found_in_negative) {
            assignment->values[var_index] = 1;
            pure_literal_found = true;
        }
    }

    // 2. Check for pure literals in the negative set
    for (size_t i = 0; i < negative_count; i++) {
        uint16_t var_index = negative[i];
        bool found_in_positive = false;

        // for each variable in the negative set,
        for (size_t j = 0; j < positive_count; j++) {
            if (positive[j] == var_index) {
                found_in_positive = true;
                break;
            }
        }

        // if it is not in the positive set, it is a pure literal
        if (!found_in_positive) {
            assignment->values[var_index] = -1;
            pure_literal_found = true;
        }
    }

    // If no pure literals were found, return false to indicate no changes were made.
    return pure_literal_found;
}

bool dpll_solve(const Formula* formula, Assignment* assignment) {
    // 1. Evaluate the current assignment against the clauses
    bool eval_result = check_assignment(formula, assignment);

    // 1.1 If returns true, it means all clauses are satisfied,
    if (eval_result) {
        // 1.1.1 We need to check if all all clauses are satisfied
        bool all_satisfied = true;
        for (size_t i = 0; i < formula->num_clauses; i++) {
            if (!is_clause_satisfied(formula->clauses[i], formula->clause_sizes[i], assignment)) {
                all_satisfied = false;
                break;
            }
        }

        // 1.1.2 If all clauses are satisfied, we assign any unassigned variables to false (-1) and return true to
        // indicate SAT.
        if (all_satisfied) {
            for (size_t i = 0; i < formula->num_variables; i++) {
                if (assignment->values[i] == 0) assignment->values[i] = -1;  // Assign unassigned variables to false
            }
            return true;
        }

        // 1.1.3 If not all clauses are satisfied, we proceed to the next steps of DPLL.
    }

    // 1.2 If contradiction found, return false
    if (!eval_result) return false;

    // 2.1 Take a snapshot first so it can be restored on failure.
    int8_t* snapshot = (int8_t*)malloc(formula->num_variables * sizeof(int8_t));
    if (snapshot == NULL) return false;
    memcpy(snapshot, assignment->values, formula->num_variables * sizeof(int8_t));

    // 2.2 Check for unit literals with unit propagation.
    // Unit propagation is FORCED, not a guess among alternatives: if the
    // propagated assignment is UNSAT, the whole subtree under the current
    // assignment is UNSAT too, since nothing else could have satisfied the
    // forced clause. There is nothing to gain from also trying pure literal
    // elimination or branching afterward - they would only re-derive and
    // re-fail the same forced clause through a longer, wasted path. This is
    // what was making the C port ~800x slower than the JS version: every node
    // with a unit clause spawned an extra, doomed sub-search after already
    // knowing the answer.
    if (unit_propagate(formula, assignment)) {
        bool result = dpll_solve(formula, assignment);
        if (!result) memcpy(assignment->values, snapshot, formula->num_variables * sizeof(int8_t));
        free(snapshot);
        return result;
    }

    // 2.3 Check for pure literals with pure literal elimination.
    // Same reasoning: a pure-literal assignment is sound and can never cost us
    // a solution that exists, so if it fails, the whole subtree fails - no
    // benefit in also trying branching on the same assignment afterward.
    if (pure_literal_elimination(formula, assignment)) {
        bool result = dpll_solve(formula, assignment);
        if (!result) memcpy(assignment->values, snapshot, formula->num_variables * sizeof(int8_t));
        free(snapshot);
        return result;
    }

    // 3 If both unit propagation and pure literal elimination found nothing to
    // do, only THEN do we need to guess - branch on an unassigned variable.
    uint16_t branching_var = 0;
    bool found_unassigned = false;
    for (size_t i = 0; i < formula->num_variables; i++) {
        if (assignment->values[i] == 0) {
            branching_var = i;
            found_unassigned = true;
            break;
        }
    }
    if (!found_unassigned) {
        free(snapshot);
        return false;
    }

    // 3.1 Assign the branching variable to true and recursively call DPLL
    assignment->values[branching_var] = 1;
    if (dpll_solve(formula, assignment)) {
        free(snapshot);
        return true;
    }

    // 3.2 If the true assignment didn't yield a solution, we backtrack and try false assignment
    memcpy(assignment->values, snapshot, formula->num_variables * sizeof(int8_t));
    assignment->values[branching_var] = -1;
    if (dpll_solve(formula, assignment)) {
        free(snapshot);
        return true;
    }

    // 3.3 finally, if neither assignment led to a solution, restore the snapshot,
    // backtrack to the saved state and return false to indicate UNSAT.
    memcpy(assignment->values, snapshot, formula->num_variables * sizeof(int8_t));
    free(snapshot);
    return false;
}