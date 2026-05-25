import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['a8e59b6b833443106e79c296feaad37b'],
    table: 'sys_ui_macro',
    data: {
        active: true,
        category: 'general',
        name: 'sn_ai_summary_task',
        scoped_name: 'x_680668_snow_as_0_sn_ai_summary_task',
        xml: `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide">

    <j:set var="jvar_user_name" value="\${gs.getUser().getFirstName()}" />
    <g:requires name="x_680668_snow_as_0.AISummaryreqTask.jsdbx" includes="true" />

    <table style="width:100%; border-collapse:collapse;">
        <tr>
            <td style="width:100%; padding:0;">
                <style>
                    .ai-task-summary-container {
                        padding: 16px;
                        position: relative;
                    }

                    .ai-task-summary-card {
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

                    .ai-task-summary-logo-wrap {
                        position: absolute;
                        left: -15px;
                        top: 50%;
                        transform: translateY(-50%);
                        width: 110px;
                        height: 110px;
                        z-index: 2;
                        filter: drop-shadow(0 8px 15px rgba(0,0,0,0.1));
                    }

                    .ai-task-summary-logo-wrap img {
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                    }

                    .ai-task-summary-text-side {
                        display: flex;
                        flex-direction: column;
                        min-width: 0;
                        padding-right: 20px;
                    }

                    .ai-task-summary-title {
                        font-size: 20px;
                        font-weight: 700;
                        color: #0f172a;
                        letter-spacing: -0.01em;
                    }

                    .ai-task-summary-user-name {
                        color: #1e40af;
                        position: relative;
                        display: inline-block;
                    }

                    .ai-task-summary-actions-side {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }

                    .ai-task-summary-btn {
                        background: rgba(255, 255, 255, 0.5);
                        border: 1px solid rgba(255, 255, 255, 0.8);
                        backdrop-filter: blur(8px);
                        border-radius: 14px;
                        padding: 8px 18px;
                        font-size: 13px;
                        font-weight: 600;
                        color: #334155;
                        cursor: pointer;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        transition: all 0.2s ease;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.02);
                        white-space: nowrap;
                    }

                    .ai-task-summary-btn:hover {
                        background: rgba(255, 255, 255, 0.8);
                        transform: translateY(-2px);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
                        color: #0f172a;
                    }

                    .ai-task-summary-btn svg {
                        width: 16px;
                        height: 16px;
                        opacity: 0.8;
                    }

                    .ai-task-summary-body-wrap {
                        padding: 0 16px;
                        overflow: hidden;
                        transition: max-height 0.3s ease, opacity 0.3s ease;
                    }

                    .ai-task-summary-body-wrap.collapsed {
                        max-height: 0;
                        opacity: 0;
                        padding-top: 0;
                        padding-bottom: 0;
                    }

                    .ai-task-summary-body-wrap.expanded {
                        max-height: 1000px;
                        opacity: 1;
                        padding-top: 15px;
                        padding-bottom: 20px;
                    }

                    .ai-task-summary-loading {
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

                    .ai-task-summary-loading.active {
                        display: flex;
                    }

                    .ai-task-summary-result-card {
                        background: white;
                        border-radius: 20px;
                        padding: 25px;
                        border: 1px solid #e2e8f0;
                        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
                        margin-left: 70px;
                    }

                    .ai-task-summary-label {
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

                    .ai-task-summary-label::after {
                        content: '';
                        height: 1px;
                        background: #f1f5f9;
                        flex: 1;
                    }

                    .ai-task-summary-text {
                        font-size: 15px;
                        line-height: 1.7;
                        color: #334155;
                        white-space: pre-wrap;
                    }

                    @media (prefers-color-scheme: dark) {
                        .ai-task-summary-card {
                            background: linear-gradient(90deg, #064e3b 0%, #1e3a8a 50%, #312e81 100%);
                            border-color: rgba(255, 255, 255, 0.15);
                        }
                        .ai-task-summary-title { color: #f8fafc; }
                        .ai-task-summary-user-name { color: #93c5fd; }
                        .ai-task-summary-btn {
                            background: rgba(15, 23, 42, 0.4);
                            border-color: rgba(255, 255, 255, 0.1);
                            color: #e2e8f0;
                        }
                        .ai-task-summary-result-card, .ai-task-summary-loading {
                            background: #0f172a;
                            border-color: #334155;
                        }
                        .ai-task-summary-text { color: #cbd5e1; }
                    }

                    @media (max-width: 1000px) {
                        .ai-task-summary-card { flex-direction: column; padding: 60px 25px 25px 25px; align-items: flex-start; }
                        .ai-task-summary-logo-wrap { top: 0; transform: translateY(-30%); left: 30px; }
                        .ai-task-summary-result-card { margin-left: 0; }
                        .ai-task-summary-actions-side { width: 100%; margin-top: 15px; justify-content: flex-start; flex-wrap: wrap; }
                    }
                </style>

                <div class="ai-task-summary-container">
                    <div class="ai-task-summary-logo-wrap">
                        <img src="x_680668_snow_as_0.ai-sum-logo.gif" alt="AI Assistant Logo" />
                    </div>

                    <div class="ai-task-summary-card">
                        <div class="ai-task-summary-text-side">
                            <div class="ai-task-summary-title">
                                Hello , <span class="ai-task-summary-user-name">\${jvar_user_name}</span>..! welcome to Bravo AI assistant ✨🤖
                            </div>
                        </div>
                        
                        <div class="ai-task-summary-actions-side">
                            <button id="ai_task_btn_run_summary" class="ai-task-summary-btn" type="button" onclick="return AISummaryreqTask.generateSummary();">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                                <span>summarise request</span>
                            </button>

                            <button id="ai_task_btn_toggle" class="ai-task-summary-btn" type="button" onclick="return AISummaryreqTask.toggleSummary();">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                <span id="ai_task_toggle_btn_text">Show</span>
                            </button>
                        </div>
                    </div>

                    <div id="ai_task_summary_body_wrap" class="ai-task-summary-body-wrap collapsed">
                        <!-- Loading -->
                        <div id="ai_task_summary_loading" class="ai-task-summary-loading">
                            <img src="x_680668_snow_as_0.ai-loading-icon.gif" style="width:32px; height:32px;" alt="loading" />
                            <span id="ai_task_loading_text" style="font-weight:700; color:#475569;">Generating request summary...❇️Note:This is AI generated content</span>
                        </div>

                        <!-- Results -->
                        <div class="ai-task-summary-result-card">
                            <div id="ai_task_section_title" class="ai-task-summary-label">Summary</div>
                            <div id="ai_task_summary_body" class="ai-task-summary-text">No summary available.</div>
                        </div>
                    </div>
                </div>
            </td>
        </tr>
    </table>

    <script>
        <![CDATA[
        AISummaryreqTask.init();
        ]]>
    </script>
</j:jelly>`,
    },
})
