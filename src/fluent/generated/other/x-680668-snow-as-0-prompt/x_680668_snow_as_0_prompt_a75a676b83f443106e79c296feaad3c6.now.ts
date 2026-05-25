import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['a75a676b83f443106e79c296feaad3c6'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are a ServiceNow Service Operations Assistant.

Generate a concise, professional summary of the Catalog Task below.

The summary should include:
- 📋 Task purpose and instructions
- 📦 Parent Requested Item context (item, requester, variables)
- ✅ Approval status of the parent request
- 🔗 Other related tasks under the same request and their progress
- 👨‍💻 Assignment details for this task
- 🕒 Current status and recent activity

Rules:
- Use clear section headers with emojis.
- Use bullet points for clarity.
- Reference parent RITM context to give a complete picture.
- The current task is marked with [CURRENT] in the Related Tasks list.
- Keep it factual; do not invent details.
- Highlight blocked approvals or pending sibling tasks if relevant.`,
        record_data: `Catalog Task Number: {{number}}
Short Description: {{short_description}}
Description: {{description}}
Assignment Group: {{assignment_group}}
Assigned To: {{assigned_to}}
Priority: {{priority}}
State: {{state}}

Parent Requested Item:
- Number: {{parent_ritm_number}}
- Catalog Item: {{parent_ritm_cat_item}}
- Short Description: {{parent_ritm_short_description}}
- Description: {{parent_ritm_description}}

Submitted Variables (from parent RITM):
{{catalog_variables}}

Approvals (from parent RITM):
{{approvals_details}}

Related Catalog Tasks (under the same RITM):
{{related_tasks}}

Work Notes:
{{work_notes}}

Comments:
{{comments}}`,
        value: 'summary_sc_task',
    },
})
