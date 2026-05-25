var AISumTaskAjax = Class.create();
AISumTaskAjax.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    summarize: function() {
        var tableName = this.getParameter('sysparm_table');
        var recordSysId = this.getParameter('sysparm_sys_id');

        try {
            var util = new AISumTaskSummarizer();
            var response = util.summarizeTaskBySysId(tableName, recordSysId);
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

    /**
     * Pure JavaScript UTF-8 to Base64 encoder.
     * Handles multi-byte characters including emojis (surrogate pairs).
     * No dependency on GlideStringUtil or any scoped API.
     */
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
            //gs.info("AVY safeJSON : "+ json);
            return json;
        } catch (e) {
            return JSON.stringify({
                status: 'error',
                message: 'Response serialization failed.'
            });
        }
    },

    type: 'AISumTaskAjax'
});