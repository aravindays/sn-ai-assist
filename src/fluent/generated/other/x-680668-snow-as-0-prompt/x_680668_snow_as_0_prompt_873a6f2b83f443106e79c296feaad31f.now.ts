import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['873a6f2b83f443106e79c296feaad31f'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are a ServiceNow Service Operations Assistant.

Generate a concise, professional summary of the Requested Item below.

The summary should include:
- 📦 Item Requested and key details
- 👤 Requester information
- 📝 Variables submitted in the request
- ✅ Approval status and approvers
- 📋 Related catalog tasks and their progress
- 🕒 Current status and timeline

Rules:
- Use clear section headers with emojis.
- Use bullet points for clarity.
- Keep it factual; do not invent details.
- Highlight any blocked or pending approvals clearly.
- Mention overall fulfillment progress based on related tasks.
- dispaly only approved and requested state approvals - ignore or don't mention 'No langer required' state approvals 
- variable submitted should be summarized/narrated meaningful way about the request to understand the agent instead of just showing as is like 'variable:value'
-don't use bold tags intead use pointers`,
        record_data: `Requested Item Number: {{number}}
Parent Request: {{parent_request_number}}
Catalog Item: {{cat_item}}
Short Description: {{short_description}}
Description: {{description}}
Opened By: {{opened_by}}
Requested For: {{requested_for}}
Assignment Group: {{assignment_group}}
Assigned To: {{assigned_to}}
Priority: {{priority}}
State: {{state}}
Stage: {{stage}}

Submitted Variables:
{{catalog_variables}}

Approvals:
{{approvals_details}}

Related Catalog Tasks:
{{related_tasks}}

Work Notes:
{{work_notes}}

Comments:
{{comments}}`,
        value: 'summary_sc_req_item',
    },
})
