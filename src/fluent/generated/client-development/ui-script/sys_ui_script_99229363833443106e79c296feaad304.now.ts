import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['99229363833443106e79c296feaad304'],
    table: 'sys_ui_script',
    data: {
        active: 'true',
        global: 'false',
        ignore_in_now_experience: 'false',
        name: 'x_680668_snow_as_0.AISummaryFormatter',
        script: `var AISummaryFormatter = (function() {
            var currentMode = 'summary';
            var lastGeneratedMode = null;

            var RESOLVED_STATE_VALUE = '6';

            var MODES = {
                summary: {
                    sectionTitle: 'Summary',
                    loadingText: 'Generating summary...',
                    emptyText: 'No summary available.',
                    ajaxMethod: 'summarize',
                    storageField: 'x_680668_snow_as_0_u_ai_summary',
                    saveTarget: 'work_notes',
                    saveLabel: 'Add to Work notes'
                },
                resNotes: {
                    sectionTitle: 'Resolution notes',
                    loadingText: 'Generating resolution notes...',
                    emptyText: 'No resolution notes available.',
                    ajaxMethod: 'resNotes',
                    storageField: 'cause',
                    saveTarget: 'dual_resolution',
                    saveLabel: 'Save to Resolution notes'
                },
                similarIssues: {
                    sectionTitle: 'Similar issues',
                    loadingText: 'Finding similar issues...',
                    emptyText: 'No similar issues found.',
                    ajaxMethod: 'similarIssues',
                    storageField: null,
                    saveTarget: 'work_notes_similar',
                    saveLabel: 'Add to Work notes'
                }
            };

            function byId(id) {
                return document.getElementById(id);
            }

            function trimValue(val) {
                return String(val || '').replace(/^\\s+|\\s+$/g, '');
            }

            function isBlank(val) {
                return trimValue(val) === '';
            }

            function getModeCfg() {
                return MODES[currentMode] || MODES.summary;
            }

            function isResolvedState() {
                if (typeof g_form === 'undefined') {
                    return false;
                }
                return String(g_form.getValue('state') || '') === RESOLVED_STATE_VALUE;
            }

            function isCloseNotesEmpty() {
                if (typeof g_form === 'undefined') {
                    return true;
                }
                return isBlank(g_form.getValue('close_notes'));
            }

            function shouldAutoOpenResNotes() {
                return isResolvedState() && isCloseNotesEmpty();
            }

            function getResolutionStepsEl() {
                return byId('ai_resolution_steps');
            }

            function getResolutionStepsWrapEl() {
                return byId('ai_resolution_steps_wrap');
            }

            function getResolutionStepsValue() {
                var el = getResolutionStepsEl();
                return el ? trimValue(el.value) : '';
            }

            function updateResolutionStepsVisibility() {
                var wrap = getResolutionStepsWrapEl();
                if (!wrap) {
                    return;
                }
                var shouldShow = (currentMode === 'resNotes' && isResolvedState());
                wrap.style.display = shouldShow ? 'block' : 'none';
            }

            function refreshResolutionButtonVisibility() {
                var btn = byId('ai_btn_run_resnotes');
                if (!btn) {
                    return;
                }

                if (isResolvedState()) {
                    btn.style.display = 'inline-flex';
                } else {
                    btn.style.display = 'none';
                    if (currentMode === 'resNotes') {
                        currentMode = 'summary';
                        updateModeUI();
                        hideSaveButton();
                        if (lastGeneratedMode !== 'summary') {
                            setSummaryText(MODES.summary.emptyText);
                        }
                    }
                }
                updateResolutionStepsVisibility();
            }

            function parseMarkdownToHtml(text) {
                var html = String(text || '');
                
                // Headers
                html = html.replace(/^###\\s*(.*?)$/gm, '<h3>$1</h3>');
                html = html.replace(/^##\\s*(.*?)$/gm, '<h2>$1</h2>');
                html = html.replace(/^#\\s*(.*?)$/gm, '<h1>$1</h1>');
                
                // Bold
                html = html.replace(/\\*\\*([\\s\\S]*?)\\*\\*/g, '<strong>$1</strong>');
                html = html.replace(/__([\\s\\S]*?)__/g, '<strong>$1</strong>');
                
                // Italics
                html = html.replace(/\\*([^\\*]+?)\\*/g, '<em>$1</em>');
                html = html.replace(/_([^_]+?)_/g, '<em>$1</em>');
                
                // Lists
                html = html.replace(/^\\s*[\\*\\-]\\s+(.*?)$/gm, '<li>$1</li>');
                html = html.replace(/((?:<li>.*?<\\/li>\\s*)+)/g, '<ul>$1</ul>');
                
                // Numbered Lists
                html = html.replace(/^\\s*\\d+\\.\\s+(.*?)$/gm, '<oli>$1</oli>');
                html = html.replace(/((?:<oli>.*?<\\/oli>\\s*)+)/g, '<ol>$1</ol>');
                html = html.replace(/<oli>/g, '<li>').replace(/<\\/oli>/g, '</li>');

                // Links
                html = html.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '<a href="$2" target="_blank" class="ai-summary-link">$1</a>');

                // Line breaks (convert remaining \n to <br/>)
                html = html.replace(/\\n/g, '<br/>');
                html = html.replace(/(<\\/(?:h1|h2|h3|ul|ol|li|p)>)\\s*<br\\s*\\/?>/gi, '$1');
                html = html.replace(/<br\\s*\\/?>\\s*(<(?:ul|ol|li|h1|h2|h3))/gi, '$1');
                
                return html;
            }

            function setSummaryText(text) {
                var el = byId('ai_summary_body');
                if (el) {
                    var rawText = text || getModeCfg().emptyText;
                    if (rawText === getModeCfg().emptyText || rawText === getModeCfg().loadingText) {
                        el.innerHTML = rawText;
                    } else {
                        el.innerHTML = parseMarkdownToHtml(rawText);
                    }
                }
            }

            function hasUsableSummaryText() {
                var el = byId('ai_summary_body');
                if (!el) return false;

                var txt = trimValue(el.innerText || '');
                if (!txt) return false;

                var cfg = getModeCfg();
                if (txt === cfg.emptyText) return false;
                if (txt === cfg.loadingText) return false;

                return true;
            }

            function expandSummarySection() {
                var bodyWrap = byId('ai_summary_body_wrap');
                if (bodyWrap) {
                    bodyWrap.className = 'ai-summary-body-wrap expanded';
                }
                syncToggleButtonLabel();
            }

            function collapseSummarySection() {
                var bodyWrap = byId('ai_summary_body_wrap');
                if (bodyWrap) {
                    bodyWrap.className = 'ai-summary-body-wrap collapsed';
                }
                syncToggleButtonLabel();
            }

            function isCollapsed() {
                var bodyWrap = byId('ai_summary_body_wrap');
                if (!bodyWrap) return true;
                return bodyWrap.className.indexOf('collapsed') !== -1;
            }

            function syncToggleButtonLabel() {
                var label = byId('ai_toggle_btn_text');
                if (!label) return;
                label.innerText = isCollapsed() ? 'Show' : 'Hide';
            }

            function setLoading(isLoading) {
                var loadingEl = byId('ai_summary_loading');
                var summaryBtn = byId('ai_btn_run_summary');
                var resBtn = byId('ai_btn_run_resnotes');
                var similarBtn = byId('ai_btn_run_similar');

                if (loadingEl) {
                    loadingEl.className = isLoading ? 'ai-summary-loading active' : 'ai-summary-loading';
                }

                [summaryBtn, resBtn, similarBtn].forEach(function(btn) {
                    if (!btn || btn.style.display === 'none') return;
                    btn.disabled = isLoading;
                    btn.style.opacity = isLoading ? '0.7' : '1';
                    btn.style.cursor = isLoading ? 'not-allowed' : 'pointer';
                });
            }

            function updateModeUI() {
                var cfg = getModeCfg();

                var titleEl = byId('ai_section_title');
                if (titleEl) titleEl.innerText = cfg.sectionTitle;

                var loadingTextEl = byId('ai_loading_text');
                if (loadingTextEl) loadingTextEl.innerText = cfg.loadingText;

                var summaryBtn = byId('ai_btn_run_summary');
                var resBtn = byId('ai_btn_run_resnotes');
                var similarBtn = byId('ai_btn_run_similar');

                if (summaryBtn) summaryBtn.classList.remove('ai-mode-active');
                if (resBtn) resBtn.classList.remove('ai-mode-active');
                if (similarBtn) similarBtn.classList.remove('ai-mode-active');

                if (currentMode === 'summary' && summaryBtn) {
                    summaryBtn.classList.add('ai-mode-active');
                } else if (currentMode === 'resNotes' && resBtn) {
                    resBtn.classList.add('ai-mode-active');
                } else if (currentMode === 'similarIssues' && similarBtn) {
                    similarBtn.classList.add('ai-mode-active');
                }

                var saveText = byId('ai_save_btn_text');
                if (saveText) saveText.innerText = cfg.saveLabel;

                updateResolutionStepsVisibility();
            }

            function showSaveButton() {
                var btn = byId('ai_summary_btn_save');
                if (btn) btn.style.display = 'inline-flex';
                updateModeUI();
            }

            function hideSaveButton() {
                var btn = byId('ai_summary_btn_save');
                if (btn) btn.style.display = 'none';
            }

            function setModeInternal(mode) {
                if (mode !== 'summary' && mode !== 'resNotes' && mode !== 'similarIssues') {
                    mode = 'summary';
                }
                if (mode === 'resNotes' && !isResolvedState()) {
                    mode = 'summary';
                }
                currentMode = mode;
                updateModeUI();

                if (lastGeneratedMode !== currentMode) {
                    setSummaryText(getModeCfg().emptyText);
                    hideSaveButton();
                }
            }

            function validateResNotesGeneration() {
                if (!isResolvedState()) {
                    g_form.addErrorMessage('Resolution notes can be generated only when the incident is in Resolved state.');
                    return false;
                }

                var resolutionSteps = getResolutionStepsValue();
                if (!resolutionSteps) {
                    g_form.addErrorMessage('Please fill Resolution steps before generating AI resolution notes.');
                    var input = getResolutionStepsEl();
                    if (input) input.focus();
                    return false;
                }
                return true;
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
                    if (parsed && typeof parsed === 'object') {
                        return parsed;
                    }
                } catch (e) {
                    // fall through
                }

                var start = trimmed.indexOf('{');
                var end = trimmed.lastIndexOf('}');
                if (start !== -1 && end !== -1 && end > start) {
                    try {
                        var sliced = trimmed.substring(start, end + 1);
                        var fallback = JSON.parse(sliced);
                        if (fallback && typeof fallback === 'object') {
                            return fallback;
                        }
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

                    // Fallback for old browsers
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

            function loadFromFormFallback(cfg) {
                if (currentMode === 'similarIssues') return false;
                var stored = trimValue(g_form.getValue('u_ai_summary') || '');
                if (stored) {
                    lastGeneratedMode = currentMode;
                    setSummaryText(stored);
                    expandSummarySection();
                    showSaveButton();
                    return true;
                }
                return false;
            }

            function generateForCurrentMode() {
                var cfg = getModeCfg();
                var ga;

                if (typeof g_form === 'undefined') {
                    return false;
                }

                if (!g_form.getUniqueValue()) {
                    g_form.addErrorMessage('Please save the record first.');
                    return false;
                }

                if (currentMode === 'resNotes' && !validateResNotesGeneration()) {
                    expandSummarySection();
                    updateResolutionStepsVisibility();
                    return false;
                }

                expandSummarySection();
                setSummaryText(cfg.loadingText);
                setLoading(true);
                hideSaveButton();

                ga = new GlideAjax('x_680668_snow_as_0.AISumIncidentAjax');
                ga.addParam('sysparm_name', cfg.ajaxMethod);
                ga.addParam('sysparm_sys_id', g_form.getUniqueValue());

                if (currentMode === 'resNotes') {
                    ga.addParam('sysparm_resolution_steps', getResolutionStepsValue());
                }

                ga.getXMLAnswer(function(answer) {
                    setLoading(false);

                    var response = parseAjaxAnswer(answer);
                    // Path A: success with content
                    if (response.status === 'success') {
                        var text = extractSummaryFromResponse(response);
                        //g_form.addInfoMessage("AVY. "+ text);
                        if (text) {
                            lastGeneratedMode = currentMode;
                            setSummaryText(text);
                            g_form.setValue(cfg.storageField, text);
                            expandSummarySection();
                            showSaveButton();
                            return;
                        }
                    }

                    // Path B: fallback to u_ai_summary form value (server may have persisted it)
                    if (loadFromFormFallback(cfg)) {
                        g_form.addInfoMessage('AI content loaded from the record.');
                        return;
                    }

                    // Path C: final failure
                    setSummaryText(cfg.emptyText);
                    g_form.addErrorMessage(response.message || 'AI generation failed.');
                    hideSaveButton();
                });

                return false;
            }

            function generateSummary(mode) {
                if (mode) {
                    setModeInternal(mode);
                }
                return generateForCurrentMode();
            }

            function toggleSummary() {
                if (isCollapsed()) {
                    expandSummarySection();
                } else {
                    collapseSummarySection();
                }
                return false;
            }

            function addToWorkNotes() {
                if (typeof g_form === 'undefined') return false;

                if (!hasUsableSummaryText()) {
                    g_form.addErrorMessage('No generated content available to save.');
                    return false;
                }

                var cfg = getModeCfg();
                var bodyEl = byId('ai_summary_body');
                var text = trimValue(bodyEl ? bodyEl.innerText : '');

                if (cfg.saveTarget === 'work_notes' || cfg.saveTarget === 'work_notes_similar') {
                    var note = (cfg.saveTarget === 'work_notes_similar' ? 'AI Similar issues:' : ' AI Summary : ') + text;
                        g_form.setValue('work_notes', note); g_form.addInfoMessage((cfg.saveTarget === 'work_notes_similar' ? 'Similar issues' : 'Summary') + ' added to Work notes. Save the record to persist it.');
                        return false;
                    }

                    if (cfg.saveTarget === 'dual_resolution') {
                        saveDualResolutionNotes(text);
                        return false;
                    }

                    return false;
                }

                function saveDualResolutionNotes(technicalNotes) {
                    if (!isResolvedState()) {
                        g_form.addErrorMessage('Incident must be in Resolved state to save resolution notes.');
                        return;
                    }

                    var resolutionSteps = getResolutionStepsValue();
                    if (!resolutionSteps) {
                        g_form.addErrorMessage('Resolution steps are required.');
                        return;
                    }

                    g_form.setValue('cause', technicalNotes);

                    setLoading(true);

                    var ga = new GlideAjax('x_680668_snow_as_0.AISumIncidentAjax');
                    ga.addParam('sysparm_name', 'closeNotes');
                    ga.addParam('sysparm_sys_id', g_form.getUniqueValue());
                    ga.addParam('sysparm_resolution_steps', resolutionSteps);
                    ga.addParam('sysparm_technical_notes', technicalNotes);

                    ga.getXMLAnswer(function(answer) {
                        setLoading(false);

                        var response = parseAjaxAnswer(answer);
                        var customerText = '';

                        if (response.status === 'success') {
                            customerText = extractSummaryFromResponse(response);
                        }

                        if (customerText) {
                            g_form.setValue('close_notes', customerText);
                            g_form.addInfoMessage('Technical notes added to Technical Resolution Notes and customer-facing notes added to Resolution Notes. Save the record to persist.');
                        } else {
                            g_form.addErrorMessage(response.message || 'Failed to generate customer-facing close notes.');
                        }
                    });
                }

                function setMode(mode) {
                    setModeInternal(mode);
                    return false;
                }

                function init() {
                    currentMode = 'summary';
                    lastGeneratedMode = null;

                    setModeInternal('summary');
                    hideSaveButton();
                    refreshResolutionButtonVisibility();

                    if (typeof g_form !== 'undefined') {
                        var summaryText = trimValue(g_form.getValue('u_ai_summary') || '');

                        if (summaryText) {
                            lastGeneratedMode = 'summary';
                            setSummaryText(summaryText);
                            expandSummarySection();
                        } else {
                            setSummaryText('');
                            collapseSummarySection();
                        }

                        if (shouldAutoOpenResNotes()) {
                            currentMode = 'resNotes';
                            updateModeUI();
                            setSummaryText(MODES.resNotes.emptyText);
                            hideSaveButton();

                            var bodyWrap = byId('ai_summary_body_wrap');
                            if (bodyWrap) {
                                bodyWrap.className = 'ai-summary-body-wrap expanded';
                            }

                            syncToggleButtonLabel();
                            updateResolutionStepsVisibility();

                            var input = getResolutionStepsEl();
                            if (input) {
                                window.setTimeout(function() {
                                    input.focus();
                                }, 50);
                            }
                        }
                    } else {
                        setSummaryText('');
                        collapseSummarySection();
                    }
                }

                function handleStateChange() {
                    refreshResolutionButtonVisibility();

                    if (shouldAutoOpenResNotes()) {
                        currentMode = 'resNotes';
                        updateModeUI();
                        setSummaryText(MODES.resNotes.emptyText);
                        hideSaveButton();

                        var bodyWrap = byId('ai_summary_body_wrap');
                        if (bodyWrap) {
                            bodyWrap.className = 'ai-summary-body-wrap expanded';
                        }

                        syncToggleButtonLabel();
                        updateResolutionStepsVisibility();

                        var input = getResolutionStepsEl();
                        if (input) {
                            window.setTimeout(function() {
                                try {
                                    input.focus();
                                } catch (e) {}
                            }, 100);
                        }
                    } else if (!isResolvedState() && currentMode === 'resNotes') {
                        currentMode = 'summary';
                        updateModeUI();

                        if (lastGeneratedMode !== 'summary') {
                            setSummaryText(MODES.summary.emptyText);
                        }
                        hideSaveButton();
                    }

                    return true;
                }

                return {
                    init: init,
                    setMode: setMode,
                    generateSummary: generateSummary,
                    toggleSummary: toggleSummary,
                    addToWorkNotes: addToWorkNotes,
                    handleStateChange: handleStateChange
                };
            })();`,
        script_name: 'AISummaryFormatter',
        ui_type: '10',
        use_scoped_format: 'false',
    },
})
