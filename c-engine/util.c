/**
 * @file util.c
 * @brief Implementation of output-mode helpers.
 */

#include "util.h"

#include <stdio.h>
#include <string.h>
#include <unistd.h>  // isatty, STDOUT_FILENO (POSIX - Linux/macOS; not available under MSVC)

// Cached once at startup so every call site pays one syscall total, not one per printf.
static bool g_colors_enabled = false;
static bool g_tty_checked = false;
static bool g_is_tty = false;

bool stdout_is_tty(void) {
    if (!g_tty_checked) {
        g_is_tty = isatty(STDOUT_FILENO) != 0;
        g_tty_checked = true;
    }
    return g_is_tty;
}

void init_output_mode(bool auto_mode) {
    // Colors are enabled only when a human is actually watching: a real
    // terminal, AND not explicitly asking for machine-readable output.
    g_colors_enabled = stdout_is_tty() && !auto_mode;
}

const char* col(const char* code) { return g_colors_enabled ? code : ""; }

void emit_auto_result(const char* filepath, const char* solver, const Formula* formula, const Assignment* solution,
                      const char* status, double elapsed_ms) {
    // No color, no banner, no assignment dump - one line, semi-colon-separated,
    // meant for a script to split on ';' rather than a person to read.
    if (strcmp("SKIPPED", status) == 0) {
        printf("%s;%s;%s;%f;\n", filepath, solver, status, elapsed_ms);
    } else {
        printf("%s;%s;%s;%f;{", filepath, solver, status, elapsed_ms);
        for (uint16_t i = 0; i < formula->num_variables; ++i) {
            switch (solution->values[i]) {
                case 1:
                    printf("\"%d\": true", i + 1);
                    break;
                case -1:
                    printf("\"%d\": false", i + 1);
                    break;
                default:
                    printf("\"%d\": null", i + 1);
                    break;
            }
            if (i < formula->num_variables - 1) printf(", ");
        }
        printf("}\n");
    }
}