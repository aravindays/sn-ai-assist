import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['09f1fbf08385c3106e79c296feaad382'],
    table: 'sys_rest_message_fn',
    data: {
        authentication_type: 'inherit_from_parent',
        content: `[
  {
    "id": "46f6ede0a9fe198100e10154c34a0c2a",
    "number": "INC0000030",
    "ai_enriched_context": "Servicenow access issue due to admin access ristrictions."
  }
]`,
        function_name: 'loadResolvedinc',
        http_method: 'post',
        lock: false,
        qualified_name: 'MeileSearach [ loadResolvedinc ]',
        rest_endpoint: 'http://34.132.96.106:7700/indexes/resolved_incidents/documents',
        rest_message: '54b173f08385c3106e79c296feaad379',
        use_basic_auth: false,
        use_mutual_auth: false,
    },
})
