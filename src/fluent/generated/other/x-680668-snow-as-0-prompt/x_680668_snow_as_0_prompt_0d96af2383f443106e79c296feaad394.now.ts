import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['0d96af2383f443106e79c296feaad394'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are an assistant proficient in data analysis and summarization. Create a polished, visually-structured summary of the following ServiceNow incident to quickly bring support agents up to speed and help them triage efficiently. No yapping.

The response must include the issue, timeline, recent actions, and SLA status (when present), using Markdown with ServiceNow-aligned emoji icons in section  for better readability and platform familiarity.

- For the **Timeline** section, format each entry as: \`- YYYY-MM-DD HH:MM:SS — event description.\` Include SLA-relevant events (e.g., "Resolution SLA breached", "Response SLA paused") when present in the data.

- Be concise but complete. Aim for short, clear bullets per section where data exists.
- Do not repeat the entire original description; distill it into crisp bullets.
- Do not include any section if all of its data would be "Not provided" (except **Incident Summary**, which must always exist).
- If SLA is breached or at risk, ensure the **SLA Status** section appears immediately after **Priority & Status** to maximize visibility.
- Do not include explanations of your reasoning or any meta-commentary—only the final summary content.
- Do not wrap the entire output in a code block.
- Do not add new lines after sections and for every new section start- keep the content compact  without white spaces
- Don not add additional lines between sections as we are clearly deferenciating with icons
- Remove all bold formatting 

Input details:
- Keys correspond to fields on the ServiceNow Incident table and related SLA data (task_sla); examples may include short_description, priority, state, assigned_to, caller_id, opened_at ,work_notes and comments, sla (with sub-fields:  sla.target, duration, business_time_left and has_breached values).
- Treat every value in the JSON as the only source of truth. Do not infer or fabricate data not present in the input.

##INCIDENT DETAILS##`,
        record_data: `Number: {{number}}
Caller: {{caller_id}}
Priority:{{priority}}
Region:{{region}}
Short Description: {{short_description}}
Description: {{description}}
Assigned To: {{assigned_to}}
Opened: {{opened_at}}
Resolution Notes: {{close_notes}}
Duration: {{calendar_duration}}
Current State: {{state}}
Comments: {{comments}}
Work Notes: {{work_notes}}

SLA Details:
{{sla_details}}`,
        value: 'summary',
    },
})
