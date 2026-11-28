import fs from 'fs';
import chalk from 'chalk';
import { parseDimacs } from './parser.js';

/**
 * The main function serves as the entry point for the application.
 */
function main() {
    const fileContent = fs.readFileSync('./tests/sample.cnf', 'utf8');
    const parsedData = parseDimacs(fileContent);

    console.log(chalk.blue(JSON.stringify(parsedData, null, 2)));
}

main();
