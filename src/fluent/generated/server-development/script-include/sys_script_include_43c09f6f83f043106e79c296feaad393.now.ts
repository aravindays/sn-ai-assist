import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['43c09f6f83f043106e79c296feaad393'],
    name: 'AISumTemplateRenderer',
    script: Now.include('./sys_script_include_43c09f6f83f043106e79c296feaad393.server.js'),
    apiName: 'x_680668_snow_as_0.AISumTemplateRenderer',
    clientCallable: false,
    mobileCallable: false,
    sandboxCallable: false,
    active: true,
    protectionPolicy: 'read',
})
