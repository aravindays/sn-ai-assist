import { Table, StringColumn } from '@servicenow/sdk/core'

export const incident = Table({
    actions: ['read', 'update', 'create'],
    allowClientScripts: true,
    allowNewFields: true,
    allowUiActions: true,
    allowWebServiceAccess: true,
    attributes: {
        'all_tables.query_hints': true,
        email_client: true,
        hasWorkflow: true,
        live_feed: true,
        query_hints: true,
    },
    audit: true,
    extends: 'task',
    label: 'Incident',
    name: 'incident' as any,
    schema: {
        x_680668_snow_as_0_u_ai_summary: StringColumn({
            label: 'AI summary',
            maxLength: 10000,
        }),
    },
    textIndex: true,
    licensingConfig: {
        ownerCondition: 'caller_id=javascript:gs.getUserID()^NQcaller_idISEMPTY^opened_by=javascript:gs.getUserID()^EQ',
    },
})
