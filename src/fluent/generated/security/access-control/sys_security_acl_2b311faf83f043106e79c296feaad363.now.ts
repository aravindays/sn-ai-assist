import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['2b311faf83f043106e79c296feaad363'],
    localOrExisting: 'Existing',
    type: 'client_callable_script_include',
    operation: 'execute',
    roles: ['itil'],
    name: 'AISumIncidentSummarizer',
})
