import fs from 'fs';
import path from 'path';
import chalk from 'chalk';

import { printUsage, applyDefaults, resolveCnfFiles, getNumVariables, printHumanSummary } from './util.js';
import { parseArguments, parseFile } from './parser.js';
import { createStatObject, calculateStats, saveJsStat, saveCStat } from './stats.js';
import { validateArguments, ensureCSolver } from './validate.js';
import { runC, runJs } from './runners.js';

/**
 * Main entry point for the CLI application.
 */
async function main() {
    const rawArgs = process.argv.slice(2);

    if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
        printUsage();
        process.exit(0);
    }

    const args = parseArguments(rawArgs);

    // Apply defaults
    if (!args.file && !args.dir) {
        if (args.verbose) {
            console.log(chalk.white("No --file or --dir specified. Defaulting to './tests' directory."));
        }
        args.dir = './tests';
    }

    applyDefaults(args);
    validateArguments(args);
    if (args.engine === 'c' || args.both) await ensureCSolver();

    if (args.verbose) {
        console.log(chalk.white('Arguments has been parsed and validated successfully. with defaults applied.'));
    }

    if (args.verbose) console.log(chalk.white('Resolving CNF files...'));
    let cnfFiles = args.file ? [path.resolve(args.file)] : resolveCnfFiles(args.dir);

    if (cnfFiles.length === 0) {
        console.error(chalk.red('Error: No CNF files found to benchmark.'));
        process.exit(1);
    }

    if (args.verbose) {
        console.log(chalk.white(`Found ${cnfFiles.length} CNF file(s) to benchmark.`));
    }

    if (args.random) {
        for (let i = cnfFiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cnfFiles[i], cnfFiles[j]] = [cnfFiles[j], cnfFiles[i]];
        }
        if (args.verbose) console.log(chalk.white('Applied randomization to CNF files.'));
    }

    if (args.maxVars) {
        cnfFiles = cnfFiles.filter((file) => {
            const vars = getNumVariables(file);
            return vars !== null && vars <= args.maxVars;
        });
        if (args.verbose) {
            console.log(chalk.white(`Filtered CNF files to those with <= ${args.maxVars} variables.`));
        }
        if (cnfFiles.length === 0) {
            console.error(chalk.red(`Error: No CNF files found with <= ${args.maxVars} variables.`));
            process.exit(1);
        }
    }

    if (args.limit && cnfFiles.length > args.limit) {
        cnfFiles.length = args.limit; // Truncate the array to the limit

        if (args.verbose) {
            console.log(chalk.white(`Applied limit of ${args.limit} to CNF files.`));
            console.log(chalk.white('Final list of CNF files to benchmark:'));
            console.log(chalk.white(cnfFiles.map((f) => f.split(path.sep).pop()).join(', ')));
        }
    }

    const engines = args.both ? ['js', 'c'] : [args.engine ?? 'js'];
    const modes = args.mode === 'both' ? ['dpll', 'brute'] : [args.mode ?? 'dpll'];
    const cmd = process.argv.slice(2, process.argv.length).join(' ');

    const fullStats = {
        command: 'pnpm benchmark ' + cmd,
        results: {
            js: { brute: [], dpll: [] },
            c: { brute: [], dpll: [] },
        },
        summary: {
            totalFiles: cnfFiles.length,
            totalTimeMs: 0,
            js: { dpll: createStatObject(), brute: createStatObject() },
            c: { dpll: createStatObject(), brute: createStatObject() },
        },
    };

    if (args.verbose) console.log(chalk.white('Starting benchmark...'));
    const mainTimerStart = performance.now();

    for (const file of cnfFiles) {
        const fileName = file.split(path.sep).pop();
        if (args.verbose) console.log(chalk.white(`Benchmarking file: ${fileName}`));

        let solution = {};
        const parsedData = parseFile(file);
        let hasErrorOccurred = parsedData instanceof Error;

        if (args.verbose && hasErrorOccurred) {
            console.log(chalk.red(`Error parsing file "${fileName}": ${parsedData.message}`));
        }

        if (engines.includes('js')) {
            if (modes.includes('dpll')) {
                if (!hasErrorOccurred) solution = runJs('dpll', parsedData);
                else solution = { result: null, timeMs: 0, status: 'ERROR', reason: parsedData.message };

                saveJsStat('dpll', fullStats, fileName, solution);
                if (args.verbose && !hasErrorOccurred) {
                    console.log(chalk.green(`Result for dpll on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
            if (modes.includes('brute')) {
                if (!hasErrorOccurred) solution = runJs('brute', parsedData);
                else solution = { result: null, timeMs: 0, status: 'ERROR', reason: parsedData.message };

                saveJsStat('brute', fullStats, fileName, solution);
                if (args.verbose && !hasErrorOccurred) {
                    console.log(chalk.green(`Result for brute on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
        }

        if (engines.includes('c')) {
            if (modes.includes('dpll')) {
                if (!hasErrorOccurred) solution = await runC('dpll', file, args);
                else
                    solution = {
                        file: fileName,
                        mode: 'dpll',
                        result: null,
                        timeMs: 0,
                        status: 'ERROR',
                        reason: parsedData.message,
                    };

                saveCStat(solution, fullStats);
                if (args.verbose && !hasErrorOccurred) {
                    console.log(chalk.green(`Result for dpll on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
            if (modes.includes('brute')) {
                if (!hasErrorOccurred) solution = await runC('brute', file, args);
                else
                    solution = {
                        file: fileName,
                        mode: 'brute',
                        result: null,
                        timeMs: 0,
                        status: 'ERROR',
                        reason: parsedData.message,
                    };

                saveCStat(solution, fullStats);
                if (args.verbose && !hasErrorOccurred) {
                    console.log(chalk.green(`Result for brute on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
        }
    }

    const mainTimerEnd = performance.now();
    fullStats.summary.totalTimeMs = mainTimerEnd - mainTimerStart;

    calculateStats(fullStats);
    calculateStats(fullStats);

    if (args.json) {
        const payload = args.detailed ? fullStats : { summary: fullStats.summary };
        console.log(JSON.stringify(payload, null, 2));
    } else {
        printHumanSummary(fullStats, args);
    }

    if (args.output) {
        const outputPath = path.resolve(args.output);
        fs.writeFileSync(outputPath, JSON.stringify(fullStats, null, 2), 'utf8');
    }
}

main();
