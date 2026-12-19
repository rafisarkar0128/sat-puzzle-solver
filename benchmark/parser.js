import fs from 'fs';
import chalk from 'chalk';

import { parseDimacs } from '../src/parser.js';

/**
 * Requires a value for a given flag.
 * @param {*} argv - The command-line arguments.
 * @param {*} index - The index of the flag in the arguments array.
 * @param {*} flag - The flag for which a value is required.
 * @returns {string} - The value for the flag.
 */
function requireValue(argv, index, flag) {
    const val = argv[index + 1];
    if (!val || val.startsWith('--')) {
        console.error(chalk.red(`Error: ${flag} requires a value.`));
        process.exit(1);
    }
    return val;
}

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
                args.file = requireValue(argv, i++, arg);
                break;
            case '--dir':
                args.dir = requireValue(argv, i++, arg);
                break;
            case '--engine':
                args.engine = requireValue(argv, i++, arg);
                break;
            case '--both':
                args.both = true;
                break;
            case '--mode':
                args.mode = requireValue(argv, i++, arg);
                break;
            case '--limit':
                args.limit = parseInt(requireValue(argv, i++, arg), 10);
                break;
            case '--max-vars':
                args.maxVars = parseInt(requireValue(argv, i++, arg), 10);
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
                args.output = requireValue(argv, i++, arg);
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
