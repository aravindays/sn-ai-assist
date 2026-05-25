import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['ee74d7ab83f043106e79c296feaad36d'],
    table: 'sys_ui_script',
    data: {
        active: 'true',
        global: 'false',
        ignore_in_now_experience: 'false',
        name: 'x_680668_snow_as_0.AISummaryreqTask',
        script: `var AISummaryreqTask = (function() {
    // Core UI code goes here

    function byId(id) {
        return document.getElementById(id);
    }

    function trimValue(val) {
        return String(val || '').replace(/^\\s+|\\s+$/g, '');
    }

    function getTableName() {
        if (typeof g_form !== 'undefined' && g_form.getTableName) {
            return g_form.getTableName();
        }
        return '';
    }

    function setSummaryText(text) {
        var el = byId('ai_task_summary_body');
        if (el) {
            el.innerText = text || 'No summary available.';
        }
    }

    function expandPanel() {
        var bodyWrap = byId('ai_task_summary_body_wrap');
        if (bodyWrap) {
            bodyWrap.className = 'ai-task-summary-body-wrap expanded';
        }
        syncToggleButtonLabel();
    }

    function collapsePanel() {
        var bodyWrap = byId('ai_task_summary_body_wrap');
        if (bodyWrap) {
            bodyWrap.className = 'ai-task-summary-body-wrap collapsed';
        }
        syncToggleButtonLabel();
    }

    function isCollapsed() {
        var bodyWrap = byId('ai_task_summary_body_wrap');
        if (!bodyWrap) return true;
        return bodyWrap.className.indexOf('collapsed') !== -1;
    }

    function syncToggleButtonLabel() {
        var label = byId('ai_task_toggle_btn_text');
        if (!label) return;
        label.innerText = isCollapsed() ? 'Show' : 'Hide';
    }

    function setLoading(isLoading) {
        var loadingEl = byId('ai_task_summary_loading');
        var summaryBtn = byId('ai_task_btn_run_summary');

        if (loadingEl) {
            loadingEl.className = isLoading ? 'ai-task-summary-loading active' : 'ai-task-summary-loading';
        }

        if (summaryBtn) {
            summaryBtn.disabled = isLoading;
            summaryBtn.style.opacity = isLoading ? '0.7' : '1';
            summaryBtn.style.cursor = isLoading ? 'not-allowed' : 'pointer';
        }
    }

    function parseAjaxAnswer(answer) {
        if (answer === null || answer === undefined) {
            return {
                status: 'error',
                message: 'Empty response from AI service.'
            };
        }

        var text = String(answer);
        text = text.replace(/[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]/g, '');
        var trimmed = text.replace(/^\\s+|\\s+$/g, '');

        if (!trimmed) {
            return {
                status: 'error',
                message: 'Empty response from AI service.'
            };
        }

        try {
            var parsed = JSON.parse(trimmed);
            if (parsed && typeof parsed === 'object') return parsed;
        } catch (e) {}

        var start = trimmed.indexOf('{');
        var end = trimmed.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
            try {
                var sliced = trimmed.substring(start, end + 1);
                var fallback = JSON.parse(sliced);
                if (fallback && typeof fallback === 'object') return fallback;
            } catch (e2) {}
        }

        return {
            status: 'error',
            message: 'Invalid response from AI service.'
        };
    }

    function decodeBase64Utf8(b64) {
        try {
            if (!b64) return '';
            var binary = window.atob(b64);
            var bytes = new Uint8Array(binary.length);
            for (var i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }

            if (typeof TextDecoder !== 'undefined') {
                return new TextDecoder('utf-8').decode(bytes);
            }

            var encoded = '';
            for (var j = 0; j < binary.length; j++) {
                encoded += '%' + ('00' + binary.charCodeAt(j).toString(16)).slice(-2);
            }
            return decodeURIComponent(encoded);
        } catch (e) {
            return '';
        }
    }

    function extractSummaryFromResponse(response) {
        if (!response || typeof response !== 'object') return '';

        if (response.summary_b64) {
            var decoded = decodeBase64Utf8(response.summary_b64);
            if (decoded) return decoded;
        }

        if (response.summary) {
            return String(response.summary);
        }

        return '';
    }

    function generateSummary() {
        if (typeof g_form === 'undefined') {
            return false;
        }

        var sysId = g_form.getUniqueValue();
        if (!sysId) {
            g_form.addErrorMessage('Please save the record first.');
            return false;
        }

        var tableName = getTableName();
        if (tableName !== 'sc_req_item' && tableName !== 'sc_task') {
            g_form.addErrorMessage('AI Summary is not supported on this table.');
            return false;
        }

        expandPanel();
        setSummaryText('Generating summary...');
        setLoading(true);

        var ga = new GlideAjax('x_680668_snow_as_0.AISumTaskAjax');
        ga.addParam('sysparm_name', 'summarize');
        ga.addParam('sysparm_table', tableName);
        ga.addParam('sysparm_sys_id', sysId);

        ga.getXMLAnswer(function(answer) {
            setLoading(false);

            var response = parseAjaxAnswer(answer);

            if (response.status === 'success') {
                var text = extractSummaryFromResponse(response);
                if (text) {
                    setSummaryText(text);
                    expandPanel();
                    return;
                }
            }

            setSummaryText('No summary available.');
            g_form.addErrorMessage(response.message || 'AI generation failed.');
        });

        return false;
    }

    function toggleSummary() {
        if (isCollapsed()) {
            expandPanel();
        } else {
            collapsePanel();
        }
        return false;
    }

    function init() {
        var tableName = getTableName();
        if (tableName !== 'sc_req_item' && tableName !== 'sc_task') {
            return;
        }

        setSummaryText('');
        collapsePanel();
    }

    return {
        init: init,
        generateSummary: generateSummary,
        toggleSummary: toggleSummary
    };

})();`,
        script_name: 'AISummaryreqTask',
        ui_type: '10',
        use_scoped_format: 'false',
    },
})
