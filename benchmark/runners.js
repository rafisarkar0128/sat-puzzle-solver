import path from 'path';
import chalk from 'chalk';
import { spawn } from 'child_process';
import { platform } from 'os';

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
 * @param {string} mode - The mode to run the solver in ('brute' or 'dpll').
 * @param {string} filePath - The path to the CNF file.
 * @param {import("./index.d.ts").ParsedArguments} args - The arguments.
 * @returns {Promise<import("./index.d.ts").COutput>} A promise that resolves with the output from the C solver.
 */
export function runC(mode, filePath, args) {
    return new Promise((resolve) => {
        const binaryName = platform() === 'win32' ? 'sat-solver.exe' : 'sat-solver';
        const binary = path.resolve('c-engine', binaryName);
        const flag = mode === 'brute' ? '--brute' : '--dpll';

        const child = spawn(binary, [flag, '--auto', filePath]);
        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (d) => (stdout += d));
        child.stderr.on('data', (d) => (stderr += d));

        const output = {
            file: path.basename(filePath),
            mode,
            status: '',
            timeMs: 0.0,
            result: null,
        };

        child.on('close', (code) => {
            if (code !== 0) {
                const msg = `C solver exited with code ${code}: ${stderr.trim()}`;
                if (args.verbose) console.log(chalk.red(msg));
                output.status = 'ERROR';
                output.reason = msg;
                return resolve(output);
            }

            const parts = stdout.trim().split(';');
            output.status = parts[2];
            output.timeMs = parseFloat(parts[3]);
            output.result = parts[4] ? JSON.parse(parts[4]) : null;

            if (output.status === 'SKIPPED') {
                output.reason = 'brute force skipped (>25 variables)';
            }

            resolve(output);
        });

        child.on('error', (err) => {
            const msg = `Failed to spawn C solver: ${err.message}`;
            if (args.verbose) console.log(chalk.red(msg));
            output.status = 'ERROR';
            output.reason = msg;
            resolve(output);
        });
    });
}
