import React from 'react';
import { Button } from '@servicenow/react-components/Button';
import LoadingSpinner from './LoadingSpinner';

interface SimilarIssuesPanelProps {
    loading: boolean;
    error: string;
    result: any; // { status, query, confidence, matched_incident, recommendations }
    onSearch: () => void;
}

export default function SimilarIssuesPanel(props: SimilarIssuesPanelProps) {
    const { loading, error, result, onSearch } = props;

    if (loading) {
        return <LoadingSpinner message="Searching for similar resolved issues..." />;
    }

    return (
        <div className="ai-content">
            {error && <div className="ai-error">{error}</div>}

            <div className="ai-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="ai-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ai-card-title" style={{ fontSize: '14px', fontWeight: 'bold' }}>Find Similar Resolved Issues</span>
                    <Button
                        label="Analyze & Search"
                        variant="primary"
                        size="sm"
                        onClick={onSearch}
                    />
                </div>

                {result && result.query && (
                    <div className="ai-search-intent" style={{ background: 'var(--now-color--neutral-0)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '12px' }}>
                        <strong>Optimized Search Intent:</strong> {result.query}
                    </div>
                )}
            </div>

            {result && result.status === 'success' && (
                <div className="ai-card" style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="ai-card-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <span className="ai-card-title" style={{ color: 'var(--now-color--primary)', fontSize: '13px', fontWeight: 'bold' }}>
                            Top Matching Incident Found
                        </span>
                    </div>

                    <div className="ai-matched-details" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px' }}>
                        <div><strong>Incident Number:</strong> {result.matched_incident?.number}</div>
                        <div><strong>Confidence:</strong> {(result.confidence * 100).toFixed(1)}%</div>
                        <div style={{ gridColumn: 'span 2' }}><strong>Short Description:</strong> {result.matched_incident?.short_description}</div>
                        <div style={{ gridColumn: 'span 2' }}><strong>Resolution Notes:</strong> {result.matched_incident?.close_notes || 'None'}</div>
                    </div>

                    {result.recommendations && (
                        <div className="ai-recommendations" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                            <div className="ai-card-title" style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>Resolution Recommendations</div>
                            <div className="ai-summary-text" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5', fontSize: '13px' }}>
                                {result.recommendations}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {result && result.status === 'no_match' && (
                <div className="ai-card" style={{ marginTop: '12px', padding: '16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    {result.message}
                </div>
            )}
        </div>
    );
}
