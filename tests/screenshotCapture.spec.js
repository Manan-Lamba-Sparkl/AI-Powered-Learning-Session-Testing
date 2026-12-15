// import { startSessionThroughSSO } from './utils/screenshotCapture.js';
// import { test } from '@playwright/test';

// test.use({
//     permissions: ['microphone']
// });

// test.setTimeout(120000);

// test('Start session and validate initialization', async ({ page }) => {

//     const results = await startSessionThroughSSO(
//         page,
//         'Cantilever Pinch Roll',
//         'Know your machine'
//     );

//     console.log(results); 

// });



import { test, expect } from '@playwright/test';

import { startSessionThroughSSO } from './utils/startSession.js';

import {
    captureDeckScreenshots
} from './utils/screenshotCapture.js';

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
        'Cantilever Pinch Roll',
        'Start, run and stop'
    );

    console.log(`Session opened: ${session.session_name}`);


    // chanded from here
    // STEP 2: Verify that the microphone prompt is visible
    // await expect(
    //     page.getByText(/Tap to speak/i)
    // ).toBeVisible();
    // to here

    // new from here
    // // STEP 2: Wait until Tap to speak becomes visible
    // const microphonePrompt = page.getByText(/Tap to speak/i);

    // await expect(microphonePrompt).toBeVisible({
    //     timeout: 120000
    // });

    // console.log('Tap to speak is visible!');
    // to here

    // STEP 3: Hold Spacebar to activate push-to-talk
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

    // STEP 4: Wait for the AI agent and learning deck
    // to finish initializing, then capture screenshots.
    const outputDir = testInfo.outputPath('screenshots');

    const result = await captureDeckScreenshots(
        page,
        outputDir
    );

    console.log(`Captured ${result.slideCount} slides.`);

});
