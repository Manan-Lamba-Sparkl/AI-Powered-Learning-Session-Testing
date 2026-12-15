

import { test, expect } from '@playwright/test';

test('DASHBOARD API testing', async ({ page }) => {

    // Listen to all requests
    page.on("request", (req) => {
        if(req.resourceType() === "fetch" || req.resourceType() === "xhr"){
        console.log("REQUEST:", req.method(), req.url());
        }
    });

    // Listen to all responses
    page.on("response", (res) => {
        const req = res.request();

        if(req.resourceType() === "fetch" || req.resourceType() === "xhr"){
        console.log("RESPONSE:", res.status(), res.url());
        }
    });

    // Capture frontend errors
    page.on("pageerror", (error) => {
        console.log("PAGE ERROR:", error.message);
    });

    // Open dashboard
    await page.goto('https://me.sparkl.training/org/pprm/dashboard');

    // Allow time for additional dashboard activity
    await page.waitForTimeout(5000);

    // Check the actual page
    console.log("Current URL:", page.url());
    console.log("Page title:", await page.title());

    // Capture what Playwright actually displays
    await page.screenshot({ path: 'dashboard-debug.png', fullPage: true });
});