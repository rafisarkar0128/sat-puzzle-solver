/**
 * @file util.h
 * @brief Output-mode helpers: TTY detection and machine-readable results.
 *
 * Two independent concerns live here:
 * 1. Color suppression - ANSI escape codes should only be emitted when
 *    stdout is an actual terminal. When output is redirected to a file or
 *    piped into another process (exactly what runall.sh and the benchmark
 *    tool do), raw escape bytes land in the data, forcing every downstream
 *    consumer to strip them back out. Checking isatty() once at startup
 *    avoids ever emitting them in the first place.
 * 2. --auto mode: an explicit flag (independent of whether stdout is a
 *    TTY) that swaps the colored, human-readable banner output for a
 *    single CSV line per solver run, meant to be read by a script or
 *    another program rather than a person.
 */

#ifndef UTIL_H
#define UTIL_H

#include <stdbool.h>
#include <stdint.h>

#include "structures.h"

/**
 * @brief Detects whether stdout is attached to an interactive terminal.
 * Calls isatty() exactly once and caches the result; every other function
 * in this file reads the cached value instead of repeating the syscall.
 * @return true if stdout is a TTY, false if redirected/piped to a file.
 */
bool stdout_is_tty(void);

/**
 * @brief Call once, early in main(), after parsing --auto.
 * Caches whether colors should be used at all: only when stdout is a TTY
 * AND --auto was not requested (machine output should never carry color).
 * @param auto_mode Value of opts.auto_mode from parsed CLI arguments.
 */
void init_output_mode(bool auto_mode);

/**
 * @brief Returns an ANSI color code, or an empty string if colors are
 * currently suppressed (non-TTY output, or --auto mode).
 * Use in place of the raw macros from colors.h in any printf call:
 *   printf("%sSATISFIABLE%s\n", col(GREEN), col(RESET));
 * instead of:
 *   printf(GREEN "SATISFIABLE\n" RESET);
 * @param code One of the macros defined in colors.h (e.g. GREEN, RESET).
 * @return `code` unchanged if colors are enabled, otherwise "".
 */
const char* col(const char* code);

/**
 * @brief Emits one CSV line describing a completed solver run, for --auto
 * mode. Format: filepath,solver,variables,clauses,status,time_ms
 * status is one of SAT, UNSAT, or SKIPPED (brute force on >25 variables).
 * @param filepath Path to the .cnf file that was solved.
 * @param solver Short lowercase solver name ("brute" or "dpll").
 * @param num_variables Variable count from the DIMACS header.
 * @param num_clauses Clause count from the DIMACS header.
 * @param status "SAT", "UNSAT", or "SKIPPED".
 * @param elapsed_ms Wall-clock solve time in milliseconds (0 if skipped).
 */
void emit_auto_result(const char* filepath, const char* solver, const Formula* formula, const Assignment* solution,
                      const char* status, double elapsed_ms);

#endif  // UTIL_H