var AISumLlmClient = Class.create();
AISumLlmClient.prototype = {
    LOG_PREFIX: '[AISumLlmClient] ',

    initialize: function() {},

    /**
     * Sends a message to the configured LLM and returns the response.
     * @param {string} message - The user message / rendered template to send
     * @param {string} llmType - LLM identifier (e.g., 'gemini', 'openai', 'claude', 'kimi', 'qwen', 'custom')
     * @param {string} [systemPrompt] - Optional system instructions
     * @returns {{ http_status: number, raw: object, summary: string, usage: object|null }}
     */
    summarize: function(message, llmType, systemPrompt) {
        // --- Input validation ---
        if (!message || !message.toString().trim()) {
            gs.error(this.LOG_PREFIX + 'Message parameter is empty or missing');
            throw new Error(this.LOG_PREFIX + 'Message parameter is empty or missing');
        }
        if (!llmType || !llmType.toString().trim()) {
            gs.error(this.LOG_PREFIX + 'llmType parameter is empty or missing');
            throw new Error(this.LOG_PREFIX + 'llmType parameter is empty or missing');
        }

        llmType = llmType.toString().trim();
        message = message.toString();
        systemPrompt = systemPrompt ? systemPrompt.toString() : '';

        // --- Step 1: Look up LLM config from prompt table ---
        var config = this._loadLlmConfig(llmType);
        if (!config) {
            var configErr = 'No LLM configuration found for type: ' + llmType;
            gs.error(this.LOG_PREFIX + configErr);
            throw new Error(this.LOG_PREFIX + configErr);
        }

        // --- Step 2: Validate required config fields ---
        if (!config.endpoint) {
            gs.error(this.LOG_PREFIX + 'Config missing "endpoint" for llmType: ' + llmType);
            throw new Error(this.LOG_PREFIX + 'Config missing "endpoint" for llmType: ' + llmType);
        }
        if (!config.body) {
            gs.error(this.LOG_PREFIX + 'Config missing "body" template for llmType: ' + llmType);
            throw new Error(this.LOG_PREFIX + 'Config missing "body" template for llmType: ' + llmType);
        }
        if (!config.response_path) {
            gs.error(this.LOG_PREFIX + 'Config missing "response_path" for llmType: ' + llmType);
            throw new Error(this.LOG_PREFIX + 'Config missing "response_path" for llmType: ' + llmType);
        }

        // --- Step 3: Get API key from system property ---
        var apiKeyProp = 'x_680668_snow_as_0.llm.' + llmType + '.api_key';
        var apiKey = gs.getProperty(apiKeyProp, '');
        if (!apiKey) {
            gs.error(this.LOG_PREFIX + 'API key not found in system property: ' + apiKeyProp);
            throw new Error(this.LOG_PREFIX + 'API key not found. Set property: ' + apiKeyProp);
        }

        // --- Step 4: Build the request body with placeholder replacement ---
        var bodyStr = (typeof config.body === 'object') ? JSON.stringify(config.body) : config.body.toString();
        bodyStr = this._replacePlaceholders(bodyStr, message, systemPrompt, apiKey);
        // --- Step 5: Build auth header value with placeholder replacement ---
        var authHeaderValue = config.auth_header_value || '';
        authHeaderValue = authHeaderValue.replace(/\{\{api_key\}\}/g, apiKey);

        // --- Step 6: Execute HTTP request ---
        var timeoutMs = parseInt(gs.getProperty('x_680668_snow_as_0.llm.http_timeout_ms', '60000'), 10);
        var method = (config.method || 'POST').toUpperCase();
        var contentType = config.content_type || 'application/json';

        var rm;
        var response;
        var status;
        var responseBody;

        try {
            rm = new sn_ws.RESTMessageV2();
            rm.setEndpoint(config.endpoint);
            rm.setHttpMethod(method);
            rm.setRequestHeader('Content-Type', contentType);
            rm.setHttpTimeout(timeoutMs);

            // Set auth header if configured
            if (config.auth_header_name && authHeaderValue) {
                rm.setRequestHeader(config.auth_header_name, authHeaderValue);
            }

            // Set extra headers if provided
            if (config.extra_headers && typeof config.extra_headers === 'object') {
                var headerKeys = Object.keys(config.extra_headers);
                for (var h = 0; h < headerKeys.length; h++) {
                    var hKey = headerKeys[h];
                    var hVal = config.extra_headers[hKey];
                    // Replace api_key placeholder in extra headers too
                    if (typeof hVal === 'string') {
                        hVal = hVal.replace(/\{\{api_key\}\}/g, apiKey);
                    }
                    rm.setRequestHeader(hKey, hVal);
                }
            }

            // Set body for methods that support it
            if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
                rm.setRequestBody(bodyStr);
            }

            response = rm.execute();
            status = parseInt(response.getStatusCode(), 10);
            responseBody = response.getBody();
			
        } catch (e) {
            var httpErr = 'HTTP request failed for llmType "' + llmType + '": ' + e.message;
            gs.error(this.LOG_PREFIX + httpErr);
            throw new Error(this.LOG_PREFIX + httpErr);
        }

        // --- Step 7: Handle non-2xx responses ---
        if (status < 200 || status >= 300) {
            var statusErr = 'LLM API returned HTTP ' + status + ' for llmType "' + llmType + '". Body: ' + (responseBody || '(empty)');
            gs.error(this.LOG_PREFIX + statusErr);
            return {
                http_status: status,
                raw: responseBody,
                summary: '',
                usage: null
            };
        }

        // --- Step 8: Parse response JSON ---
        var parsed;
        try {
            parsed = JSON.parse(responseBody);
			//gs.info(this.LOG_PREFIX +"AVY " + JSON.stringify(parsed));
        } catch (e) {
            var parseErr = 'LLM API returned non-JSON response for llmType "' + llmType + '": ' + (responseBody || '(empty)');
            gs.error(this.LOG_PREFIX + parseErr);
            throw new Error(this.LOG_PREFIX + parseErr);
        }

        // --- Step 9: Extract summary using response_path ---
        var summary = this._extractByPath(parsed, config.response_path);

        if (summary === undefined || summary === null) {
            gs.error(this.LOG_PREFIX + 'Could not extract response at path "' + config.response_path + '" for llmType "' + llmType + '"');
            summary = '';
        }

        // --- Step 10: Extract usage info (best-effort, varies by provider) ---
        var usage = parsed.usage || parsed.usageMetadata || null;

        return {
            http_status: status,
            raw: parsed,
            summary: summary.toString(),
            usage: usage
        };
    },

    /**
     * Loads LLM configuration from x_680668_snow_as_0_prompt table.
     * Looks for record where key='llm' and value=<llmType>.
     * Returns parsed payload object or null.
     * @param {string} llmType
     * @returns {object|null}
     */
    _loadLlmConfig: function(llmType) {
        var gr = new GlideRecord('x_680668_snow_as_0_prompt');
        gr.addQuery('key', 'llm');
        gr.addQuery('value', llmType);
		gr.addQuery('active', 'true');
        gr.setLimit(1);
        gr.query();

        if (!gr.next()) {
            return null;
        }

        var payloadStr = gr.getValue('payload');
        if (!payloadStr) {
            gs.error(this.LOG_PREFIX + 'Prompt table record for llmType "' + llmType + '" has empty payload');
            return null;
        }

        try {
            return JSON.parse(payloadStr);
        } catch (e) {
            gs.error(this.LOG_PREFIX + 'Failed to parse payload JSON for llmType "' + llmType + '": ' + e.message);
            return null;
        }
    },

    /**
     * Replaces {{message}}, {{system_prompt}}, and {{api_key}} placeholders
     * in the body template string. Properly escapes values for JSON embedding.
     * @param {string} template - The JSON body template as a string
     * @param {string} message
     * @param {string} systemPrompt
     * @param {string} apiKey
     * @returns {string}
     */
    _replacePlaceholders: function(template, message, systemPrompt, apiKey) {
        var escapedMessage = this._escapeForJson(message);
        var escapedSystemPrompt = this._escapeForJson(systemPrompt);
        var escapedApiKey = this._escapeForJson(apiKey);

        var result = template;
        result = result.replace(/\{\{message\}\}/g, escapedMessage);
        result = result.replace(/\{\{system_prompt\}\}/g, escapedSystemPrompt);
        result = result.replace(/\{\{api_key\}\}/g, escapedApiKey);

        return result;
    },

    /**
     * Escapes a string value for safe embedding within a JSON string literal.
     * Handles backslashes, double quotes, newlines, carriage returns, tabs,
     * and other control characters.
     * @param {string} str
     * @returns {string}
     */
    _escapeForJson: function(str) {
        if (!str) return '';
        return str
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r')
            .replace(/\t/g, '\\t')
            .replace(/\f/g, '\\f')
            .replace(/[\b]/g, '\\b');
    },

    /**
     * Extracts a value from a nested object using a dot-notation path
     * that supports array indices.
     * Examples:
     *   "choices[0].message.content"
     *   "candidates[0].content.parts[0].text"
     *   "content[0].text"
     *   "result.output"
     * @param {object} obj - The parsed JSON response
     * @param {string} path - Dot-notation path with optional array indices
     * @returns {*} The extracted value or undefined
     */
    _extractByPath: function(obj, path) {
        if (!obj || !path) return undefined;

        // Tokenize the path: split on dots, then handle array indices
        // e.g., "choices[0].message.content" => ["choices", "0", "message", "content"]
        var tokens = [];
        var parts = path.split('.');
        for (var i = 0; i < parts.length; i++) {
            var part = parts[i];
            // Check for array index pattern like "choices[0]" or "parts[2]"
            var bracketMatch = part.match(/^([^\[]*)\[(\d+)\]$/);
            if (bracketMatch) {
                if (bracketMatch[1]) {
                    tokens.push(bracketMatch[1]); // property name
                }
                tokens.push(parseInt(bracketMatch[2], 10)); // array index
            } else {
                tokens.push(part);
            }
        }

        var current = obj;
        for (var t = 0; t < tokens.length; t++) {
            if (current === null || current === undefined) {
                return undefined;
            }
            current = current[tokens[t]];
        }
        return current;
    },

    type: 'AISumLlmClient'
};
