import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['3dc1e36783b443106e79c296feaad392'],
    description: 'Allow create for records in x_680668_snow_as_0_prompt, for users with role admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'create',
    roles: ['admin'],
    table: 'x_680668_snow_as_0_prompt',
})
