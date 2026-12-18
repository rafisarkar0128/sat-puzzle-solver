import path from 'path';
import chalk from 'chalk';

import fs from 'fs';

import {
    printUsage,
    parseArguments,
    applyDefaults,
    resolveCnfFiles,
    getNumVariables,
    parseFile,
    printHumanSummary,
    createStatObject,
    calculateStats,
} from './util.js';
import { validateArguments } from './validate.js';
import { runC, runJs } from './runners.js';

/**
 * Main entry point for the CLI application.
 */
function main() {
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
        // Shuffle the array in place
        for (let i = cnfFiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cnfFiles[i], cnfFiles[j]] = [cnfFiles[j], cnfFiles[i]];
        }
    }

    // filter by max-vars if the user asked for it
    if (args.maxVars) {
        cnfFiles = cnfFiles.filter((file) => {
            const vars = getNumVariables(file);
            return vars !== null && vars <= args.maxVars;
        });
        if (args.verbose) {
            console.log(chalk.white(`Filtered CNF files to those with <= ${args.maxVars} variables.`));
        }
    }

    if (args.verbose) console.log(chalk.white('Applied randomization to CNF files.'));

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
    const fullStats = {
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

        let solution;
        const parsedData = parseFile(file);

        if (engines.includes('js')) {
            if (modes.includes('dpll')) {
                solution = runJs('dpll', parsedData);
                const status = solution.status ?? (solution.result ? 'SAT' : 'UNSAT');
                fullStats.results.js.dpll.push({ ...solution, file: fileName, status });

                fullStats.summary.js.dpll.totalFiles += 1;
                fullStats.summary.js.dpll.totalTimeMs += solution.timeMs;
                fullStats.summary.js.dpll.minTimeMs = Math.min(fullStats.summary.js.dpll.minTimeMs, solution.timeMs);
                fullStats.summary.js.dpll.maxTimeMs = Math.max(fullStats.summary.js.dpll.maxTimeMs, solution.timeMs);

                if (status === 'SAT') fullStats.summary.js.dpll.sat += 1;
                else if (status === 'UNSAT') fullStats.summary.js.dpll.unsat += 1;

                if (args.verbose) {
                    console.log(chalk.green(`Result for dpll on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
            if (modes.includes('brute')) {
                solution = runJs('brute', parsedData);
                const status = solution.status ?? (solution.result ? 'SAT' : 'UNSAT');
                fullStats.results.js.brute.push({ ...solution, file: fileName, status });

                fullStats.summary.js.brute.totalFiles += 1;
                if (status === 'SAT' || status === 'UNSAT') {
                    fullStats.summary.js.brute.totalTimeMs += solution.timeMs;
                    fullStats.summary.js.brute.minTimeMs = Math.min(
                        fullStats.summary.js.brute.minTimeMs,
                        solution.timeMs,
                    );
                    fullStats.summary.js.brute.maxTimeMs = Math.max(
                        fullStats.summary.js.brute.maxTimeMs,
                        solution.timeMs,
                    );
                }

                if (status === 'ERROR') fullStats.summary.js.brute.errors += 1;
                if (status === 'SKIPPED') fullStats.summary.js.brute.skipped += 1;
                if (status === 'SAT') fullStats.summary.js.brute.sat += 1;
                if (status === 'UNSAT') fullStats.summary.js.brute.unsat += 1;

                if (args.verbose) {
                    console.log(chalk.green(`Result for brute on ${fileName}:`), solution.result);
                    console.log(chalk.white(`Time taken: ${solution.timeMs.toFixed(3)} ms`));
                }
            }
        }
    }

    const mainTimerEnd = performance.now();
    fullStats.summary.totalTimeMs = mainTimerEnd - mainTimerStart;

    calculateStats(fullStats);
    printHumanSummary(fullStats, args);

    if (args.output) {
        const outputPath = path.resolve(args.output);
        fs.writeFileSync(outputPath, JSON.stringify(fullStats, null, 2), 'utf8');
    }
}

main();
