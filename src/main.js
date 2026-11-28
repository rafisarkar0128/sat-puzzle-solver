import fs from 'fs';
import chalk from 'chalk';
import { parseDimacs } from './parser.js';
import { bruteForceSolve } from './evaluator.js';

/**
 * The main function serves as the entry point for the application.
 */
function main() {
    const fileContent = fs.readFileSync('./tests/sample.cnf', 'utf8');
    const parsedData = parseDimacs(fileContent);

    console.log(chalk.blue('Parsed Data:'), parsedData);

    console.log(chalk.yellow('\nRunning Brute Force Solver...'));
    const solution = bruteForceSolve(parsedData.numVariables, parsedData.clauses);

    if (solution) {
        console.log(chalk.green('SATISFIABLE! Solution found:'));
        console.log(solution);
    } else {
        console.log(chalk.red('UNSATISFIABLE. No solution exists.'));
    }
}

main();
