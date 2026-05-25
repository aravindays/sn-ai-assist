import React from 'react';
import { Button } from '@servicenow/react-components/Button';
import { HighlightedValue } from '@servicenow/react-components/HighlightedValue';
import LoadingSpinner from './LoadingSpinner';

interface SummaryPanelProps {
    summary: string;
    loading: boolean;
    error: string;
    lastGenerated: string;
    onGenerate: () => void;
    onCopy: () => void;
    onSave?: () => void;
    copied: boolean;
    saving?: boolean;
}

export default function SummaryPanel(props: SummaryPanelProps) {
    const { summary, loading, error, lastGenerated, onGenerate, onCopy, onSave, copied, saving } = props;

    if (loading) {
        return <LoadingSpinner message="Generating AI summary..." />;
    }

    return (
        <div className="ai-content">
            {error && <div className="ai-error">{error}</div>}
            {copied && <div className="ai-success">Copied to clipboard!</div>}

            {summary ? (
                <div className="ai-card">
                    <div className="ai-card-header">
                        <span className="ai-card-title">AI Summary</span>
                        <HighlightedValue label="Generated" color="info" variant="secondary" />
                    </div>
                    <div className="ai-summary-text">{summary}</div>
                    {lastGenerated && (
                        <div className="ai-meta">
                            <span>Generated: {lastGenerated}</span>
                            <span>•</span>
                            <span>{summary.split(/\s+/).length} words</span>
                        </div>
                    )}
                    <div className="ai-actions">
                        <Button label="Copy" variant="secondary" size="sm" onClick={onCopy} />
                        <Button label="Regenerate" variant="secondary" size="sm" onClick={onGenerate} />
                        {onSave && (
                            <Button 
                                label={saving ? "Saving..." : "Add to Work Notes"} 
                                variant="primary" 
                                size="sm" 
                                onClick={onSave}
                                disabled={saving}
                            />
                        )}
                    </div>
                </div>
            ) : (
                <div className="ai-empty">
                    <div className="ai-empty-icon">🤖</div>
                    <p>No summary generated yet.</p>
                    <div className="ai-actions" style={{ justifyContent: 'center' }}>
                        <Button label="Generate Summary" variant="primary" onClick={onGenerate} />
                    </div>
                </div>
            )}
        </div>
    );
}
