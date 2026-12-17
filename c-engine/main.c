/**
 * @file main.c
 * @brief CLI entry point for the SAT solver.
 *
 * Handles argument parsing, DIMACS file reading, and orchestrating
 * the brute-force and DPLL solvers.
 */

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#include "brute.h"
#include "colors.h"
#include "dpll.h"
#include "parser.h"
#include "structures.h"

/**
 * @brief Prints the CLI usage instructions.
 * @param prog_name The name of the executable (argv[0]).
 */
void print_usage(const char* prog_name) {
    printf(CYAN "\nUsage:\n" RESET);
    printf(WHITE "  %s [options] <path-to-file.cnf>\n" RESET, prog_name);
    printf(CYAN "\nOptions:\n" RESET);
    printf(WHITE "  --brute    Run only the Brute Force solver\n" RESET);
    printf(WHITE "  --dpll     Run only the DPLL solver\n" RESET);
    printf(WHITE "  --timer    Enable live progress timer (useful for Brute Force)\n" RESET);
    printf(WHITE "  --full     Show complete variable assignment (no truncation)\n" RESET);
    printf(CYAN "\nExample:\n" RESET);
    printf(WHITE "  %s --dpll --full ../tests/satlib_50vars_sat.cnf\n\n" RESET, prog_name);
}

/**
 * @brief Parses command-line arguments into an Options struct.
 * @param argc Argument count from main().
 * @param argv Argument vector from main().
 * @return A populated Options struct.
 */
Options parse_args(int argc, char** argv) {
    Options opts = {false, false, false, false, NULL};

    if (argc < 2) {
        printf(RED "Error: No arguments provided.\n" RESET);
        print_usage(argv[0]);
        exit(1);
    }

    for (uint8_t i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--brute") == 0)
            opts.run_brute = 1;
        else if (strcmp(argv[i], "--dpll") == 0)
            opts.run_dpll = 1;
        else if (strcmp(argv[i], "--timer") == 0)
            opts.show_timer = 1;
        else if (strcmp(argv[i], "--full") == 0)
            opts.show_full = 1;
        else if (strncmp(argv[i], "--", 2) == 0) {
            printf(RED "Error: Unknown flag %s\n" RESET, argv[i]);
            print_usage(argv[0]);
            exit(1);
        } else {
            // It's not a flag, so it must be the file path
            opts.filepath = argv[i];
        }
    }

    // Default behavior: if no solver flags are set, run both
    if (!opts.run_brute && !opts.run_dpll) {
        opts.run_brute = true;
        opts.run_dpll = true;
    }

    if (opts.filepath == NULL) {
        printf(RED "Error: No file path provided.\n" RESET);
        print_usage(argv[0]);
        exit(1);
    }

    return opts;
}

/**
 * @brief Prints the variable assignment with optional truncation.
 */
void print_assignment(const Assignment* solution, uint16_t num_variables, bool full_result) {
    printf(GREEN "SATISFIABLE\n" RESET);
    printf("{ ");

    // Logic: Show all if --full. Otherwise, truncate if > 20 variables.
    size_t limit = full_result ? num_variables : (num_variables > 20 ? 5 : num_variables);

    for (size_t i = 0; i < limit; i++) {
        printf(GREEN "'%zu'" WHITE ":" BLUE " %s" WHITE, i + 1, solution->values[i] == 1 ? "True" : "False");
        if (i < limit - 1) printf(", ");
    }

    if (!full_result && num_variables > 20) {
        printf(WHITE " ... (truncated)");
    }

    printf(" }\n");
}

/**
 * @brief Helper to run a solver with a live timer if requested.
 */
void run_solver_with_timer(const char* name, bool (*solver_func)(const Formula*, Assignment*), const Formula* formula,
                           Assignment* solution, bool show_timer, bool show_full) {
    // LIMITATION: The live "spinner" timer seen in the JavaScript CLI
    // requires concurrency (a separate thread) to update the terminal
    // while the CPU is busy computing. Implementing threads (pthreads)
    // is out of scope for this Discrete Mathematics project.
    // Instead, we print the start message and report the final elapsed time.
    if (show_timer) {
        printf(GREY "Running %s...\n" RESET, name);
    }

    // calloc used instead of malloc to ensure all values are initialized to 0 (unassigned)
    solution->values = (int8_t*)calloc(formula->num_variables, sizeof(int8_t));
    solution->size = formula->num_variables;
    if (solution->values == NULL) exit(1);  // Handle memory allocation failure

    clock_t start_time = clock();
    bool is_sat = solver_func(formula, solution);
    clock_t end_time = clock();
    double elapsed_ms = ((double)(end_time - start_time)) / CLOCKS_PER_SEC * 1000.0;

    if (is_sat) {
        print_assignment(solution, formula->num_variables, show_full);
    } else {
        printf(RED "UNSATISFIABLE\n" RESET);
    }
    printf(GREY "Time: %.3f ms\n" RESET, elapsed_ms);
}

/**
 * @brief Main entry point.
 * @param argc Argument count.
 * @param argv Argument vector.
 * @return Exit status.
 */
int main(int argc, char** argv) {
    Options opts = parse_args(argc, argv);

    printf(GREEN "\n--- Analyzing: %s ---\n" RESET, opts.filepath);

    Formula formula;
    init_formula(&formula);

    // Parse the file
    if (!parse_dimacs(opts.filepath, &formula)) {
        printf(RED "Failed to parse file\n" RESET);
        free_formula(&formula);
        return 1;
    }

    printf(GREY "%hu variables, %hu clauses\n" RESET, formula.num_variables, formula.num_clauses);

    if (opts.run_brute) {
        if (formula.num_variables > 25) {
            printf(YELLOW "\nSkipping Brute Force (Variables: %hu > 25). This would take years!\n" RESET,
                   formula.num_variables);
        } else {
            printf(YELLOW "\nRunning Brute Force Solver...\n" RESET);

            Assignment solution;
            solution.values = NULL;
            solution.size = 0;

            run_solver_with_timer("Brute Force", brute_force_solve, &formula, &solution, opts.show_timer,
                                  opts.show_full);

            free(solution.values);
        }
    }

    if (opts.run_dpll) {
        printf(MAGENTA "\nRunning DPLL Algorithm...\n" RESET);

        Assignment solution;
        solution.values = NULL;
        solution.size = 0;

        run_solver_with_timer("DPLL", dpll_solve, &formula, &solution, opts.show_timer, opts.show_full);

        free(solution.values);
    }

    free_formula(&formula);
    return 0;
}