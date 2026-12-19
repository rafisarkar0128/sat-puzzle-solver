import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { platform } from 'os';
import { spawn } from 'child_process';

import { printUsage } from './util.js';

/**
 * Checks if a string is a glob pattern.
 * @param {string} input - The input string to check.
 * @returns {boolean} True if the string is a glob pattern, false otherwise.
 */
export function isGlobPattern(input) {
    return /[*?[\]{}]/.test(input);
}

/**
 * Validates all parsed command-line arguments.
 * @param {ParsedArguments} args - The parsed arguments.
 * @returns {void}
 */
export function validateArguments(args) {
    // File / Directory presence
    if (!args.file && !args.dir) {
        console.error(chalk.red('Error: Either --file or --dir must be specified.'));
        console.error(chalk.yellow('Hint: Try --dir ./tests or --file ./tests/sample.cnf'));
        printUsage();
        process.exit(1);
    }

    if (args.file && args.dir) {
        console.error(chalk.red('Error: Cannot specify both --file and --dir.'));
        console.error(chalk.yellow('Hint: Use --file for a single CNF, or --dir for a directory.'));
        process.exit(1);
    }

    // File / Directory existence
    if (args.file) {
        const resolvedFile = path.resolve(process.cwd(), args.file);
        if (!fs.existsSync(resolvedFile)) {
            console.error(chalk.red(`Error: File "${resolvedFile}" does not exist.`));
            console.error(chalk.yellow('Hint: Check the path, or use --dir ./tests to benchmark the test directory.'));
            process.exit(1);
        }
    }

    if (args.dir) {
        if (isGlobPattern(args.dir)) {
            const base = args.dir.split(/[*?[\]{}]/)[0];
            const resolvedBase = path.resolve(process.cwd(), base || '.');
            if (!fs.existsSync(resolvedBase)) {
                console.error(chalk.red(`Error: Base directory "${resolvedBase}" does not exist.`));
                process.exit(1);
            }
        } else {
            const resolvedDir = path.resolve(process.cwd(), args.dir);
            if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
                console.error(chalk.red(`Error: Directory "${resolvedDir}" does not exist or is not a directory.`));
                console.error(
                    chalk.yellow(`Hint: Quote glob patterns so the shell does not expand them: --dir "tests/*/*.cnf"`),
                );
                process.exit(1);
            }
        }
    }

    // Engine
    if (args.engine && !['js', 'c'].includes(args.engine)) {
        console.error(chalk.red(`Error: Invalid --engine value "${args.engine}".`));
        console.error(chalk.yellow('Hint: Use --engine js or --engine c.'));
        process.exit(1);
    }

    if (args.both && args.engine) {
        console.error(chalk.red('Error: Cannot use --both and --engine together.'));
        console.error(chalk.yellow('Hint: Use --both, or pick one engine with --engine js|c.'));
        process.exit(1);
    }

    // Mode
    if (args.mode && !['dpll', 'brute', 'both'].includes(args.mode)) {
        console.error(chalk.red(`Error: Invalid --mode value "${args.mode}".`));
        console.error(chalk.yellow('Hint: Use --mode dpll or --mode brute.'));
        process.exit(1);
    }

    // Limit
    if (args.limit !== undefined) {
        const limit = Number(args.limit);
        if (!Number.isInteger(limit) || limit <= 0) {
            console.error(chalk.red(`Error: Invalid --limit value "${args.limit}".`));
            console.error(chalk.yellow('Hint: --limit must be a positive integer.'));
            process.exit(1);
        }
    }

    // Max vars
    if (args.maxVars !== undefined) {
        const maxVars = Number(args.maxVars);
        if (!Number.isInteger(maxVars) || maxVars <= 0) {
            console.error(chalk.red(`Error: Invalid --max-vars value "${args.maxVars}".`));
            console.error(chalk.yellow('Hint: --max-vars must be a positive integer.'));
            process.exit(1);
        }
    }

    // Output path (parent directory must exist)
    if (args.output) {
        const resolvedOutput = path.resolve(process.cwd(), args.output);
        const parentDir = path.dirname(resolvedOutput);
        if (!fs.existsSync(parentDir)) {
            console.error(chalk.red(`Error: Output directory "${parentDir}" does not exist.`));
            console.error(
                chalk.yellow('Hint: Create the directory first, or use --output results.json in the current folder.'),
            );
            process.exit(1);
        }
    }

    // Conflicts
    if (args.json && args.output) {
        console.error(chalk.red('Error: Cannot use --json and --output together.'));
        console.error(chalk.yellow('Hint: --output writes JSON to a file; --json prints it to stdout.'));
        process.exit(1);
    }

    if (args.detailed && !args.json && !args.output) {
        console.error(chalk.red('Error: --detailed requires --json or --output.'));
        console.error(chalk.yellow('Hint: Use --json --detailed for stdout, or --output <file> for a file.'));
        process.exit(1);
    }

    // Brute-force safety warning (not an error, but a note)
    if (args.mode === 'brute' && args.maxVars === undefined) {
        console.warn(chalk.yellow('Warning: --mode brute without --max-vars may attempt very large instances.'));
        console.warn(chalk.yellow('Hint: Add --max-vars 25 to skip files with more than 25 variables.'));
    }
}

/**
 * A function to check if the c solver is already build,
 * If not an attemp to build it.
 * returns {Promise<void>}
 */
export async function ensureCSolver() {
    const isWindows = platform() === 'win32';
    const binaryName = isWindows ? 'sat-solver.exe' : 'sat-solver';
    const command = isWindows ? 'make' : 'make';
    const binaryPath = path.resolve('c-engine', binaryName);

    return new Promise((resolve, reject) => {
        if (fs.existsSync(binaryPath)) return resolve();

        console.log(chalk.yellow('C solver not found. Attempting to build...'));

        const buildProcess = spawn(command, [], { cwd: path.join(process.cwd(), 'c-engine') });

        buildProcess.stdout.on('data', (data) => process.stdout.write(data));
        buildProcess.stderr.on('data', (data) => process.stderr.write(data));

        buildProcess.on('error', reject);
        buildProcess.on('close', (code) => {
            if (code !== 0) {
                console.error(chalk.red(`Failed to build C solver (exit code: ${code})`));
                return reject(new Error(`make exited with code ${code}`));
            }
            console.log(chalk.green('Successfully built C solver.'));
            resolve();
        });
    });
}
