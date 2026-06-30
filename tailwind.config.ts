import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: {
            DEFAULT: '#1E5F5F',
            light: '#297a78',
            dark: '#194c46',
          },
          sage: {
            DEFAULT: '#7A9E7E',
            light: '#8ab28c',
            dark: '#5a755c',
          },
          sand: {
            DEFAULT: '#D4C4A8',
            light: '#e0d0b6',
            dark: '#b7a991',
          },
          charcoal: {
            DEFAULT: '#3D4852',
            light: '#53616b',
            dark: '#2f383f',
          },
          ink: '#1E1E1E',
          'hero-dark': '#0D2E2E',
          earth: '#297A78',
          'accent-light': '#D8EBD9',
          white: '#FDFAF6',
          divider: '#C8BDA5',
          'cream-dark': '#C4B698',
          muted: '#53616B',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Montserrat', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
