// we had tested that
// - SSO token generation succeeds.
// - SSO login succeeds.
// - Both SSO API responses return HTTP 200.


import { startSessionThroughSSO } from './utils/startAllSession.js';
import {test} from '@playwright/test';

test.setTimeout(120000); // 2 minutes

test('Start session and validate initialization', async ({ page }) => {

    const results = await startSessionThroughSSO(page);

    console.log(results);

});