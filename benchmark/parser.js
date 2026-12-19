import fs from 'fs';
import chalk from 'chalk';

import { parseDimacs } from '../src/parser.js';

/**
 * Parses the command-line arguments.
 * @param {string[]} argv - The command-line arguments.
 * @returns {import("./index").ParsedArguments} The parsed arguments.
 */
export function parseArguments(argv) {
    let args = {};

    if (!argv || argv.length === 0) {
        return args;
    }

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];

        switch (arg) {
            case '--file':
                args.file = argv[++i];
                break;
            case '--dir':
                args.dir = argv[++i];
                break;
            case '--engine':
                args.engine = argv[++i];
                break;
            case '--both':
                args.both = true;
                break;
            case '--mode':
                args.mode = argv[++i];
                break;
            case '--limit':
                args.limit = parseInt(argv[++i], 10);
                break;
            case '--max-vars':
                args.maxVars = parseInt(argv[++i], 10);
                break;
            case '--random':
                args.random = true;
                break;
            case '--json':
                args.json = true;
                break;
            case '--detailed':
                args.detailed = true;
                break;
            case '--output':
                let outputArg = argv[++i];
                if (!outputArg) {
                    console.error(chalk.red('Error: --output requires a file path argument.'));
                    process.exit(1);
                }
                args.output = outputArg;
                break;
            case '--verbose':
                args.verbose = true;
                break;
            default:
                if (arg.startsWith('--')) {
                    console.warn(chalk.yellow(`Warning: Unknown argument "${arg}"`));
                }
                break;
        }
    }

    return args;
}

/**
 * Parses a .cnf file.
 * @param {string} filePath - The path to the .cnf file.
 * @returns {Object | Error} The parsed data or an error if parsing fails.
 */
export function parseFile(filePath) {
    let data;
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        data = parseDimacs(content);
    } catch (error) {
        return error;
    }

    return data;
}
