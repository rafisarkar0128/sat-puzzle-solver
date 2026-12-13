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
 * Runs a function once, optionally showing a live elapsed-time line.
 * @param {string} name - The name of the operation being timed.
 * @param {()=>any} fn - The function to execute and time.
 * @param {boolean} [showLiveTimer] - Whether to show the live timer.
 * @returns
 */
function runWithTimer(name, fn, showLiveTimer = false) {
    /** @type {NodeJS.Timeout | undefined} */
    let timer;

    if (showLiveTimer) {
        timer = setInterval(() => {
            const elapsed = ((performance.now() - start) / 1000).toFixed(1);
            process.stdout.write(`\r${chalk.gray(`[${name}] Running... ${elapsed}s`)}`);
        }, 100);
    }

    const start = performance.now();
    const result = fn();
    const end = performance.now();

    if (timer) {
        clearInterval(timer);
        process.stdout.write('\r' + ' '.repeat(50) + '\r'); // Clear line
    }

    const timeTaken = (end - start).toFixed(3);
    return { result, timeTaken };
}

/**
 * Processes a single CNF file with the specified options.
 * @param {string} filePath - The path to the CNF file.
 * @param {boolean} runBrute - Whether to run the Brute Force solver.
 * @param {boolean} runDpll - Whether to run the DPLL solver.
 * @param {boolean} showLiveTimer - Whether to show the live timer.
 * @param {boolean} showFullResult - Whether to show the full result.
 * @returns {void}
 */
function processFile(filePath, runBrute, runDpll, showLiveTimer, showFullResult) {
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
            const { result, timeTaken } = runWithTimer(
                'Brute',
                () => bruteForceSolve(parsedData.numVariables, parsedData.clauses),
                showLiveTimer,
            );
            console.log(result ? chalk.green('Brute SATISFIABLE!') : chalk.red('Brute UNSATISFIABLE.'), result ?? '');
            console.log(chalk.gray(`Time: ${timeTaken} ms`));
        }
    }

    if (runDpll) {
        console.log(chalk.magenta('\nRunning DPLL Algorithm...'));
        const { result, timeTaken } = runWithTimer(
            'DPLL',
            () => dpll(parsedData.clauses, parsedData.numVariables),
            showLiveTimer,
        );

        if (result) {
            console.log(chalk.green('DPLL SATISFIABLE!'));
            if (parsedData.numVariables > 20 && !showFullResult) {
                const partial = Object.fromEntries(Object.entries(result).slice(0, 5));
                console.log(partial, '... (truncated)');
            } else {
                console.log(result);
            }
        } else {
            console.log(chalk.red('DPLL UNSATISFIABLE.'));
        }
        console.log(chalk.gray(`Time: ${timeTaken} ms`));
    }
}

/**
 * Main entry point for the CLI application. Parses command-line arguments and processes each specified CNF file.
 */
function main() {
    const args = process.argv.slice(2);

    const runBruteFlag = args.includes('--brute');
    const runDpllFlag = args.includes('--dpll');
    const showLiveTimer = args.includes('--timer');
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
        processFile(file, runBrute, runDpll, showLiveTimer, showFullResult);
    }
}

// Run the main function when the script is executed directly
main();
