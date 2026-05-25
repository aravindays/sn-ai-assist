import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['67f863778378c3106e79c296feaad331'],
    type: 'onChange',
    table: 'incident',
    isolateScript: true,
    script: Now.include('./sys_script_client_67f863778378c3106e79c296feaad331.client.js'),
    name: 'AI resolution farmatter',
    uiType: 'all',
    field: 'state',
})
