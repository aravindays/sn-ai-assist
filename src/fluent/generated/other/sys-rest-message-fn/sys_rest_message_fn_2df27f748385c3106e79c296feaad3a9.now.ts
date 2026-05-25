import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['2df27f748385c3106e79c296feaad3a9'],
    table: 'sys_rest_message_fn',
    data: {
        authentication_type: 'inherit_from_parent',
        content: `{
    "q": "wireless authentication timeout on macbook",
    "hybrid": {
      "semanticRatio": 0.7,
      "embedder": "default"
    },
    "attributesToRetrieve": ["number"],
    "showRankingScore": true,
    "limit": 2                      
  }`,
        function_name: 'searchIncident',
        http_method: 'post',
        lock: false,
        qualified_name: 'MeileSearach [ searchIncident ]',
        rest_endpoint: 'http://34.132.96.106:7700/indexes/resolved_incidents/search',
        rest_message: '54b173f08385c3106e79c296feaad379',
        use_basic_auth: false,
        use_mutual_auth: false,
    },
})
