/**
 * Parses a DIMACS formatted string into a structured format.
 * @param {string} input - The DIMACS formatted string to parse.
 * @returns {Object} - An object containing the number of variables, the number of clauses, and the clauses themselves.
 */
export function parseDimacs(input) {
    const lines = input
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    const clauses = [];
    let numVariables = 0;
    let numClauses = 0;

    for (const line of lines) {
        // 1. Skip comments
        if (line.startsWith('c')) {
            continue;
        }

        // 2. Handle the header (p cnf X Y)
        if (line.startsWith('p')) {
            // Split by ANY whitespace (spaces, tabs, multiple spaces)
            const parts = line.split(/\s+/);
            numVariables = parseInt(parts[2], 10);
            numClauses = parseInt(parts[3], 10);
            continue;
        }

        // 3. Skip the % character and stray 0 at the end
        if (line.startsWith('%')) {
            continue;
        }

        // 4. Handle the clauses
        // Split by any whitespace
        const tokens = line.split(/\s+/);
        const literals = tokens.map(Number).filter((n) => !isNaN(n) && n !== 0); // Filter out NaNs and zeros

        if (literals.length > 0) {
            clauses.push(literals);
        }
    }

    return { numVariables, numClauses, clauses };
}
