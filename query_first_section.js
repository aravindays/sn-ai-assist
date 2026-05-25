const { getCredentials } = require('@servicenow/sdk-cli/dist/auth/index.js');

async function main() {
    try {
        const creds = await getCredentials('pdi2ng');
        
        let headers = {
            'Accept': 'application/json'
        };
        
        if (creds.type === 'oauth') {
            headers['Authorization'] = `Bearer ${creds.access_token}`;
        } else {
            const auth = Buffer.from(`${creds.username}:${creds.password}`).toString('base64');
            headers['Authorization'] = `Basic ${auth}`;
        }
        
        // Query elements for section bf1d96e3c0a801640190725e63f8ac80
        const url = `${creds.instanceUrl}/api/now/table/sys_ui_element?sysparm_query=sys_ui_section=bf1d96e3c0a801640190725e63f8ac80&sysparm_order_by=position`;
        const res = await fetch(url, { headers });
        if (res.ok) {
            const json = await res.json();
            console.log('--- SECTION 0 ELEMENTS ---');
            for (const el of json.result) {
                console.log(`Position: ${el.position}, Element: ${el.element}, Type: ${el.type || 'field'}`);
            }
        } else {
            console.error('Error:', res.status, await res.text());
        }

    } catch (e) {
        console.error(e);
    }
}

main();
