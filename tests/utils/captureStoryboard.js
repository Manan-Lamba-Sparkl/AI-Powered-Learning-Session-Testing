
import { startSessionThroughSSO } from './startSession.js';
import { expect } from '@playwright/test';

export async function captureStoryboard(page, moduleName, sessionName) {

    // Grant microphone permission to AI Tutor
    await page.context().grantPermissions(
        ['microphone'],
        {
            origin: 'https://aitrainer.sparkl.training'
        }
    );

    // Register listener BEFORE launching session
    const storyboardPromise = page.waitForResponse(response =>
        response.url().includes('/ai-storyboard') &&
        ['fetch', 'xhr'].includes(
            response.request().resourceType()
        )
    );

    // Launch only the requested session through SSO
    const session = await startSessionThroughSSO(
        page,
        moduleName,
        sessionName
    );

    // Click Resume or Let's begin
    const beginButton = page.locator('#btnEnter');

    await expect(beginButton).toBeVisible();
    await expect(beginButton).toBeEnabled();

    // Click to enter the learning session
    await beginButton.click();

    // Capture storyboard response
    const response = await storyboardPromise;

    if (response.status() !== 200) {
        throw new Error('Storyboard API failed');
    }

    const storyboardData = await response.json();
    

    return {
        session,
        storyboardData
    };
}
