import React, { useState, useEffect } from 'react';
import * as api from '../services/api';
import { Button } from '@servicenow/react-components/Button';
import SummaryPanel from '../components/SummaryPanel';
import ResolutionPanel from '../components/ResolutionPanel';
import CloseNotesPanel from '../components/CloseNotesPanel';
import SimilarIssuesPanel from '../components/SimilarIssuesPanel';
import '../styles/app.css';
import './AISummaryWorkspace.css';

type TabType = 'summary' | 'resolution' | 'close' | 'similar';

export default function AISummaryWorkspace() {
    const [sysId, setSysId] = useState<string | null>(null);
    const [incident, setIncident] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<TabType>('summary');
    
    // State for Summary
    const [summary, setSummary] = useState('');
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState('');
    const [lastGenerated, setLastGenerated] = useState('');
    const [copied, setCopied] = useState(false);
    const [summarySaving, setSummarySaving] = useState(false);

    // State for Resolution Notes
    const [resNotes, setResNotes] = useState('');
    const [resLoading, setResLoading] = useState(false);
    const [resError, setResError] = useState('');
    const [resSaving, setResSaving] = useState(false);

    // State for Close Notes
    const [closeNotes, setCloseNotes] = useState('');
    const [closeLoading, setCloseLoading] = useState(false);
    const [closeError, setCloseError] = useState('');
    const [closeSaving, setCloseSaving] = useState(false);

    // State for Similar Issues
    const [similarResult, setSimilarResult] = useState<any>(null);
    const [similarLoading, setSimilarLoading] = useState(false);
    const [similarError, setSimilarError] = useState('');

    useEffect(() => {
        let id: string | null = null;
        try {
            const params = new URLSearchParams(window?.location?.search || "");
            id = params.get('sys_id');
        } catch (e) {}

        if (id) {
            setSysId(id);
            loadIncident(id);
        } else {
            setSummaryError('No incident context found. Please open from an incident record.');
        }
    }, []);

    const loadIncident = async (id: string) => {
        try {
            const data = await api.getIncident(id);
            if (data && data.sys_id) {
                setIncident(data);
            } else {
                setSummaryError('Record not found.');
            }
        } catch (err: any) {
            setSummaryError('Failed to load incident data: ' + err.message);
        }
    };

    const handleGenerateSummary = async () => {
        if (!sysId) return;
        setSummaryLoading(true);
        setSummaryError('');
        try {
            const res = await api.generateSummary(sysId);
            if (res.status === 'success') {
                const text = res.summary || (res.summary_b64 ? atob(res.summary_b64) : '');
                setSummary(text);
                setLastGenerated(new Date().toLocaleTimeString());
            } else {
                setSummaryError(res.message || 'Generation failed');
            }
        } catch (err: any) {
            setSummaryError(err.message);
        } finally {
            setSummaryLoading(false);
        }
    };

    const handleGenerateResNotes = async (steps: string) => {
        if (!sysId || !steps.trim()) return;
        setResLoading(true);
        setResError('');
        try {
            const res = await api.generateResNotes(sysId, steps);
            if (res.status === 'success') {
                const text = res.summary || (res.summary_b64 ? atob(res.summary_b64) : '');
                setResNotes(text);
            } else {
                setResError(res.message || 'Generation failed');
            }
        } catch (err: any) {
            setResError(err.message);
        } finally {
            setResLoading(false);
        }
    };

    const handleGenerateCloseNotes = async (steps: string, techNotes: string) => {
        if (!sysId) return;
        setCloseLoading(true);
        setCloseError('');
        try {
            const res = await api.generateCloseNotes(sysId, steps, techNotes);
            if (res.status === 'success') {
                const text = res.summary || (res.summary_b64 ? atob(res.summary_b64) : '');
                setCloseNotes(text);
            } else {
                setCloseError(res.message || 'Generation failed');
            }
        } catch (err: any) {
            setCloseError(err.message);
        } finally {
            setCloseLoading(false);
        }
    };

    const handleFindSimilar = async () => {
        if (!sysId) return;
        setSimilarLoading(true);
        setSimilarError('');
        try {
            const res = await api.findSimilarIssues(sysId);
            setSimilarResult(res);
        } catch (err: any) {
            setSimilarError(err.message);
        } finally {
            setSimilarLoading(false);
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSaveToRecord = async (field: string, value: string, setSaving: (s: boolean) => void, setError: (e: string) => void) => {
        if (!sysId || !value) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/now/table/incident/${sysId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-UserToken': (window as any).g_ck || '',
                },
                body: JSON.stringify({
                    [field]: field === 'work_notes' ? `AI Assistant:\n${value}` : value
                })
            });
            if (!res.ok) {
                setError(`Failed to save to ${field}`);
            }
        } catch (err: any) {
            setError(`Error saving to ${field}: ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="ai-panel">
            <header className="ai-header">
                <span className="ai-header-icon">✨</span>
                <span className="ai-header-title">AI ASSISTANT</span>
            </header>

            <div className="ai-ws-banner">
                <div className="ai-ws-logo-wrap">
                    <img src="x_680668_snow_as_0.ai-sum-logo.gif" alt="AI Logo" />
                </div>
                <div className="ai-ws-banner-left">
                    <div style={{ fontSize: '15px', color: '#0f172a' }}>
                        Hello👋, <span style={{ color: '#1e40af', fontWeight: 'bold' }}>Agent</span>..! welcome to AI assistant✨
                    </div>
                </div>
                <div className="ai-ws-banner-right">
                    <button className="ai-ws-btn" onClick={handleGenerateSummary}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '14px', height: '14px'}}>
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        </svg>
                        Generate Summary
                    </button>
                    <button className="ai-ws-btn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '14px', height: '14px'}}>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                        Show
                    </button>
                </div>
            </div>

            <div className="ai-ws-tabs">
                <Button 
                    label="Summary" 
                    variant={activeTab === 'summary' ? 'primary' : 'secondary'} 
                    size="sm"
                    onClick={() => setActiveTab('summary')}
                />
                <Button 
                    label="Resolution Notes" 
                    variant={activeTab === 'resolution' ? 'primary' : 'secondary'} 
                    size="sm"
                    onClick={() => setActiveTab('resolution')}
                />
                <Button 
                    label="Close Notes" 
                    variant={activeTab === 'close' ? 'primary' : 'secondary'} 
                    size="sm"
                    onClick={() => setActiveTab('close')}
                />
                <Button 
                    label="Similar Issues" 
                    variant={activeTab === 'similar' ? 'primary' : 'secondary'} 
                    size="sm"
                    onClick={() => setActiveTab('similar')}
                />
            </div>

            <main className="ai-content">
                {activeTab === 'summary' && (
                    <SummaryPanel 
                        summary={summary}
                        loading={summaryLoading}
                        error={summaryError}
                        lastGenerated={lastGenerated}
                        onGenerate={handleGenerateSummary}
                        onCopy={() => handleCopy(summary)}
                        onSave={() => handleSaveToRecord('work_notes', summary, setSummarySaving, setSummaryError)}
                        copied={copied}
                        saving={summarySaving}
                    />
                )}

                {activeTab === 'resolution' && (
                    <ResolutionPanel 
                        loading={resLoading}
                        error={resError}
                        result={resNotes}
                        onGenerate={handleGenerateResNotes}
                        onSave={() => handleSaveToRecord('close_notes', resNotes, setResSaving, setResError)}
                        saving={resSaving}
                    />
                )}

                {activeTab === 'close' && (
                    <CloseNotesPanel 
                        loading={closeLoading}
                        error={closeError}
                        result={closeNotes}
                        onGenerate={handleGenerateCloseNotes}
                        onSave={() => handleSaveToRecord('close_notes', closeNotes, setCloseSaving, setCloseError)}
                        saving={closeSaving}
                    />
                )}

                {activeTab === 'similar' && (
                    <SimilarIssuesPanel 
                        loading={similarLoading}
                        error={similarError}
                        result={similarResult}
                        onSearch={handleFindSimilar}
                    />
                )}
            </main>
        </div>
    );
}
