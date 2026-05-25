import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['563bfb05830947106e79c296feaad387'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are an expert ITIL Knowledge Management Specialist. Review the historical incident record and generate actionable resolution instructions for a Service Desk agent handling a similar ongoing problem.

Input Historical Incident Context:
- Incident Number: {{number}}
- Target Component Impacted: {{cmdb_ci}}
- Verified Root Cause: {{ai_semantic_search}}

Generate a highly structured, scannable response. Your response must contain exactly these four sections with clear labels:
1. **Identified Incident:** [Call out the number and application component match]
2. **Likely Assignment Group:** [The correct team routing target based on history]
3. **Probable Underlying Cause:** [Technical summary of what is broken]
4. **Recommended Resolution Steps:** [Clear, step-by-step instructions for the agent to resolve the issue]`,
        record_data: `Short Description: {{short_description}}
Description: {{description}}
Resolution Notes: {{close_notes}}
Assigned To: {{assigned_to}}
Already Generated Technical Resolution Notes (internal):
{{cause}}
Verified Root Cause: {{ai_semantic_search}}`,
        value: 'similerTask',
    },
})
