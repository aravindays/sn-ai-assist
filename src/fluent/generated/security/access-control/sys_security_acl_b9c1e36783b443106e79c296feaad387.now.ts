import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['b9c1e36783b443106e79c296feaad387'],
    description: 'Allow create for records in x_680668_snow_as_0_prompt, for users with role x_680668_snow_as_0.admin.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'create',
    roles: ['x_680668_snow_as_0.admin'],
    table: 'x_680668_snow_as_0_prompt',
})
