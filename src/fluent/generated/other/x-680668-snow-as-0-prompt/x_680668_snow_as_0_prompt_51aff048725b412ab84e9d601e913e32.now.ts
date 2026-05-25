import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['51aff048725b412ab84e9d601e913e32'],
    table: 'x_680668_snow_as_0_prompt',
    data: {
        active: 'true',
        key: 'llm',
        order: '500',
        payload:
            '{"endpoint":"https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions","method":"POST","auth_header_name":"Authorization","auth_header_value":"Bearer {{api_key}}","content_type":"application/json","body":{"model":"qwen-plus","messages":[{"role":"system","content":"{{system_prompt}}"},{"role":"user","content":"{{message}}"}],"temperature":0.7,"max_tokens":8192},"response_path":"choices[0].message.content"}',
        value: 'qwen',
    },
})
