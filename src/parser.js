// DIMACS parser implementation

/**
 * Parses a DIMACS formatted string into a structured format.
 * @param {string} input - The DIMACS formatted string to parse.
 * @returns {Object} - An object containing the number of variables, the number of clauses, and the clauses themselves.
 */
export default function parseDimacs(input) {
    const lines = input
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
    const clauses = [];
    let numVariables = 0;
    let numClauses = 0;

    for (const line of lines) {
        if (line.startsWith('c') || line === '') {
            // Comment or empty line, ignore
            continue;
        } else if (line.startsWith('p')) {
            // Problem line
            const parts = line.split(' ');
            numVariables = parseInt(parts[2], 10);
            numClauses = parseInt(parts[3], 10);
        } else {
            // Clause line
            const literals = line
                .split(' ')
                .map(Number)
                .filter((n) => n !== 0);
            clauses.push(literals);
        }
    }

    return { numVariables, numClauses, clauses };
}

export { parseDimacs };
