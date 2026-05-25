import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// Final Safe Attempt - Sidebar Integration

// 1. Screen Collection (The Container)
const aiScreenType = Record({
    $id: Now.ID['st_ai_assist_v3'],
    table: 'sys_ux_screen_type',
    data: {
        name: 'AI Assistant',
        active: true,
        description: 'AI Assistant for SOW',
    },
})

// 2. Define the UX App Route (Required for sidebar icons in SOW)
Record({
    $id: Now.ID['ar_ai_assist_v3'],
    table: 'sys_ux_app_route',
    data: {
        name: 'AI Assistant Route',
        route_type: 'ai-assistant',
        active: true,
        app_config: '836a62e2c7022010099a308dc7c26012',
        screen_type: aiScreenType,
        fields: 'sys_id',
        // Using icon property directly on the route as indicated by user research
        // @ts-ignore
        icon: 'gear-outline',
        extension_point: '728ec88c43fa2110f20fff53e9b8f278',
        interoperable: 'false',
        order: '900',
        parent_macroponent: '76a83a645b122010b913030a1d81c780',
    },
})

// 3. UX Screen (The Link)
const aiScreen = Record({
    $id: Now.ID['screen_ai_assist_v3'],
    table: 'sys_ux_screen',
    data: {
        name: 'AI Assistant Screen',
        screen_type: aiScreenType,
        active: true,
        app_config: '836a62e2c7022010099a308dc7c26012',
        macroponent: 'd4ee5791ca234123af536d439a482481',
        order: 100,
        disable_auto_reflow: false,
        disable_interoperable: 'false',
        sys_domain: 'global',
        sys_domain_path: '/',
    },
})

// 4. Deactivate the persistent top-bar button override
Record({
    $id: Now.ID['678f05c883c507106e79c296feaad32e'],
    table: 'sys_ux_form_action',
    data: {
        active: false, // Removes the 'AI Assistant' button from SOW top bar
        action_type: 'ui_action',
        name: 'AI Summary',
        specificity: '20',
        table: 'incident',
        ui_action: '9dc76622b99e4a26a39b5256553a8489',
    },
})

// 5. Sidebar Extension (The Icon)
Record({
    $id: Now.ID['ex_ai_assist_v3'],
    table: 'sys_ux_extension',
    data: {
        name: 'AI Assistant Extension',
        active: true,
        extension_point: '728ec88c43fa2110f20fff53e9b8f278', // SOW - Sidebar tabs top
        type: 'screen',
        target_screen: aiScreen,
        order: 50,
        props: JSON.stringify({
            icon: 'wand-outline', // Changed from gif to a native SVG icon name
            label: 'AI Assistant',
            tooltip: 'AI Assistant',
        }),
    },
})



