/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ground: '#F9FAFB',
        text: '#111827',
        'text-light': '#6B7280',
        accent: '#F97316',
        'accent-2': '#16A34A',
        primary: '#2563EB',
        'primary-light': '#60A5FA',
        border: '#E5E7EB',
      },
      fontFamily: {
        geist: ['Geist', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    }
  },
  plugins: [],
};
