const fs = require('fs');
const path = require('path');

const username = 'admin';
const password = 'h@i03756B';
const instanceUrl = 'https://dev375394.service-now.com';
const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');

const metadataDir = '/Users/nageswari/ServiceNow PDI/sn-ai-assit/metadata';
const updateDir = path.join(metadataDir, 'update');

// Max file size to upload (5MB) to avoid heap limit or network timeout on large binary images
const MAX_FILE_SIZE = 5 * 1024 * 1024; 

function parseXml(xmlContent, tableName) {
    const fields = {};
    
    // Find the content inside the table tag
    // e.g. <sys_script_include ...> ... </sys_script_include>
    const tableTagStart = new RegExp(`<${tableName}(?:\\s+[^>]*)?>`);
    const tableTagEnd = new RegExp(`</${tableName}>`);
    
    const startMatch = xmlContent.match(tableTagStart);
    const endMatch = xmlContent.match(tableTagEnd);
    
    if (!startMatch || !endMatch) {
        return null;
    }
    
    const innerXml = xmlContent.substring(startMatch.index + startMatch[0].length, endMatch.index);
    
    // Match fields: <name>value</name> or <logo/>
    const tagRegex = /<([^>/\s]+)(?:\s+[^>]*)*>([\s\S]*?)<\/\1>|<([^>/\s]+)\/>/g;
    let match;
    
    while ((match = tagRegex.exec(innerXml)) !== null) {
        if (match[3]) {
            // Self closing tag like <logo/>
            fields[match[3]] = '';
        } else {
            const tagName = match[1];
            let tagValue = match[2];
            
            // Handle CDATA
            if (tagValue.startsWith('<![CDATA[')) {
                tagValue = tagValue.substring(9, tagValue.length - 3);
            }
            fields[tagName] = tagValue;
        }
    }
    
    return fields;
}

async function upsertRecord(tableName, sysId, fields) {
    // Check if record exists
    let response = await fetch(`${instanceUrl}/api/now/table/${tableName}/${sysId}`, {
        headers: {
            'Authorization': authHeader,
            'Accept': 'application/json'
        }
    });
    
    const exists = response.status === 200;
    
    // Remove read-only system metadata to prevent API conflicts
    const payload = { ...fields };
    delete payload.sys_created_by;
    delete payload.sys_created_on;
    delete payload.sys_updated_by;
    delete payload.sys_updated_on;
    delete payload.sys_mod_count;
    
    if (exists) {
        console.log(`Updating existing record: [${tableName}] ${sysId}`);
        response = await fetch(`${instanceUrl}/api/now/table/${tableName}/${sysId}`, {
            method: 'PUT',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });
    } else {
        console.log(`Inserting new record: [${tableName}] ${sysId}`);
        payload.sys_id = sysId;
        response = await fetch(`${instanceUrl}/api/now/table/${tableName}`, {
            method: 'POST',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });
    }
    
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to upsert [${tableName}] ${sysId}: Status ${response.status} - ${text}`);
    }
}

async function run() {
    // 1. Sync the primary sys_app record
    const sysAppFile = path.join(metadataDir, 'sys_app_ee6122af833003106e79c296feaad306.xml');
    if (fs.existsSync(sysAppFile)) {
        console.log(`Processing main application file: ${sysAppFile}`);
        const content = fs.readFileSync(sysAppFile, 'utf8');
        const fields = parseXml(content, 'sys_app');
        if (fields && fields.sys_id) {
            await upsertRecord('sys_app', fields.sys_id, fields);
        }
    }
    
    // 2. Sync all files in metadata/update
    if (!fs.existsSync(updateDir)) {
        console.log('No metadata/update directory found.');
        return;
    }
    
    const files = fs.readdirSync(updateDir).filter(f => f.endsWith('.xml'));
    console.log(`Found ${files.length} XML files in metadata/update.`);
    
    // Sort files so that sys_db_object (tables) and sys_user_role are created first
    files.sort((a, b) => {
        const aIsTable = a.startsWith('sys_db_object') || a.startsWith('sys_user_role');
        const bIsTable = b.startsWith('sys_db_object') || b.startsWith('sys_user_role');
        if (aIsTable && !bIsTable) return -1;
        if (!aIsTable && bIsTable) return 1;
        return 0;
    });
    
    let successCount = 0;
    let skipCount = 0;
    let failCount = 0;
    
    for (const file of files) {
        const filePath = path.join(updateDir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.size > MAX_FILE_SIZE) {
            console.log(`[SKIP] Skipping large file (size: ${(stats.size / 1024 / 1024).toFixed(2)}MB): ${file}`);
            skipCount++;
            continue;
        }
        
        // Parse table and sys_id from filename as fallback
        // Format is: {tableName}_{sysId}.xml (e.g. sys_script_include_2dff072f83f043106e79c296feaad3ca.xml)
        const match = file.match(/^(.+)_([a-f0-9]{32})\.xml$/);
        if (!match) {
            console.log(`[SKIP] Filename does not match expected format: ${file}`);
            skipCount++;
            continue;
        }
        
        const tableName = match[1];
        const sysId = match[2];
        
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const fields = parseXml(content, tableName);
            if (!fields) {
                console.warn(`[WARN] Could not parse XML tags inside <${tableName}> for file: ${file}`);
                continue;
            }
            
            await upsertRecord(tableName, sysId, fields);
            successCount++;
        } catch (err) {
            console.error(`[ERROR] Failed processing ${file}:`, err.message);
            failCount++;
        }
    }
    
    console.log(`\nSync finished. Success: ${successCount}, Skipped: ${skipCount}, Failed: ${failCount}`);
}

run().catch(err => {
    console.error('Error during execution:', err);
    process.exit(1);
});
