import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['8fa01f6f83f043106e79c296feaad304'],
    localOrExisting: 'Existing',
    type: 'client_callable_script_include',
    operation: 'execute',
    roles: ['itil'],
    name: 'AISumIncidentSummarizerNew',
})
