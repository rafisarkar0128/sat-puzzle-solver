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
    console.log(chalk.white('  --timer    Enable live progress timer (useful for Brute Force)'));
    console.log(chalk.white('  --full     Show the complete variable assignment (no truncation)'));
    console.log(chalk.white('  (default)  Run both (Brute Force skipped if > 25 variables)'));
    console.log(chalk.cyan('\nExample:'));
    console.log(chalk.white('  node src/main.js --dpll --full ./tests/satlib_50vars_sat.cnf\n'));
}

/**
 * Helper function to run a solver with an optional live timer.
 * @param {string} name - Name of the solver for logging.
 * @param {() => any} fn - The solver function to execute.
 * @param {boolean} [showLiveTimer=false] - Whether to show the live UI timer.
 * @returns {{ result: any, timeTaken: string }} The result of the solver and the time taken in milliseconds.
 */
function runWithTimer(name, fn, showLiveTimer = false) {
    const start = performance.now();
    /** @type {NodeJS.Timeout | undefined} */
    let timer;

    if (showLiveTimer) {
        timer = setInterval(() => {
            const elapsed = ((performance.now() - start) / 1000).toFixed(1);
            process.stdout.write(`\r${chalk.gray(`[${name}] Running... ${elapsed}s`)}`);
        }, 100);
    }

    const result = fn();

    if (timer) {
        clearInterval(timer);
        process.stdout.write('\r' + ' '.repeat(50) + '\r'); // Clear line
    }

    const end = performance.now();
    const timeTaken = (end - start).toFixed(3);

    return { result, timeTaken };
}

/**
 * Parses a file and runs the specified solvers against it.
 * @param {string} filePath - The path to the .cnf file.
 * @param {boolean} runBrute - Whether to run the Brute Force solver.
 * @param {boolean} runDpll - Whether to run the DPLL solver.
 * @param {boolean} showLiveTimer - Whether to show the live timer during execution.
 * @param {boolean} showFullResult - Whether to bypass truncation of long results.
 * @returns {void}
 */
function processFile(filePath, runBrute, runDpll, showLiveTimer, showFullResult) {
    console.log(chalk.blue(`\n--- Analyzing: ${path.basename(filePath)} ---`));

    if (!fs.existsSync(filePath)) {
        console.error(chalk.red(`Error: File not found at path: ${filePath}`));
        return;
    }

    /** @type {{ numVariables: number, numClauses: number, clauses: number[][] }} */
    let parsedData;
    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        parsedData = parseDimacs(fileContent);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(chalk.red(`Error reading or parsing file: ${errorMessage}`));
        return;
    }

    console.log(chalk.gray(`Variables: ${parsedData.numVariables} | Clauses: ${parsedData.numClauses}`));

    // --- Brute Force Test ---
    if (runBrute) {
        if (parsedData.numVariables > 25) {
            console.log(
                chalk.yellow(
                    `\nSkipping Brute Force (Variables: ${parsedData.numVariables} > 25). This would take years!`,
                ),
            );
        } else {
            console.log(chalk.yellow('\nRunning Brute Force Solver...'));
            const { result: bruteSolution, timeTaken: bruteTime } = runWithTimer(
                'Brute',
                () => bruteForceSolve(parsedData.numVariables, parsedData.clauses),
                showLiveTimer,
            );

            if (bruteSolution) {
                console.log(chalk.green('Brute SATISFIABLE!'), bruteSolution);
            } else {
                console.log(chalk.red('Brute UNSATISFIABLE.'));
            }
            console.log(chalk.gray(`Time: ${bruteTime} ms`));
        }
    }

    // --- DPLL Test ---
    if (runDpll) {
        console.log(chalk.magenta('\nRunning DPLL Algorithm...'));
        const { result: dpllSolution, timeTaken: dpllTime } = runWithTimer(
            'DPLL',
            () => dpll(parsedData.clauses),
            showLiveTimer,
        );

        if (dpllSolution) {
            console.log(chalk.green('DPLL SATISFIABLE!'));

            // Truncate output ONLY if variables > 20 AND --full flag is not set
            if (parsedData.numVariables > 20 && !showFullResult) {
                const keys = Object.keys(dpllSolution).slice(0, 5);
                const partial = {};
                keys.forEach((k) => (partial[k] = dpllSolution[k]));
                console.log(partial, '... (truncated)');
            } else {
                console.log(dpllSolution);
            }
        } else {
            console.log(chalk.red('DPLL UNSATISFIABLE.'));
        }
        console.log(chalk.gray(`Time: ${dpllTime} ms`));
    }
}

/**
 * The main entry point for the CLI application.
 * Parses command-line arguments and processes the specified files.
 * @returns {void}
 */
function main() {
    const args = process.argv.slice(2);

    const runBruteFlag = args.includes('--brute');
    const runDpllFlag = args.includes('--dpll');
    const showLiveTimer = args.includes('--timer');
    const showFullResult = args.includes('--full');

    const runBrute = runBruteFlag || (!runBruteFlag && !runDpllFlag);
    const runDpll = runDpllFlag || (!runBruteFlag && !runDpllFlag);

    // Filter out ALL flags (anything starting with --)
    const files = args.filter((arg) => !arg.startsWith('--'));

    if (files.length === 0) {
        console.error(chalk.red('Error: No file path provided.'));
        printUsage();
        process.exit(1);
    }

    for (const file of files) {
        processFile(file, runBrute, runDpll, showLiveTimer, showFullResult);
    }
}

main();
