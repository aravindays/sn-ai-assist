import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['d6715bef83f043106e79c296feaad3a3'],
    name: 'AISumTaskSummarizer',
    script: Now.include('./sys_script_include_d6715bef83f043106e79c296feaad3a3.server.js'),
    apiName: 'x_680668_snow_as_0.AISumTaskSummarizer',
    clientCallable: false,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
})
