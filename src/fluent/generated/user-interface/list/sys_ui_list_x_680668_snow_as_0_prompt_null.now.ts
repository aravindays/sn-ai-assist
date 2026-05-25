import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'x_680668_snow_as_0_prompt',
    view: default_view,
    columns: ['active', 'order'],
})
