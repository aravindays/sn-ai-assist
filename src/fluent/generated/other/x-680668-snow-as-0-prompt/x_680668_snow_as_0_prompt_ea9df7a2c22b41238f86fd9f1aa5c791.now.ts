import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['ea9df7a2c22b41238f86fd9f1aa5c791'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '200',
        payload:
            '{"endpoint":"https://api.openai.com/v1/chat/completions","method":"POST","auth_header_name":"Authorization","auth_header_value":"Bearer {{api_key}}","content_type":"application/json","body":{"model":"gpt-4o","messages":[{"role":"system","content":"{{system_prompt}}"},{"role":"user","content":"{{message}}"}],"temperature":0.7,"max_tokens":8192},"response_path":"choices[0].message.content"}',
        value: 'openai',
    },
})
