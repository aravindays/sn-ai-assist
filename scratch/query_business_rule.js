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
        
        const url = `${baseUrl}/api/now/table/sys_script?sysparm_limit=1`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': `${session.token_type} ${session.access_token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log("Business Rule structure sample:");
            console.log(JSON.stringify(data.result[0], null, 2));
        } else {
            console.error(`Failed to query business rule: ${response.status}`);
        }
    } catch (e) {
        console.error("Error running script:", e);
    }
}

run();
