import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { parseDimacs } from './parser.js';
import { bruteForceSolve } from './evaluator.js';
import { dpll } from './dpll.js';

/**
 * Prints the usage instructions for the CLI.
 */
function printUsage() {
    console.log(chalk.cyan('\nUsage:'));
    console.log(chalk.white('  node src/main.js <path-to-file.cnf>'));
    console.log(chalk.cyan('\nExample:'));
    console.log(chalk.white('  node src/main.js ./tests/sample.cnf\n'));
}

function main() {
    // Get the file path from the command line arguments
    const args = process.argv.slice(2);
    const filePath = args[0];

    // Check if a path was provided
    if (!filePath) {
        console.error(chalk.red('Error: No file path provided.'));
        printUsage();
        process.exit(1); // Exit with an error code
    }

    // Check if the file has a .cnf extension (optional but good practice)
    if (path.extname(filePath) !== '.cnf') {
        console.warn(chalk.yellow(`Warning: File '${filePath}' does not have a .cnf extension.`));
    }

    // Check if the file actually exists
    if (!fs.existsSync(filePath)) {
        console.error(chalk.red(`Error: File not found at path: ${filePath}`));
        process.exit(1);
    }

    // Read and parse the file
    let parsedData;
    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        parsedData = parseDimacs(fileContent);
    } catch (error) {
        console.error(chalk.red(`Error reading or parsing file: ${error.message}`));
        process.exit(1);
    }

    console.log(chalk.blue(`\n--- Analyzing: ${path.basename(filePath)} ---`));
    console.log(chalk.gray(`Variables: ${parsedData.numVariables} | Clauses: ${parsedData.numClauses}`));

    // --- Brute Force Test ---
    console.log(chalk.yellow('\nRunning Brute Force Solver...'));
    const startBrute = performance.now();
    const bruteSolution = bruteForceSolve(parsedData.numVariables, parsedData.clauses);
    const endBrute = performance.now();

    if (bruteSolution) {
        console.log(chalk.green('Brute SATISFIABLE!'), bruteSolution);
    } else {
        console.log(chalk.red('Brute UNSATISFIABLE.'));
    }
    console.log(chalk.gray(`Time: ${(endBrute - startBrute).toFixed(3)} ms`));

    // --- DPLL Test ---
    console.log(chalk.magenta('\nRunning DPLL Algorithm...'));
    const startDpll = performance.now();
    const dpllSolution = dpll(parsedData.clauses);
    const endDpll = performance.now();

    if (dpllSolution) {
        console.log(chalk.green('DPLL SATISFIABLE!'), dpllSolution);
    } else {
        console.log(chalk.red('DPLL UNSATISFIABLE.'));
    }
    console.log(chalk.gray(`Time: ${(endDpll - startDpll).toFixed(3)} ms`));
}

main();
