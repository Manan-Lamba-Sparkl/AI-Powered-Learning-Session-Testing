

import { test } from '@playwright/test';

import { startSessionThroughSSO } from './utils/startSession.js';

import {
    captureDeckScreenshots
} from './utils/fragmentScreenshotCapture.js';

test.use({
    storageState: 'playwright/.auth/user.json'
});

test('Capture screenshots of all learning slides and fragments', async ({
    page
}, testInfo) => {

    // Allow sufficient time for the entire learning session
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
        await page.waitForTimeout(5000);

    } finally {

        // Release Spacebar after audio input
        await page.keyboard.up('Space');
    }

    console.log('Voice input completed.');


    // STEP 3: Capture screenshots of all slides and fragments
    const outputDir = testInfo.outputPath('screenshots');

    console.log('Starting slide and fragment screenshot capture...');

    const result = await captureDeckScreenshots(
        page,
        outputDir,
        testInfo
    );

    console.log(`Total slides captured: ${result.slideCount}`);

    console.log('Screenshot capturing completed successfully.');

});

