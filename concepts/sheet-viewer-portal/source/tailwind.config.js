/** Earth-tone brand system, led by forest/moss green.
 *  Color values live as CSS variables in src/index.css (easy to tweak).
 *  `gold` and `amber` alias `ochre`; `slate` aliases `stone`.
 */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
const scale = (prefix, steps) => Object.fromEntries(steps.map((s) => [s, v(`${prefix}-${s}`)]))

const moss = scale('moss', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900])
const sage = scale('sage', [50, 100, 200, 300, 400, 500, 600, 700, 800])
const ochre = scale('ochre', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900])
const clay = scale('clay', [50, 100, 200, 300, 400, 500, 600, 700, 800])
const stone = scale('stone', [50, 100, 200, 300, 400, 500, 600, 700, 800])

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['Georgia', '"Source Serif Pro"', '"Liberation Serif"', '"Times New Roman"', 'Times', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: v('canvas'),
        paper: v('paper'),
        soft: v('soft'),
        ink: v('ink'),
        muted: v('muted'),
        quiet: v('quiet'),
        line: v('line'),
        linestrong: v('linestrong'),
        moss,
        brand: moss, // alias: primary
        sage,
        ochre,
        gold: ochre,  // alias: warm accent / Exceeds / needs-attention
        amber: ochre, // alias
        clay,
        stone,
        slate: stone, // alias: deferred / neutral info
        dark: {
          DEFAULT: v('dark'),
          panel: v('dark-panel'),
          soft: v('dark-soft'),
          line: v('dark-line'),
          text: v('dark-text'),
          muted: v('dark-muted'),
        },
      },
      borderRadius: { card: '10px' },
      boxShadow: {
        card: '0 1px 2px rgb(42 36 28 / 0.06), 0 4px 14px rgb(42 36 28 / 0.05)',
        pop: '0 18px 50px rgb(42 36 28 / 0.22)',
      },
    },
  },
  plugins: [],
}
