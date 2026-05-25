import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['40169e87fa99455c9e25b6fc2e963584'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '300',
        payload:
            '{"endpoint":"https://api.anthropic.com/v1/messages","method":"POST","auth_header_name":"x-api-key","auth_header_value":"{{api_key}}","content_type":"application/json","extra_headers":{"anthropic-version":"2023-06-01"},"body":{"model":"claude-sonnet-4-20250514","max_tokens":8192,"system":"{{system_prompt}}","messages":[{"role":"user","content":"{{message}}"}]},"response_path":"content[0].text"}',
        value: 'claude',
    },
})
