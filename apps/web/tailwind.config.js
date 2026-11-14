/** Token warna dari design.md §2.1. Komponen hanya boleh memakai nama token ini. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        text: token('text'),
        muted: token('text-muted'),
        primary: token('primary'),
        'on-primary': token('on-primary'),
        mint: token('mint'),
        'mint-strong': token('mint-strong'),
        lemon: token('lemon'),
        'lemon-strong': token('lemon-strong'),
        dx: token('dx'),
        dy: token('dy'),
        line: token('line'),
        'line-2': token('line-2'),
        grid: token('grid'),
        axis: token('axis'),
        success: token('success'),
        warn: token('warn'),
        focus: token('focus'),
      },
      fontFamily: {
        sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        body: ['1.0625rem', { lineHeight: '1.5' }],
        small: ['0.9375rem', { lineHeight: '1.45' }],
        h1: ['1.5rem', { lineHeight: '1.3', fontWeight: '700' }],
        h2: ['1.25rem', { lineHeight: '1.35', fontWeight: '700' }],
        math: ['1.25rem', { lineHeight: '1.4' }],
      },
      borderRadius: { card: '16px', btn: '12px' },
      minHeight: { touch: '44px' },
      minWidth: { touch: '44px' },
    },
  },
  plugins: [],
};
