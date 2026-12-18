import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { globSync } from 'glob';

import { parseDimacs } from '../src/parser.js';
import { isGlobPattern } from './validate.js';

/**
 * Prints the usage instructions for the SAT Puzzle Solver Benchmarking Tool.
 * @returns {void}
 */
export function printUsage() {
    console.log(chalk.green.bold('\nSAT Puzzle Solver Benchmarking Tool'));
    console.log(chalk.gray('-------------------------------------'));
    console.log(chalk.cyan.bold('  Use --help or -h to print these usage instructions at any time.'));

    console.log(chalk.cyan.bold('\nUsage:'));
    console.log(chalk.white('  pnpm benchmark [options]'));

    console.log(chalk.cyan.bold('\nOptions:'));
    console.log(chalk.white('  --file <path>             Benchmark a single CNF file (takes precedence over --dir)'));
    console.log(chalk.white('  --dir <path>              Benchmark all .cnf files in a directory (default: ./tests)'));
    console.log(chalk.white('  --engine <js|c>           Solver engine to use (default: js)'));
    console.log(chalk.white('  --both                    Run both JS and C engines on the same resolved file list'));
    console.log(chalk.white('  --mode <dpll|brute|both>  Solver mode to use (default: dpll)'));
    console.log(chalk.white('  --limit <n>               Maximum number of files to benchmark (default: 10)'));
    console.log(
        chalk.white('  --max-vars <n>            Skip files with more variables than this (default: unlimited)'),
    );
    console.log(chalk.white('  --random                  Shuffle file order before benchmarking'));
    console.log(chalk.white('  --json                    Output summary JSON to stdout'));
    console.log(chalk.white('  --detailed                Include per-file results in JSON output'));
    console.log(chalk.white('  --output <path>           Save detailed JSON results to a file'));
    console.log(chalk.white('  --verbose                 Print per-file solver output (useful for debugging)'));
    console.log(chalk.white('  --help, -h                Print this usage message and exit'));

    console.log(chalk.cyan.bold('\nOutput Modes:'));
    console.log(chalk.white('  Default                   Human-readable summary table'));
    console.log(chalk.white('  --json                    Summary JSON only'));
    console.log(chalk.white('  --json --detailed         Summary + per-file results JSON'));
    console.log(chalk.white('  --output <path>           Writes detailed JSON to file (summary still printed)'));

    console.log(chalk.cyan.bold('\nLimitations:'));
    console.log(
        chalk.white('  - Only one engine can be benchmarked per run (--engine js|c). Running both engines in a single'),
    );
    console.log(chalk.white('    invocation is not supported; run the command twice and compare the outputs.'));
    console.log(
        chalk.white('  - Brute force is skipped for files with more than 25 variables on both engines, because'),
    );
    console.log(
        chalk.white('    2^25 combinations is already impractical. Use --mode dpll for large SATLIB instances.'),
    );
    console.log(chalk.white('  - --both runs JS and C sequentially on the same file list. Timing is not isolated'));
    console.log(chalk.white('    across engines, but file selection is identical for a fair comparison.'));

    console.log(chalk.cyan.bold('\nExamples:'));
    console.log(chalk.white('  pnpm benchmark --file ./tests/satlib_50vars_sat.cnf --engine js --mode dpll'));
    console.log(chalk.white('  pnpm benchmark --dir ./tests/uf20.91 --engine c --mode brute --limit 20'));
    console.log(
        chalk.white(
            '  pnpm benchmark --dir ./tests/uuf50.218 --engine c --mode dpll --limit 100 --output results/c_100.json',
        ),
    );
    console.log(chalk.white('  pnpm benchmark --random --limit 25 --json --detailed'));
    console.log(chalk.white('  pnpm benchmark '));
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
                args.output = argv[++i];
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
 * Applies default values to parsed arguments where not specified.
 * @param {import("./index").ParsedArguments} args - The parsed arguments.
 * @returns {import("./index").ParsedArguments} The arguments with defaults applied.
 */
export function applyDefaults(args) {
    if (!args.file && !args.dir) {
        args.dir = './tests';
    }

    if (!args.engine && !args.both) {
        args.engine = 'js';
    }

    if (!args.mode) {
        args.mode = 'dpll';
    }

    if (args.limit === undefined) {
        args.limit = 10;
    }

    if (args.random === undefined) {
        args.random = false;
    }

    if (args.json === undefined) {
        args.json = false;
    }

    if (args.detailed === undefined) {
        args.detailed = false;
    }

    if (args.verbose === undefined) {
        args.verbose = false;
    }

    return args;
}

/**
 * Resolves a list of .cnf files using a glob pattern or directory path.
 * @param {string} target - The glob pattern or directory path.
 * @returns {string[]} Sorted list of absolute file paths.
 */
export function resolveCnfFiles(target) {
    const pattern = isGlobPattern(target) ? target : path.join(target, '**/*.cnf');
    return globSync(pattern, { cwd: process.cwd(), absolute: true }).sort();
}

/**
 * Gets the number of variables in a .cnf file.
 * @param {string} filePath - The path to the .cnf file.
 * @returns {number|null} The number of variables, or null if not found.
 */
export function getNumVariables(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const match = content.match(/^p\s+cnf\s+(\d+)\s+\d+/m);
    return match ? parseInt(match[1], 10) : null;
}

/**
 * Parses a .cnf file.
 * @param {string} filePath - The path to the .cnf file.
 * @returns {Object} The parsed data.
 */
export function parseFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    return parseDimacs(content);
}

