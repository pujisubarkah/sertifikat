import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        lan: {
          primary: '#3781C7',
          'primary-hover': '#2B6AA8',
          'primary-dark': '#1F4D7A',
          'primary-deep': '#235787',
          teal: '#237087',
          sky: '#6EC1E4',
          secondary: '#F2BD1D',
          'secondary-hover': '#D6A619',
          ink: '#171717',
          body: '#24262D',
          footer: '#303030',
          'footer-dark': '#1A1A1A'
        },
        brand: {
          50: '#eef6fc',
          100: '#d8eaf8',
          200: '#b7d8f2',
          300: '#87bee9',
          400: '#539ddc',
          500: '#3781C7',
          600: '#2B6AA8',
          700: '#235787',
          800: '#1F4D7A',
          900: '#1a3f63',
          950: '#102840'
        }
      }
    }
  }
}
