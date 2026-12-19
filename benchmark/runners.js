import path from 'path';
import { spawn } from 'child_process';

import { bruteForceSolve } from '../src/evaluator.js';
import { dpll } from '../src/dpll.js';

/**
 * Runs the JS solver in-process.
 * @param {string} mode - The mode to run the solver in ('brute' or 'dpll').
 * @param {{numVariables: number, numClauses: number, clauses: number[][]}} parsedData - The parsed data for the CNF file.
 * @returns {import("./index.d.ts").BenchmarkResult} The result and time taken.
 */
export function runJs(mode, parsedData) {
    if (mode === 'brute' && parsedData.numVariables > 25) {
        return {
            result: null,
            timeMs: 0,
            status: 'SKIPPED',
            reason: `brute force skipped for ${parsedData.numVariables} variables (>25)`,
        };
    }

    const start = performance.now();
    let result;
    if (mode === 'brute') {
        result = bruteForceSolve(parsedData.numVariables, parsedData.clauses);
    } else {
        result = dpll(parsedData.clauses, parsedData.numVariables);
    }

    const status = result ? 'SAT' : 'UNSAT';
    const timeMs = performance.now() - start;
    return { result, timeMs, status };
}

/**
 * Runs the C solver by spawning the compiled binary.
 */
export function runC(mode, filePath) {
    return new Promise((resolve, reject) => {
        const binary = path.resolve('c-engine', 'sat-solver');
        const flag = mode === 'brute' ? '--brute' : '--dpll';

        const start = performance.now();
        const child = spawn(binary, [flag, filePath]);
        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (d) => (stdout += d));
        child.stderr.on('data', (d) => (stderr += d));

        child.on('close', (code) => {
            const timeMs = performance.now() - start;
            if (code !== 0) {
                return reject(new Error(`C solver exited with code ${code}: ${stderr}`));
            }

            const clean = stdout.replace(/\x1b\[[0-9;]*m/g, '');
            const status = clean.includes('UNSATISFIABLE') ? 'UNSAT' : 'SAT';
            resolve({ result: null, timeMs, status }); // result: null — the binary's stdout isn't parsed into an assignment yet
        });

        child.on('error', reject);
    });
}
