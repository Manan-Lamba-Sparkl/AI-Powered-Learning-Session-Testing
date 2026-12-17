// it starts a particular session through ModuleName, SessionName
// starts a session
// validate sso login token 
// waits for ai agent page initialization and microphone appeareance in the beginning
// returns selected session details


import { getAllSessions } from './modulesData.js';
import { expect } from '@playwright/test';

export async function startSessionThroughSSO(
    page,
    targetModuleName,
    targetSessionName
) {
    const sessionsDetails = await getAllSessions(page);

    const session = sessionsDetails.find(
        session =>
            session.module_name === targetModuleName &&
            session.session_name === targetSessionName
    );

    if (!session) {
        throw new Error(
            `Session "${targetSessionName}" not found in module "${targetModuleName}"`
        );
    }

    if (session.is_expired || !session.session_id) {
        throw new Error(`Session is expired or invalid: ${targetSessionName}`);
    }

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

    // Wait for correct AI Tutor session
    const navigationPromise = page.waitForURL(url =>
        url.hostname === 'aitrainer.sparkl.training' &&
        url.pathname === `/learn/ai-tutor/${session.session_id}`
    );

    // Waiting for the supported language API response FIRST
    const languageResponsePromise = page.waitForResponse(response =>
        response.url().includes('/supported-language') &&
        ['fetch', 'xhr'].includes(response.request().resourceType())
    );

    // Locate session card
    const sessionCard = page
        .locator('div.relative.rounded-xl')
        .filter({
            has: page.getByRole('heading', {
                name: session.session_name,
                exact: true
            })
        });

    await expect(sessionCard).toHaveCount(1);

    // Start or resume session
    await sessionCard.getByRole('button', {
        name: /^(start|resume)$/i
    }).click();

    // Capture SSO responses
    const [tokenResponse, loginResponse] = await Promise.all([
        tokenPromise,
        loginPromise
    ]);

    // Wait for navigation
    await navigationPromise;

    // Validate SSO
    expect(tokenResponse.status()).toBe(200);
    expect(loginResponse.status()).toBe(200);

    expect(page.url()).toContain(
        `/learn/ai-tutor/${session.session_id}`
    );

    console.log(`SSO successful for ${session.session_name}`);

    // Wait for the API response
    const languageResponse = await languageResponsePromise;

    // Read the response
    const languageData = await languageResponse.json();

    // Click Resume or Let's begin
    const beginButton = page.locator('#btnEnter');

    await expect(beginButton).toBeVisible();
    await expect(beginButton).toBeEnabled();

    // Select the language
    if (languageData.data.length === 1) {

        // Only one language is available.
        // Application automatically selects it.

        console.log(
            `Only one language available: ${languageData.data[0].label}`
        );

    } else if (languageData.data.length > 1) {

        // Multiple languages are available.
        // Open the dropdown.

        const languageDropdown = page.getByRole('combobox');

        await languageDropdown.click();

        // Select first available language
        await page.getByRole('option', {
            name: languageData.data[0].label,
            exact: true
        }).click();

        console.log('First language selected.');

    } else {

        throw new Error('No supported languages returned by API.');

    }

    // Click to enter the learning session
    await beginButton.click();

    console.log("Button Clicked");


    // Wait for the AI agent and page to initialize
    console.log("Waiting 15 seconds for the AI agent...");

    await page.waitForTimeout(15000);

    console.log("5-second wait completed.");

    const microphonePrompt = page.getByText(/Tap to speak/i);

    await expect(microphonePrompt).toBeVisible({
        timeout: 120000
    });

    // Wait until the UI has settled
    await page.waitForTimeout(2000);

    console.log('Microphone option appeared');

    // Additional debugging
    console.log(
        'Microphone bounding box:',
        await microphonePrompt.boundingBox()
    );

    // Wait until the UI has settled
    await page.waitForTimeout(2000);

    // Click the pause button
    const pauseButton = page.locator('#take-break-button');

    await expect(pauseButton).toBeVisible();
    await expect(pauseButton).toBeEnabled();

    await pauseButton.click();

    // Return selected session details
    return {
        session_id: session.session_id,
        session_name: session.session_name,
        tokenStatus: tokenResponse.status(),
        loginStatus: loginResponse.status()
    };
}
