const themeConfig = require('./src/frontend/js/tailwind-config');

module.exports = {
  ...themeConfig,
  content: ['./src/frontend/**/*.{html,js}'],
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
};
