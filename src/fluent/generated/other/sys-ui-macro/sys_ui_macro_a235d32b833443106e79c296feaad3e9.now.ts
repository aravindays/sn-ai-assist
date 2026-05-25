import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['a235d32b833443106e79c296feaad3e9'],
    table: 'sys_ui_macro',
    data: {
        active: true,
        category: 'general',
        name: 'sn_ai_summary',
        scoped_name: 'x_680668_snow_as_0_sn_ai_summary',
        xml: `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide">

    <j:set var="jvar_user_name" value="\${gs.getUser().getFirstName()}" />
    <g:requires name="x_680668_snow_as_0.AISummaryFormatter.jsdbx" includes="true" />

    <table style="width:100%; border-collapse:collapse;">
        <tr>
            <td style="width:100%; padding:0;">
                <style>
                    .ai-summary-container {
                        padding: 16px;
                        position: relative;
                    }

                    .ai-summary-card {
                        background: linear-gradient(90deg, #dcfce7 0%, #dbeafe 50%, #e0e7ff 100%);
                        border-radius: 40px;
                        padding: 10px 40px 10px 85px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
                        border: 1px solid rgba(255, 255, 255, 0.5);
                        min-height: 80px;
                        position: relative;
                        transition: all 0.4s ease;
                    }

                    .ai-summary-logo-wrap {
                        position: absolute;
                        left: -15px;
                        top: 50%;
                        transform: translateY(-50%);
                        width: 110px;
                        height: 110px;
                        z-index: 2;
                        filter: drop-shadow(0 8px 15px rgba(0,0,0,0.1));
                    }

                    .ai-summary-logo-wrap img {
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                    }

                    .ai-summary-text-side {
                        display: flex;
                        flex-direction: column;
                        min-width: 0;
                        padding-right: 20px;
                    }

                    .ai-summary-title {
                        font-size: 20px;
                        font-weight: 700;
                        color: #0f172a;
                        letter-spacing: -0.01em;
                    }

                    .ai-summary-user-name {
                        color: #1e40af;
                        position: relative;
                        display: inline-block;
                    }

                    .ai-summary-actions-side {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }

                    .ai-summary-btn {
                        background: transparent;
                        border: 1px solid rgba(255, 255, 255, 0.8);
                        backdrop-filter: blur(8px);
                        border-radius: 10px;
                        padding: 8px 18px;
                        font-size: 13px;
                        font-weight: bold;
                        color: #334155;
                        cursor: pointer;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        transition: all 0.2s ease;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.02);
                        white-space: nowrap;
                    }

                    .ai-summary-btn:hover {
                        background: rgba(255, 255, 255, 0.8);
                        transform: translateY(-2px);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
                        color: #0f172a;
                    }

                    .ai-summary-btn svg {
                        width: 16px;
                        height: 16px;
                        opacity: 0.8;
                    }

                    .ai-summary-body-wrap {
                        padding: 0 16px;
                        overflow: hidden;
                        transition: max-height 0.3s ease, opacity 0.3s ease;
                    }

                    .ai-summary-body-wrap.collapsed {
                        max-height: 0;
                        opacity: 0;
                        padding-top: 0;
                        padding-bottom: 0;
                    }

                    .ai-summary-body-wrap.expanded {
                        max-height: 1000px;
                        opacity: 1;
                        padding-top: 15px;
                        padding-bottom: 20px;
                    }

                    .ai-summary-loading {
                        display: none;
                        align-items: center;
                        gap: 12px;
                        padding: 15px 25px;
                        background: white;
                        border-radius: 20px;
                        border: 1px solid #e2e8f0;
                        margin-bottom: 15px;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.03);
                    }

                    .ai-summary-loading.active {
                        display: flex;
                    }

                    .ai-summary-result-card {
                        background: white;
                        border-radius: 20px;
                        padding: 25px;
                        border: 1px solid #e2e8f0;
                        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
                        margin-left: 70px;
                    }

                    .ai-summary-label {
                        font-size: 11px;
                        font-weight: 800;
                        color: #94a3b8;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 15px;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }

                    .ai-summary-label::after {
                        content: '';
                        height: 1px;
                        background: #f1f5f9;
                        flex: 1;
                    }

                    .ai-summary-text {
                        font-size: 15px;
                        line-height: 1.7;
                        color: #334155;
                        white-space: pre-wrap;
                    }

                    .ai-res-input-container {
                        display: none;
                        margin-bottom: 15px;
                        margin-left: 70px;
                    }

                    .ai-res-textarea {
                        width: 100%;
                        min-height: 120px;
                        border: 2px solid #86efac;
                        border-radius: 18px;
                        padding: 15px;
                        font-size: 14px;
                        background: #f0fdf4;
                        color: #14532d;
                        resize: vertical;
                        box-sizing: border-box;
                    }

                    .ai-summary-link {
                        color: #2563eb;
                        text-decoration: none;
                        font-weight: 600;
                        padding: 2px 6px;
                        background: #eff6ff;
                        border-radius: 6px;
                        transition: all 0.2s ease;
                    }

                    .ai-summary-link:hover {
                        background: #dbeafe;
                        text-decoration: underline;
                    }

                    @media (prefers-color-scheme: dark) {
                        .ai-summary-card {
                            background: linear-gradient(90deg, #064e3b 0%, #1e3a8a 50%, #312e81 100%);
                            border-color: rgba(255, 255, 255, 0.15);
                        }
                        .ai-summary-title { color: #f8fafc; }
                        .ai-summary-user-name { color: #93c5fd; }
                        .ai-summary-btn {
                            background: transparent;
                            border-color: rgba(255, 255, 255, 0.1);
                            color: #e2e8f0;
                        }
                        .ai-summary-result-card, .ai-summary-loading {
                            background: #0f172a;
                            border-color: #334155;
                        }
                        .ai-summary-text { color: #cbd5e1; }
                        .ai-res-textarea {
                            background: #064e3b;
                            color: #dcfce7;
                            border-color: #059669;
                        }
                        .ai-summary-link {
                            color: #60a5fa;
                            background: rgba(59, 130, 246, 0.15);
                        }
                        .ai-summary-link:hover {
                            background: rgba(59, 130, 246, 0.25);
                        }
                    }

                    @media (max-width: 1000px) {
                        .ai-summary-card { flex-direction: column; padding: 60px 25px 25px 25px; align-items: flex-start; }
                        .ai-summary-logo-wrap { top: 0; transform: translateY(-30%); left: 30px; }
                        .ai-summary-result-card, .ai-res-input-container { margin-left: 0; }
                        .ai-summary-actions-side { width: 100%; margin-top: 15px; justify-content: flex-start; flex-wrap: wrap; }
                    }
                </style>

                <div class="ai-summary-container">
                    <div class="ai-summary-card">
                        <div class="ai-summary-logo-wrap">
                            <img src="x_680668_snow_as_0.ai-sum-logo.gif" alt="AI Assistant Logo" />
                        </div>
                        
                        <div class="ai-summary-text-side">
                            <div class="ai-summary-title">
                                Hello👋, <span class="ai-summary-user-name">\${jvar_user_name}</span>..! welcome to AI assistant✨
                            </div>
                        </div>
                        
                        <div class="ai-summary-actions-side">
                            <button id="ai_btn_run_summary" class="ai-summary-btn" type="button" onclick="return AISummaryFormatter.generateSummary('summary');">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                                <span>Generate Summary</span>
                            </button>

                            <button id="ai_btn_run_resnotes" class="ai-summary-btn" type="button" style="display:none" onclick="return AISummaryFormatter.generateSummary('resNotes');">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                                <span>Resolution notes</span>
                            </button>

                            <button id="ai_summary_btn_toggle" class="ai-summary-btn" type="button" onclick="return AISummaryFormatter.toggleSummary();">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                <span id="ai_toggle_btn_text">Show</span>
                            </button>

                            <button id="ai_btn_run_similar" class="ai-summary-btn" type="button" onclick="return AISummaryFormatter.generateSummary('similarIssues');">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <span>Similar issues</span>
                            </button>

                            <button id="ai_summary_btn_save" class="ai-summary-btn" type="button" style="display:none" onclick="return AISummaryFormatter.addToWorkNotes();">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                                <span id="ai_save_btn_text">Add to Work notes</span>
                            </button>
                        </div>
                    </div>

                    <div id="ai_summary_body_wrap" class="ai-summary-body-wrap collapsed">
                        <!-- Loading -->
                        <div id="ai_summary_loading" class="ai-summary-loading">
                            <img src="x_680668_snow_as_0.ai-loading-icon.gif" style="width:32px; height:32px;" alt="loading" />
                            <span id="ai_loading_text" style="font-weight:700; color:#475569;">Generating AI summary...</span>
                        </div>

                        <!-- Res Notes Input -->
                        <div id="ai_resolution_steps_wrap" class="ai-res-input-container">
                            <div class="ai-summary-result-card" style="border-left: 6px solid #4ade80;">
                                <div class="ai-summary-label">Input resolution details</div>
                                <textarea id="ai_resolution_steps" class="ai-res-textarea" placeholder="Describe the steps you took to resolve this record..."></textarea>
                                <div style="margin-top:15px; display:flex; justify-content:flex-end;">
                                    <button class="ai-summary-btn" style="background:#22c55e; color:white; border:none;" onclick="return AISummaryFormatter.generateSummary('resNotes');">
                                        Analyze with AI
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Results -->
                        <div class="ai-summary-result-card">
                            <div id="ai_section_title" class="ai-summary-label">Summary</div>
                            <div id="ai_summary_body" class="ai-summary-text">Waiting for generation...</div>
                        </div>
                    </div>
                </div>
            </td>
        </tr>
    </table>

    <script>
        <![CDATA[
        AISummaryFormatter.init();
        ]]>
    </script>
</j:jelly>`,
    },
})
