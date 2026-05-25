import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['fb40f445838dc3106e79c296feaad3f3'],
    table: 'sys_script_fix',
    data: {
        before: false,
        name: 'send resolved incidents to meilisearch',
        record_for_rollback: true,
        script: `(function() {
    try {
        // 1. Initialize the REST Message configuration
        // Form: new sn_ws.RESTMessageV2('REST_Message_Name', 'HTTP_Method_Function');
        var r = new sn_ws.RESTMessageV2('MeileSearach', 'loadResolvedinc');
        
        // Ensure headers are strictly configured for JSON payloads
        r.setRequestHeader('Content-Type', 'application/json');
        r.setRequestHeader('Accept', 'application/json');

        // 2. Query Incident records
        // Adjust the encoded query string below if you only want to extract 'Closed' or 'Resolved' items
        var incGR = new GlideRecord('incident');
        incGR.addEncodedQuery('active=false^ORincident_state=6^ORincident_state=7'); // Targets Resolved/Closed states
        incGR.setLimit(50); // Safety limit for your proof of concept testing batch
        incGR.query();

        var documentsArray = [];

        // 3. Loop through incident records and construct data blocks
        while (incGR.next()) {
            var doc = {
                // Meilisearch requires a unique identifier to serve as the document Primary Key.
                // sys_id is lowercase alphanumeric with underscores, which matches Meilisearch primary key constraints perfectly.
                "id": incGR.getUniqueValue(), 
                "number": incGR.getValue('number'),
                "short_description": incGR.getValue('short_description'),
                "description": incGR.getValue('description'),
                "x_680668_snow_as_0_u_ai_summary": incGR.getValue('x_680668_snow_as_0_u_ai_summary'),
                "close_notes": incGR.getValue('close_notes'),
                "cause": incGR.getValue('cause'),
                // For referenced fields like Configuration Item, extracting the clean text name is much better for search relevancy than a raw SysID string.
                "cmdb_ci": incGR.getDisplayValue('cmdb_ci') 
            };
            
            documentsArray.push(doc);
        }

        // Check if we actually found records to push
        if (documentsArray.length === 0) {
            gs.info(">>> MEILISEARCH SYNC: No incident records found matching your filter scope criteria.");
            return;
        }

        // 4. Convert your document array into a flat JSON payload string
        var payloadString = JSON.stringify(documentsArray);
        r.setRequestBody(payloadString);

        // 5. Fire the REST callout to your GCP engine
        gs.info(">>> MEILISEARCH SYNC: Sending batch payload containing " + documentsArray.length + " documents...");
        var response = r.execute();
        var responseBody = response.getBody();
        var httpStatus = response.getStatusCode();

        // 6. Log results directly on your screen panel
        gs.info(">>> MEILISEARCH SYNC: HTTP Status Code: " + httpStatus);
        gs.info(">>> MEILISEARCH SYNC: Engine Queue Server Response: " + responseBody);

    } catch (ex) {
        var message = ex.getMessage();
        gs.error(">>> MEILISEARCH SYNC CRITICAL EXCEPTION: " + message);
    }
})();`,
        unloadable: false,
    },
})
