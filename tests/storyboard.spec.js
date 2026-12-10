
import { test } from '@playwright/test';
import { captureStoryboard } from './utils/captureStoryboard.js';

test('Capture storyboard for a specific session', async ({ page }) => {

    const result = await captureStoryboard(
        page,
        'Cantilever Pinch Roll',
        'Know your machine'
    );

    console.log('Session:', result.session);
    console.log('Storyboard:', result.storyboardData);

    const transcript = result.storyboardData.data.transcript;

    console.log('Total storyboard entries:', transcript.length);

    transcript.forEach((item, index) => {
        console.log(`Entry ${index + 1}:`, item);
    });

});
