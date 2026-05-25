import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['31c1e36783b443106e79c296feaad369'],
    description: 'Allow read for records in x_680668_snow_as_0_prompt, for users with role itil.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'read',
    roles: ['itil'],
    table: 'x_680668_snow_as_0_prompt',
})
