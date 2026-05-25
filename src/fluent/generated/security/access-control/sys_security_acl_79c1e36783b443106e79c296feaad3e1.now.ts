import { Acl } from '@servicenow/sdk/core'

Acl({
    $id: Now.ID['79c1e36783b443106e79c296feaad3e1'],
    description: 'Allow write for records in x_680668_snow_as_0_prompt, for users with role itil.',
    localOrExisting: 'Existing',
    type: 'record',
    operation: 'write',
    roles: ['itil'],
    table: 'x_680668_snow_as_0_prompt',
})
