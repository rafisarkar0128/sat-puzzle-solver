#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

// ==========================================
// 1. DATA STRUCTURES
// ==========================================

typedef struct {
    int num_variables;
    int num_clauses;
    int** clauses;      // Array of arrays of literals
    int* clause_sizes;  // Length of each clause
} Formula;

typedef struct {
    int* values;        // Array size num_variables + 1 (1-indexed)
    int size;
} Assignment;

// ==========================================
// 2. CLI ARGUMENTS
// ==========================================

typedef struct {
    int run_brute;
    int run_dpll;
    int show_timer;
    int show_full;
    char* filepath;
} Options;

void print_usage(const char* prog_name) {
    printf("\nUsage:\n");
    printf("  %s [options] <path-to-file.cnf>\n", prog_name);
    printf("\nOptions:\n");
    printf("  --brute    Run only the Brute Force solver\n");
    printf("  --dpll     Run only the DPLL solver\n");
    printf("  --timer    Enable live progress timer\n");
    printf("  --full     Show complete variable assignment\n");
    printf("\nExample:\n");
    printf("  %s --dpll --full ../tests/satlib_50vars_sat.cnf\n\n", prog_name);
}

Options parse_args(int argc, char** argv) {
    Options opts = {0, 0, 0, 0, NULL};

    if (argc < 2) {
        print_usage(argv[0]);
        exit(1);
    }

    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--brute") == 0) opts.run_brute = 1;
        else if (strcmp(argv[i], "--dpll") == 0) opts.run_dpll = 1;
        else if (strcmp(argv[i], "--timer") == 0) opts.show_timer = 1;
        else if (strcmp(argv[i], "--full") == 0) opts.show_full = 1;
        else if (strncmp(argv[i], "--", 2) == 0) {
            printf("Error: Unknown flag %s\n", argv[i]);
            print_usage(argv[0]);
            exit(1);
        } else {
            // It's not a flag, so it must be the file path
            opts.filepath = argv[i];
        }
    }

    // Default behavior: if no solver flags are set, run both
    if (!opts.run_brute && !opts.run_dpll) {
        opts.run_brute = 1;
        opts.run_dpll = 1;
    }

    if (opts.filepath == NULL) {
        printf("Error: No file path provided.\n");
        print_usage(argv[0]);
        exit(1);
    }

    return opts;
}

/**
 * Parses a DIMACS file and populates the Formula struct.
 * Returns 1 on success, 0 on failure.
 */
int parse_dimacs(const char* filepath, Formula* formula) {
    FILE* file = fopen(filepath, "r");
    if (!file) {
        printf("Error: Could not open file %s\n", filepath);
        return 0;
    }

    char line[1024];
    int clause_count = 0;

    while (fgets(line, sizeof(line), file)) {
        // Skip comments, empty lines, and the % at the end
        if (line[0] == 'c' || line[0] == '\n' || line[0] == '%' || line[0] == '0') continue;

        if (line[0] == 'p') {
            sscanf(line, "p cnf %d %d", &formula->num_variables, &formula->num_clauses);
            formula->clauses = (int**)malloc(formula->num_clauses * sizeof(int*));
            formula->clause_sizes = (int*)malloc(formula->num_clauses * sizeof(int));
            continue;
        }

        // Dynamic clause parsing
        int* current_clause = NULL;
        int size = 0;
        int capacity = 10; // Start with 10
        current_clause = (int*)malloc(capacity * sizeof(int));

        char* token = strtok(line, " \t\n");
        int clause_finished = 0;

        while (token != NULL) {
            int literal = atoi(token);
            if (literal == 0) {
                clause_finished = 1;
                break;
            }
            // Grow the array if needed
            if (size >= capacity) {
                capacity *= 2;
                current_clause = (int*)realloc(current_clause, capacity * sizeof(int));
            }
            current_clause[size++] = literal;
            token = strtok(NULL, " \t\n");
        }

        if (clause_finished && size > 0) {
            formula->clauses[clause_count] = current_clause;
            formula->clause_sizes[clause_count] = size;
            clause_count++;
        } else {
            // If we didn't finish the clause, free it to avoid leak
            free(current_clause);
        }
    }

    fclose(file);
    return 1;
}

// ==========================================
// 3. MAIN ENTRY POINT
// ==========================================

int main(int argc, char** argv) {
    Options opts = parse_args(argc, argv);

    printf("\n--- Analyzing: %s ---\n", opts.filepath);

    Formula formula = {0, 0, NULL, NULL};

    // Parse the file
    if (!parse_dimacs(opts.filepath, &formula)) {
        return 1;
    }

    printf("Variables: %d | Clauses: %d\n", formula.num_variables, formula.num_clauses);

    // TODO: Call DPLL or Brute Force here

    // Cleanup memory (The C way)
    for (int i = 0; i < formula.num_clauses; i++) {
        free(formula.clauses[i]);
    }
    free(formula.clauses);
    free(formula.clause_sizes);

    return 0;
}