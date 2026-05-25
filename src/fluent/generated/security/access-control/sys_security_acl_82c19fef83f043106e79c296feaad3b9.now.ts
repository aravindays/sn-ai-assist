import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['82c19fef83f043106e79c296feaad3b9'],
    localOrExisting: 'Existing',
    type: 'client_callable_script_include',
    operation: 'execute',
    roles: ['itil'],
    name: 'AISumIncidentAjax',
})
