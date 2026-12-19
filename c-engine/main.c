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
#include "util.h"

/**
 * @brief Prints the CLI usage instructions.
 * @param prog_name The name of the executable (argv[0]).
 */
void print_usage(const char* prog_name) {
    printf("%s\nUsage:\n%s", col(CYAN), col(RESET));
    printf("%s  %s [options] <path-to-file.cnf>\n%s", col(WHITE), prog_name, col(RESET));
    printf("%s\nOptions:\n%s", col(CYAN), col(RESET));
    printf("%s  --brute    Run only the Brute Force solver\n%s", col(WHITE), col(RESET));
    printf("%s  --dpll     Run only the DPLL solver\n%s", col(WHITE), col(RESET));
    printf("%s  --timer    Enable live progress timer (useful for Brute Force)\n%s", col(WHITE), col(RESET));
    printf("%s  --full     Show complete variable assignment (no truncation)\n%s", col(WHITE), col(RESET));
    printf("%s  --auto     Emit one CSV line per solver run (file,solver,status,time_ms,assignment_json)\n%s",
           col(WHITE), col(RESET));
    printf("%s\nExample:\n%s", col(CYAN), col(RESET));
    printf("%s  %s --dpll --full ../tests/satlib_50vars_sat.cnf\n\n%s", col(WHITE), prog_name, col(RESET));
}

/**
 * @brief Parses command-line arguments into an Options struct.
 * @param argc Argument count from main().
 * @param argv Argument vector from main().
 * @return A populated Options struct.
 */
Options parse_args(int argc, char** argv) {
    Options opts = {false, false, false, false, false, NULL};

    if (argc < 2) {
        printf("%sError: No arguments provided.\n%s", col(RED), col(RESET));
        print_usage(argv[0]);
        exit(1);
    }

    for (uint8_t i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--brute") == 0)
            opts.run_brute = true;
        else if (strcmp(argv[i], "--dpll") == 0)
            opts.run_dpll = true;
        else if (strcmp(argv[i], "--timer") == 0)
            opts.show_timer = true;
        else if (strcmp(argv[i], "--full") == 0)
            opts.show_full = true;
        else if (strcmp(argv[i], "--auto") == 0)
            opts.auto_mode = true;
        else if (strncmp(argv[i], "--", 2) == 0) {
            printf("%sError: Unknown flag %s\n%s", col(RED), argv[i], col(RESET));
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
        printf("%sError: No file path provided.\n%s", col(RED), col(RESET));
        print_usage(argv[0]);
        exit(1);
    }

    return opts;
}

/**
 * @brief Prints the variable assignment with optional truncation.
 */
void print_assignment(const Assignment* solution, uint16_t num_variables, bool full_result) {
    printf("%sSATISFIABLE\n%s", col(GREEN), col(RESET));
    printf("{ ");

    // Logic: Show all if --full. Otherwise, truncate if > 20 variables.
    size_t limit = full_result ? num_variables : (num_variables > 20 ? 5 : num_variables);

    for (size_t i = 0; i < limit; i++) {
        printf("%s'%zu'%s:%s %s%s", col(GREEN), i + 1, col(WHITE), col(BLUE),
               solution->values[i] == 1 ? "True" : "False", col(WHITE));
        if (i < limit - 1) printf(", ");
    }

    if (!full_result && num_variables > 20) {
        printf("%s ... (truncated)%s", col(WHITE), col(RESET));
    }

    printf(" }\n");
}

/**
 * @brief Runs one solver, then reports the result either as a colored
 * human banner or, in --auto mode, as a single CSV line.
 *
 * NOTE: the live "spinner" timer seen in the JavaScript CLI requires
 * concurrency (a separate thread) to update the terminal while the CPU is
 * busy computing. Implementing threads (pthreads) is out of scope for this
 * Discrete Mathematics project - instead, --timer just prints a start
 * message and the final elapsed time. --timer is ignored entirely in
 * --auto mode, since nothing should print before the one result line.
 */
void run_solver_with_timer(const char* label, const char* csv_token, bool (*solver_func)(const Formula*, Assignment*),
                           const Formula* formula, Assignment* solution, const Options* opts) {
    if (opts->show_timer && !opts->auto_mode) {
        printf("%sRunning %s...\n%s", col(GREY), label, col(RESET));
    }

    solution->values = (int8_t*)calloc(formula->num_variables, sizeof(int8_t));
    solution->size = formula->num_variables;
    if (solution->values == NULL) exit(1);  // Handle memory allocation failure

    struct timespec start_time, end_time;
    clock_gettime(CLOCK_MONOTONIC, &start_time);
    bool is_sat = solver_func(formula, solution);
    clock_gettime(CLOCK_MONOTONIC, &end_time);

    double elapsed_ms = (end_time.tv_sec - start_time.tv_sec) * 1000.0 + (end_time.tv_nsec - start_time.tv_nsec) / 1e6;

    if (opts->auto_mode) {
        emit_auto_result(opts->filepath, csv_token, formula, solution, is_sat ? "SAT" : "UNSAT", elapsed_ms);
        return;
    }

    if (is_sat) {
        print_assignment(solution, formula->num_variables, opts->show_full);
    } else {
        printf("%sUNSATISFIABLE\n%s", col(RED), col(RESET));
    }
    printf("%sTime: %.3f ms\n%s", col(GREY), elapsed_ms, col(RESET));
}

/**
 * @brief Main entry point.
 * @param argc Argument count.
 * @param argv Argument vector.
 * @return Exit status.
 */
int main(int argc, char** argv) {
    Options opts = parse_args(argc, argv);
    init_output_mode(opts.auto_mode);  // Must happen before any colored output.

    if (!opts.auto_mode) {
        printf("%s\n--- Analyzing: %s ---\n%s", col(GREEN), opts.filepath, col(RESET));
    }

    Formula formula;
    init_formula(&formula);

    // Parse the file
    if (!parse_dimacs(opts.filepath, &formula)) {
        printf("%sFailed to parse file\n%s", col(RED), col(RESET));
        free_formula(&formula);
        return 1;
    }

    if (!opts.auto_mode) {
        printf("%s%hu variables, %hu clauses\n%s", col(GREY), formula.num_variables, formula.num_clauses, col(RESET));
    }

    if (opts.run_brute) {
        if (formula.num_variables > 25) {
            if (opts.auto_mode) {
                emit_auto_result(opts.filepath, "brute", &formula, NULL, "SKIPPED", 0.0);
            } else {
                printf("%s\nSkipping Brute Force (Variables: %hu > 25). This would take years!\n%s", col(YELLOW),
                       formula.num_variables, col(RESET));
            }
        } else {
            if (!opts.auto_mode) printf("%s\nRunning Brute Force Solver...\n%s", col(YELLOW), col(RESET));

            Assignment solution;
            solution.values = NULL;
            solution.size = 0;

            run_solver_with_timer("Brute Force", "brute", brute_force_solve, &formula, &solution, &opts);
            free(solution.values);
        }
    }

    if (opts.run_dpll) {
        if (!opts.auto_mode) printf("%s\nRunning DPLL Algorithm...\n%s", col(MAGENTA), col(RESET));

        Assignment solution;
        solution.values = NULL;
        solution.size = 0;

        run_solver_with_timer("DPLL", "dpll", dpll_solve, &formula, &solution, &opts);
        free(solution.values);
    }

    free_formula(&formula);
    return 0;
}