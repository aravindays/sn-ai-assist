import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['38711bef83f043106e79c296feaad3fa'],
    localOrExisting: 'Existing',
    type: 'client_callable_script_include',
    operation: 'execute',
    roles: ['itil'],
    name: 'AISumTaskAjax',
})
