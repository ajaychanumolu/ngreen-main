/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF8FF',
        'canvas-alt': '#F8FAFC',
        surface: '#FFFFFF',
        'surface-low': '#F2F3FF',
        'surface-container': '#EAEDFF',
        'inverse-surface': '#283044',
        ink: '#131B2E',
        muted: '#3D4A42',
        'muted-slate': '#64748B',
        border: '#E2E8F0',
        'border-strong': '#BCCAC0',
        emerald: {
          primary: '#006948',
          hover: '#00855D',
          tint: '#ECFDF5',
        },
        teal: {
          secondary: '#006A61',
          tint: '#F0FDFA',
        },
        cobalt: {
          tertiary: '#006194',
          tint: '#CCE5FF',
        },
        amber: {
          warn: '#92400E',
          tint: '#FEF3C7',
        },
        danger: {
          primary: '#BA1A1A',
          tint: '#FFDAD6',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
