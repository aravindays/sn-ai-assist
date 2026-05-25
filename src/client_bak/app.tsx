import React, { useState, useEffect } from 'react';
import { Tabs } from '@servicenow/react-components/Tabs';
import { Button } from '@servicenow/react-components/Button';
import SummaryPanel from './components/SummaryPanel';
import ResolutionPanel from './components/ResolutionPanel';
import KnowledgeModal from './components/KnowledgeModal';
import LoadingSpinner from './components/LoadingSpinner';
import * as api from './services/api';
import './styles/app.css';

function getSysId(): string {
    const params = new URLSearchParams(window.location.search);
    return params.get('sys_id') || '';
}

function getAction(): string {
    const params = new URLSearchParams(window.location.search);
    return params.get('action') || '';
}

export default function App() {
    const [sysId] = useState(getSysId);
    const [initialAction] = useState(getAction);
    const [activeTab, setActiveTab] = useState(0);
    const [incidentState, setIncidentState] = useState(0);
    const [summary, setSummary] = useState('');
    const [lastGenerated, setLastGenerated] = useState('');
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState('');
    const [copied, setCopied] = useState(false);
    const [resLoading, setResLoading] = useState(false);
    const [resError, setResError] = useState('');
    const [resResult, setResResult] = useState('');
    const [kbOpen, setKbOpen] = useState(false);
    const [kbLoading, setKbLoading] = useState(false);
    const [kbError, setKbError] = useState('');
    const [kbResult, setKbResult] = useState<any>(null);
    const [pageLoading, setPageLoading] = useState(true);

    useEffect(() => {
        if (!sysId) { setPageLoading(false); return; }
        api.getIncident(sysId).then((res: any) => {
            const data = res.result || res;
            setIncidentState(Number(data.state) || 0);
            if (data.summary) { setSummary(data.summary); setLastGenerated(data.summary_updated || ''); }
        }).catch(() => {}).finally(() => {
            setPageLoading(false);
            if (initialAction === 'generate_kb') {
                setTimeout(() => handleKbGenerate(), 500);
            }
        });
    }, [sysId]);

    const handleGenerate = async () => {
        setSummaryLoading(true); setSummaryError('');
        try {
            const res = await api.generateSummary(sysId);
            const data = res.result || res;
            setSummary(data.summary || data.text || '');
            setLastGenerated(new Date().toLocaleTimeString());
        } catch (e: any) { setSummaryError(e.message); }
        finally { setSummaryLoading(false); }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(summary);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleResGenerate = async (steps: string) => {
        setResLoading(true); setResError('');
        try {
            const res = await api.generateResNotes(sysId, steps);
            const data = res.result || res;
            setResResult(data.resolution_notes || data.text || '');
        } catch (e: any) { setResError(e.message); }
        finally { setResLoading(false); }
    };

    const handleKbGenerate = async () => {
        setKbOpen(true); setKbLoading(true); setKbError(''); setKbResult(null);
        try {
            const res = await api.generateKb(sysId);
            setKbResult(res.result || res);
        } catch (e: any) { setKbError(e.message); }
        finally { setKbLoading(false); }
    };

    const handleForceCreate = async () => {
        setKbLoading(true); setKbError(''); setKbResult(null);
        try {
            const res = await api.forceCreateKb(sysId);
            setKbResult(res.result || res);
        } catch (e: any) { setKbError(e.message); }
        finally { setKbLoading(false); }
    };

    if (!sysId) return <div className="ai-empty">No incident selected. Pass ?sys_id= parameter.</div>;
    if (pageLoading) return <LoadingSpinner message="Loading incident data..." />;

    const isResolved = incidentState === 6;
    const tabItems = isResolved
        ? [{ id: 'summary', label: 'Summary' }, { id: 'resnotes', label: 'Resolution Notes' }]
        : [{ id: 'summary', label: 'Summary' }];

    return (
        <div className="ai-panel">
            <div className="ai-header">
                <span className="ai-header-icon">✨</span>
                <span className="ai-header-title">AI Summary Assistant</span>
            </div>
            <div className="ai-tabs">
                <Tabs items={tabItems} selectedIndex={activeTab} onSelectedIndexSet={(e: any) => setActiveTab(e.detail?.value ?? 0)} />
            </div>
            {activeTab === 0 && (
                <>
                    <SummaryPanel
                        summary={summary} loading={summaryLoading} error={summaryError}
                        lastGenerated={lastGenerated} onGenerate={handleGenerate}
                        onCopy={handleCopy} copied={copied}
                    />
                    {isResolved && (
                        <div className="ai-content">
                            <div className="ai-kb-section">
                                <Button label="Generate Knowledge Article" variant="tertiary" onClick={handleKbGenerate} />
                            </div>
                        </div>
                    )}
                </>
            )}
            {activeTab === 1 && isResolved && (
                <ResolutionPanel loading={resLoading} error={resError} result={resResult} onGenerate={handleResGenerate} />
            )}
            <KnowledgeModal open={kbOpen} onClose={() => setKbOpen(false)}
                loading={kbLoading} error={kbError} result={kbResult} onForceCreate={handleForceCreate} />
        </div>
    );
}
