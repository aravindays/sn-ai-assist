const fs = require('fs');
const path = require('path');

// We try to locate the credentials file or use the SDK's getCredentials function.
// Since getCredentials might be in @servicenow/sdk-cli, let's try to load it.
async function main() {
    try {
        let getCredentials;
        try {
            const cliAuth = require('@servicenow/sdk-cli/dist/auth/index.js');
            getCredentials = cliAuth.getCredentials;
        } catch (e) {
            // Try another path or read direct from credentials file
            console.log("Could not import from @servicenow/sdk-cli, reading from ~/.now/credentials directly...");
        }

        let creds;
        if (getCredentials) {
            // Note the leading space in the alias
            creds = await getCredentials(' pdi1');
        } else {
            const home = require('os').homedir();
            const credPath = path.join(home, '.now', 'credentials.json');
            if (fs.existsSync(credPath)) {
                const allCreds = JSON.parse(fs.readFileSync(credPath, 'utf8'));
                creds = allCreds[' pdi1'] || allCreds['pdi1'];
            }
        }

        if (!creds) {
            console.error("Could not find credentials for alias ' pdi1'");
            return;
        }

        console.log("Found credentials for host:", creds.host || creds.instanceUrl);

        let headers = {
            'Accept': 'application/json'
        };
        
        const username = creds.username;
        const password = creds.password;
        const instanceUrl = (creds.host || creds.instanceUrl).replace(/\/$/, "");

        if (creds.type === 'oauth') {
            headers['Authorization'] = `Bearer ${creds.access_token}`;
        } else {
            const auth = Buffer.from(`${username}:${password}`).toString('base64');
            headers['Authorization'] = `Basic ${auth}`;
        }

        // Query sys_app table for the scope
        const url = `${instanceUrl}/api/now/table/sys_app?sysparm_query=scope=x_680668_snow_as_0`;
        console.log("Querying url:", url);
        const res = await fetch(url, { headers });
        if (res.ok) {
            const json = await res.json();
            console.log('--- SYS_APP query result ---');
            console.log(JSON.stringify(json.result, null, 2));
        } else {
            console.error('Error querying sys_app:', res.status, await res.text());
        }

        // Query ServiceNow IDE plugin version or update set
        const pluginsUrl = `${instanceUrl}/api/now/table/sys_store_app?sysparm_query=sys_id=sn_sn_ide_backend^ORscope=sn_sn_ide_backend`;
        console.log("Querying ServiceNow IDE plugin info:", pluginsUrl);
        const resPlugins = await fetch(pluginsUrl, { headers });
        if (resPlugins.ok) {
            const json = await resPlugins.json();
            console.log('--- ServiceNow IDE Plugins ---');
            console.log(JSON.stringify(json.result, null, 2));
        } else {
            console.error('Error querying plugins:', resPlugins.status, await resPlugins.text());
        }

    } catch (e) {
        console.error(e);
    }
}

main();
