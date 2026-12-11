const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  retries: process.env.CI ? 1 : 0,          // retry once on CI only
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:3000', screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: 'node app/server.js', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
});
