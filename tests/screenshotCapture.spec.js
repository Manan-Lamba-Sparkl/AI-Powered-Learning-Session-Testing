// import startSession
// Hold Spacebar to activate push-to-talk
// import screenshotCapture


import { test, expect } from '@playwright/test';

import { startSessionThroughSSO } from './utils/startSession.js';

import {
    captureDeckScreenshots
} from './utils/slideScreenshotCapture.js';

test.use({
    storageState: 'playwright/.auth/user.json'
});

test('Capture screenshots of all learning slides', async ({
    page
}, testInfo) => {

    // Allow enough time for the learning session and screenshots
    test.setTimeout(0);

    // STEP 1: Open the required learning session
    const session = await startSessionThroughSSO(
        page,
        'EV PDU HV Layout',
        'Power Distribution Unit'
    );

    console.log(`Session opened: ${session.session_name}`);


    // STEP 2: Hold Spacebar to activate push-to-talk
    console.log('Holding Spacebar to provide voice input...');

    await page.keyboard.down('Space');

    try {
        // Keep Spacebar pressed while the fake microphone
        // supplies the recorded audio.
        //
        // Change this duration to match your audio recording.
        await page.waitForTimeout(5000);

    } finally {
        // Always release Spacebar, even if something fails
        await page.keyboard.up('Space');
    }

    console.log('Voice input completed.');

    // STEP 3: Wait for the AI agent and learning deck
    // to finish initializing, then capture screenshots.
    const outputDir = testInfo.outputPath('screenshots');

    const result = await captureDeckScreenshots(
        page,
        outputDir
    );

    console.log(`Captured ${result.slideCount} slides.`);

});
