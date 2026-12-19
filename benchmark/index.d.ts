// benchmark/index.d.ts

/**
 * Represents the benchmark result for a single CNF file.
 */
export interface Result {
    /** CNF file name. */
    file: string;

    /** Variable assignment, or null for UNSAT. */
    result: Record<number, boolean> | null;

    /** Solve time in milliseconds. */
    timeMs: number;

    /** Optional reason for skipping. */
    reason?: string;

    /** Solver status. */
    status: 'SAT' | 'UNSAT' | 'SKIPPED' | 'ERROR';
}

/**
 * Benchmark statistics for a single engine and mode.
 */
export interface Stat {
    /** Number of files in this bucket. */
    totalFiles: number;

    /** Number of SAT results. */
    sat: number;

    /** Number of UNSAT results. */
    unsat: number;

    /** Sum of solve times. */
    totalTimeMs: number;

    /** Minimum solve time (null if empty). */
    minTimeMs: number | null;

    /** Maximum solve time (null if empty). */
    maxTimeMs: number | null;

    /** Median solve time. */
    medianTimeMs: number | null;

    /** Mean solve time (same as avgTimeMs). */
    meanTimeMs: number | null;

    /** Number of skipped files. */
    skipped: number;

    /** Number of files with errors. */
    errors: number;
}

interface COutput {
    file: string;
    mode: 'dpll' | 'brute';
    status: 'SAT' | 'UNSAT' | 'SKIPPED' | 'ERROR';
    timeMs: number;
    result: Record<number, boolean> | null;
}

/**
 * Detailed results grouped by mode for a single engine.
 */
export interface EngineResults {
    dpll: Result[];
    brute: Result[];
}

/**
 * Detailed results grouped by engine.
 */
export interface FullResults {
    js: EngineResults;
    c: EngineResults;
}

/**
 * Summary statistics grouped by mode for a single engine.
 */
export interface EngineSummary {
    dpll: Stat;
    brute: Stat;
}

/**
 * Overall benchmark summary.
 */
export interface Summary {
    /** Total number of files benchmarked. */
    totalFiles: number;

    /** Total wall-clock time. */
    totalTimeMs: number;

    js: EngineSummary;
    c: EngineSummary;
}

/**
 * Full benchmark output object.
 */
export interface FullStats {
    results: FullResults;
    summary: Summary;
}

/**
 * Parsed command-line arguments for the benchmark tool.
 */
export interface ParsedArguments {
    /** Path to a single CNF file to benchmark. */
    file?: string;

    /** Path to a directory containing CNF files to benchmark. */
    dir?: string;

    /** Solver engine to use ('js' or 'c'). */
    engine?: 'js' | 'c';

    /** Run both JS and C engines on the same resolved file list. */
    both?: boolean;

    /** Solver mode to use ('dpll' or 'brute'). */
    mode?: 'dpll' | 'brute';

    /** Maximum number of files to benchmark. */
    limit?: number;

    /** Skip files with more variables than this. */
    maxVars?: number;

    /** Shuffle file order before benchmarking. */
    random?: boolean;

    /** Output summary JSON to stdout. */
    json?: boolean;

    /** Include per-file results in JSON output. */
    detailed?: boolean;

    /** Save detailed JSON results to a file. */
    output?: string;

    /** Print per-file solver output (useful for debugging). */
    verbose?: boolean;
}

/**
 * Represents the result returned by a solver run.
 */
export interface BenchmarkResult {
    result: Record<number, boolean> | null;
    timeMs: number;
    status: 'SAT' | 'UNSAT' | 'SKIPPED' | 'ERROR';
    reason?: string;
}

/**
 * Runs the JavaScript solver in-process.
 */
export function runJs(
    mode: 'dpll' | 'brute',
    parsedData: {
        numVariables: number;
        numClauses: number;
        clauses: number[][];
    },
): BenchmarkResult;

/**
 * Runs the C solver by spawning the compiled binary.
 */
export function runC(mode: 'dpll' | 'brute', filePath: string): Promise<BenchmarkResult>;

/**
 * Prints CLI usage instructions.
 */
export function printUsage(): void;

/**
 * Parses command-line arguments.
 */
export function parseArguments(argv: string[]): ParsedArguments;

/**
 * Applies default values to parsed arguments.
 */
export function applyDefaults(args: ParsedArguments): ParsedArguments;

/**
 * Validates parsed arguments.
 */
export function validateArguments(args: ParsedArguments): void;

/**
 * Resolves CNF files from a directory or glob pattern.
 */
export function resolveCnfFiles(target: string): string[];

/**
 * Reads the number of variables from a CNF file header.
 */
export function getNumVariables(filePath: string): number | null;

/**
 * Parses a CNF file into the solver data structure.
 */
export function parseFile(filePath: string): {
    numVariables: number;
    numClauses: number;
    clauses: number[][];
};

/**
 * Prints a human-readable summary table.
 */
export function printHumanSummary(summary: Summary): void;

/**
 * Creates a new stats object.
 */
export function createStatObject(): Stat;

/**
 * Saves the statistics to a file.
 */
export function saveStat(engine, mode, fullStats, fileName, solution): void;

/**
 * Computes mean/median/min/max timing stats for one result set
 */
function computeTimeStats(results, stats): void;

/**
 * Calculates statistics for a set of benchmark results
 */
export function calculateStats(fullStats): void;
