// Display all the modules and and sessions and storing it in a variable, also validate API's status


export async function getAllSessions(page) {

    const allSessionsDetails = [];

        try {
            // register the listeners and wait for a particular api
            const modulePromise = page.waitForResponse((res) => {
                return (
                    res.url().includes('/modules') &&
                    ['fetch', 'xhr'].includes(res.request().resourceType())
                );
            });

            await page.goto("https://me.sparkl.training/org/pprm/modules");

            const modulesResponse = await modulePromise;

            // check the status code
            if (modulesResponse.status() === 500) {
                throw new Error("status code 500, INTERNAL SERVER ERROR!!");
            }

            if (!modulesResponse.ok()) {
                throw new Error("API request failed!!");
            }

            // display all the module_name and module_id
            const moduleResponseData = await modulesResponse.json();
            const moduleData = moduleResponseData.data;

            // console.log(data);

            moduleData.forEach((el) => {
                console.log(`module_name: ${el.module_name}`);
                console.log(`module_id: ${el.module_id}\n`);
            })

            // Extract module IDs
            const moduleIds = moduleData.map((module) => module.module_id);

            // Loop through every module id
            for (const moduleId of moduleIds) {
                // console.log(moduleId);
                try {
                    // register the listeners and wait for a particular api
                    const sessionPromise = page.waitForResponse((res) => {
                        return (
                            res.url().includes(`/modules/${moduleId}/sessions`) &&
                            ['fetch', 'xhr'].includes(res.request().resourceType())
                        );
                    });

                    await page.goto(`https://me.sparkl.training/org/pprm/modules/${moduleId}`);

                    const sessionsResponse = await sessionPromise;

                    // check the status code
                    if (sessionsResponse.status() === 500) {
                        throw new Error("status code 500, INTERNAL SERVER ERROR!!");
                    }

                    if (!sessionsResponse.ok()) {
                        throw new Error("API request failed!!");
                    }

                    // display all the module_name and module_id
                    const sessionsResponseData = await sessionsResponse.json();
                    const sessionData = sessionsResponseData.data;

                    // console.log(sessionData);

                    // extract all modules and sessions details
                    const sessionsDetails = sessionData.map((session) => {
                        return {
                            module_name: session.module_name,
                            module_id: session.module_id,
                            session_name: session.session_name,
                            session_id: session.session_id,
                            is_expired: session.is_expired
                        }
                    });
                    
                    // Store Session Details
                    allSessionsDetails.push(...sessionsDetails);

                    // for (const session of sessionsDetails) {
                    //     console.log(`module_name: ${session.module_name}`);
                    //     console.log(`module_id: ${session.module_id}`);
                    //     console.log(`session_name: ${session.session_name}`);
                    //     console.log(`session_id: ${session.session_id}\n`);
                    // }

                }
                catch (error) {
                    throw error;
                }
            }
        }
        catch (error) {
            throw error;
        }

    return allSessionsDetails;
}

