// Verify that the SSO-based session-launching 
// mechanism works correctly and the user reaches the intended learning session.

import { getAllSessions } from './modulesData.js';
import { expect } from '@playwright/test';

export async function startSessionThroughSSO(page) {


    const sessionsDetails = await getAllSessions(page);
    const results = [];

    for (const session of sessionsDetails) {
        console.log(`module_name: ${session.module_name}`);
        console.log(`module_id: ${session.module_id}`);
        console.log(`session_name: ${session.session_name}`);
        console.log(`session_id: ${session.session_id}\n`);

        if(session.is_expired === true || !session.session_id) continue;

        // Open the required module
        await page.goto(
            `https://me.sparkl.training/org/pprm/modules/${session.module_id}`
        );

        // Wait for SSO token generation
        const tokenPromise = page.waitForResponse(response =>
            response.url().includes('/sso-get-login-token') &&
            ['fetch', 'xhr'].includes(response.request().resourceType())
        );

        // Wait for SSO login
        const loginPromise = page.waitForResponse(response =>
            response.url().includes('/sso-login') &&
            ['fetch', 'xhr'].includes(response.request().resourceType())
        );

        // Wait for the correct AI Tutor session
        const navigationPromise = page.waitForURL(url =>
            url.hostname === 'aitrainer.sparkl.training' &&
            url.pathname === `/learn/ai-tutor/${session.session_id}`
        );

        // Start or resume the session
        const sessionCard = page
            .locator('div.relative.rounded-xl')
            .filter({
                has: page.getByRole('heading', {
                    name: session.session_name,
                    exact: true
                })
            });

        await expect(sessionCard).toHaveCount(1);

        await sessionCard.getByRole('button', {
            name: /^(start|resume)$/i
        }).click();

        // Capture API responses
        const [tokenResponse, loginResponse] = await Promise.all([
            tokenPromise,
            loginPromise
        ]);

        // const tokenResponseData = await tokenResponse.json();
        // const loginResponseData = await loginResponse.json();

        // Wait for navigation
        await navigationPromise;

        // Validate SSO
        expect(tokenResponse.status()).toBe(200);
        expect(loginResponse.status()).toBe(200);

        expect(page.url()).toContain(
            `/learn/ai-tutor/${session.session_id}`
        );

        console.log(`SSO successful for session ${session.session_id}`);

        // console.log(`tokenResponseData\n`);
        // console.log(`${tokenResponseData}\n`);

        // console.log(`loginResponseData\n`);
        // console.log(`${loginResponseData}\n`);

        results.push({
            session_id: session.session_id,
            session_name: session.session_name,
            tokenStatus: tokenResponse.status(),
            loginStatus: loginResponse.status(),
        });

    }

    return results;
}
