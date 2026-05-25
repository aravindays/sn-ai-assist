import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['06c1276783b443106e79c296feaad369'],
    description: 'Allow write for records in x_680668_snow_as_0_prompt, for users with role x_680668_snow_as_0.admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'write',
    roles: ['x_680668_snow_as_0.admin'],
    table: 'x_680668_snow_as_0_prompt',
})
