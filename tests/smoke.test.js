import assert from 'node:assert';
import { parseDimacs } from '../src/parser.js';
import { dpll } from '../src/dpll.js';
import { bruteForceSolve } from '../src/evaluator.js';

// Case 1. Test the parser
const sampleCnf = `p cnf 2 2\n1 -2 0\n-1 2 0`;
const parsed = parseDimacs(sampleCnf);
assert.strictEqual(parsed.numVariables, 2);
assert.deepStrictEqual(parsed.clauses, [
    [1, -2],
    [-1, 2],
]);

// Case 2. Test the brute-force solver
const bruteResult = bruteForceSolve(2, parsed.clauses);
assert.ok(bruteResult);

// Case 3. Test the DPLL solver
const dpllResult = dpll(parsed.clauses, 2);
assert.ok(dpllResult);

// Case 4. Test the empty clause handling
const emptyClauseCnf = `p cnf 2 2\n1 2 0\n0`;
const emptyParsed = parseDimacs(emptyClauseCnf);
assert.deepStrictEqual(emptyParsed.clauses, [[1, 2], []]);
assert.strictEqual(dpll(emptyParsed.clauses, 2), null);

console.log('✅ All smoke tests passed!');
