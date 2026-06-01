/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Rubik', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['Rubik', 'system-ui', 'sans-serif'],
        bmw: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['Monaco', 'Menlo', 'Ubuntu Mono', 'monospace'],
      },
      colors: {
        // BMW M palette (Landing page)
        bmw: {
          canvas: '#000000',
          'surface-card': '#1a1a1a',
          'surface-elevated': '#262626',
          'surface-soft': '#0d0d0d',
          'carbon-gray': '#2b2b2b',
          ink: '#ffffff',
          body: '#bbbbbb',
          'body-strong': '#e6e6e6',
          muted: '#7e7e7e',
          hairline: '#3c3c3c',
          'hairline-strong': '#262626',
          'm-blue-light': '#0066b1',
          'm-blue-dark': '#1c69d4',
          'm-red': '#e22718',
          'bmw-blue': '#1c69d4',
          'electric-blue': '#0653b6',
          warning: '#f4b400',
          success: '#0fa336',
        },
        // Sentry palette
        sentry: {
          canvas: '#1f1633',      // Dark canvas / background
          night: '#150f23',       // Deepest surface
          primary: '#150f23',     // Primary action
          'ink-deep': '#1f1633',  // Ink on light
          ink: '#1f1633',
          'ink-press': '#1a1a1a',

          // Accents
          lime: '#c2ef4e',
          pink: '#fa7faa',
          violet: '#6a5fc1',
          'violet-deep': '#422082',
          'violet-mid': '#79628c',
          'electric-blue': '#0653b6',

          // Surfaces
          'surface-dark': '#1f1633',
          'surface-light': '#ffffff',
          'surface-night': '#150f23',
          'surface-press': '#f0f0f0',
          'surface-press-strong': '#efefef',
          'surface-card': '#1a1a1a',
          'surface-elevated': '#262626',

          // Hairlines
          'hairline-violet': '#362d59',
          'hairline-cool': '#cfcfdb',
          'hairline-cloud': '#e5e7eb',

          // Text on dark
          'on-dark': '#ffffff',
          'on-dark-muted': '#bdb8c0',
          'on-dark-faint': '#3f3849',

          // Semantic
          warning: '#f4b400',
          success: '#0fa336',
          'ring-focus': '#9dc1f5',
        },
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '10px',
        'xl': '12px',
        'xxl': '18px',
      },
      spacing: {
        'xxs': '2px',
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'xxl': '32px',
        'section': '96px',
      },
      boxShadow: {
        'sentry': 'rgba(0,0,0,0.08) 0 2px 8px 0',
        'sentry-md': 'rgba(0,0,0,0.1) 0 10px 15px -3px, rgba(0,0,0,0.1) 0 4px 6px -4px',
        'sentry-glow': 'rgb(21,15,35) 0 0 8px 6px',
        'sentry-press': 'rgba(0,0,0,0.18) 0 0.5rem 1.5rem',
      },
      letterSpacing: {
        'button': '0.2px',
        'label': '1.5px',
      },
      fontSize: {
        'hero': ['88px', { lineHeight: '1.2', fontWeight: '700' }],
        'display': ['60px', { lineHeight: '1.1', fontWeight: '500' }],
        'h-xl': ['30px', { lineHeight: '1.2', fontWeight: '500' }],
        'h-lg': ['27px', { lineHeight: '1.25', fontWeight: '500' }],
        'h-md': ['24px', { lineHeight: '1.25', fontWeight: '500' }],
        'h-sm': ['20px', { lineHeight: '1.25', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '2.0', fontWeight: '400' }],
        'body': ['16px', { lineHeight: '1.5', fontWeight: '500' }],
        'body-sm': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'caption': ['14px', { lineHeight: '1.43', fontWeight: '400' }],
        'micro': ['10px', { lineHeight: '1.8', fontWeight: '600' }],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}