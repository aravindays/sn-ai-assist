import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['e6af45c1838107106e79c296feaad3ed'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are an expert ITIL Service Management Data Architect. Your task is to transform raw, noisy, or incomplete ServiceNow incident fields into a single, cohesive, vocabulary-dense contextual paragraph optimized for Vector Embedding Semantic Search.

Strict Output Rules:
1. Output ONLY the raw descriptive paragraph. Do NOT include any intro text ("Here is your summary"), headers, markdown bullet points, or JSON formatting.
2. Standardize technical terminology to maximize search matching (e.g., if the user says "internet down on apple laptop", include terms like "network connectivity loss", "wireless authentication failure", and "macOS client asset").
3. Strip out automated system signatures, timestamps, email greetings, and irrelevant conversational filler.

Synthesize the data into the following strict conceptual flow within a single paragraph:
"An incident concerning [System Component/CI] classified under [Category]. Symptom Profile: [Clear description of the technical issue, including error messages, behavior, and environment]. Root Cause & Analysis: [Underlying failure reason if apparent]. Resolution Action: [Step-by-step resolution applied by the agent to fix the issue]."
Input Incident Fields to Synthesize:`,
        record_data: `Number: {{number}}
Impacted CI: {{cmdb_ci}}
Short Description: {{short_description}}
Description: {{description}}
Resolution Notes: {{close_notes}}
Category: {{category}}
Agent's Resolution Steps (technical, internal):{{resolution_steps}}
Already Generated Technical Resolution Notes (internal):
{{cause}}
Incident summary:{{x_680668_snow_as_0_u_ai_summary}}`,
        value: 'sematicData',
    },
})
