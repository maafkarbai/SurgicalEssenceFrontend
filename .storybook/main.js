export default {
  framework: '@storybook/html-vite',
  stories: ['../stories/**/*.stories.js'],
  addons: ['@storybook/addon-a11y'],
  // Serve only component assets; exclude the large production PDF catalogue.
  staticDirs: [
    { from: '../public/fonts', to: '/fonts' },
    { from: '../public/icons', to: '/icons' },
  ],
  core: { disableTelemetry: true },
  // staticDirs owns these copies; Vite must not copy the entire public catalogue.
  viteFinal: config => ({ ...config, publicDir: false }),
};
