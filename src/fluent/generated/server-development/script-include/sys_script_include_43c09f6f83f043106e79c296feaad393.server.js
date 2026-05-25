var AISumTemplateRenderer = Class.create();
AISumTemplateRenderer.prototype = {
    initialize: function() {},

    renderFromIncident: function(incGr, template, extraContext) {
        if (!incGr || !incGr.isValidRecord()) {
            throw new Error('Invalid incident record');
        }

        template = String(template || '');
        extraContext = extraContext || {};

        var tokenRegex = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;
        var result = '';
        var lastIndex = 0;
        var match, tokenValue;

        while ((match = tokenRegex.exec(template)) !== null) {
            result += template.substring(lastIndex, match.index);

            try {
                tokenValue = this._resolveToken(incGr, match[1], extraContext);
                result += String(tokenValue || '');
            } catch (e) {
                result += '';
            }

            lastIndex = tokenRegex.lastIndex;
        }

        result += template.substring(lastIndex);
        return result;
    },

    _resolveToken: function(gr, token, extraContext) {
        if (extraContext && extraContext.hasOwnProperty(token)) {
            return String(extraContext[token] || '');
        }

        if (token === 'comments' || token === 'work_notes') {
            return this._getJournalText(gr.getUniqueValue(), token);
        }

        if (token.indexOf('.') > -1) {
            var parts = token.split('.');
            var base = parts.shift();

            if (!gr.isValidField(base)) {
                return '';
            }

            var refSysId = gr.getValue(base);
            if (!refSysId) {
                return '';
            }

            var refTable = gr.getElement(base).getReferenceTable();
            if (!refTable) {
                return '';
            }

            var refGr = new GlideRecord(refTable);
            if (!refGr.get(refSysId)) {
                return '';
            }

            var field = parts.join('.');

            // keep this simple and safe - only one level dot walk supported
            if (field.indexOf('.') > -1) {
                return '';
            }

            if (!refGr.isValidField(field)) {
                return '';
            }

            return String(refGr.getDisplayValue(field) || refGr.getValue(field) || '');
        }

        if (!gr.isValidField(token)) {
            return '';
        }

        return String(gr.getDisplayValue(token) || gr.getValue(token) || '');
    },

    _getJournalText: function(elementId, elementName) {
        var maxEntries = 5;
        var maxCharsPerEntry = 1000;
        var out = [];

        var jf = new GlideRecord('sys_journal_field');
        jf.addQuery('element_id', elementId);
        jf.addQuery('element', elementName);
        jf.orderByDesc('sys_created_on');
        jf.setLimit(maxEntries);
        jf.query();

        while (jf.next()) {
            var header = String(jf.getDisplayValue('sys_created_on') || '') +
                ' - ' +
                String(jf.getDisplayValue('sys_created_by') || '');

            var body = String(jf.getValue('value') || '');

            if (body.length > maxCharsPerEntry) {
                body = body.substring(0, maxCharsPerEntry) + '...';
            }

            out.push(header + '\n' + body);
        }

        return out.join('\n\n---\n\n');
    },

    type: 'AISumTemplateRenderer'
};