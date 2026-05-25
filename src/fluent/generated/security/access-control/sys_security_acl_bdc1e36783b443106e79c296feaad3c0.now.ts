import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['bdc1e36783b443106e79c296feaad3c0'],
    description: 'Allow read for records in x_680668_snow_as_0_prompt, for users with role x_680668_snow_as_0.admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'read',
    roles: ['x_680668_snow_as_0.admin'],
    table: 'x_680668_snow_as_0_prompt',
})
