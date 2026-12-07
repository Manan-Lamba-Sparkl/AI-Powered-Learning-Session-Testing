import { test } from '@playwright/test';

test("Display all the modules and validate API's status", async ({ page }) => {

    try {
        // register the listeners and wait for a particular api
        const responsePromise = page.waitForResponse((res) => {
            return (
                res.url().includes('/modules') &&
                ['fetch', 'xhr'].includes(res.request().resourceType())
            );
        });

        await page.goto("https://me.sparkl.training/org/pprm/modules");

        const response = await responsePromise;

        // check the status code
        if(response.status() === 500){
            throw new Error("status code 500, INTERNAL SERVER ERROR!!");
        }

        if(!response.ok()){
            throw new Error("API request failed!!");
        }

        // display all the module_name and module_id
        const responseData = await response.json();
        const data = responseData.data;

        // console.log(data);

        data.forEach((el) => {
            console.log(`module_name: ${el.module_name}`);
            console.log(`module_id: ${el.module_id}\n`);
        })
    }
    catch (error) {
        throw error;
    }
})