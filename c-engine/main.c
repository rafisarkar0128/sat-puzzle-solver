/**
 * @file main.c
 * @brief CLI entry point for the SAT solver.
 *
 * Handles argument parsing, DIMACS file reading, and orchestrating
 * the brute-force and DPLL solvers.
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#include "colors.h"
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
    printf(WHITE "  --timer    Enable live progress timer\n" RESET);
    printf(WHITE "  --full     Show complete variable assignment\n" RESET);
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
        return 1;  // Exit with error code
    }

    printf(GREY "Variables: %hu | Clauses: %hu\n" RESET, formula.num_variables, formula.num_clauses);

    // TODO: Call DPLL or Brute Force here

    free_formula(&formula);
    return 0;
}