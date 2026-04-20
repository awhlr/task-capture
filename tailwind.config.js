/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'tertiary-dim': '#574f6a',
        'surface-container-highest': '#dce3ed',
        'surface-container-lowest': '#ffffff',
        'on-error': '#fff7f7',
        'tertiary-fixed-dim': '#dacff0',
        'tertiary-fixed': '#e9ddff',
        // ── Brand orange ────────────────────────────────────────────────
        primary: '#f07e1d',           // SVT orange
        'primary-dim': '#d4700f',     // darker shade — gradient end, hover
        'primary-container': '#fde8d0', // light tint — focus backgrounds
        'primary-fixed': '#fde8d0',
        'primary-fixed-dim': '#fac896',
        'on-primary': '#ffffff',      // white text on orange buttons
        'on-primary-container': '#7a3600', // dark text on light orange
        'on-primary-fixed': '#7a3600',
        'on-primary-fixed-variant': '#c46a10',
        'inverse-primary': '#fab870', // lighter orange for dark surfaces
        'surface-tint': '#f07e1d',
        // ────────────────────────────────────────────────────────────────
        background: '#f9f9fd',
        'secondary-container': '#e4e1e6',
        error: '#9e3f4e',
        'on-secondary-container': '#525155',
        'error-container': '#ff8b9a',
        'surface-container-high': '#e3e8f1',
        'on-surface': '#2c333a',
        'on-background': '#2c333a',
        'on-tertiary': '#fdf7ff',
        'on-surface-variant': '#596068',
        'surface-dim': '#d2dbe6',
        outline: '#747b84',
        'secondary-fixed-dim': '#d6d3d8',
        tertiary: '#635b77',
        'surface-container-low': '#f2f3f9',
        'surface-container': '#ebeef5',
        'on-error-container': '#782232',
        'surface-bright': '#f9f9fd',
        'secondary-fixed': '#e4e1e6',
        'on-secondary-fixed-variant': '#5b5b5f',
        'tertiary-container': '#e9ddff',
        'on-secondary-fixed': '#3f3f43',
        surface: '#f9f9fd',
        'inverse-surface': '#0c0e11',
        'surface-variant': '#dce3ed',
        'on-tertiary-container': '#554e69',
        'error-dim': '#4f0116',
        'secondary-dim': '#535356',
        'on-secondary': '#fbf8fc',
        'on-tertiary-fixed': '#433b56',
        'inverse-on-surface': '#9c9da0',
        'outline-variant': '#acb3bc',
        secondary: '#5f5f62',
        'on-tertiary-fixed-variant': '#5f5773',
        'tertiary-dim': '#574f6a',
        'surface-container-highest': '#dce3ed',
        'surface-container-lowest': '#ffffff',
        'on-error': '#fff7f7',
        'tertiary-fixed-dim': '#dacff0',
        'tertiary-fixed': '#e9ddff',
      },
      borderRadius: {
        DEFAULT: '0.125rem',
        lg: '0.25rem',
        xl: '0.5rem',
        full: '0.75rem',
      },
      fontFamily: {
        headline: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        label: ['Space Grotesk', 'monospace'],
      },
    },
  },
  plugins: [],
}
