import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['16c1276783b443106e79c296feaad3df'],
    description: 'Allow delete for records in x_680668_snow_as_0_prompt, for users with role admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'delete',
    roles: ['admin'],
    table: 'x_680668_snow_as_0_prompt',
})
