import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { parseDimacs } from './parser.js';
import { bruteForceSolve } from './evaluator.js';
import { dpll } from './dpll.js';

/**
 * Prints the usage instructions for the CLI.
 * @returns {void}
 */
function printUsage() {
    console.log(chalk.cyan('\nUsage:'));
    console.log(chalk.white('  node src/main.js [options] <path-to-file.cnf> [file2.cnf ...]'));
    console.log(chalk.cyan('\nOptions:'));
    console.log(chalk.white('  --brute    Run only the Brute Force solver'));
    console.log(chalk.white('  --dpll     Run only the DPLL solver'));
    console.log(chalk.white('  --full     Show the complete variable assignment (no truncation)'));
    console.log(chalk.white('  (default)  Run both (Brute Force skipped if > 25 variables)'));
    console.log(chalk.cyan('\nExample:'));
    console.log(chalk.white('  node src/main.js --dpll --full ./tests/satlib_50vars_sat.cnf\n'));
}

/**
 * @typedef {Object<number, boolean>} AssignmentObject - A mapping of variable numbers to their boolean assignments.
 * @property {number} key - The variable number.
 * @property {boolean} value - The assigned boolean value (true or false).
 */

/**
 * Prints the result of a SAT solving operation.
 * @param {string} name - The name of the solver.
 * @param {AssignmentObject} result - The result of the solving operation.
 * @param {boolean} showFull - Whether to show the full result.
 */
function printResult(name, result, showFull) {
    if (result) {
        console.log(chalk.green(`${name} SATISFIABLE!`));
        if (Object.keys(result).length > 20 && !showFull) {
            const partial = Object.fromEntries(Object.entries(result).slice(0, 5));
            console.log(partial, '... (truncated)');
        } else {
            console.log(result);
        }
    } else {
        console.log(chalk.red(`${name} UNSATISFIABLE.`));
    }
}

/**
 * Runs a solver function and measures the time taken.
 * @param {'BRUTE' | 'DPLL'} mode - The mode of the operation being timed.
 * @param {Object} parseData - The parsed data from the CNF file.
 * @returns {{ result: AssignmentObject, timeTaken: string }} - The result and time taken in milliseconds.
 */
function runSolver(mode, parseData) {
    const start = performance.now();
    let result;

    if (mode === 'BRUTE') {
        result = bruteForceSolve(parseData.numVariables, parseData.clauses);
    } else {
        result = dpll(parseData.clauses, parseData.numVariables);
    }

    const end = performance.now();
    const timeTaken = (end - start).toFixed(3);
    return { result, timeTaken };
}

/**
 * Processes a single CNF file with the specified options.
 * @param {string} filePath - The path to the CNF file.
 * @param {boolean} runBrute - Whether to run the Brute Force solver.
 * @param {boolean} runDpll - Whether to run the DPLL solver.
 * @param {boolean} showFullResult - Whether to show the full result.
 * @returns {void}
 */
function processFile(filePath, runBrute, runDpll, showFullResult) {
    console.log(chalk.blue(`\n--- Analyzing: ${path.basename(filePath)} ---`));

    // Check if the file exists before attempting to read it
    if (!fs.existsSync(filePath)) {
        console.error(chalk.red(`Error: File not found at path: ${filePath}`));
        return;
    }

    let parsedData;
    try {
        parsedData = parseDimacs(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
        console.error(
            chalk.red(`Error reading or parsing file: ${error instanceof Error ? error.message : String(error)}`),
        );
        return;
    }

    console.log(chalk.gray(`Variables: ${parsedData.numVariables} | Clauses: ${parsedData.numClauses}`));

    if (runBrute) {
        // Anything above 25 variables is too slow for brute force, so we skip it.
        if (parsedData.numVariables > 25) {
            console.log(
                chalk.yellow(
                    `\nSkipping Brute Force (Variables: ${parsedData.numVariables} > 25). This would take years!`,
                ),
            );
        } else {
            console.log(chalk.yellow('\nRunning Brute Force Solver...'));
            const { result, timeTaken } = runSolver('BRUTE', parsedData);
            printResult('Brute Force', result, showFullResult);
            console.log(chalk.gray(`Time: ${timeTaken} ms`));
        }
    }

    if (runDpll) {
        console.log(chalk.magenta('\nRunning DPLL Algorithm...'));
        const { result, timeTaken } = runSolver('DPLL', parsedData);
        printResult('DPLL', result, showFullResult);
        console.log(chalk.gray(`Time: ${timeTaken} ms`));
    }
}

/**
 * Main entry point for the CLI application.
 */
function main() {
    const args = process.argv.slice(2);

    const runBruteFlag = args.includes('--brute');
    const runDpllFlag = args.includes('--dpll');
    const showFullResult = args.includes('--full');

    const runBrute = runBruteFlag || (!runBruteFlag && !runDpllFlag);
    const runDpll = runDpllFlag || (!runBruteFlag && !runDpllFlag);
    const files = args.filter((arg) => !arg.startsWith('--'));

    if (files.length === 0) {
        console.error(chalk.red('Error: No file path provided.'));
        printUsage();
        process.exit(1);
    }

    for (const file of files) {
        processFile(file, runBrute, runDpll, showFullResult);
    }
}

// Run the main function when the script is executed directly
main();
