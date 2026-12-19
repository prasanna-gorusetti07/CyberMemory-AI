/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        soc: {
          bg: '#070b14',
          surface: '#0c1322',
          elevated: '#111a2e',
          border: '#1d2b44',
          hover: '#16233d',
          cyan: '#06b6d4',
          blue: '#3b82f6',
          text: '#e2e8f0',
          muted: '#94a3b8',
          subtle: '#64748b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        soc: '0 8px 32px -12px rgba(2, 6, 23, 0.85)',
        glow: '0 0 0 1px rgba(6, 182, 212, 0.28), 0 8px 24px -8px rgba(6, 182, 212, 0.16)',
      },
    },
  },
  plugins: [],
};
