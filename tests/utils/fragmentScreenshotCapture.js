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

    // // Navigate through each fragment
    // // Reach the first slide and the first fragment
    // await page.evaluate(() => {
    //     return window.deck.slide(1, 0, 0);
    // });

    // let i = 1;

    // while (true) {

    //     // Capture the current fragment first
    //     const screenshotPath = `${outputDir}/fragment-${i}.png`;

    //     await page.screenshot({
    //         path: screenshotPath,
    //         fullPage: true
    //     });

    //     console.log(`Saved: ${screenshotPath}`);

    //     // Navigate to the next fragment or slide
    //     const moved = await page.evaluate(() => window.deck.next());

    //     if (moved === false) {
    //         break;
    //     }

    //     i++;
    // }

    // --------------->>>>>
    // Navigate through every slide
    // for (let i = 1; i <= slideCount; i++) {

    //     console.log(`Capturing slide ${i} of ${slideCount}`);

    //     // Navigate to the slide and show all its fragments
    //     await page.evaluate(async (slideNumber) => {
    //         // move to particular slide first fragment
    //         window.deck.slide(slideNumber, 0, 0);

    //         // calculate total no. of fragments in particular slide
    //         let totalFragments = window.deck.getCurrentSlide().fragments.total;

    //         // loop through all the fragments of the particular slide
    //         for (let j = 1; j <= totalFragments; j++) {

    //             // Give the browser time to render the slide
    //             await page.waitForTimeout(1000);

    //             // Capture screenshot from Playwright (Node.js side)
    //             const screenshotPath =
    //                 `${outputDir}/slide-${i}/fragment-${j}.png`;

    //             await page.screenshot({
    //                 path: screenshotPath,
    //                 fullPage: true
    //             });

    //             console.log(`Saved: ${screenshotPath}`);
    //         }
    //     }, i);

    // }
    // -------------->>>>>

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
        await page.screenshot({
            path: `${slideFolder}/fragment-0.png`,
            fullPage: true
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






// import fs from 'node:fs/promises';
// import { expect } from '@playwright/test';

// /**
//  * Captures screenshots of every slide and every fragment.
//  *
//  * @param {import('@playwright/test').Page} page
//  * @param {string} outputDir
//  */
// export async function captureDeckScreenshots(page, outputDir) {

//     // STEP 1: Create the main screenshots folder
//     await fs.mkdir(outputDir, { recursive: true });

//     console.log('Waiting for learning deck...');

//     // STEP 2: Wait until Reveal.js deck is initialized
//     await page.waitForFunction(() => {

//         return (
//             window.deck &&
//             typeof window.deck.slide === 'function' &&
//             typeof window.deck.nextFragment === 'function' &&
//             typeof window.deck.getCurrentSlide === 'function'
//         );

//     }, null, {
//         timeout: 120000,
//         polling: 1000
//     });

//     console.log('Learning deck initialized!');


//     // STEP 3: Get total number of slides
//     const slideCount = await page.evaluate(() => {
//         return window.deck.getSlides().length;
//     });

//     expect(slideCount).toBeGreaterThan(0);

//     console.log(`Total slides found: ${slideCount}`);


//     // STEP 4: Navigate through every slide
//     for (let i = 0; i < slideCount; i++) {

//         console.log(`Capturing slide ${i + 1} of ${slideCount}`);

//         // Navigate to the current slide
//         // Reveal.js uses zero-based slide indexes
//         await page.evaluate((slideNumber) => {

//             window.deck.slide(slideNumber, 0, 0);

//         }, i);

//         // Wait for slide transition/rendering
//         await page.waitForTimeout(1000);


//         // STEP 5: Get total fragments on current slide
//         const totalFragments = await page.evaluate(() => {

//             const currentSlide = window.deck.getCurrentSlide();

//             return currentSlide.querySelectorAll('.fragment').length;

//         });

//         console.log(
//             `Slide ${i + 1} contains ${totalFragments} fragments`
//         );


//         // STEP 6: Create folder for this slide
//         const slideFolder = `${outputDir}/slide-${i + 1}`;

//         await fs.mkdir(slideFolder, { recursive: true });


//         // STEP 7: Capture initial slide state
//         const initialScreenshot = `${slideFolder}/fragment-0.png`;

//         await page.screenshot({
//             path: initialScreenshot,
//             fullPage: true
//         });

//         console.log(`Saved: ${initialScreenshot}`);


//         // STEP 8: Navigate through every fragment
//         for (let j = 1; j <= totalFragments; j++) {

//             // Reveal the next fragment
//             const moved = await page.evaluate(() => {

//                 return window.deck.nextFragment();

//             });

//             // Stop if no more fragments are available
//             if (!moved) {
//                 console.log('No more fragments available.');
//                 break;
//             }

//             // Wait for fragment animation/rendering
//             await page.waitForTimeout(1000);


//             // Capture screenshot of current fragment state
//             const screenshotPath =
//                 `${slideFolder}/fragment-${j}.png`;

//             await page.screenshot({
//                 path: screenshotPath,
//                 fullPage: true
//             });

//             console.log(`Saved: ${screenshotPath}`);
//         }
//     }


//     console.log('All slide and fragment screenshots captured!');

//     return {
//         slideCount,
//         outputDir
//     };
// }
