import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['20af45c1838107106e79c296feaad351'],
    name: 'AI semantic search enrichment',
    table: 'incident',
    active: true,
    when: 'async',
    order: 100,
    action: ['update'],
    filterCondition: 'incident_state=6^x_680668_snow_as_0_ai_semantic_searchISEMPTY',
    script: `(function executeRule(current, previous) {
        var summarizer = new x_680668_snow_as_0.AISumIncidentSummarizer();
        summarizer.enrichAndIndexIncident(current.getUniqueValue());
    })(current, previous);`
})
