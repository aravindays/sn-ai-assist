import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// 1. Update the UI Action to be the entry point
// We'll use a standard icon since custom images aren't supported in the action bar directly
Record({
    $id: Now.ID['9dc76622b99e4a26a39b5256553a8489'],
    table: 'sys_ui_action',
    data: {
        table: 'incident',
        name: 'AI Assistant',
        active: false,
        action_name: 'x_680668_snow_as_0_ai_assistant_ws',
        image: 'x_680668_snow_as_0.ai-sum-logo.gif',
        form_button: true,
        client: true,
        ui11_compatible: true,
        onclick: 'jetOpenAISummaryPanel()',
        script: `function jetOpenAISummaryPanel() {
    if (typeof g_form === 'undefined') return false;
    var sysId = g_form.getUniqueValue();
    if (!sysId) {
        g_form.addErrorMessage('Please save the incident first.');
        return false;
    }
    var panelUrl = '/x_680668_snow_as_0_ai_summary_ws.do?sys_id=' + sysId + '&view=workspace';
    window.open(panelUrl, 'ai_summary_panel', 'width=460,height=720,scrollbars=yes,resizable=yes');
    return false;
}`,
        // Strictly Classic only. This removes the button from SOW Action Bar.
        show_form_button_v2: false,
        is_configurable_workspace: false,
        show_insert: true,
        show_update: true,
        client_script_v2: `function onClick(g_form, inputs, outputs, helpers) {
    var sysId = g_form.getUniqueValue();
    if (!sysId) {
        g_form.addErrorMessage('Please save the incident first.');
        return;
    }
    
    // Fixed: Use relative URL and helpers.modal
    var panelUrl = '/x_680668_snow_as_0_ai_summary_ws.do?sys_id=' + sysId + '&view=workspace';
    
    if (helpers && helpers.modal) {
        helpers.modal.open({
            url: panelUrl,
            title: 'AI Assistant',
            size: 'md',
            height: '100%'
        });
    } else {
        window.open(panelUrl, 'ai_summary_panel', 'width=460,height=720,scrollbars=yes,resizable=yes');
    }
}`,
        form_action: true,
        form_button_v2: true,
        form_context_menu: false,
        form_link: false,
        form_menu_button_v2: false,
        format_for_configurable_workspace: false,
        isolate_script: false,
        list_action: false,
        list_banner_button: false,
        list_button: false,
        list_choice: false,
        list_context_menu: false,
        list_link: false,
        list_save_with_form_button: false,
        order: 100,
        show_form_icon_only: 'false',
        show_list_icon_only: 'false',
        show_multiple_update: false,
        show_query: false,
        sys_domain: 'global',
        sys_domain_path: '/',
        ui16_compatible: false,
    },
})
