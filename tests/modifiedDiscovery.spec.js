import { test } from '@playwright/test';

test('DASHBOARD API testing', async ({ page }) => {

    // Store currently running API requests
    const pendingRequests = new Set();

    // Track last API activity
    let lastActivity = Date.now();

    // Store API response details
    const apiLogs = [];

    // Listen to API requests
    page.on('request', (req) => {

        if (
            req.resourceType() === 'fetch' ||
            req.resourceType() === 'xhr'
        ) {
            pendingRequests.add(req);
            lastActivity = Date.now();

            console.log('REQUEST:', req.method(), req.url());
        }

    });

    // Listen to API responses
    page.on('response', (res) => {

        const req = res.request();

        if (
            req.resourceType() === 'fetch' ||
            req.resourceType() === 'xhr'
        ) {
            console.log('RESPONSE:', res.status(), res.url());

            apiLogs.push({
                method: req.method(),
                url: res.url(),
                status: res.status()
            });
        }

    });

    // Remove requests when completed
    page.on('requestfinished', (req) => {

        if (
            req.resourceType() === 'fetch' ||
            req.resourceType() === 'xhr'
        ) {
            pendingRequests.delete(req);
            lastActivity = Date.now();
        }

    });

    // Remove requests that fail
    page.on('requestfailed', (req) => {

        if (
            req.resourceType() === 'fetch' ||
            req.resourceType() === 'xhr'
        ) {
            pendingRequests.delete(req);
            lastActivity = Date.now();

            console.log(
                'FAILED:',
                req.url(),
                req.failure()?.errorText
            );
        }

    });

    // Capture frontend errors
    page.on('pageerror', (error) => {
        console.log('PAGE ERROR:', error.message);
    });

    // Open dashboard
    await page.goto(
        'https://me.sparkl.training/org/pprm/dashboard',
        { waitUntil: 'domcontentloaded' }
    );

    // Network waiting configuration
    const idleTime = 2000;
    const maxWaitTime = 30000;
    const startTime = Date.now();

    // Wait until network becomes idle or maximum time is reached
    while (Date.now() - startTime < maxWaitTime) {

        const isIdle =
            pendingRequests.size === 0 &&
            Date.now() - lastActivity >= idleTime;

        if (isIdle) {
            console.log('NETWORK IDLE: All API requests completed.');
            break;
        }

        // Check again after 100 milliseconds
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Check whether APIs are still pending
    if (pendingRequests.size > 0) {
        console.log(
            'MAXIMUM WAIT REACHED. Pending APIs:',
            pendingRequests.size
        );
    }

    // Page information
    console.log('Current URL:', page.url());
    console.log('Page title:', await page.title());

    // API summary
    console.log('Total API responses:', apiLogs.length);

    console.table(apiLogs);

    // Capture screenshot
    await page.screenshot({
        path: 'dashboard-debug.png',
        fullPage: true
    });

});