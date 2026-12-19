import { withMermaid } from 'vitepress-plugin-mermaid';

export default withMermaid({
    title: 'SAT Puzzle Solver',
    description: 'Dual-engine (JS & C) DPLL and Brute Force SAT Solver',
    base: '/sat-puzzle-solver/',

    markdown: {
        math: true,
    },

    themeConfig: {
        search: { provider: 'local' },

        nav: [
            { text: 'Home', link: '/' },
            { text: 'Architecture', link: '/architecture' },
            { text: 'Benchmarks', link: '/benchmarks/benchmarking' },
        ],

        sidebar: [
            {
                text: 'Overview',
                items: [
                    { text: 'Introduction', link: '/' },
                    { text: 'Architecture Overview', link: '/architecture' },
                    { text: 'Project Structure', link: '/project-structure' },
                ],
            },
            {
                text: 'Theory',
                items: [
                    { text: 'Propositional Logic & CNF', link: '/theory/propositional-logic-and-cnf' },
                    { text: 'Truth Tables & Brute Force', link: '/theory/truth-tables-and-brute-force' },
                    { text: 'The DPLL Algorithm', link: '/theory/dpll-algorithm' },
                ],
            },
            {
                text: 'Implementation',
                items: [
                    { text: 'DIMACS Format', link: '/implementation/dimacs-format' },
                    { text: 'JS DPLL Walkthrough', link: '/implementation/js-dpll-walkthrough' },
                    { text: 'C Engine Architecture', link: '/implementation/c-engine-architecture' },
                    { text: 'C Memory Safety', link: '/implementation/c-memory-safety' },
                ],
            },
            {
                text: 'Benchmarks',
                items: [
                    { text: 'JS vs. C Performance', link: '/benchmarks/benchmarking' },
                    { text: 'Benchmark CLI Reference', link: '/benchmarks/cli-reference' },
                ],
            },
        ],

        socialLinks: [{ icon: 'github', link: 'https://github.com/rafisarkar0128/sat-puzzle-solver' }],
    },
});
