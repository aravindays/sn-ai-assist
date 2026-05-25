const { getDefaultCredentials, getSessionToken } = require('/Users/nageswari/ServiceNow PDI/sn-ai-assit/node_modules/@servicenow/sdk-cli/dist/auth/index.js');
const { logger } = require('/Users/nageswari/ServiceNow PDI/sn-ai-assit/node_modules/@servicenow/sdk-cli/dist/logger/index.js');

async function run() {
    try {
        const creds = await getDefaultCredentials();
        if (!creds) {
            console.error("No default credentials found.");
            return;
        }
        
        const session = await getSessionToken(creds.creds, logger);
        if (!session) {
            console.error("Failed to get session token.");
            return;
        }
        
        let baseUrl = session.instanceUrl;
        if (baseUrl.endsWith('/')) {
            baseUrl = baseUrl.slice(0, -1);
        }
        
        const sysIds = [
            'e6af45c1838107106e79c296feaad3ed',
            '307a7f45830947106e79c296feaad338',
            '563bfb05830947106e79c296feaad387'
        ];
        
        for (const sysId of sysIds) {
            const url = `${baseUrl}/api/now/table/x_680668_snow_as_0_prompt/${sysId}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `${session.token_type} ${session.access_token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log(`Prompt details for ${sysId}:`);
                console.log(JSON.stringify(data.result, null, 2));
            } else {
                console.error(`Failed to query prompt ${sysId}: ${response.status}`);
            }
            console.log("------------------------------------------");
        }
    } catch (e) {
        console.error("Error running script:", e);
    }
}

run();
