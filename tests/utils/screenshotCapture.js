
// import { getAllSessions } from './modulesData.js';
// import { expect } from '@playwright/test';

// export async function startSessionThroughSSO(
//     page,
//     targetModuleName,
//     targetSessionName
// ) {
//     const sessionsDetails = await getAllSessions(page);

//     const session = sessionsDetails.find(
//         session =>
//             session.module_name === targetModuleName &&
//             session.session_name === targetSessionName
//     );

//     if (!session) {
//         throw new Error(
//             `Session "${targetSessionName}" not found in module "${targetModuleName}"`
//         );
//     }

//     if (session.is_expired || !session.session_id) {
//         throw new Error(`Session is expired or invalid: ${targetSessionName}`);
//     }

//     // Open the required module
//     await page.goto(
//         `https://me.sparkl.training/org/pprm/modules/${session.module_id}`
//     );

//     // Wait for SSO token generation
//     const tokenPromise = page.waitForResponse(response =>
//         response.url().includes('/sso-get-login-token') &&
//         ['fetch', 'xhr'].includes(response.request().resourceType())
//     );

//     // Wait for SSO login
//     const loginPromise = page.waitForResponse(response =>
//         response.url().includes('/sso-login') &&
//         ['fetch', 'xhr'].includes(response.request().resourceType())
//     );

//     // Wait for correct AI Tutor session
//     const navigationPromise = page.waitForURL(url =>
//         url.hostname === 'aitrainer.sparkl.training' &&
//         url.pathname === `/learn/ai-tutor/${session.session_id}`
//     );

//     // Locate session card
//     const sessionCard = page
//         .locator('div.relative.rounded-xl')
//         .filter({
//             has: page.getByRole('heading', {
//                 name: session.session_name,
//                 exact: true
//             })
//         });

//     await expect(sessionCard).toHaveCount(1);

//     // Start or resume session
//     await sessionCard.getByRole('button', {
//         name: /^(start|resume)$/i
//     }).click();

//     // Capture SSO responses
//     const [tokenResponse, loginResponse] = await Promise.all([
//         tokenPromise,
//         loginPromise
//     ]);

//     // Wait for navigation
//     await navigationPromise;

//     // Validate SSO
//     expect(tokenResponse.status()).toBe(200);
//     expect(loginResponse.status()).toBe(200);

//     expect(page.url()).toContain(
//         `/learn/ai-tutor/${session.session_id}`
//     );

//     console.log(`SSO successful for ${session.session_name}`);

//     // Click Resume or Let's begin
//     const beginButton = page.locator('#btnEnter');

//     await expect(beginButton).toBeVisible();
//     await expect(beginButton).toBeEnabled();

//     // Click to enter the learning session
//     await beginButton.click();

//     console.log("Button Clicked");

//     // STEP 1: Wait for AI Tutor microphone prompt
//     await page.getByText(/Tap to speak/i).waitFor({
//         state: 'visible',
//         timeout: 60000
//     });

//     console.log('Microphone option appeared');

//     // // STEP 2: Wait until the learning deck is initialized
//     // console.log('Waiting for learning session to start...');

//     // await page.waitForFunction(() => {

//     //     return (
//     //         typeof window.deck !== 'undefined' ||
//     //         typeof window.Reveal !== 'undefined'
//     //     );

//     // }, {
//     //     timeout: 0,
//     //     polling: 1000
//     // });

//     // console.log('Learning deck initialized!');



//     // await page.evaluate(async () => {

        
//     //     const length = window.deck.slides.length;
//     //     for (let i = 1; i <= length; i++) {
//     //         window.deck.slide(i, 0, 0);
//     //         window.deck.showAllFragments();
            
//     //         // Capture screenshot logic
//     //         await page.screenshot({
//     //             path: `screenshots/slide-${i}.png`
//     //         });
//     //     }
//     // });

//     // Return selected session details
//     return {
//         session_id: session.session_id,
//         session_name: session.session_name,
//         tokenStatus: tokenResponse.status(),
//         loginStatus: loginResponse.status()
//     };


// }




import fs from 'node:fs/promises';
import { expect } from '@playwright/test';

/**
 * Captures screenshots of every slide in the learning deck.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} outputDir - Folder where screenshots will be saved
 */
export async function captureDeckScreenshots(page, outputDir) {

    // Create the screenshots folder if it doesn't exist
    await fs.mkdir(outputDir, { recursive: true });

    console.log('Waiting for learning deck...');

    // Wait until the deck is initialized
    await page.waitForFunction(() => {
        return (
            typeof window.deck !== 'undefined' &&
            window.deck !== null &&
            Array.isArray(window.deck.slides)
        );
    }, {
        timeout: 120000,
        polling: 1000
    });

    console.log('Learning deck initialized!');

    // Get the total number of slides from the browser
    const slideCount = await page.evaluate(() => {
        return window.deck.slides.length;
    });

    expect(slideCount).toBeGreaterThan(0);

    console.log(`Total slides found: ${slideCount}`);

    // Navigate through every slide
    for (let i = 1; i <= slideCount; i++) {

        console.log(`Capturing slide ${i} of ${slideCount}`);

        // Navigate to the slide and show all its fragments
        await page.evaluate((slideNumber) => {
            window.deck.slide(slideNumber, 0, 0);
            window.deck.showAllFragments();
        }, i);

        // Give the browser time to render the slide
        await page.waitForTimeout(5000);

        // Capture screenshot from Playwright (Node.js side)
        const screenshotPath =
            `${outputDir}/slide-${i}.png`;

        await page.screenshot({
            path: screenshotPath,
            fullPage: true
        });

        console.log(`Saved: ${screenshotPath}`);
    }

    console.log('All slide screenshots captured!');

    return {
        slideCount,
        outputDir
    };
}

