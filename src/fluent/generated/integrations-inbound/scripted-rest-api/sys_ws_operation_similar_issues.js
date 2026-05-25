(function(request, response) {
    try {
        var requestBody = request.body.data;
        var incidentSysId = requestBody.incident_sys_id;
        if (!incidentSysId) {
            response.setError(new sn_ws_err.BadRequestError("Missing incident_sys_id in request body."));
            return;
        }

        var summarizer = new x_680668_snow_as_0.AISumIncidentSummarizer();
        var result = summarizer.findSimilarIssues(incidentSysId);

        response.setContentType('application/json');
        response.setStatus(200);

        var writer = response.getStreamWriter();
        writer.writeString(JSON.stringify(result));
    } catch (e) {
        gs.error("Error in scripted REST API similar_issues: " + e.message + "\n" + e.stack);
        response.setError(new sn_ws_err.InternalError("Internal server error: " + e.message));
    }
})(request, response);
