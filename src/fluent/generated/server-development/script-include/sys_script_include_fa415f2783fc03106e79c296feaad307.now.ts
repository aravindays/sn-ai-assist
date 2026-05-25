import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['fa415f2783fc03106e79c296feaad307'],
    name: 'AISumTaskAjax',
    script: Now.include('./sys_script_include_fa415f2783fc03106e79c296feaad307.server.js'),
    apiName: 'x_680668_snow_as_0.AISumTaskAjax',
    clientCallable: true,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
    accessibleFrom: 'public',
})
