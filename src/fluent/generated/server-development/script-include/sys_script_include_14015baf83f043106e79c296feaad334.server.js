var AISumIncidentSummarizer = Class.create();
AISumIncidentSummarizer.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    initialize: function() {
        this.renderer = new AISumTemplateRenderer();
        this.llm = new AISumLlmClient();
        this.MAX_RESOLUTION_STEPS_CHARS = 4000;
        this.MAX_TECHNICAL_NOTES_CHARS = 6000;
        this.MAX_SLA_DETAILS_CHARS = 3000;
    },

    summarizeIncidentBySysId: function(incidentSysId) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            throw new Error('Incident not found');
        }

        if (!gs.hasRole('itil')) {
            throw new Error('Not authorized');
        }

        var cfg = this._getActiveConfig('summary');

        var extraContext = {
            sla_details: this._getSlaDetails(incidentSysId),
            assigned_to: this._getAssignedToName(inc)
        };

        var renderedTemplate = this._renderTemplate(cfg, inc, extraContext);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);
	
        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    generateResNotes: function(incidentSysId, resolutionSteps) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            throw new Error('Incident not found');
        }

        if (!gs.hasRole('itil')) {
            throw new Error('Not authorized');
        }

        resolutionSteps = this._sanitize(resolutionSteps, this.MAX_RESOLUTION_STEPS_CHARS);
        if (!resolutionSteps) {
            throw new Error('Resolution steps are required to generate AI resolution notes.');
        }

        var cfg = this._getActiveConfig('resNotes');

        var extraContext = {
            resolution_steps: resolutionSteps,
            sla_details: this._getSlaDetails(incidentSysId),
            assigned_to: this._getAssignedToName(inc)
        };

        var renderedTemplate = this._renderTemplate(cfg, inc, extraContext);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);

        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    generateCloseNotes: function(incidentSysId, resolutionSteps, technicalNotes) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            throw new Error('Incident not found');
        }

        if (!gs.hasRole('itil')) {
            throw new Error('Not authorized');
        }

        resolutionSteps = this._sanitize(resolutionSteps, this.MAX_RESOLUTION_STEPS_CHARS);
        technicalNotes = this._sanitize(technicalNotes, this.MAX_TECHNICAL_NOTES_CHARS);

        if (!resolutionSteps && !technicalNotes) {
            throw new Error('Resolution steps or technical notes are required to generate close notes.');
        }

        var cfg = this._getActiveConfig('closeNotes');

        var extraContext = {
            resolution_steps: resolutionSteps,
            technical_notes: technicalNotes,
            assigned_to: this._getAssignedToName(inc)
        };

        var renderedTemplate = this._renderTemplate(cfg, inc, extraContext);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);

        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    generateKbDraft: function(incidentSysId) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            throw new Error('Incident not found');
        }

        if (!gs.hasRole('itil')) {
            throw new Error('Not authorized');
        }

        if (String(inc.getValue('state') || '') !== '6') {
            throw new Error('Knowledge can be generated only for Resolved incidents.');
        }

        var cfg = this._getActiveConfig('kbDraft');

        var extraContext = {
            assigned_to: this._getAssignedToName(inc)
        };

        var renderedTemplate = this._renderTemplate(cfg, inc, extraContext);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);

        var parsed = this._parseKbResponse(result.summary);

        return JSON.stringify({
            short_description: parsed.short_description,
            article_body: parsed.article_body,
            usage: result.usage
        });
    },

    _getAssignedToName: function(incGr) {
        try {
            if (!incGr) {
                return '';
            }

            var assignedTo = incGr.getDisplayValue('assigned_to');
            if (assignedTo && String(assignedTo).length > 0) {
                return String(assignedTo);
            }

            var assignedToSysId = incGr.getValue('assigned_to');
            if (!assignedToSysId) {
                return '';
            }

            var userGr = new GlideRecord('sys_user');
            if (userGr.get(assignedToSysId)) {
                var name = this._trimString(userGr.getValue('name') || '');
                if (name) return name;

                var firstName = String(userGr.getValue('first_name') || '');
                var lastName = String(userGr.getValue('last_name') || '');
                var full = this._trimString(firstName + ' ' + lastName);
                if (full) return full;

                return String(userGr.getValue('user_name') || '');
            }

            return '';
        } catch (e) {
            gs.warn('[AISum] Failed to resolve assigned_to: ' + e.message);
            return '';
        }
    },

    _getSlaDetails: function(incidentSysId) {
        try {
            if (!incidentSysId) {
                return '';
            }

            var lines = [];
            var slaGr = new GlideRecord('task_sla');
            slaGr.addQuery('task', incidentSysId);
            slaGr.orderByDesc('sys_created_on');
            slaGr.setLimit(5);
            slaGr.query();

            while (slaGr.next()) {
                var slaName = this._trimString(slaGr.getDisplayValue('sla') || '');
                var target = this._trimString(slaGr.getDisplayValue('sla.target') || slaGr.getDisplayValue('target') || '');
                var duration = this._trimString(slaGr.getDisplayValue('duration') || '');
                var businessTimeLeft = this._trimString(slaGr.getDisplayValue('business_time_left') || '');
                var hasBreached = String(slaGr.getValue('has_breached') || '');
                var stage = this._trimString(slaGr.getDisplayValue('stage') || '');
                var percentage = this._trimString(slaGr.getDisplayValue('percentage') || '');

                var hasBreachedLabel = (hasBreached === 'true' || hasBreached === '1') ? 'Yes' : 'No';

                var parts = [];
                if (slaName) parts.push('SLA: ' + slaName);
                if (target) parts.push('Target: ' + target);
                if (stage) parts.push('Stage: ' + stage);
                if (duration) parts.push('Duration: ' + duration);
                if (businessTimeLeft) parts.push('Business Time Left: ' + businessTimeLeft);
                if (percentage) parts.push('Progress: ' + percentage);
                parts.push('Breached: ' + hasBreachedLabel);

                lines.push('- ' + parts.join(' | '));
            }

            if (lines.length === 0) {
                return 'No SLA records found for this incident.';
            }

            var result = lines.join('\n');
            if (result.length > this.MAX_SLA_DETAILS_CHARS) {
                result = result.substring(0, this.MAX_SLA_DETAILS_CHARS) + '\n[TRUNCATED]';
            }

            return result;
        } catch (e) {
            gs.warn('[AISum] Failed to retrieve SLA details: ' + e.message);
            return '';
        }
    },

    _sanitize: function(value, maxChars) {
        value = this._trimString(value);
        if (!value) {
            return '';
        }
        if (value.length > maxChars) {
            value = value.substring(0, maxChars);
        }
        return value;
    },

    _trimString: function(value) {
        value = String(value || '');
        var start = 0;
        var end = value.length;
        while (start < end && this._isWhitespace(value.charAt(start))) start++;
        while (end > start && this._isWhitespace(value.charAt(end - 1))) end--;
        return value.substring(start, end);
    },

    _isWhitespace: function(ch) {
        return ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t' || ch === '\f';
    },

    _getActiveConfig: function(pValue) {
        var gr = new GlideRecord('x_680668_snow_as_0_prompt');
        gr.addQuery('key', 'sn-ai-prompt');
        gr.addQuery('value', pValue);
		gr.addQuery('active','true');
        gr.query();

        if (!gr.next()) {
            throw new Error('No active config found for value: ' + pValue);
        }

        return {
            prompt: String(gr.getValue('prompt') || ''),
            template: String(gr.getValue('record_data') || ''),
            llmType: String(gr.getValue('llm') || '')
        };
    },

    _renderTemplate: function(cfg, incGr, extraContext) {
        var renderedTemplate = this.renderer.renderFromIncident(incGr, cfg.template, extraContext);
        renderedTemplate = this._trimString(renderedTemplate);
        renderedTemplate = this._decodeHtmlEntities(renderedTemplate);
        return renderedTemplate;
    },

    _enforceSizeLimit: function(message) {
        var maxChars = 12000;
        message = String(message || '');
        if (message.length <= maxChars) return message;
        return message.substring(0, maxChars) + '\n\n[TRUNCATED]';
    },

    _decodeHtmlEntities: function(value) {
        if (value === null || value === undefined) {
            return '';
        }

        var str = String(value);
        if (str.indexOf('&') === -1) {
            return str;
        }

        str = str.replace(/&#x([0-9a-fA-F]+);/g, function(match, hex) {
            try { return String.fromCharCode(parseInt(hex, 16)); } catch (e) { return match; }
        });

        str = str.replace(/&#(\d+);/g, function(match, dec) {
            try { return String.fromCharCode(parseInt(dec, 10)); } catch (e) { return match; }
        });

        var named = {
            '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>',
            '&nbsp;': ' ', '&copy;': '(c)', '&reg;': '(R)',
            '&hellip;': '...', '&mdash;': '-', '&ndash;': '-',
            '&lsquo;': "'", '&rsquo;': "'", '&ldquo;': '"', '&rdquo;': '"'
        };

        for (var key in named) {
            if (named.hasOwnProperty(key)) {
                str = str.split(key).join(named[key]);
            }
        }

        str = str.split('&amp;').join('&');
        return str;
    },

    _parseKbResponse: function(rawText) {
        rawText = String(rawText || '');
        rawText = this._decodeHtmlEntities(rawText);

        rawText = rawText.replace(/^\s*```(?:json)?\s*/i, '');
        rawText = rawText.replace(/\s*```\s*$/i, '');

        var shortDesc = '';
        var articleBody = '';

        var attemptParse = function(text) {
            try {
                var obj = JSON.parse(text);
                if (obj && typeof obj === 'object') return obj;
            } catch (e) { return null; }
            return null;
        };

        var parsed = attemptParse(rawText);

        if (!parsed) {
            var startIdx = rawText.indexOf('{');
            var endIdx = rawText.lastIndexOf('}');
            if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
                parsed = attemptParse(rawText.substring(startIdx, endIdx + 1));
            }
        }

        if (parsed) {
            shortDesc = String(parsed.short_description || parsed.title || '');
            articleBody = String(parsed.article_body || parsed.body || '');
        } else {
            shortDesc = 'Knowledge Article Draft';
            articleBody = '<p>' + this._escapeHtml(rawText) + '</p>';
        }

        if (!shortDesc) shortDesc = 'Knowledge Article Draft';
        if (!articleBody) articleBody = '<p></p>';

        return {
            short_description: shortDesc,
            article_body: articleBody
        };
    },

    _escapeHtml: function(text) {
        text = String(text || '');
        var out = '';
        for (var i = 0; i < text.length; i++) {
            var ch = text.charAt(i);
            if (ch === '<') out += '&lt;';
            else if (ch === '>') out += '&gt;';
            else if (ch === '&') out += '&amp;';
            else if (ch === '"') out += '&quot;';
            else out += ch;
        }
        return out;
    },

    enrichAndIndexIncident: function(incidentSysId) {
        try {
            var inc = new GlideRecord('incident');
            if (!inc.get(incidentSysId)) {
                gs.error('[AISumIncidentSummarizer] Incident not found for enrichment: ' + incidentSysId);
                return;
            }

            var cfg = this._getActiveConfig('sematicData');

            var extraContext = {
                resolution_steps: inc.getValue('close_notes') || ''
            };
            var renderedTemplate = this._renderTemplate(cfg, inc, extraContext);
            renderedTemplate = this._enforceSizeLimit(renderedTemplate);

            var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);
            var enrichedText = result.summary;

            if (!enrichedText) {
                gs.error('[AISumIncidentSummarizer] Failed to generate enriched semantic text for incident: ' + inc.getValue('number'));
                return;
            }

            inc.setValue('x_680668_snow_as_0_ai_semantic_search', enrichedText);
            inc.setWorkflow(false);
            inc.update();

            var doc = {
                "id": inc.getUniqueValue(),
                "ai_enriched_context": enrichedText
            };

            var r = new sn_ws.RESTMessageV2('MeileSearach', 'loadResolvedinc');
            r.setRequestHeader('Content-Type', 'application/json');
            r.setRequestHeader('Accept', 'application/json');
            r.setRequestBody(JSON.stringify([doc]));

            var response = r.execute();
            var httpStatus = parseInt(response.getStatusCode(), 10);
            var responseBody = response.getBody();

            if (httpStatus < 200 || httpStatus >= 300) {
                gs.error('[AISumIncidentSummarizer] Meilisearch index failed for incident ' + inc.getValue('number') + '. HTTP status: ' + httpStatus + ', body: ' + responseBody);
            }
        } catch (e) {
            gs.error('[AISumIncidentSummarizer] Exception in enrichAndIndexIncident: ' + e.message + '\n' + e.stack);
        }
    },

    findSimilarIssues: function(incidentSysId) {
        try {
            var inc = new GlideRecord('incident');
            if (!inc.get(incidentSysId)) {
                return {
                    status: 'error',
                    message: 'Incident not found'
                };
            }

            var searchCfg = this._getActiveConfig('searchQ');
            var searchTemplate = this._renderTemplate(searchCfg, inc, {});
            searchTemplate = this._enforceSizeLimit(searchTemplate);
gs.info("AVY : "+searchTemplate);
            var searchLlmResult = this.llm.summarize(searchTemplate, searchCfg.llmType, searchCfg.prompt);
            var optimizedQuery = searchLlmResult.summary;
            if (optimizedQuery) {
                optimizedQuery = String(optimizedQuery).trim().replace(/^"|"$/g, '');
            } else {
                optimizedQuery = inc.getValue('short_description') || '';
            }
gs.info("AVY : "+optimizedQuery);
            var r = new sn_ws.RESTMessageV2('MeileSearach', 'searchIncident');
            r.setRequestHeader('Content-Type', 'application/json');
            r.setRequestHeader('Accept', 'application/json');

            var searchBody = {
                "q": optimizedQuery,
                "hybrid": {
                    "semanticRatio": 0.7,
                    "embedder": "default"
                },
                "attributesToRetrieve": ["number","id"],
                "showRankingScore": true,
                "limit": 2
            };
            r.setRequestBody(JSON.stringify(searchBody));

            var response = r.execute();
            var httpStatus = parseInt(response.getStatusCode(), 10);
            var responseBody = response.getBody();
gs.info("AVY : "+JSON.stringify(responseBody));
            if (httpStatus < 200 || httpStatus >= 300) {
                return {
                    status: 'error',
                    message: 'Meilisearch search failed with HTTP status: ' + httpStatus
                };
            }

            var resultObj = JSON.parse(responseBody);
            var hits = resultObj.hits || [];

            var topHit = null;
            for (var i = 0; i < hits.length; i++) {
                var hit = hits[i];
                var score = hit._rankingScore;
                if (score !== undefined) {
                    topHit = hit;
                    break;
                }
            }

            if (!topHit) {
                return {
                    status: 'no_match',
                    message: 'No similar resolved incidents found.',
                    query: optimizedQuery
                };
            }

            var histInc = new GlideRecord('incident');
            if (!histInc.get(topHit.id)) {
                return {
                    status: 'error',
                    message: 'Matched incident record not found in database: ' + topHit.id
                };
            }

            var recCfg = this._getActiveConfig('similerTask');
            
            var extraContext = {
                ai_semantic_search: histInc.getValue('x_680668_snow_as_0_ai_semantic_search') || ''
            };

            var recTemplate = this._renderTemplate(recCfg, histInc, extraContext);
            recTemplate = this._enforceSizeLimit(recTemplate);

            var renderedSystemPrompt = this.renderer.renderFromIncident(histInc, recCfg.prompt, extraContext);

            var recLlmResult = this.llm.summarize(recTemplate, recCfg.llmType, renderedSystemPrompt);
            
            var incNumber = histInc.getValue('number');
            var incUrl = '/incident.do?sys_id=' + histInc.getUniqueValue();
            
            var finalSummary = 'Similar Incident: [' + incNumber + '](' + incUrl + ')\n\n';
            if (topHit._rankingScore <= 0.80) {
                finalSummary += '**⚠️ Low Confidence Match (' + Math.round(topHit._rankingScore * 100) + '%)** - The recommended steps below may not perfectly align with the issue.\n\n';
            }
            finalSummary += recLlmResult.summary;

            return {
                status: 'success',
                query: optimizedQuery,
                confidence: topHit._rankingScore,
                matched_incident: {
                    sys_id: histInc.getUniqueValue(),
                    number: incNumber,
                    short_description: histInc.getValue('short_description'),
                    close_notes: histInc.getValue('close_notes')
                },
                recommendations: finalSummary
            };

        } catch (e) {
            gs.error('[AISumIncidentSummarizer] Exception in findSimilarIssues: ' + e.message + '\n' + e.stack);
            return {
                status: 'error',
                message: 'Exception in finding similar issues: ' + e.message
            };
        }
    },

    type: 'AISumIncidentSummarizer'
});
