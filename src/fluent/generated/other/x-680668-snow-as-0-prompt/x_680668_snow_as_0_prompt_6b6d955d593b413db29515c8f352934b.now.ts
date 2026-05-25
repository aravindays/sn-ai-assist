import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['6b6d955d593b413db29515c8f352934b'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '400',
        payload:
            '{"endpoint":"https://api.moonshot.cn/v1/chat/completions","method":"POST","auth_header_name":"Authorization","auth_header_value":"Bearer {{api_key}}","content_type":"application/json","body":{"model":"moonshot-v1-8k","messages":[{"role":"system","content":"{{system_prompt}}"},{"role":"user","content":"{{message}}"}],"temperature":0.7,"max_tokens":8192},"response_path":"choices[0].message.content"}',
        value: 'kimi',
    },
})
