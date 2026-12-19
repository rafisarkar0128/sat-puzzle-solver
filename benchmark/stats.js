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
 * Saves the statistics to a file.
 * @param {string} engine - The engine name (e.g., 'js', 'c').
 * @param {string} mode - The mode name (e.g., 'dpll', 'brute').
 * @param {import('./index.d.ts').FullStats} fullStats - The full benchmark results.
 * @param {string} fileName - The name of the file being benchmarked.
 * @param {import('./index.d.ts').BenchmarkResult} [solution] - The solution.
 * @returns {void}
 */
export function saveJsStat(mode, fullStats, fileName, solution) {
    fullStats.results['js'][mode].push({ file: fileName, ...solution });

    const stats = fullStats.summary['js'][mode];
    stats.totalFiles += 1;

    if (solution.status === 'SAT') stats.sat += 1;
    if (solution.status === 'UNSAT') stats.unsat += 1;
    if (solution.status === 'ERROR') stats.errors += 1;
    if (solution.status === 'SKIPPED') stats.skipped += 1;
}

/**
 * Saves the statistics to a file.
 * @param {import('./index.d.ts').COutput} output - The C output.
 * @param {import('./index.d.ts').FullStats} fullStats - The full benchmark results.
 * @param {string} fileName - The name of the file being benchmarked.
 * @param {import('./index.d.ts').BenchmarkResult} [solution] - The solution.
 * @returns {void}
 */
export function saveCStat(output, fullStats) {
    const { mode, file, status, timeMs, result, reason } = output;
    const entry = { file, status, timeMs, result };
    if (reason) entry.reason = reason;

    fullStats.results['c'][mode].push(entry);

    const stats = fullStats.summary['c'][mode];
    stats.totalFiles += 1;

    if (status === 'SAT') stats.sat += 1;
    if (status === 'UNSAT') stats.unsat += 1;
    if (status === 'ERROR') stats.errors += 1;
    if (status === 'SKIPPED') stats.skipped += 1;
}

/**
 * Computes mean/median/min/max timing stats for one result set.
 * @param {import("./index.d.ts").Result[]} results
 * @param {import("./index.d.ts").Stat} stats
 * @returns {void}
 */
function computeTimeStats(results, stats) {
    const timed = results.filter((e) => e.status === 'SAT' || e.status === 'UNSAT');
    const times = timed.map((e) => e.timeMs).sort((a, b) => a - b);

    stats.totalTimeMs = times.reduce((sum, t) => sum + t, 0);
    stats.minTimeMs = times.length === 0 ? null : times[0];
    stats.maxTimeMs = times.length === 0 ? null : times[times.length - 1];
    stats.meanTimeMs = times.length === 0 ? null : stats.totalTimeMs / times.length;

    const mid = Math.floor(times.length / 2);
    if (times.length === 0) {
        stats.medianTimeMs = null;
    } else if (times.length % 2 === 0) {
        stats.medianTimeMs = (times[mid - 1] + times[mid]) / 2;
    } else {
        stats.medianTimeMs = times[mid];
    }
}

/**
 * Calculates statistics for a set of benchmark results.
 * @param {import('./index.d.ts').FullStats} fullStats - The full benchmark results.
 * @returns {void}
 */
export function calculateStats(fullStats) {
    for (const lang of ['js', 'c']) {
        const langResults = fullStats.results?.[lang];
        const langSummary = fullStats.summary?.[lang];
        if (!langResults || !langSummary) continue;

        for (const solver of ['dpll', 'brute']) {
            computeTimeStats(langResults[solver], langSummary[solver]);
        }
    }
}
