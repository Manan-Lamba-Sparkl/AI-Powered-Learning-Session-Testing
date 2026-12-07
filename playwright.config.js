
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({

    // Location of test files
    testDir: './tests',

    // Run independent tests in parallel
    fullyParallel: true,

    // Prevent test.only from being accidentally committed in CI
    forbidOnly: !!process.env.CI,

    // Retry failed tests twice on CI
    retries: process.env.CI ? 2 : 0,

    // Use one worker on CI
    workers: process.env.CI ? 1 : undefined,

    // Generate HTML test report
    reporter: 'html',

    // Common browser settings
    use: {
        baseURL: process.env.BASE_URL,
        headless: false,
        trace: 'on-first-retry',
    },

    // Browser and test configurations
    projects: [

        // Authentication setup
        {
            name: 'setup',
            testMatch: /auth\.setup\.js/,
        },

        // Login page tests
        {
            name: 'login-page',
            testMatch: /login\.spec\.js/,
            use: {
                ...devices['Desktop Chrome'],
            },
        },

        // Chrome tests
        {
            name: 'chromium',
            testMatch: '**/*.spec.js',
            use: {
                ...devices['Desktop Chrome'],
                storageState: 'playwright/.auth/user.json',
            },
            dependencies: ['setup'],
        },

        // // Firefox tests
        // {
        //     name: 'firefox',
        //     testMatch: /(discovery|slides|sessions)\.spec\.js/,
        //     use: {
        //         ...devices['Desktop Firefox'],
        //         storageState: 'playwright/.auth/user.json',
        //     },
        //     dependencies: ['setup'],
        // },

        // // Safari tests
        // {
        //     name: 'webkit',
        //     testMatch: /(discovery|slides|sessions)\.spec\.js/,
        //     use: {
        //         ...devices['Desktop Safari'],
        //         storageState: 'playwright/.auth/user.json',
        //     },
        //     dependencies: ['setup'],
        // },

    ],

});
