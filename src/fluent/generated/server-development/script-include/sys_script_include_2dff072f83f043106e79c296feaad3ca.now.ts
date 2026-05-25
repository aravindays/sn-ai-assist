import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['2dff072f83f043106e79c296feaad3ca'],
    name: 'AISumLlmClient',
    script: Now.include('./sys_script_include_2dff072f83f043106e79c296feaad3ca.server.js'),
    description:
        'Dynamic multi-LLM client that routes requests to configured LLMs based on x_680668_snow_as_0_prompt table configuration',
    apiName: 'x_680668_snow_as_0.AISumLlmClient',
    clientCallable: false,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
})
