/**
 * @file structures.c
 * @brief Implementation of lifecycle functions for core data structures.
 */

#include "structures.h"

#include <stdint.h>
#include <stdlib.h>

void init_formula(Formula* formula) {
    formula->num_variables = 0;
    formula->num_clauses = 0;
    formula->clauses = NULL;
    formula->clause_sizes = NULL;
}

void free_formula(Formula* formula) {
    // Free each clause array if it exists
    if (formula->clauses != NULL) {
        for (uint16_t i = 0; i < formula->num_clauses; i++) {
            free(formula->clauses[i]);
        }
        // Free the array of clause pointers
        free(formula->clauses);
        formula->clauses = NULL;
    }

    // Free the clause_sizes array if it exists
    if (formula->clause_sizes != NULL) {
        free(formula->clause_sizes);
        formula->clause_sizes = NULL;
    }

    formula->num_variables = 0;
    formula->num_clauses = 0;
}