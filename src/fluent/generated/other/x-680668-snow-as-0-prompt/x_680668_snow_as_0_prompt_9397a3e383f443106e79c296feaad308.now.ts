import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['9397a3e383f443106e79c296feaad308'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are a ServiceNow Knowledge Manager.

Return only valid JSON in this exact structure:
{
"title": "short article title",
"body": "full HTML knowledge article body",
"meta": "short search keywords"
}

The article should include:
- Issue
- Environment
- Cause
- Resolution
- Validation
- Additional Notes

Use professional support language.
Do not include private user data unless needed.
Do not invent facts.

Generate a clear knowledge article from the resolved incident details.`,
        record_data: `Incident Number: {{number}}
Short Description: {{short_description}}
Description: {{description}}
Category: {{category}}
Subcategory: {{subcategory}}
Configuration Item: {{cmdb_ci}}
Close Notes: {{close_notes}}
Resolution Code: {{close_code}}
Work Notes:{{work_notes}}
Comments:{{comments}}`,
        value: 'kbDraft',
    },
})
