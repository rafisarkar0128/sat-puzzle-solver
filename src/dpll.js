/**
 * Evaluates the current state of the CNF formula.
 * @param {Array<Array<number>>} clauses
 * @param {Object} assignment
 * @returns {boolean|null} true if satisfied, false if contradiction, null if incomplete.
 */
function evaluateFormula(clauses, assignment) {
    let allClausesSatisfied = true;

    for (const clause of clauses) {
        let clauseSatisfied = false;
        let hasUnassigned = false;

        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const isNegated = literal < 0;
            const varValue = assignment[varNum];

            // If the variable isn't assigned yet, we can't evaluate this literal
            if (varValue === undefined) {
                hasUnassigned = true;
                continue;
            }

            // Check if the literal is true given the current assignment
            const literalValue = isNegated ? !varValue : varValue;
            if (literalValue === true) {
                clauseSatisfied = true;
                break; // This clause is satisfied, move to the next one
            }
        }

        // If the clause isn't satisfied, check if it's a dead end or just incomplete
        if (!clauseSatisfied) {
            if (!hasUnassigned) {
                return false; // Contradiction! Every literal in this clause is false.
            }
            allClausesSatisfied = false;
        }
    }

    // If every clause is satisfied, we found a solution!
    return allClausesSatisfied ? true : null;
}

/**
 * Scans clauses for unit literals (clauses with only one unassigned variable).
 * @param {Array<Array<number>>} clauses - The CNF formula.
 * @param {Object} assignment - Current variable assignments (e.g., {1: true}).
 * @returns {Object|null} Returns the new assignment if a unit is found, or null if no units exist.
 */
function unitPropagate(clauses, assignment) {
    for (const clause of clauses) {
        let unassignedLiteral = null;
        let unassignedCount = 0;
        let clauseSatisfied = false;

        for (const literal of clause) {
            const varNum = Math.abs(literal);
            const isNegated = literal < 0;
            const varValue = assignment[varNum];

            if (varValue !== undefined) {
                const literalValue = isNegated ? !varValue : varValue;
                if (literalValue === true) {
                    clauseSatisfied = true;
                    break;
                }
            } else {
                unassignedCount++;
                unassignedLiteral = literal;
            }
        }

        // If the clause is not satisfied and has exactly 1 unassigned literal, we found a unit!
        if (!clauseSatisfied && unassignedCount === 1) {
            const varNum = Math.abs(unassignedLiteral);
            const isNegated = unassignedLiteral < 0;

            // We must assign this variable to make the literal True
            const newValue = isNegated ? false : true;

            return { ...assignment, [varNum]: newValue };
        }
    }
    return null; // No unit clauses found
}

/**
 * Scans the formula for pure literals.
 * A pure literal is a variable that appears only positive OR only negative.
 * Returns a new assignment object with the pure variables set.
 */
function pureLiteralElimination(clauses, assignment) {
    const positiveVars = new Set();
    const negativeVars = new Set();

    // 1. Collect all variables that appear positive and negative
    for (const clause of clauses) {
        for (const literal of clause) {
            const varNum = Math.abs(literal);

            // Skip variables that are already assigned
            if (assignment[varNum] !== undefined) continue;

            if (literal > 0) positiveVars.add(varNum);
            else negativeVars.add(varNum);
        }
    }

    // 2. Find pure variables (in one set, but not the other)
    let newAssignment = { ...assignment };
    let foundPure = false;

    for (const v of positiveVars) {
        if (!negativeVars.has(v)) {
            newAssignment[v] = true;
            foundPure = true;
        }
    }

    for (const v of negativeVars) {
        if (!positiveVars.has(v)) {
            newAssignment[v] = false;
            foundPure = true;
        }
    }

    return foundPure ? newAssignment : null;
}

/**
 * The DPLL (Davis-Putnam-Logemann-Loveland) Algorithm.
 * @param {Array<Array<number>>} clauses - The CNF formula.
 * @param {Object} assignment - Current variable assignments (e.g., {1: true}).
 * @returns {Object|null} A satisfying assignment, or null if unsatisfiable.
 */
export function dpll(clauses, assignment = {}) {
    // Check if done
    const evalResult = evaluateFormula(clauses, assignment);
    if (evalResult === true) {
        // Fill in remaining unassigned vars
        const fullAssignment = { ...assignment };
        const allVars = new Set(clauses.flat().map(Math.abs));
        for (const v of allVars) {
            if (fullAssignment[v] === undefined) fullAssignment[v] = false;
        }
        return fullAssignment;
    }
    if (evalResult === false) return null;

    // UNIT PROPAGATION (The Magic Step)
    const propagatedAssignment = unitPropagate(clauses, assignment);
    if (propagatedAssignment) {
        // If we found a unit, we don't branch! We just recurse with the forced assignment.
        return dpll(clauses, propagatedAssignment);
    }

    // PURE LITERAL ELIMINATION (NEW!)
    const pureAssignment = pureLiteralElimination(clauses, assignment);
    if (pureAssignment) {
        return dpll(clauses, pureAssignment);
    }

    // Branching (Only happens if no units were found)
    let unassignedVar = null;
    const allVars = new Set(clauses.flat().map(Math.abs));

    for (const v of allVars) {
        if (assignment[v] === undefined) {
            unassignedVar = v;
            break;
        }
    }

    if (unassignedVar === null) return null;

    // Branching: Try assigning the variable to True
    const assignmentTrue = { ...assignment, [unassignedVar]: true };
    const resultTrue = dpll(clauses, assignmentTrue);
    if (resultTrue) return resultTrue;

    // Backtracking: If True didn't work, try assigning it to False
    const assignmentFalse = { ...assignment, [unassignedVar]: false };
    const resultFalse = dpll(clauses, assignmentFalse);
    if (resultFalse) return resultFalse;

    return null;
}
