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
export async function captureDeckScreenshots(page, outputDir, testInfo) {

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

    // Click the pause button
    const pauseButton = page.locator('#take-break-button');
    await expect(pauseButton).toBeVisible();
    await expect(pauseButton).toBeEnabled();
    await pauseButton.click();
    console.log('Pause button clicked');

    // Click on the screen
    // Locate the full-screen overlay
    const overlay = page.locator(
        'div[class~="backdrop-blur-[0.2px]"]'
    );
    // Wait until it is visible
    await expect(overlay).toBeVisible();
    // Click the top-left area outside the action box
    await overlay.click({
        position: {
            x: 50,
            y: 50
        }
    });
    console.log('Clicked outside the action box');

    // Get the total number of slides from the browser
    const slideCount = await page.evaluate(() => {
        return window.deck.slides.length;
    });

    expect(slideCount).toBeGreaterThan(0);

    console.log(`Total slides found: ${slideCount}`);

    // Navigate through every slide
    for (let i = 1; i <= slideCount; i++) {

        console.log(`Capturing slide ${i} of ${slideCount}`);

        // Navigate to the particular slide's first fragment
        await page.evaluate((slideNumber) => {
            window.deck.slide(slideNumber, 0, 0);
        }, i);

        // Wait for slide rendering
        await page.waitForTimeout(3000);

        // Get total number of fragments on current slide
        const totalFragments = await page.evaluate(() => {
            return window.deck.getCurrentSlide().fragments.total;
        });

        // Create folder for current slide
        const slideFolder = `${outputDir}/slide-${i}`;

        await fs.mkdir(slideFolder, { recursive: true });

        // Capture the initial state (before fragments)
        // Store screenshot path in a variable
        const initialScreenshotPath =
            `${slideFolder}/fragment-0.png`;

        // Save screenshot
        await page.screenshot({
            path: initialScreenshotPath,
            fullPage: true
        });

        // Attach initial screenshot to HTML report
        await testInfo.attach(`Slide ${i} - Fragment 0`, {
            path: initialScreenshotPath,
            contentType: 'image/png'
        });

        // Navigate through every fragment
        for (let j = 1; j <= totalFragments; j++) {

            // Move to next fragment
            await page.evaluate(() => {
                window.deck.next();
            });

            // Wait for fragment rendering
            await page.waitForTimeout(1000);

            console.log(`capturing screenshot of slide${i} and fragment${j} `)

            // Capture screenshot
            const screenshotPath =
                `${slideFolder}/fragment-${j}.png`;

            await page.screenshot({
                path: screenshotPath,
                fullPage: true
            });

            console.log(`Saved: ${screenshotPath}`);

            // Attach screenshot to Playwright HTML report
            await testInfo.attach(`Slide ${i} - Fragment ${j}`, {
                path: screenshotPath,
                contentType: 'image/png'
            });
        }

        // Move to next slide
        await page.evaluate(() => {
            window.deck.next();
        });
    }


    console.log('All slide screenshots captured!');

    return {
        slideCount,
        outputDir
    };
}
