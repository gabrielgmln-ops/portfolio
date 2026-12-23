import { defineConfig, devices } from '@playwright/test';

// Com duas pastas testando ao mesmo tempo, dê uma porta a cada uma: E2E_PORT=4391 pnpm test:e2e
const PORTA = Number(process.env['E2E_PORT'] ?? 4321);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://127.0.0.1:${PORTA}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Serve o dist/ já construído com os cabeçalhos do vercel.json (inclui a CSP).
  webServer: {
    command: 'node tests/e2e/servidor.mjs',
    url: `http://127.0.0.1:${PORTA}/`,
    reuseExistingServer: false, // servidor já aberto pode ser de outra pasta
    env: { PORT: String(PORTA) },
  },
});
