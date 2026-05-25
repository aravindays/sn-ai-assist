import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['5d0c70cc830507106e79c296feaad3fb'],
    table: 'one_api_service_plan_feature',
    data: {
        active: 'true',
        applicability_script: `(function(featureInput, previousFeatureOutputs) {  
	/* customize condition logic here, return true or false */  
	return true;
  })(featureInput, previousFeatureOutputs);`,
        applicability_type: 'script',
        delay_output_processing: 'false',
        error_policy: 'continue_service_plan_execution',
        feature: 'd90c70cc830507106e79c296feaad3e8',
        return_request: 'false',
        service_plan: '150c70cc830507106e79c296feaad3ed',
        timeout_policy: 'continue_service_plan_execution',
        timeout_sec: '240',
    },
})
