import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['d6c1276783b443106e79c296feaad3d3'],
    description: 'Allow delete for records in x_680668_snow_as_0_prompt, for users with role x_680668_snow_as_0.admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'delete',
    roles: ['x_680668_snow_as_0.admin'],
    table: 'x_680668_snow_as_0_prompt',
})
