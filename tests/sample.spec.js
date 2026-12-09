import { test, expect } from '@playwright/test';

test('Navigate from Main Platform to AI Tutor', async ({ page }) => {

    // Open the main Sparkl platform
    await page.goto('https://me.sparkl.training/org/pprm/dashboard');

    // Wait for the dashboard to load
    await page.waitForLoadState('domcontentloaded');

    console.log('Main Platform URL:', page.url());

    // Open the module containing the session
    await page.goto('https://me.sparkl.training/org/pprm/modules/11402');

    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');

    // Click the Resume / Start Session button
    // Replace this locator with the actual button locator
    await page.getByRole('button', { name: /resume|start session/i }).click();

    // Wait until the browser reaches AI Tutor
    await page.waitForURL('**/learn/ai-tutor/222269', {
        timeout: 30000
    });

    console.log('AI Tutor URL:', page.url());

    // Verify that navigation was successful
    await expect(page).toHaveURL(/aitrainer\.sparkl\.training\/learn\/ai-tutor\/222269/);

});