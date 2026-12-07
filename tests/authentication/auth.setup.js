
import { test as setup, expect } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const LOGIN_URL = process.env.BASE_URL;
const usernameValue = process.env.SPARKL_USERNAME;
const password = process.env.SPARKL_PASSWORD;

const authFile = 'playwright/.auth/user.json';

setup('Login and save authentication', async ({ page }) => {

     // Step 1: Validate environment variables
    if (!LOGIN_URL || !usernameValue || !password) {
        throw new Error('Credentials or BASE_URL are missing');
    }

    // Step 1: Open login page
    await page.goto(LOGIN_URL);

    // Step 2: Enter username
    const username = page.getByRole('textbox', {
        name: 'Username'
    });

    await username.fill(usernameValue);

    // Step 3: Enter four-digit PIN
    const pin = password;

    for (let i = 0; i < 4; i++) {
        const pinField = page.locator(`#pin-input-${i}`);
        await pinField.fill(pin[i]);
    }

    // Step 4: Verify successful login or Verify dashboard
    await expect(
        page.getByText('Dashboard')
    ).toBeVisible();

    // Wait for successful login
    await expect(page).toHaveURL(/dashboard/);


    // Step 6: Save authentication state
    await page.context().storageState({
        path: authFile
    });

});
