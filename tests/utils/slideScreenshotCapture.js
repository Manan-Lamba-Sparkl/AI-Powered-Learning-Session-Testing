// traverse to every slide
// capture screenshot of every slide
// save it in the folder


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

