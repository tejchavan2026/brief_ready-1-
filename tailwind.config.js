/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        dash: {
          950: '#060B1D',
          900: '#081028',
          850: '#0A1330',
          800: '#0B1739',
          750: '#101E47',
          700: '#172757',
          600: '#243773',
        },
        navy: {
          950: '#060B1D',
          900: '#081028',
          800: '#0B1739',
          700: '#172757',
        },
        brand: {
          magenta: '#CB3CFF',
          purple: '#7F25FB',
          indigo: '#4F46E5',
          cyan: '#00C2FF',
          emerald: '#05C168',
          rose: '#FF5A65',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(3, 7, 20, 0.45)',
        card: '0 8px 30px -4px rgba(3, 7, 20, 0.55)',
        glow: '0 0 40px -8px rgba(203, 60, 255, 0.45), 0 10px 30px -10px rgba(0, 194, 255, 0.25)',
        'glow-sm': '0 0 20px -4px rgba(203, 60, 255, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out forwards',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
