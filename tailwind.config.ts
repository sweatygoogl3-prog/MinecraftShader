import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: '#35f0d2',
          magenta: '#d946ef',
          amber: '#fbbf24'
        }
      },
      boxShadow: {
        glow: '0 0 28px rgba(53, 240, 210, 0.25)'
      }
    }
  },
  plugins: []
};

export default config;
