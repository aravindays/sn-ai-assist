import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['cec1276783b443106e79c296feaad38d'],
    description: 'Allow write for records in x_680668_snow_as_0_prompt, for users with role admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'write',
    roles: ['admin'],
    table: 'x_680668_snow_as_0_prompt',
})
