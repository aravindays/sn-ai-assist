var AISumIncidentAjax = Class.create();
AISumIncidentAjax.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    summarize: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');

        var incidentGR = new GlideRecord('incident');
        if (!incidentGR.get(incidentSysId)) {
            return this._safeJsonResponse({
                status: 'error',
                message: 'Incident not found'
            });
        }

        try {
            var util = new AISumIncidentSummarizer();
            var response = util.summarizeIncidentBySysId(incidentSysId);
            var responseObj = JSON.parse(response);

            var summary = responseObj.summary || '';

            incidentGR.x_680668_snow_as_0_u_ai_summary = summary;
            incidentGR.update();

            return this._safeJsonResponse({
                status: 'success',
                summary_b64: this._encodeBase64(summary)
            });
        } catch (ex) {
            return this._safeJsonResponse({
                status: 'error',
                message: String(ex.message || ex)
            });
        }
    },

    resNotes: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');
        var resolutionSteps = this.getParameter('sysparm_resolution_steps');

        var incidentGR = new GlideRecord('incident');
        if (!incidentGR.get(incidentSysId)) {
            return this._safeJsonResponse({
                status: 'error',
                message: 'Incident not found'
            });
        }

        try {
            var util = new AISumIncidentSummarizer();
            var response = util.generateResNotes(incidentSysId, resolutionSteps);
            var responseObj = JSON.parse(response);

            var summary = responseObj.summary || '';

            incidentGR.cause = summary;
            incidentGR.update();

            return this._safeJsonResponse({
                status: 'success',
                summary_b64: this._encodeBase64(summary)
            });
        } catch (ex) {
            return this._safeJsonResponse({
                status: 'error',
                message: String(ex.message || ex)
            });
        }
    },

    closeNotes: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');
        var resolutionSteps = this.getParameter('sysparm_resolution_steps');
        var technicalNotes = this.getParameter('sysparm_technical_notes');

        var incidentGR = new GlideRecord('incident');
        if (!incidentGR.get(incidentSysId)) {
            return this._safeJsonResponse({
                status: 'error',
                message: 'Incident not found'
            });
        }

        try {
            var util = new AISumIncidentSummarizer();
            var response = util.generateCloseNotes(incidentSysId, resolutionSteps, technicalNotes);
            var responseObj = JSON.parse(response);

            var summary = responseObj.summary || '';

            return this._safeJsonResponse({
                status: 'success',
                summary_b64: this._encodeBase64(summary)
            });
        } catch (ex) {
            return this._safeJsonResponse({
                status: 'error',
                message: String(ex.message || ex)
            });
        }
    },

    generateAndCreateKb: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');

        if (!gs.hasRole('itil')) {
            return JSON.stringify({ status: 'error', message: 'Not authorized' });
        }

        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            return JSON.stringify({ status: 'error', message: 'Incident not found' });
        }

        if (String(inc.getValue('state') || '') !== '6') {
            return JSON.stringify({ status: 'error', message: 'Knowledge can be generated only for Resolved incidents.' });
        }

        // Step 1: Check for exact match via source field
        var existing = new GlideRecord('kb_knowledge');
        existing.addQuery('source', incidentSysId);
        existing.setLimit(1);
        existing.query();

        if (existing.next()) {
            var existingBody = String(existing.getValue('text') || '');
            return JSON.stringify({
                status: 'exists',
                kb_sys_id: existing.getUniqueValue(),
                kb_number: existing.getValue('number'),
                short_description: existing.getValue('short_description') || '',
                article_body_preview: existingBody.substring(0, 500),
                message: 'A Knowledge Article already exists for this Incident.'
            });
        }

        // Step 2: Check for potential duplicates by keyword similarity
        var incShortDesc = String(inc.getValue('short_description') || '');
        var duplicates = this._findPotentialDuplicates(incShortDesc);

        if (duplicates.length > 0) {
            return JSON.stringify({
                status: 'duplicates_found',
                duplicates: duplicates,
                message: 'Potential duplicate articles found. Review before creating a new one.'
            });
        }

        // Step 3: No duplicates found - generate new KB article
        return this._createKbArticle(inc, incidentSysId);
    },

    forceCreateKb: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');

        if (!gs.hasRole('itil')) {
            return JSON.stringify({ status: 'error', message: 'Not authorized' });
        }

        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId)) {
            return JSON.stringify({ status: 'error', message: 'Incident not found' });
        }

        if (String(inc.getValue('state') || '') !== '6') {
            return JSON.stringify({ status: 'error', message: 'Knowledge can be generated only for Resolved incidents.' });
        }

        return this._createKbArticle(inc, incidentSysId);
    },

    _createKbArticle: function(inc, incidentSysId) {
        var shortDesc = '';
        var articleBody = '';
        try {
            var util = new AISumIncidentSummarizer();
            var draftResp = util.generateKbDraft(incidentSysId);
            var draftObj = JSON.parse(draftResp);
            shortDesc = String(draftObj.short_description || '').replace(/^\s+|\s+$/g, '');
            articleBody = String(draftObj.article_body || '');
        } catch (ex) {
            gs.error('[JET-KB] generateKbDraft failed: ' + ex.message);
            return JSON.stringify({
                status: 'error',
                message: 'AI generation failed: ' + String(ex.message || ex)
            });
        }

        if (!shortDesc) {
            shortDesc = 'Knowledge Article from Incident ' + (inc.getValue('number') || '');
        }
        if (!articleBody) {
            articleBody = '<p></p>';
        }

        try {
            var kb = new GlideRecord('kb_knowledge');
            kb.initialize();
            kb.short_description = shortDesc;
            kb.text = articleBody;
            kb.workflow_state = 'draft';
            kb.article_type = 'text';
            kb.source = incidentSysId;
            kb.author = gs.getUserID();

            var kbSysId = kb.insert();

            if (!kbSysId) {
                gs.error('[JET-KB] kb_knowledge.insert() returned null.');
                return JSON.stringify({
                    status: 'error',
                    message: 'Failed to create Knowledge Article.'
                });
            }

            try {
                var incUpdate = new GlideRecord('incident');
                if (incUpdate.get(incidentSysId)) {
                    incUpdate.work_notes = 'Knowledge Article created from this Incident: [code]<a href="kb_knowledge.do?sys_id=' + kbSysId + '" target="_blank">' + shortDesc + '</a>[/code]';
                    incUpdate.update();
                }
            } catch (e) {
                gs.warn('[JET-KB] Failed to add work note: ' + e.message);
            }

            return JSON.stringify({
                status: 'success',
                kb_sys_id: kbSysId,
                kb_number: kb.getValue('number'),
                short_description: shortDesc,
                article_body_preview: articleBody.substring(0, 500)
            });
        } catch (ex) {
            gs.error('[JET-KB] KB creation failed: ' + ex.message);
            return JSON.stringify({
                status: 'error',
                message: 'Failed to create Knowledge Article: ' + String(ex.message || ex)
            });
        }
    },

    _findPotentialDuplicates: function(shortDescription) {
        var duplicates = [];
        if (!shortDescription) {
            return duplicates;
        }

        var stopWords = ['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
            'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'dare',
            'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as',
            'into', 'through', 'during', 'before', 'after', 'above', 'below',
            'between', 'out', 'off', 'over', 'under', 'again', 'further',
            'then', 'once', 'and', 'but', 'or', 'nor', 'not', 'so', 'yet',
            'both', 'either', 'neither', 'each', 'every', 'all', 'any',
            'few', 'more', 'most', 'other', 'some', 'such', 'no', 'only',
            'own', 'same', 'than', 'too', 'very', 'just', 'because',
            'this', 'that', 'these', 'those', 'it', 'its', 'when', 'how',
            'what', 'which', 'who', 'whom', 'where', 'why', 'if', 'about'];

        var words = shortDescription.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
        var keywords = [];
        for (var i = 0; i < words.length; i++) {
            var word = words[i];
            if (word.length >= 3 && stopWords.indexOf(word) === -1) {
                keywords.push(word);
            }
        }

        if (keywords.length < 2) {
            return duplicates;
        }

        if (keywords.length > 5) {
            keywords = keywords.slice(0, 5);
        }

        var kbGR = new GlideRecord('kb_knowledge');
        for (var k = 0; k < keywords.length; k++) {
            kbGR.addQuery('short_description', 'CONTAINS', keywords[k]);
        }
        kbGR.addActiveQuery();
        kbGR.setLimit(5);
        kbGR.orderByDesc('sys_created_on');
        kbGR.query();

        while (kbGR.next()) {
            var bodyText = String(kbGR.getValue('text') || '');
            duplicates.push({
                kb_sys_id: kbGR.getUniqueValue(),
                kb_number: kbGR.getValue('number') || '',
                short_description: kbGR.getValue('short_description') || '',
                workflow_state: kbGR.getValue('workflow_state') || '',
                article_body_preview: bodyText.substring(0, 500)
            });
        }

        return duplicates;
    },

    publishKb: function() {
        return JSON.stringify({ status: 'error', message: 'Method not used.' });
    },

    _encodeBase64: function(text) {
        try {
            if (text === null || text === undefined) {
                return '';
            }
            var str = String(text);
            return this._utf8ToBase64(str);
        } catch (e) {
            gs.warn('[AISum] Base64 encode failed: ' + e.message);
            return '';
        }
    },

    _utf8ToBase64: function(str) {
        var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        var bytes = [];
        for (var i = 0; i < str.length; i++) {
            var code = str.charCodeAt(i);
            if (code < 0x80) {
                bytes.push(code);
            } else if (code < 0x800) {
                bytes.push(0xC0 | (code >> 6));
                bytes.push(0x80 | (code & 0x3F));
            } else if (code >= 0xD800 && code <= 0xDBFF) {
                var hi = code;
                var lo = str.charCodeAt(++i);
                var cp = ((hi - 0xD800) * 0x400) + (lo - 0xDC00) + 0x10000;
                bytes.push(0xF0 | (cp >> 18));
                bytes.push(0x80 | ((cp >> 12) & 0x3F));
                bytes.push(0x80 | ((cp >> 6) & 0x3F));
                bytes.push(0x80 | (cp & 0x3F));
            } else {
                bytes.push(0xE0 | (code >> 12));
                bytes.push(0x80 | ((code >> 6) & 0x3F));
                bytes.push(0x80 | (code & 0x3F));
            }
        }
        var result = '';
        for (var b = 0; b < bytes.length; b += 3) {
            var b1 = bytes[b];
            var b2 = (b + 1 < bytes.length) ? bytes[b + 1] : 0;
            var b3 = (b + 2 < bytes.length) ? bytes[b + 2] : 0;
            result += CHARS.charAt(b1 >> 2);
            result += CHARS.charAt(((b1 & 3) << 4) | (b2 >> 4));
            result += (b + 1 < bytes.length) ? CHARS.charAt(((b2 & 0xF) << 2) | (b3 >> 6)) : '=';
            result += (b + 2 < bytes.length) ? CHARS.charAt(b3 & 0x3F) : '=';
        }
        return result;
    },

    _safeJsonResponse: function(obj) {
        try {
            var json = JSON.stringify(obj);
            json = json.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
            return json;
        } catch (e) {
            return JSON.stringify({
                status: 'error',
                message: 'Response serialization failed.'
            });
        }
    },

    _getDefaultKnowledgeBase: function() {
        var configured = gs.getProperty('x_jet.ai.kb.default_base_sys_id', '');
        if (configured) {
            return configured;
        }

        var kbBase = new GlideRecord('kb_knowledge_base');
        kbBase.addActiveQuery();
        kbBase.orderBy('order');
        kbBase.setLimit(1);
        kbBase.query();

        if (kbBase.next()) {
            return kbBase.getUniqueValue();
        }
        return '';
    },

    similarIssues: function() {
        var incidentSysId = this.getParameter('sysparm_sys_id');

        var incidentGR = new GlideRecord('incident');
        if (!incidentGR.get(incidentSysId)) {
            return this._safeJsonResponse({
                status: 'error',
                message: 'Incident not found'
            });
        }

        try {
            var util = new AISumIncidentSummarizer();
            var responseObj = util.findSimilarIssues(incidentSysId);

            if (responseObj.status === 'success') {
                return this._safeJsonResponse({
                    status: 'success',
                    summary_b64: this._encodeBase64(responseObj.recommendations)
                });
            } else {
                return this._safeJsonResponse({
                    status: responseObj.status || 'error',
                    message: responseObj.message || 'No similar issues found.'
                });
            }
        } catch (ex) {
            return this._safeJsonResponse({
                status: 'error',
                message: String(ex.message || ex)
            });
        }
    },

    type: 'AISumIncidentAjax'
});
