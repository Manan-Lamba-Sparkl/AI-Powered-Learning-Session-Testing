
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

import path from 'node:path';

dotenv.config();

export default defineConfig({

    // Location of test files
    testDir: './tests',

    // Run independent tests in parallel
    fullyParallel: true,

    // Store test artifacts such as screenshots, videos and traces
    outputDir: './test-results',

    // Prevent test.only from being accidentally committed in CI
    forbidOnly: !!process.env.CI,

    // Retry failed tests twice on CI
    retries: process.env.CI ? 2 : 0,

    // Use one worker on CI
    workers: process.env.CI ? 1 : undefined,

    // Generate HTML test report
    reporter: [
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never'
        }]
    ],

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

                // Allow microphone access
                permissions: ['microphone'],

                // Supply prerecorded audio to Chromium's microphone
                launchOptions: {
                    args: [
                        '--use-fake-device-for-media-stream',
                        '--use-fake-ui-for-media-stream',
                        `--use-file-for-fake-audio-capture=${path.resolve('tests/test-data/yes please start the.wav')}`
                    ]
                }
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
