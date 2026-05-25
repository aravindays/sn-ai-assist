import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['e8c5bb9c7aa74ba98995717dc636829d'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '900',
        payload:
            '{"endpoint":"https://your-custom-llm-endpoint.com/v1/chat/completions","method":"POST","auth_header_name":"Authorization","auth_header_value":"Bearer {{api_key}}","content_type":"application/json","extra_headers":{},"body":{"model":"your-model-name","messages":[{"role":"system","content":"{{system_prompt}}"},{"role":"user","content":"{{message}}"}],"temperature":0.7,"max_tokens":4096},"response_path":"choices[0].message.content"}',
        value: 'custom',
    },
})
