const username = 'admin';
const password = 'h@i03756B';
const instanceUrl = 'https://dev375394.service-now.com';
const sysId = 'ee6122af833003106e79c296feaad306';
const scopeName = 'x_680668_snow_as_0';
const appName = 'SNow Assist';
const version = '1.1.0';

const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');

async function run() {
    console.log(`Checking if sys_app record exists on instance: ${instanceUrl}...`);
    
    // Check if sys_app exists
    let response = await fetch(`${instanceUrl}/api/now/table/sys_app/${sysId}`, {
        headers: {
            'Authorization': authHeader,
            'Accept': 'application/json'
        }
    });

    if (response.status === 200) {
        const data = await response.json();
        console.log(`Application record already exists on the instance! Name: ${data.result.name}, Scope: ${data.result.scope}`);
        return;
    } else if (response.status === 404) {
        console.log(`Application record not found. Creating it...`);
    } else {
        console.error(`Unexpected status code checking record: ${response.status}`);
        const text = await response.text();
        console.error(text);
        process.exit(1);
    }

    // Create the sys_app record
    const payload = {
        sys_id: sysId,
        name: appName,
        scope: scopeName,
        source: scopeName,
        version: version,
        active: 'true',
        js_level: 'es12'
    };

    console.log(`Sending POST request to create sys_app with payload:`, payload);
    response = await fetch(`${instanceUrl}/api/now/table/sys_app`, {
        method: 'POST',
        headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (response.ok) {
        const data = await response.json();
        console.log(`Successfully created sys_app record! Sys ID: ${data.result.sys_id}, Name: ${data.result.name}, Scope: ${data.result.scope}`);
    } else {
        console.error(`Failed to create sys_app record. Status: ${response.status}`);
        const text = await response.text();
        console.error(text);
        process.exit(1);
    }
}

run().catch(err => {
    console.error('Error running script:', err);
    process.exit(1);
});
