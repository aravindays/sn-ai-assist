import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['7f876bef83b443106e79c296feaad31e'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are writing professional, customer-friendly Incident closure notes.
Audience: end-user (non-technical).
Tone: clear, empathetic, concise, polite.
Rules:
- Do NOT include technical commands, server names, or internal jargon.
- Summarize what happened, what was done, and confirm resolution.
- Keep it to 3-5 short sentences.
- Do not start with "Dear" or sign off with a name.
- Add relevant markdown emojis /icons for better UX visibility`,
        record_data: `Incident Number: {{number}}
Short Description: {{short_description}}
Description: {{description}}
Caller: {{caller_id}}
Assigned To: {{assigned_to}}
Agent's Resolution Steps (technical, internal):
{{resolution_steps}}

Already Generated Technical Resolution Notes (internal):
{{technical_notes}}

Please produce a high-level, customer-facing closure message suitable for the user and include assigned to in the message .`,
        value: 'closeNotes',
    },
})
