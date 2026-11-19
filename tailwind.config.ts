import type { Config } from 'tailwindcss';

const TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
  'surface',
  'neutral',
  'tertiary',
  'success',
  'warning',
  'error',
  'success-soft',
  'success-strong',
  'warning-soft',
  'warning-strong',
  'error-soft',
  'error-strong',
  'info-soft',
  'info-strong',
  'tooltip',
  'tooltip-foreground',
  'platform-youtube',
  'platform-instagram',
  'platform-facebook',
  'platform-tiktok',
  'platform-linkedin',
] as const;

const SANS = ['ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'];
const MONO = ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', '"Liberation Mono"', 'monospace'];

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      colors: Object.fromEntries(TOKENS.map(name => [name, `rgb(var(--${name}) / <alpha-value>)`])),
      fontFamily: {
        sans: SANS,
        heading: SANS,
        mono: MONO,
      },
      fontSize: {
        'h1': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' }],
        'h2': ['1.125rem', { lineHeight: '1.35', fontWeight: '600' }],
        'h3': ['1rem', { lineHeight: '1.4', fontWeight: '600' }],
        'kpi': ['1.75rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '600' }],
        'body-md': ['1rem', { lineHeight: '1.5' }],
        'body-sm': ['0.875rem', { lineHeight: '1.45' }],
        'label': ['0.875rem', { lineHeight: '1.3', fontWeight: '500' }],
        'caption': ['0.75rem', { lineHeight: '1.35' }],
        'mono': ['0.8125rem', { lineHeight: '1.45' }],
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        DEFAULT: '6px',
        lg: '10px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgb(15 23 42 / 0.06)',
        md: '0 4px 12px rgb(15 23 42 / 0.10)',
        lg: '0 12px 32px rgb(15 23 42 / 0.16)',
      },
      spacing: {
        sidebar: '240px',
        rail: '64px',
        filterbar: '56px',
        drawer: '420px',
      },
      maxWidth: {
        content: '1440px',
      },
      zIndex: {
        sticky: '10',
        sidebar: '20',
        popover: '100',
        overlay: '1000',
        toast: '10000',
      },
    },
  },
  plugins: [],
};

export default config;
