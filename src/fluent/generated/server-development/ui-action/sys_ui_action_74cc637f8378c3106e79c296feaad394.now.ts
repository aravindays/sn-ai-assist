import { UiAction } from '@servicenow/sdk/core'

UiAction({
    $id: Now.ID['74cc637f8378c3106e79c296feaad394'],
    table: 'incident',
    name: 'Generate Knowledge',
    actionName: 'generate_knowledge',
    form: {
        showButton: true,
    },
    client: {
        isClient: true,
        isUi11Compatible: true,
        onClick: 'jetGenerateKnowledge()',
    },
    workspace: {
        clientScriptV2: `function onClick(g_form) {

}`,
    },
    messages: [],
    condition: "current.state == 6 && gs.hasRole('itil')",
    script: `function jetGenerateKnowledge() {
    if (typeof g_form === 'undefined') {
        return false;
    }

    var sysId = g_form.getUniqueValue();
    if (!sysId) {
        g_form.addErrorMessage('Please save the incident first.');
        return false;
    }

    g_form.clearMessages();
    g_form.addInfoMessage('Generating Knowledge Article. Please wait...');

    jetSetGenerateKbButtonDisabled(true);

    var ga = new GlideAjax('AISumIncidentAjax');
    ga.addParam('sysparm_name', 'generateAndCreateKb');
    ga.addParam('sysparm_sys_id', sysId);

    ga.getXMLAnswer(function(answer) {
        var resp = {};
        try {
            resp = JSON.parse(answer || '{}');
        } catch (e) {
            resp = { status: 'error', message: 'Invalid response from server.' };
        }

        g_form.clearMessages();
        jetSetGenerateKbButtonDisabled(false);

        if (resp.status === 'success' || resp.status === 'exists') {
            var kbSysId = resp.kb_sys_id;
            var kbNumber = resp.kb_number || '';
            var url = jetBuildKbUrl(kbSysId);

var link = '<a href="' + url + '" target="_blank">' + kbNumber + '</a>';
            var baseMsg;
            if (resp.status === 'success') {
                baseMsg = '💡Knowledge Article created successfully.';
            } else {
                baseMsg = resp.message || 'Knowledge Article already exists.';
            }

            // Try to open the tab automatically
            var opened = jetTryOpenInNewTab(url);

            if (opened) {
                g_form.addInfoMessage(baseMsg + ' Opened in a new tab.');
            } else {
                // Fallback - inject a clickable link in the form messages area
                g_form.addInfoMessage(baseMsg + ' Click here to open and edit: ' + link + '📝');
                jetInjectClickableKbLink(url, kbNumber);
            }
        } else {
            g_form.addErrorMessage(resp.message || 'Failed to generate Knowledge Article.');
        }
    });

    return false;
}

function jetBuildKbUrl(kbSysId) {
    if (!kbSysId) {
        return '';
    }

    var origin = '';
    try {
        origin = window.top.location.origin || (window.top.location.protocol + '//' + window.top.location.host);
    } catch (e) {
        try {
            origin = window.location.origin || (window.location.protocol + '//' + window.location.host);
        } catch (err) {
            origin = '';
        }
    }

    var encodedTarget = 'kb_knowledge.do?sys_id=' + kbSysId;
						///kb_knowledge.do?sys_id=44d7eb528738cf1072ccc9540cbb356a

    return origin + '/now/nav/ui/classic/params/target/' + encodedTarget;
}

function jetTryOpenInNewTab(url) {
    if (!url) {
        return false;
    }

    var win = null;

    // Attempt 1 - top window context
    try {
        if (window.top && window.top !== window) {
            win = window.top.open(url, '_blank');
            if (win) {
                try { win.focus(); } catch (e) {}
                return true;
            }
        }
    } catch (e) {
        // ignore and continue
    }

    // Attempt 2 - current window context
    try {
        win = window.open(url, '_blank');
        if (win) {
            try { win.focus(); } catch (e) {}
            return true;
        }
    } catch (e) {
        // ignore
    }

    return false;
}

function jetInjectClickableKbLink(url, kbNumber) {
    try {
        if (typeof document === 'undefined' || !document) {
            return;
        }

        // Wait briefly for ServiceNow to render the info message DOM
        setTimeout(function() {
            try {
                var msgContainers = document.querySelectorAll('.outputmsg, .notification, [id*="output_messages"]');
                if (!msgContainers || msgContainers.length === 0) {
                    return;
                }

                for (var i = 0; i < msgContainers.length; i++) {
                    var container = msgContainers[i];
                    var text = container.innerText || container.textContent || '';
                    if (text.indexOf('Click here to open: ' + kbNumber) === -1) {
                        continue;
                    }

                    var html = container.innerHTML;
                    var linkHtml = '<a href="' + url + '" target="_blank" rel="noopener" ' +
                                   'style="font-weight:bold;text-decoration:underline;color:#1f5fbf;">' +
                                   kbNumber + '</a>';

                    container.innerHTML = html.replace('Click here to open: ' + kbNumber,
                                                        'Click here to open: ' + linkHtml);
                    break;
                }
            } catch (innerErr) {
                // best effort only
            }
        }, 200);
    } catch (e) {
        // best effort only
    }
}

function jetSetGenerateKbButtonDisabled(disabled) {
    try {
        if (typeof document === 'undefined' || !document || typeof document.querySelectorAll !== 'function') {
            return;
        }

        var nodes = document.querySelectorAll(
            'button[id*="generate_knowledge"], a[id*="generate_knowledge"], input[id*="generate_knowledge"]'
        );

        if (!nodes || nodes.length === 0) {
            return;
        }

        for (var i = 0; i < nodes.length; i++) {
            try {
                nodes[i].disabled = !!disabled;
                if (disabled) {
                    nodes[i].setAttribute('aria-disabled', 'true');
                } else {
                    nodes[i].removeAttribute('aria-disabled');
                }
            } catch (innerErr) {
                // ignore individual node failures
            }
        }
    } catch (e) {
        // best-effort only
    }
}`,
    showUpdate: true,
    showInsert: true,
    isolateScript: true,
    roles: ['itil'],
})
