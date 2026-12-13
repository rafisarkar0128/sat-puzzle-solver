/**
 * @file parser.h
 * @brief Declares the DIMACS CNF parser.
 *
 * Reads a DIMACS file and populates a Formula struct.
 */

#ifndef PARSER_H
#define PARSER_H

#include <stdbool.h>

#include "structures.h"

/**
 * @brief Parses a DIMACS file and populates the Formula struct.
 * @param filepath The path to the .cnf file.
 * @param formula Pointer to the Formula struct to populate.
 * @return true on success, false on failure.
 */
bool parse_dimacs(const char* filepath, Formula* formula);

#endif  // PARSER_H