/**
 * @file brute.c
 * @brief Implementation of truth-table evaluation and brute force search.
 */

#include "brute.h"

#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>

bool evaluate_assignment(const Formula* formula, const Assignment* assignment) {
    for (size_t i = 0; i < formula->num_clauses; i++) {
        int16_t* clause = formula->clauses[i];
        uint16_t clause_size = formula->clause_sizes[i];

        if (clause_size == 0) return false;

        bool satisfied = false;
        for (size_t j = 0; j < clause_size; j++) {
            int16_t literal = clause[j];
            // Map DIMACS variable (1-indexed) to array index (0-indexed)
            uint16_t var_index = (uint16_t)abs(literal) - 1;

            // values[var_index] is 1 (true) or -1 (false). Convert to bool:
            bool var_value = (assignment->values[var_index] == 1);

            if ((literal < 0 ? !var_value : var_value) == true) {
                satisfied = true;
                break;
            }
        }
        if (!satisfied) return false;
    }

    return true;
}

bool brute_force_solve(const Formula* formula, Assignment* solution) {
    // 1. Allocate exactly num_variables (0-indexed)
    solution->values = (int8_t*)malloc(formula->num_variables * sizeof(int8_t));
    if (solution->values == NULL) return false;
    solution->size = formula->num_variables;

    uint32_t total = 1u << formula->num_variables;

    // 2. Loop over all combinations
    for (uint32_t mask = 0; mask < total; mask++) {
        // Assign each variable (0-indexed)
        for (size_t v = 0; v < formula->num_variables; v++) {
            // Map variable index v to bit position v
            solution->values[v] = (mask & (1u << v)) ? 1 : -1;
        }

        if (evaluate_assignment(formula, solution)) {
            return true;
        }
    }

    return false;
}