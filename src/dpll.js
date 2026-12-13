/**
 * Implementation of the DPLL algorithm for solving SAT problems.
 * Details of the algorithm can be found in the docs/theory/dpll-algorithm.md
 */

/**
 * @typedef {Object<number, boolean>} AssignmentObject - A mapping of variable numbers to their boolean assignments.
 * @property {number} key - The variable number.
 * @property {boolean} value - The assigned boolean value (true or false).
 */

/**
 * Evaluates the current state of the CNF formula.
 * @param {Array<Array<number>>} clauses - The clauses of the CNF formula.
 * @param {AssignmentObject} assignment - The current assignment of variables (e.g., {1: true}).
 * @returns {boolean|null} true if satisfied, false if contradiction, null if incomplete.
 */
function evaluateFormula(clauses, assignment) {
    let allSatisfied = true;

    for (const clause of clauses) {
        // An empty clause represents the constant FALSE
        if (clause.length === 0) return false;

        let satisfied = false;
        let hasUnassigned = false;

        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const varValue = assignment[varNum];

            if (varValue === undefined) {
                hasUnassigned = true;
                continue;
            }

            if ((literal < 0 ? !varValue : varValue) === true) {
                satisfied = true;
                break;
            }
        }

        if (!satisfied) {
            if (!hasUnassigned) return false;
            allSatisfied = false;
        }
    }

    return allSatisfied ? true : null;
}

/**
 * Scans clauses for unit literals (clauses with only one unassigned variable).
 * @description Applies forced assignments to a fixpoint in one pass, instead of
 * returning after a single unit and making the caller re-scan everything.
 * @param {Array<Array<number>>} clauses - The CNF formula.
 * @param {AssignmentObject} assignment - Current variable assignments (e.g., {1: true}).
 * @returns {Object|null} Returns the new assignment if a unit is found, or null if no units exist.
 */
function unitPropagate(clauses, assignment) {
    let current = assignment;
    let changed = true;

    while (changed) {
        changed = false; // Reset the changed flag for this iteration

        for (const clause of clauses) {
            let satisfied = false;
            let unassignedLiteral = null;
            let unassignedCount = 0;

            for (const literal of clause) {
                const varNum = Math.abs(literal);
                const varValue = current[varNum];

                if (varValue !== undefined) {
                    // If the variable is assigned, check if it satisfies the clause
                    if ((literal < 0 ? !varValue : varValue) === true) {
                        // Clause is satisfied, no need to check further
                        satisfied = true;
                        break;
                    }
                } else {
                    // We found an unassigned literal and increment the count
                    unassignedCount++;
                    unassignedLiteral = literal;
                }
            }

            // If the clause is not satisfied and there's exactly one unassigned literal,
            if (!satisfied && unassignedCount === 1) {
                // Assign the unassigned literal to satisfy the clause
                const v = Math.abs(unassignedLiteral);
                current = { ...current, [v]: unassignedLiteral > 0 };
                changed = true; // Mark that a change has occurred, so we need to re-scan the clauses
            }
        }
    }

    // If no changes were made in the last iteration, return null to indicate no unit propagation was possible
    return current === assignment ? null : current;
}

/**
 * Eliminates pure literals from the formula.
 * @description A variable appearing with only one polarity across unsatisfied clauses can be fixed outright.
 * @param {Array<Array<number>>} clauses - The CNF formula.
 * @param {AssignmentObject} assignment - Current variable assignments (e.g., {1: true}).
 * @returns {Object|null} Returns the new assignment if a pure literal is found, or null if no pure literals exist.
 */
function pureLiteralElimination(clauses, assignment) {
    /** @type {Set<number>} */
    const positive = new Set();
    /** @type {Set<number>} */
    const negative = new Set();

    for (const clause of clauses) {
        let satisfied = false;

        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const varValue = assignment[varNum];

            // If the variable is already assigned, check if it satisfies the clause
            if (varValue !== undefined && (literal < 0 ? !varValue : varValue) === true) {
                satisfied = true;
                break;
            }
        }

        // If the clause is satisfied, we skip it for pure literal analysis (everything afterwards is irrelevant)
        if (satisfied) continue;

        // If the clause is not satisfied, we check for unassigned literals to determine purity
        for (const literal of clause) {
            const varNum = Math.abs(literal);
            // If the variable is already assigned, we skip it
            if (assignment[varNum] !== undefined) continue;
            // else add the variable to the appropriate set based on its polarity
            (literal > 0 ? positive : negative).add(varNum);
        }
    }

    let next = null;

    // 1. Check for pure literals in the positive set
    for (const v of positive) {
        // for each variable in the positive set, if it is not in the negative set, it is a pure literal
        if (!negative.has(v)) {
            // A nullish assignment used. similar to:
            // next = next ? next :  { ...assignment };
            // next[v] = true;
            (next ??= { ...assignment })[v] = true;
        }
    }

    // 2. Check for pure literals in the negative set (Same logic as above, but for negative polarity)
    for (const v of negative) if (!positive.has(v)) (next ??= { ...assignment })[v] = false;

    // If no pure literals were found, return null to indicate no changes were made (simply cause we set next as null)
    return next;
}

/**
 * DPLL algorithm implementation.
 * @description A recursive backtracking algorithm that applies unit propagation and pure literal elimination.
 * @param {Array<Array<number>>} clauses - from the parser,
 * an Array of an Array of integers representing the CNF formula.
 * @param {number} numVariables - from the DIMACS header,
 * number of variables in the formula.
 * @param {AssignmentObject} [assignment] - Current variable assignments (e.g., {1: true}). (Optional, defaults to an empty object)
 * @returns {AssignmentObject|null} a satisfying instance of the assignment object, or null if UNSAT */
export function dpll(clauses, numVariables, assignment = {}) {
    // 1. Evaluate the current assignment against the clauses to check for satisfaction or contradiction
    const evalResult = evaluateFormula(clauses, assignment);

    // 2. If the evaluation returns false, it means there's a contradiction, so we return null (UNSAT)
    if (evalResult === false) return null;

    // 3. If the evaluation returns true, it means all clauses are satisfied, so we return the complete assignment (a brand new object)
    if (evalResult === true) {
        const full = { ...assignment };
        for (let v = 1; v <= numVariables; v++) if (full[v] === undefined) full[v] = false;
        return full;
    }

    // 4. If the evaluation returns null, it means the formula is neither satisfied nor contradicted,
    // so we proceed with DPLL steps and recursively call the function.
    const propagated = unitPropagate(clauses, assignment);
    if (propagated) return dpll(clauses, numVariables, propagated);

    // 5. If unit propagation didn't yield any new assignments,
    // we check for pure literals and apply pure literal elimination,
    // and again do recursive call if we found any pure literals.
    const pure = pureLiteralElimination(clauses, assignment);
    if (pure) return dpll(clauses, numVariables, pure);

    // 6. If neither unit propagation nor pure literal elimination yielded any new assignments,
    // we need to branch on an unassigned variable. We find the first unassigned variable
    // and recursively call DPLL for both true and false assignments of that variable.
    let branchVar = null;
    for (let v = 1; v <= numVariables; v++) {
        if (assignment[v] === undefined) {
            branchVar = v;
            break;
        }
    }
    if (branchVar === null) return null;

    return (
        dpll(clauses, numVariables, { ...assignment, [branchVar]: true }) ??
        dpll(clauses, numVariables, { ...assignment, [branchVar]: false })
    );
}
