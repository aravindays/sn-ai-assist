var AISumIncidentSummarizerNew = Class.create();
AISumIncidentSummarizerNew.prototype = {
    initialize: function() {
        this.renderer = new AISumTemplateRenderer();
        this.llm = new AISumLlmClient();

        this.ALLOWED_EXTENSIONS = {
            png: true,
            jpg: true,
            jpeg: true,
            txt: true
        };

        this.MAX_FILE_SIZE_BYTES = 2 * 1024;
        this.MAX_FILES = 2;
    },

    summarizeIncidentBySysId: function(incidentSysId) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId))
            throw new Error('Incident not found');

        if (!gs.hasRole('itil'))
            throw new Error('Not authorized');

        var cfg = this._getActiveConfig('summary');
        var renderedTemplate = this._renderTemplate(cfg, inc);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);
        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    generateResNotes: function(incidentSysId) {
        var inc = new GlideRecord('incident');
        if (!inc.get(incidentSysId))
            throw new Error('Incident not found');

        if (!gs.hasRole('itil'))
            throw new Error('Not authorized');

        var cfg = this._getActiveConfig('resNotes');
        var renderedTemplate = this._renderTemplate(cfg, inc);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);
        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    _getActiveConfig: function(pValue) {
        var gr = new GlideRecord('x_680668_snow_as_0_prompt');
        gr.addQuery('key', 'sn-ai-prompt');
        gr.addQuery('value', pValue);
        gr.query();

        if (!gr.next())
            throw new Error('No active config found for value: ' + pValue);

        return {
            prompt: String(gr.getValue('prompt') || ''),
            template: String(gr.getValue('record_data') || ''),
            llmType: String(gr.getValue('llm') || '')
        };
    },

    _renderTemplate: function(cfg, incGr) {
        var renderedTemplate = this.renderer.renderFromIncident(incGr, cfg.template);
        return renderedTemplate;
    },

    // Future enhancement: wire attachment data into multimodal LLM calls
    // when the dynamic LLM client supports non-text content.
    _getIncidentAttachmentsAsBase64: function(incGr) {
        var files = {};
        var count = 0;

        var att = new GlideRecord('sys_attachment');
        att.addQuery('table_name', incGr.getTableName());
        att.addQuery('table_sys_id', incGr.getUniqueValue());
        att.orderBy('file_name');
        att.query();

        while (att.next()) {
            if (count >= this.MAX_FILES)
                break;

            var validation = this._validateAttachment(att);
            if (!validation.allowed)
                continue;

            var originalName = (att.getValue('file_name') || '').toString();
            var uniqueName = this._makeUniqueFileName(originalName, files);

            var bytes = new GlideSysAttachment().getBytes(att);
            var base64Content = GlideStringUtil.base64Encode(bytes);

            files[uniqueName] = {
                content: base64Content,
                "advanced-processing": false
            };

            count++;
        }

        return files;
    },

    _getSkippedAttachments: function(incGr) {
        var skipped = [];

        var att = new GlideRecord('sys_attachment');
        att.addQuery('table_name', incGr.getTableName());
        att.addQuery('table_sys_id', incGr.getUniqueValue());
        att.orderBy('file_name');
        att.query();

        while (att.next()) {
            var validation = this._validateAttachment(att);
            if (!validation.allowed) {
                skipped.push({
                    file_name: (att.getValue('file_name') || '').toString(),
                    reason: validation.reason
                });
            }
        }

        return skipped;
    },

    _validateAttachment: function(attGr) {
        var fileName = (attGr.getValue('file_name') || '').toString();
        var sizeBytes = parseInt(attGr.getValue('size_bytes') || '0', 10);
        var ext = this._getExtension(fileName);

        if (!fileName) {
            return {
                allowed: false,
                reason: 'Missing file name'
            };
        }

        if (!this.ALLOWED_EXTENSIONS[ext]) {
            return {
                allowed: false,
                reason: 'Unsupported file type'
            };
        }

        if (sizeBytes > this.MAX_FILE_SIZE_BYTES) {
            return {
                allowed: false,
                reason: 'File exceeds 2MB limit'
            };
        }

        return {
            allowed: true
        };
    },

    _getExtension: function(fileName) {
        fileName = (fileName || '').toLowerCase();
        var idx = fileName.lastIndexOf('.');
        if (idx === -1)
            return '';
        return fileName.substring(idx + 1);
    },

    _makeUniqueFileName: function(fileName, filesObj) {
        if (!filesObj[fileName])
            return fileName;

        var ext = '';
        var base = fileName;
        var idx = fileName.lastIndexOf('.');
        if (idx > -1) {
            ext = fileName.substring(idx);
            base = fileName.substring(0, idx);
        }

        var i = 2;
        var candidate = base + '_' + i + ext;
        while (filesObj[candidate]) {
            i++;
            candidate = base + '_' + i + ext;
        }
        return candidate;
    },

    _enforceSizeLimit: function(message) {
        var maxChars = 12000;
        message = (message || '').toString();

        if (message.length <= maxChars)
            return message;

        return message.substring(0, maxChars) + '\n\n[TRUNCATED]';
    },

    type: 'AISumIncidentSummarizerNew'
};
