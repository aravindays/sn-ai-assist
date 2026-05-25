import { Table, StringColumn } from '@servicenow/sdk/core'

export const x_680668_snow_as_0_prompt = Table({
    allowWebServiceAccess: true,
    attributes: {
        enforce_dot_walk_cross_scope_access: true,
        update_synch: true,
    },
    extends: 'dl_matcher',
    label: 'prompt',
    name: 'x_680668_snow_as_0_prompt',
    schema: {
        llm: StringColumn({
            label: [
                {
                    label: 'llm',
                },
            ],
        }),
        payload: StringColumn({
            attributes: {
                json_view: true,
            },
            label: [
                {
                    label: 'payload',
                },
            ],
            maxLength: 5000,
        }),
        key: StringColumn({
            label: [
                {
                    label: 'key',
                },
            ],
        }),
        prompt: StringColumn({
            label: [
                {
                    label: 'prompt',
                },
            ],
            maxLength: 5000,
        }),
        value: StringColumn({
            label: [
                {
                    label: 'value',
                },
            ],
        }),
        record_data: StringColumn({
            label: [
                {
                    label: 'Record data',
                },
            ],
            maxLength: 5000,
        }),
    },
})
