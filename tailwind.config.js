/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--bg)',
        surface: {
          DEFAULT: 'var(--surface)',
          hover: 'var(--surface-hover)',
          raised: 'var(--surface-raised)',
        },
        border: {
          DEFAULT: 'var(--border)',
          hover: 'var(--border-hover)',
          subtle: 'var(--border-subtle)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          subtle: 'var(--text-subtle)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          subtle: 'var(--accent-subtle)',
          glow: 'var(--accent-glow)',
          blue: 'var(--indicator-active)',
        }
      },
      fontFamily: {
        sans: ['Minecraft', 'ui-monospace', 'monospace'],
        heading: ['Minecraft', 'ui-monospace', 'monospace'],
        body: ['Minecraft', 'ui-monospace', 'monospace'],
        inter: ['Minecraft', 'ui-monospace', 'monospace'],
        mono: ['Minecraft', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        'tight-heading': '0em',
        'snug-heading': '0em',
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [],
}
