import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: '#1a1b26',
        surface: '#24283b',
        overlay: '#414868',
        'border-default': '#3b4261',
        'text-primary': '#c0caf5',
        'text-muted': '#565f89',
        'text-blue': '#7aa2f7',
        'text-green': '#9ece6a',
        'text-red': '#f7768e',
        'text-yellow': '#e0af68',
        'text-purple': '#bb9af7',
        'text-orange': '#ff9e64',
        'text-cyan': '#7dcfff',
      },
      minWidth: {
        'touch': '44px',
      },
      minHeight: {
        'touch': '44px',
      },
    },
  },
  plugins: [],
}
export default config
