const BASE = '/api/x_680668_snow_as_0/ai_summary'

function getHeaders(): Record<string, string> {
    return {
        'Content-Type': 'application/json',
        'X-UserToken': (window as any).g_ck || '',
    }
}

async function request(url: string, options?: RequestInit) {
    const res = await fetch(url, { ...options, headers: getHeaders() })
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: { message: res.statusText } }))
        throw new Error(err.error?.message || err.result?.error?.message || `Request failed: ${res.status}`)
    }
    return res.json()
}

/**
 * Get incident data using ServiceNow's built-in Table API.
 * This avoids dependency on our custom REST API for basic data retrieval.
 */
export async function getIncident(sysId: string) {
    const url = `/api/now/table/incident/${sysId}?sysparm_fields=sys_id,number,short_description,state&sysparm_display_value=all`
    const res = await fetch(url, { headers: getHeaders() })
    if (!res.ok) {
        throw new Error(`Failed to load incident: ${res.status}`)
    }
    const data = await res.json()
    const rec = data.result || {}
    return {
        sys_id: rec.sys_id?.value || sysId,
        number: rec.number?.value || '',
        short_description: rec.short_description?.value || '',
        state: rec.state?.value || '0',
        state_display: rec.state?.display_value || '',
    }
}

export async function generateSummary(sysId: string) {
    return request(`${BASE}/summarize`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId }),
    })
}

export async function generateResNotes(sysId: string, steps: string) {
    return request(`${BASE}/resnotes`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId, resolution_steps: steps }),
    })
}

export async function generateCloseNotes(sysId: string, steps: string, notes: string) {
    return request(`${BASE}/closenotes`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId, resolution_steps: steps, technical_notes: notes }),
    })
}

export async function generateKb(sysId: string) {
    return request(`${BASE}/kb/generate`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId }),
    })
}

export async function forceCreateKb(sysId: string) {
    return request(`${BASE}/kb/force-create`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId }),
    })
}

export async function findSimilarIssues(sysId: string) {
    return request(`${BASE}/similar_issues`, {
        method: 'POST',
        body: JSON.stringify({ incident_sys_id: sysId }),
    })
}
