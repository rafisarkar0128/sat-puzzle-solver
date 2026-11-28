/**
 * Evaluates a specific assignment of variables against the CNF clauses.
 * @param {Array<Array<number>>} clauses - The parsed clauses.
 * @param {Object} assignment - An object mapping variable numbers to booleans (e.g., {1: true, 2: false}).
 * @returns {boolean} True if all clauses are satisfied, false otherwise.
 */
export function evaluateAssignment(clauses, assignment) {
    // A formula is satisfied if ALL clauses are satisfied
    for (const clause of clauses) {
        let clauseSatisfied = false;

        // A clause is satisfied if AT LEAST ONE literal is true
        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const isNegated = literal < 0;

            // Get the value of the variable (default to false if not assigned)
            const varValue = assignment[varNum] ?? false;

            // If the literal is negated, flip the value. If not, keep it.
            const literalValue = isNegated ? !varValue : varValue;

            if (literalValue === true) {
                clauseSatisfied = true;
                break; // No need to check the rest of the clause
            }
        }

        // If we checked the whole clause and it wasn't satisfied, the formula fails
        if (!clauseSatisfied) {
            return false;
        }
    }

    // If we got here, every clause was satisfied!
    return true;
}

/**
 * Brute-force solver to find a satisfying assignment for a small number of variables.
 * @param {number} numVariables
 * @param {Array<Array<number>>} clauses
 * @returns {Object|null} The satisfying assignment object, or null if unsatisfiable.
 */
export function bruteForceSolve(numVariables, clauses) {
    const totalCombinations = Math.pow(2, numVariables);

    // Iterate through all possible combinations (0 to 2^n - 1)
    for (let i = 0; i < totalCombinations; i++) {
        const assignment = {};

        // Convert the number 'i' into binary to determine True/False for each variable
        for (let v = 1; v <= numVariables; v++) {
            // Check if the (v-1)th bit of 'i' is 1 (true) or 0 (false)
            assignment[v] = (i & (1 << (v - 1))) !== 0;
        }

        // Check if this assignment satisfies the formula
        if (evaluateAssignment(clauses, assignment)) {
            return assignment; // Found a solution!
        }
    }

    return null; // Exhausted all options, it's unsatisfiable
}
