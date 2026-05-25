import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['14015baf83f043106e79c296feaad334'],
    name: 'AISumIncidentSummarizer',
    script: Now.include('./sys_script_include_14015baf83f043106e79c296feaad334.server.js'),
    apiName: 'x_680668_snow_as_0.AISumIncidentSummarizer',
    clientCallable: true,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
})
