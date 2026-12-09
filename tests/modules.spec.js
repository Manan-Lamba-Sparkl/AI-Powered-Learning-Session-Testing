import { getAllSessions } from './utils/modulesData.js';
import {test} from '@playwright/test';

test('Session testing', async ({ page }) => {

    const sessionsDetails = await getAllSessions(page);

    for (const session of sessionsDetails) {
        console.log(`module_name: ${session.module_name}`);
        console.log(`module_id: ${session.module_id}`);
        console.log(`session_name: ${session.session_name}`);
        console.log(`session_id: ${session.session_id}\n`);
    }

});