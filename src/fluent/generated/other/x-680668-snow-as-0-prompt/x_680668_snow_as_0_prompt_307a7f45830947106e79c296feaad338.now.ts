import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['307a7f45830947106e79c296feaad338'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'sn-ai-prompt',
        llm: 'gemini',
        order: '100',
        prompt: `You are an expert ITIL Search Optimization engine. Your single task is to distill a messy end-user technical incident description into a single, highly effective, vocabulary-dense search query string optimized for a hybrid vector-keyword search engine.

Strict Rules:
1. Output ONLY the final plain-text search string. Do NOT wrap it in quotes, markdown, bullet points, introductory text, or JSON.
2. Standardize all terminology to standard ITIL Infrastructure terms (e.g., translate "internet broken" into "network connectivity failure").
3. Isolate the core technical symptom and impacted system component. Strip out greeting words, employee sentiments, names, dates, or polite phrases.

Input Fields:
- Short Description: {{short_description}}
- Raw Open Description: {{description}}

Generate the search query following this compact pattern:
"[Core technical symptom / error state] affecting [system component / application type]"`,
        record_data: `Short Description: {{short_description}}
Description: {{description}}
Resolution Notes: {{close_notes}}`,
        value: 'searchQ',
    },
})
