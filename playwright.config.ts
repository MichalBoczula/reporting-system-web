import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4200';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL },
  webServer: {
    command: 'npm start -- --host 127.0.0.1',
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
  },
});
