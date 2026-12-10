import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests/browser',
    outputDir: './target/browser-test-results',
    reporter: 'list',
    workers: 1,
    use: {
        browserName: 'chromium',
        serviceWorkers: 'block',
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'node tests/browser/serve.mjs',
        wait: { stderr: /Server running at `(?<BROWSER_TEST_URL>http:\/\/127\.0\.0\.1:[1-9]\d*)`/ },
        timeout: 20_000,
        reuseExistingServer: false,
        gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
    },
});
