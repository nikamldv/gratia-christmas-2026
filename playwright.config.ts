import { defineConfig } from '@playwright/test';

const engine = process.env.PLAYWRIGHT_ENGINE;
const browserName = engine === 'firefox' || engine === 'webkit' ? engine : 'chromium';
const externalBase = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: './tests',
  timeout: 65_000,
  workers: 2,
  use: {
    baseURL: externalBase ?? 'http://127.0.0.1:4173',
    browserName,
    launchOptions: browserName === 'chromium' ? {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
      args: process.env.PLAYWRIGHT_DISABLE_GPU === '1' ? ['--disable-gpu'] : ['--enable-unsafe-swiftshader'],
    } : undefined,
  },
  webServer: externalBase ? undefined : {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
});