/**
 * Creates a new stats object.
 * @returns {import("./index").Stat} The new stats object.
 */
export function createStatObject() {
    return {
        totalFiles: 0,
        sat: 0,
        unsat: 0,
        totalTimeMs: 0,
        minTimeMs: Infinity,
        maxTimeMs: -Infinity,
        medianTimeMs: 0,
        meanTimeMs: 0,
        skipped: 0,
        errors: 0,
    };
}

/**
 * Formats a number to a fixed decimal string, or '—' if null/undefined.
 * @param {number|null|undefined} n
 * @param {number} [digits=3]
 * @returns {string}
 */
function formatNumber(n, digits = 3) {
    if (n === null || n === undefined || Number.isNaN(n)) return '—';
    return Number(n).toFixed(digits);
}

/**
 * Prints benchmark summary.
 * - 1 bucket  -> vertical block format
 * - >1 bucket -> matrix table format
 *
 * @param {import("./index").FullStats} fullStats - Nested fullStats { js: { dpll: {...}, brute: {...} }, c: {...} }
 * @param {import("./index").ParsedArguments} args - The command-line arguments.
 * @returns {void}
 */
export function printHumanSummary(fullStats, args) {
    /**
     * @type {Array<{ engine: string, mode: string, s: import("./index").Stat }>}
     */
    const buckets = [];

    const engines = args.both ? ['js', 'c'] : [args.engine ?? 'js'];
    const modes = args.mode === 'both' ? ['dpll', 'brute'] : [args.mode ?? 'dpll'];

    if (engines.includes('js')) {
        for (const mode of modes) {
            if (fullStats.summary.js && fullStats.results.js[mode]) {
                buckets.push({ engine: 'js', mode, s: fullStats.summary.js[mode] });
            }
        }
    }

    if (engines.includes('c')) {
        for (const mode of modes) {
            if (fullStats.results.c && fullStats.results.c[mode]) {
                buckets.push({ engine: 'c', mode, s: fullStats.summary.c[mode] });
            }
        }
    }

    if (buckets.length === 0) {
        console.log(chalk.yellow('No summary data to display.'));
        return;
    }

    console.log(chalk.cyan.bold('\nSAT Puzzle Solver Benchmark Summary'));
    console.log(chalk.gray('-----------------------------------'));

    if (buckets.length === 1) {
        const { engine, mode, s } = buckets[0];

        console.log(chalk.white(`Engine:   ${engine.toUpperCase()}`));
        console.log(chalk.white(`Mode:     ${mode.toUpperCase()}`));
        console.log(chalk.white(`Files:    ${s.totalFiles ?? 0}`));
        console.log(chalk.white(`SAT:      ${s.sat ?? 0}`));
        console.log(chalk.white(`UNSAT:    ${s.unsat ?? 0}`));
        console.log(chalk.white(`Errors:   ${s.errors ?? 0}`));
        console.log(chalk.white(`Skipped:  ${s.skipped ?? 0}`));
        console.log(chalk.white('Time (ms):'));
        console.log(chalk.white(`  min:    ${formatNumber(s.minTimeMs)}`));
        console.log(chalk.white(`  median: ${formatNumber(s.medianTimeMs)}`));
        console.log(chalk.white(`  mean:   ${formatNumber(s.meanTimeMs)}`));
        console.log(chalk.white(`  max:    ${formatNumber(s.maxTimeMs)}`));
        console.log();
        return;
    }

    // Multiple buckets -> matrix table
    const cols = [
        { key: 'totalFiles', label: 'Files', width: 5 },
        { key: 'sat', label: 'SAT', width: 5 },
        { key: 'unsat', label: 'UNSAT', width: 5 },
        { key: 'errors', label: 'Err', width: 5 },
        { key: 'skip', label: 'Skip', width: 5 },
        { key: 'min', label: 'Min(ms)', width: 9 },
        { key: 'median', label: 'Median(ms)', width: 11 },
        { key: 'mean', label: 'Mean(ms)', width: 10 },
        { key: 'max', label: 'Max(ms)', width: 9 },
    ];

    const header = ['Engine'.padEnd(7), 'Mode'.padEnd(6), ...cols.map((c) => c.label.padStart(c.width))];
    console.log(chalk.cyan(header.join('  ')));
    console.log(chalk.gray('─'.repeat(header.join('  ').length)));

    for (const { engine, mode, s } of buckets) {
        const values = {
            totalFiles: s.totalFiles ?? 0,
            sat: s.sat ?? 0,
            unsat: s.unsat ?? 0,
            errors: s.errors ?? 0,
            skip: s.skip ?? 0,
            min: formatNumber(s.minTimeMs),
            median: formatNumber(s.medianTimeMs),
            mean: formatNumber(s.meanTimeMs),
            max: formatNumber(s.maxTimeMs),
        };

        const row = [
            chalk.white(engine.toUpperCase().padEnd(7)),
            chalk.white(mode.toUpperCase().padEnd(6)),
            ...cols.map((c) => chalk.white(String(values[c.key]).padStart(c.width))),
        ];

        console.log(row.join('  '));
    }

    console.log();
}

/**
 * Calculates statistics for a set of benchmark results.
 * @param {import('./index.d.ts').FullStats} fullStats - The full benchmark results.
 * @returns {Object} - The calculated statistics.
 */
export function calculateStats(fullStats) {
    const jsDpllResults = fullStats.results.js.dpll;
    const jsDpllStats = fullStats.summary.js.dpll;

    jsDpllStats.meanTimeMs = (jsDpllStats.totalTimeMs ?? 0) / (jsDpllStats.totalFiles ?? 1);

    let times = jsDpllResults.map((e) => e.timeMs);
    let sorted = [...times].sort((a, b) => a - b);
    let mid = Math.floor(sorted.length / 2);
    jsDpllStats.medianTimeMs = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

    const jsBruteResults = fullStats.results.js.brute;
    const jsBruteStats = fullStats.summary.js.brute;

    jsBruteStats.meanTimeMs = (jsBruteStats.totalTimeMs ?? 0) / (jsBruteStats.totalFiles ?? 1);

    times = jsBruteResults.map((e) => e.timeMs);
    sorted = [...times].sort((a, b) => a - b);
    mid = Math.floor(sorted.length / 2);
    jsBruteStats.medianTimeMs = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
