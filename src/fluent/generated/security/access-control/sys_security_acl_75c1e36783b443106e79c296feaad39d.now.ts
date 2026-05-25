import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['75c1e36783b443106e79c296feaad39d'],
    description: 'Allow read for records in x_680668_snow_as_0_prompt, for users with role x_680668_snow_as_0.user.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'read',
    roles: ['x_680668_snow_as_0.user'],
    table: 'x_680668_snow_as_0_prompt',
})
