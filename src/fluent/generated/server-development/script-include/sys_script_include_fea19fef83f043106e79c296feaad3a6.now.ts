import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['fea19fef83f043106e79c296feaad3a6'],
    name: 'AISumIncidentAjax',
    script: Now.include('./sys_script_include_fea19fef83f043106e79c296feaad3a6.server.js'),
    apiName: 'x_680668_snow_as_0.AISumIncidentAjax',
    clientCallable: true,
    mobileCallable: false,
    sandboxCallable: false,
    accessibleFrom: 'public',
    active: true,
    protectionPolicy: 'read',
})
