import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['6470d36f83f043106e79c296feaad370'],
    name: 'AISumIncidentSummarizerNew',
    script: Now.include('./sys_script_include_6470d36f83f043106e79c296feaad370.server.js'),
    apiName: 'x_680668_snow_as_0.AISumIncidentSummarizerNew',
    clientCallable: true,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
})
