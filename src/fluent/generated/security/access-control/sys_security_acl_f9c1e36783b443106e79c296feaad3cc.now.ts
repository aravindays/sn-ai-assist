import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['f9c1e36783b443106e79c296feaad3cc'],
    description: 'Allow read for records in x_680668_snow_as_0_prompt, for users with role admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'read',
    roles: ['admin'],
    table: 'x_680668_snow_as_0_prompt',
})
