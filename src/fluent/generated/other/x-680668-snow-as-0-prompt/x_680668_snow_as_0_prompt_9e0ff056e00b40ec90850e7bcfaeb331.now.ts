import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['9e0ff056e00b40ec90850e7bcfaeb331'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '100',
        payload:
            '{"endpoint":"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent","method":"POST","auth_header_name":"x-goog-api-key","auth_header_value":"{{api_key}}","content_type":"application/json","body":{"system_instruction":{"parts":[{"text":"{{system_prompt}}"}]},"contents":[{"parts":[{"text":"{{message}}"}]}],"generationConfig":{"temperature":0.7,"maxOutputTokens":8192,"thinkingConfig":{"thinkingBudget":0}}},"response_path":"candidates[0].content.parts[0].text"}',
        value: 'gemini',
    },
})
