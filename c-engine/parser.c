/**
 * @file parser.c
 * @brief Implementation of the DIMACS CNF parser.
 */

#include "parser.h"

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

bool parse_dimacs(const char* filepath, Formula* formula) {
    // Open the file in read mode
    FILE* file = fopen(filepath, "r");

    // check if the file was opened successfully, also if it exists
    if (file == NULL) {
        printf("Error: Could not open file %s\n", filepath);
        return false;
    }

    char line[1024];
    uint16_t clause_count = 0;

    while (fgets(line, sizeof(line), file)) {
        // Skip comments, empty lines, and the % at the end
        if (line[0] == 'c' || line[0] == '\n') continue;

        // End of clauses
        if (line[0] == '%') break;

        // start of the problem line
        if (line[0] == 'p') {
            sscanf(line, "p cnf %hu %hu", &formula->num_variables, &formula->num_clauses);
            formula->clauses = (int16_t**)malloc(formula->num_clauses * sizeof(int16_t*));
            formula->clause_sizes = (uint16_t*)malloc(formula->num_clauses * sizeof(uint16_t));
            continue;
        }

        // Dynamic clause parsing
        int16_t* current_clause = NULL;
        uint16_t size = 0;
        uint16_t capacity = 10;
        current_clause = (int16_t*)malloc(capacity * sizeof(int16_t));

        char* token = strtok(line, " \t\n");
        bool clause_finished = false;

        // Iterating through tokens in the line to extract literals
        while (token != NULL) {
            int literal = atoi(token);
            if (literal == 0) {
                clause_finished = true;
                break;
            }

            // Grow the array if needed
            if (size >= capacity) {
                capacity *= 2;
                current_clause = (int16_t*)realloc(current_clause, capacity * sizeof(int16_t));
            }
            current_clause[size++] = (int16_t)literal;
            token = strtok(NULL, " \t\n");
        }

        if (clause_finished) {
            formula->clauses[clause_count] = current_clause;
            formula->clause_sizes[clause_count] = size;
            clause_count++;
        } else {
            // Malformed line (no 0 terminator), free it
            free(current_clause);
            return false;
        }
    }

    fclose(file);  // close the file after reading
    return true;
}