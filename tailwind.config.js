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
        dark: {
          bg: '#0B0F19',
          card: '#111827',
          border: '#1F2937',
          hover: '#1E293B',
          accent: '#3B82F6',
          muted: '#6B7280'
        },
        cyber: {
          primary: '#6366F1',    // Indigo
          secondary: '#EC4899',  // Pink
          emerald: '#10B981',    // Green (success/sorted)
          amber: '#F59E0B',      // Amber (comparison)
          rose: '#EF4444',       // Red (swap/error)
          cyan: '#06B6D4',       // Cyan (pointer)
          violet: '#8B5CF6'      // Violet (recursion)
        }
      },
      fontFamily: {
        mono: ['"Fira Code"', 'JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      animation: {
        'pulse-subtle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 1s infinite'
      }
    },
  },
  plugins: [],
}
