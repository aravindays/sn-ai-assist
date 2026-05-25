var AISumTaskSummarizer = Class.create();
AISumTaskSummarizer.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    initialize: function() {
        this.renderer = new AISumTemplateRenderer();
        this.llm = new AISumLlmClient();
        this.MAX_VARIABLES_CHARS = 6000;
        this.MAX_APPROVALS_CHARS = 2000;
        this.MAX_RELATED_TASKS_CHARS = 2500;
        this.MAX_MRVS_ROWS = 25;
        this.SUPPORTED_TABLES = ['sc_req_item', 'sc_task'];
    },

    summarizeTaskBySysId: function(tableName, recordSysId) {
        tableName = this._sanitizeTableName(tableName);
        if (!tableName) {
            throw new Error('Unsupported or missing table.');
        }

        if (!recordSysId) {
            throw new Error('Record sys_id is required.');
        }

        if (!gs.hasRole('itil')) {
            throw new Error('Not authorized');
        }

        var gr = new GlideRecord(tableName);
        if (!gr.get(recordSysId)) {
            throw new Error('Record not found on table: ' + tableName);
        }

        var cfgKey = (tableName === 'sc_req_item') ? 'summary_sc_req_item' : 'summary_sc_task';
        var cfg = this._getActiveConfig(cfgKey);

        var extraContext = this._buildExtraContext(tableName, gr);

        var renderedTemplate = this._renderTemplate(cfg, gr, extraContext);
        renderedTemplate = this._enforceSizeLimit(renderedTemplate);

        var result = this.llm.summarize(renderedTemplate, cfg.llmType, cfg.prompt);

        return JSON.stringify({
            summary: result.summary,
            usage: result.usage
        });
    },

    _sanitizeTableName: function(tableName) {
        tableName = String(tableName || '').replace(/^\s+|\s+$/g, '');
        if (this.SUPPORTED_TABLES.indexOf(tableName) === -1) {
            return '';
        }
        return tableName;
    },

    _buildExtraContext: function(tableName, gr) {
        var ctx = {
            assigned_to: this._getAssignedToName(gr)
        };

        if (tableName === 'sc_req_item') {
            var ritmSysId = gr.getUniqueValue();

            ctx.catalog_variables = this._getCatalogVariablesAll(gr);
            ctx.parent_request_number = this._getParentRequestNumber(gr);
            ctx.approvals_details = this._getApprovals(ritmSysId);
            ctx.related_tasks = this._getRelatedTasks(ritmSysId, '');
        } else if (tableName === 'sc_task') {
            var parentRitm = this._getParentRitmRecord(gr);
            if (parentRitm) {
                var parentRitmSysId = parentRitm.getUniqueValue();

                ctx.parent_ritm_number = parentRitm.getValue('number') || '';
                ctx.parent_ritm_short_description = parentRitm.getValue('short_description') || '';
                ctx.parent_ritm_description = parentRitm.getValue('description') || '';
                ctx.parent_ritm_cat_item = parentRitm.getDisplayValue('cat_item') || '';
                ctx.catalog_variables = this._getCatalogVariablesAll(parentRitm);

                ctx.approvals_details = this._getApprovals(parentRitmSysId);
                ctx.related_tasks = this._getRelatedTasks(parentRitmSysId, gr.getUniqueValue());
            } else {
                ctx.parent_ritm_number = '';
                ctx.parent_ritm_short_description = '';
                ctx.parent_ritm_description = '';
                ctx.parent_ritm_cat_item = '';
                ctx.catalog_variables = '';
                ctx.approvals_details = '';
                ctx.related_tasks = '';
            }
        }

        return ctx;
    },

    _getCatalogVariablesAll: function(ritmGr) {
        try {
            if (!ritmGr || !ritmGr.isValidRecord()) {
                return 'No variables available.';
            }

            var ritmSysId = ritmGr.getUniqueValue();

            var standardVars = this._getStandardVariables(ritmGr);
            var mrvsBlocks = this._getMultiRowVariableSets(ritmSysId);

            var sections = [];

            if (standardVars && standardVars.length > 0) {
                sections.push(standardVars.join('\n'));
            }

            if (mrvsBlocks && mrvsBlocks.length > 0) {
                sections.push(mrvsBlocks.join('\n\n'));
            }

            if (sections.length === 0) {
                return 'No variables available.';
            }

            var output = sections.join('\n\n');

            if (output.length > this.MAX_VARIABLES_CHARS) {
                output = output.substring(0, this.MAX_VARIABLES_CHARS) + '\n[TRUNCATED]';
            }

            return output;
        } catch (e) {
            gs.warn('[AISumTask] Failed to retrieve all catalog variables: ' + e.message);
            return '';
        }
    },

    _getStandardVariables: function(ritmGr) {
        var lines = [];

        try {
            var variables = ritmGr.variables.getElements();
            if (variables && variables.length > 0) {
                for (var i = 0; i < variables.length; i++) {
                    var varElem = variables[i];
                    var question = varElem.getQuestion();
                    if (!question) continue;

                    // Skip MRVS-type variables here; we handle them separately
                    var fieldType = '';
                    try {
                        fieldType = String(question.getType ? question.getType() : '');
                    } catch (et) {
                        fieldType = '';
                    }

                    // Type 25 = Multi-Row Variable Set (skip; will be rendered as a block)
                    if (fieldType === '25') continue;

                    var label = this._safeString(question.getLabel ? question.getLabel() : '');
                    var displayValue = '';

                    try {
                        displayValue = this._safeString(varElem.getDisplayValue());
                    } catch (ed) {
                        displayValue = this._safeString(varElem.toString());
                    }

                    if (!label) continue;
                    if (!displayValue) continue;

                    // Skip values that look like raw MRVS JSON arrays (defensive)
                    if (displayValue.length > 0 &&
                        (displayValue.charAt(0) === '[' || displayValue.charAt(0) === '{') &&
                        displayValue.indexOf('"') !== -1) {
                        continue;
                    }

                    if (displayValue.length > 500) {
                        displayValue = displayValue.substring(0, 500) + '...';
                    }

                    lines.push('- ' + label + ': ' + displayValue);
                }
            }
        } catch (e) {
            gs.warn('[AISumTask] Standard variable iteration failed: ' + e.message);
        }

        // Fallback: try mtom if no rows
        if (lines.length === 0) {
            lines = this._getCatalogVariablesFallback(ritmGr.getUniqueValue());
        }

        return lines;
    },

    _getMultiRowVariableSets: function(ritmSysId) {
        var blocks = [];

        try {
            if (!ritmSysId) return blocks;

            // Group MRVS rows by variable_set
            var groupedRows = {};

            var mrvs = new GlideRecord('sc_multi_row_question_answer');
            mrvs.addQuery('parent_id', ritmSysId);
            mrvs.orderBy('variable_set');
            mrvs.orderBy('row_number');
            mrvs.orderBy('order');
            mrvs.query();

            while (mrvs.next()) {
                var variableSetSysId = mrvs.getValue('variable_set');
                if (!variableSetSysId) continue;

                var rowNumber = parseInt(mrvs.getValue('row_number') || '0', 10);
                var itemOptionNewSysId = mrvs.getValue('item_option_new');
                var value = this._safeString(mrvs.getValue('value'));

                if (!itemOptionNewSysId) continue;

                var label = this._getVariableLabel(itemOptionNewSysId);
                var displayValue = this._getMrvsDisplayValue(itemOptionNewSysId, value);

                if (!label) continue;

                if (!groupedRows[variableSetSysId]) {
                    groupedRows[variableSetSysId] = {
                        setLabel: this._getVariableSetLabel(variableSetSysId),
                        rows: {}
                    };
                }

                if (!groupedRows[variableSetSysId].rows[rowNumber]) {
                    groupedRows[variableSetSysId].rows[rowNumber] = [];
                }

                if (displayValue.length > 500) {
                    displayValue = displayValue.substring(0, 500) + '...';
                }

                groupedRows[variableSetSysId].rows[rowNumber].push({
                    label: label,
                    value: displayValue
                });
            }

            // Format each MRVS block
            for (var setSysId in groupedRows) {
                if (!groupedRows.hasOwnProperty(setSysId)) continue;

                var setData = groupedRows[setSysId];
                var rowNumbers = Object.keys(setData.rows).sort(function(a, b) {
                    return parseInt(a, 10) - parseInt(b, 10);
                });

                if (rowNumbers.length === 0) continue;

                var rowCount = rowNumbers.length;
                var setLabel = setData.setLabel || 'Variable Set';

                var blockLines = [];
                blockLines.push('Multi-Row Variable Set: "' + setLabel + '" (' + rowCount + ' row' + (rowCount !== 1 ? 's' : '') + ')');

                var displayedRows = 0;
                for (var r = 0; r < rowNumbers.length; r++) {
                    if (displayedRows >= this.MAX_MRVS_ROWS) {
                        blockLines.push('  ... and ' + (rowCount - displayedRows) + ' more row(s) [TRUNCATED]');
                        break;
                    }

                    var rNum = rowNumbers[r];
                    var rowItems = setData.rows[rNum];
                    if (!rowItems || rowItems.length === 0) continue;

                    blockLines.push('  Row ' + (parseInt(rNum, 10) + 1) + ':');
                    for (var k = 0; k < rowItems.length; k++) {
                        var item = rowItems[k];
                        if (!item.value) continue;
                        blockLines.push('    - ' + item.label + ': ' + item.value);
                    }
                    displayedRows++;
                }

                if (blockLines.length > 1) {
                    blocks.push(blockLines.join('\n'));
                }
            }

        } catch (e) {
            gs.warn('[AISumTask] Failed to retrieve MRVS: ' + e.message);
        }

        return blocks;
    },

    _getVariableLabel: function(itemOptionNewSysId) {
        try {
            if (!itemOptionNewSysId) return '';
            var ionew = new GlideRecord('item_option_new');
            if (ionew.get(itemOptionNewSysId)) {
                var label = this._safeString(ionew.getValue('question_text'));
                if (label) return label;

                var name = this._safeString(ionew.getValue('name'));
                return name || '';
            }
            return '';
        } catch (e) {
            return '';
        }
    },

    _getMrvsDisplayValue: function(itemOptionNewSysId, rawValue) {
        try {
            if (rawValue === null || rawValue === undefined) return '';
            var raw = this._safeString(rawValue);
            if (!raw) return '';

            var ionew = new GlideRecord('item_option_new');
            if (!ionew.get(itemOptionNewSysId)) return raw;

            var fieldType = String(ionew.getValue('type') || '');

            // Reference (type 8) and List Collector (type 21) need to resolve sys_id to display name
            if (fieldType === '8' || fieldType === '21') {
                var refTable = this._safeString(ionew.getValue('reference'));
                if (refTable) {
                    return this._resolveReferenceDisplay(refTable, raw);
                }
            }

            // Choice fields - try to find label via question_choice
            if (fieldType === '5' || fieldType === '3' || fieldType === '18') {
                var label = this._resolveChoiceLabel(itemOptionNewSysId, raw);
                if (label) return label;
            }

            // Date/Datetime - keep as-is, already formatted in DB
            // Yes/No - normalize
            if (fieldType === '7') {
                if (raw === 'true' || raw === '1' || raw.toLowerCase() === 'yes') return 'Yes';
                if (raw === 'false' || raw === '0' || raw.toLowerCase() === 'no') return 'No';
            }

            return raw;
        } catch (e) {
            return String(rawValue || '');
        }
    },

    _resolveReferenceDisplay: function(refTable, sysIdOrCsv) {
        try {
            if (!refTable || !sysIdOrCsv) return sysIdOrCsv;

            // Handle multiple sys_ids (list collector)
            var ids = sysIdOrCsv.indexOf(',') !== -1
                ? sysIdOrCsv.split(',')
                : [sysIdOrCsv];

            var displayNames = [];
            for (var i = 0; i < ids.length; i++) {
                var id = this._safeString(ids[i]);
                if (!id) continue;

                var refGr = new GlideRecord(refTable);
                if (refGr.get(id)) {
                    var name = refGr.getDisplayValue();
                    if (name) {
                        displayNames.push(String(name));
                    } else {
                        displayNames.push(id);
                    }
                }
            }

            return displayNames.length > 0 ? displayNames.join(', ') : sysIdOrCsv;
        } catch (e) {
            return sysIdOrCsv;
        }
    },

    _resolveChoiceLabel: function(itemOptionNewSysId, value) {
        try {
            if (!itemOptionNewSysId || !value) return '';

            var qc = new GlideRecord('question_choice');
            qc.addQuery('question', itemOptionNewSysId);
            qc.addQuery('value', value);
            qc.setLimit(1);
            qc.query();

            if (qc.next()) {
                var label = this._safeString(qc.getValue('text'));
                if (label) return label;
            }
            return '';
        } catch (e) {
            return '';
        }
    },

    _getVariableSetLabel: function(setSysId) {
        try {
            if (!setSysId) return '';
            var setGr = new GlideRecord('item_option_new_set');
            if (setGr.get(setSysId)) {
                var title = this._safeString(setGr.getValue('title'));
                if (title) return title;
                var internalName = this._safeString(setGr.getValue('internal_name'));
                return internalName || '';
            }
            return '';
        } catch (e) {
            return '';
        }
    },

    _getApprovals: function(ritmSysId) {
        try {
            if (!ritmSysId) return 'No approval records.';

            var lines = [];
            var appr = new GlideRecord('sysapproval_approver');
            appr.addQuery('sysapproval', ritmSysId);
            appr.orderBy('order');
            appr.orderBy('sys_created_on');
            appr.setLimit(15);
            appr.query();

            while (appr.next()) {
                var approver = this._safeString(appr.getDisplayValue('approver'));
                var state = this._safeString(appr.getDisplayValue('state'));
                var comments = this._safeString(appr.getValue('comments'));
                var createdOn = this._safeString(appr.getDisplayValue('sys_created_on'));
                var updatedOn = this._safeString(appr.getDisplayValue('sys_updated_on'));
                var order = this._safeString(appr.getValue('order'));
                var dueDate = this._safeString(appr.getDisplayValue('due_date'));

                if (!approver && !state) continue;

                var parts = [];
                if (approver) parts.push('Approver: ' + approver);
                if (state) parts.push('State: ' + state);
                if (order) parts.push('Order: ' + order);
                if (createdOn) parts.push('Requested: ' + createdOn);
                if (updatedOn) parts.push('Updated: ' + updatedOn);
                if (dueDate) parts.push('Due: ' + dueDate);

                var line = '- ' + parts.join(' | ');

                if (comments) {
                    var trimComment = comments;
                    if (trimComment.length > 300) {
                        trimComment = trimComment.substring(0, 300) + '...';
                    }
                    line += '\n    Comment: ' + trimComment;
                }

                lines.push(line);
            }

            if (lines.length === 0) {
                return 'No approval records found for this request.';
            }

            var output = lines.join('\n');
            if (output.length > this.MAX_APPROVALS_CHARS) {
                output = output.substring(0, this.MAX_APPROVALS_CHARS) + '\n[TRUNCATED]';
            }

            return output;
        } catch (e) {
            gs.warn('[AISumTask] Failed to retrieve approvals: ' + e.message);
            return '';
        }
    },

    _getRelatedTasks: function(ritmSysId, currentTaskSysId) {
        try {
            if (!ritmSysId) return 'No related tasks.';

            var lines = [];
            var task = new GlideRecord('sc_task');
            task.addQuery('request_item', ritmSysId);
            task.orderBy('order');
            task.orderBy('sys_created_on');
            task.setLimit(15);
            task.query();

            while (task.next()) {
                var number = this._safeString(task.getValue('number'));
                var shortDesc = this._safeString(task.getValue('short_description'));
                var state = this._safeString(task.getDisplayValue('state'));
                var assignmentGroup = this._safeString(task.getDisplayValue('assignment_group'));
                var assignedTo = this._safeString(task.getDisplayValue('assigned_to'));
                var createdOn = this._safeString(task.getDisplayValue('sys_created_on'));
                var closedOn = this._safeString(task.getDisplayValue('closed_at'));

                var marker = '';
                if (currentTaskSysId && task.getUniqueValue() === currentTaskSysId) {
                    marker = ' [CURRENT]';
                }

                var parts = [];
                if (number) parts.push('Task: ' + number + marker);
                if (shortDesc) {
                    var sd = shortDesc.length > 120 ? shortDesc.substring(0, 120) + '...' : shortDesc;
                    parts.push('Description: ' + sd);
                }
                if (state) parts.push('State: ' + state);
                if (assignmentGroup) parts.push('Group: ' + assignmentGroup);
                if (assignedTo) parts.push('Assigned: ' + assignedTo);
                if (createdOn) parts.push('Created: ' + createdOn);
                if (closedOn) parts.push('Closed: ' + closedOn);

                lines.push('- ' + parts.join(' | '));
            }

            if (lines.length === 0) {
                return 'No related catalog tasks found.';
            }

            var output = lines.join('\n');
            if (output.length > this.MAX_RELATED_TASKS_CHARS) {
                output = output.substring(0, this.MAX_RELATED_TASKS_CHARS) + '\n[TRUNCATED]';
            }

            return output;
        } catch (e) {
            gs.warn('[AISumTask] Failed to retrieve related tasks: ' + e.message);
            return '';
        }
    },

    _getParentRitmRecord: function(taskGr) {
        try {
            var ritmSysId = taskGr.getValue('request_item');
            if (!ritmSysId) return null;

            var ritm = new GlideRecord('sc_req_item');
            if (ritm.get(ritmSysId)) {
                return ritm;
            }
            return null;
        } catch (e) {
            gs.warn('[AISumTask] Failed to get parent RITM: ' + e.message);
            return null;
        }
    },

    _getParentRequestNumber: function(ritmGr) {
        try {
            var requestDisplay = ritmGr.getDisplayValue('request');
            if (requestDisplay) {
                return String(requestDisplay);
            }
            return '';
        } catch (e) {
            return '';
        }
    },

    _getCatalogVariablesFallback: function(ritmSysId) {
        var lines = [];
        try {
            var mtom = new GlideRecord('sc_item_option_mtom');
            mtom.addQuery('request_item', ritmSysId);
            mtom.query();

            while (mtom.next()) {
                var optionSysId = mtom.getValue('sc_item_option');
                if (!optionSysId) continue;

                var option = new GlideRecord('sc_item_option');
                if (!option.get(optionSysId)) continue;

                var itemOptionNewSysId = option.getValue('item_option_new');
                var label = '';
                if (itemOptionNewSysId) {
                    var ionew = new GlideRecord('item_option_new');
                    if (ionew.get(itemOptionNewSysId)) {
                        label = this._safeString(ionew.getValue('question_text') || ionew.getValue('name') || '');
                    }
                }

                var value = this._safeString(option.getValue('value') || '');
                if (!label || !value) continue;

                if (value.length > 500) value = value.substring(0, 500) + '...';
                lines.push('- ' + label + ': ' + value);
            }
        } catch (e) {
            gs.warn('[AISumTask] Fallback variable fetch failed: ' + e.message);
        }
        return lines;
    },

    _getAssignedToName: function(gr) {
        try {
            if (!gr) return '';

            var assignedTo = gr.getDisplayValue('assigned_to');
            if (assignedTo && String(assignedTo).length > 0) {
                return String(assignedTo);
            }

            var assignedToSysId = gr.getValue('assigned_to');
            if (!assignedToSysId) return '';

            var userGr = new GlideRecord('sys_user');
            if (userGr.get(assignedToSysId)) {
                var name = this._safeString(userGr.getValue('name'));
                if (name) return name;

                var firstName = String(userGr.getValue('first_name') || '');
                var lastName = String(userGr.getValue('last_name') || '');
                var full = this._safeString(firstName + ' ' + lastName);
                if (full) return full;

                return String(userGr.getValue('user_name') || '');
            }
            return '';
        } catch (e) {
            return '';
        }
    },

    _safeString: function(value) {
        if (value === null || value === undefined) return '';
        return String(value).replace(/^\s+|\s+$/g, '');
    },

    _getActiveConfig: function(pValue) {
        var gr = new GlideRecord('x_680668_snow_as_0_prompt');
        gr.addQuery('key', 'sn-ai-prompt');
        gr.addQuery('value', pValue);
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

    _renderTemplate: function(cfg, gr, extraContext) {
        var renderedTemplate = this.renderer.renderFromIncident(gr, cfg.template, extraContext);
        renderedTemplate = this._safeString(renderedTemplate);
        renderedTemplate = this._decodeHtmlEntities(renderedTemplate);
        return renderedTemplate;
    },

    _enforceSizeLimit: function(message) {
        var maxChars = 16000;
        message = String(message || '');
        if (message.length <= maxChars) return message;
        return message.substring(0, maxChars) + '\n\n[TRUNCATED]';
    },

    _decodeHtmlEntities: function(value) {
        if (value === null || value === undefined) return '';
        var str = String(value);
        if (str.indexOf('&') === -1) return str;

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

    type: 'AISumTaskSummarizer'
});
