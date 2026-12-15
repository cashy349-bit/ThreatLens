/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#0a0b0d',
        elev:    '#111214',
        elev2:   '#18191c',
        fg:      '#e8eaed',
        muted:   '#8b9099',
        faint:   '#5c6370',
        accent:  '#4f8fff',
        accent2: '#6ba3ff',
        ok:      '#34d399',
        warn:    '#fbbf24',
        hot:     '#fb923c',
        crit:    '#f87171',
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '10px',
      },
    },
  },
  plugins: [],
};
