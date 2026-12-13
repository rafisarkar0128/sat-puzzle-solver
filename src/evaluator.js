/**
 * Truth-table evaluation and brute force search.
 * Complexity argument: docs/theory/truth-tables-and-brute-force.md
 */

/**
 * @typedef {Object<number, boolean>} AssignmentObject - A mapping of variable numbers to their boolean assignments.
 * @property {number} key - The variable number.
 * @property {boolean} value - The assigned boolean value (true or false).
 */

/**
 * Evaluates a given assignment against a set of clauses.
 * @param {Array<Array<number>>} clauses - The clauses of the CNF formula.
 * @param {AssignmentObject} assignment - The current assignment of variables (e.g., {1: true}).
 * @returns {boolean} true if every clause has at least one true literal, false otherwise.
 */
function evaluateAssignment(clauses, assignment) {
    for (const clause of clauses) {
        // An empty clause represents the constant FALSE
        if (clause.length === 0) return false;

        let satisfied = false;

        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const varValue = assignment[varNum] ?? false;

            if ((literal < 0 ? !varValue : varValue) === true) {
                satisfied = true;
                break; // If any literal in the clause is true, the clause is satisfied
            }
        }

        if (!satisfied) return false; // If any clause is not satisfied, return false immediately
    }

    return true; // If every clause has at least one true literal, the assignment satisfies the formula.
}

/**
 * Solves a SAT problem using brute force.
 * @description Tries all 2^n rows of the truth table — the oldest complete SAT procedure.
 * @param {number} numVariables - The number of variables in the formula.
 * @param {Array<Array<number>>} clauses - The clauses of the CNF formula.
 * @returns {AssignmentObject|null} The satisfying assignment, or null if no such assignment exists.
 */
export function bruteForceSolve(numVariables, clauses) {
    const total = 2 ** numVariables; // The total number of possible assignments

    for (let i = 0; i < total; i++) {
        const assignment = {};

        for (let v = 1; v <= numVariables; v++) {
            // a way to generate all possible assignments (more on docs/theory/truth-tables-and-brute-force.md)
            assignment[v] = (i & (1 << (v - 1))) !== 0;
        }

        if (evaluateAssignment(clauses, assignment)) return assignment;
    }

    return null; // If no satisfying assignment is found, return null
}
