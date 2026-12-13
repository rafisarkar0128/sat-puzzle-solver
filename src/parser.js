/**
 * Parses a DIMACS CNF formatted string and extracts the number of variables, number of clauses, and the clauses themselves.
 * @description DIMACS CNF parser. Format reference: docs/implementation/dimacs-format.md
 * @param {string} input - The raw DIMACS CNF input as a string.
 * @returns {{numVariables: number, numClauses: number, clauses: number[][]}} An object containing the number of variables, number of clauses, and the parsed clauses.
 */
export function parseDimacs(input) {
    const lines = input
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    const clauses = [];
    let numVariables = 0;
    let numClauses = 0;

    // Iterate through each line of the DIMACS input
    for (const line of lines) {
        // % means end of input, so we can stop processing further lines
        if (line.startsWith('%')) break;

        // c means comment, meaning we can skip these lines
        if (line.startsWith('c')) continue;

        // p means problem line, which contains the number of variables and clauses (more on docs/implementation/dimacs-format.md)
        if (line.startsWith('p')) {
            const parts = line.split(/\s+/);
            numVariables = parseInt(parts[2], 10);
            numClauses = parseInt(parts[3], 10);
            continue;
        }

        // start of literals, which are space-separated integers ending with a 0 (more on docs/implementation/dimacs-format.md)
        const literals = line
            .split(/\s+/)
            .map(Number)
            .filter((n) => !isNaN(n) && n !== 0);

        // Push the clause regardless of length.
        // An empty clause (literals.length === 0) represents the constant FALSE.
        clauses.push(literals);
    }

    return { numVariables, numClauses, clauses };
}
