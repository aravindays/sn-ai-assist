import React, { useState } from 'react';
import { Button } from '@servicenow/react-components/Button';
import { Textarea } from '@servicenow/react-components/Textarea';
import LoadingSpinner from './LoadingSpinner';

interface ResolutionPanelProps {
    loading: boolean;
    error: string;
    result: string;
    onGenerate: (steps: string) => void;
    onSave?: () => void;
    saving?: boolean;
}

export default function ResolutionPanel(props: ResolutionPanelProps) {
    const { loading, error, result, onGenerate, onSave, saving } = props;
    const [steps, setSteps] = useState('');

    const wordCount = steps.trim() ? steps.trim().split(/\s+/).length : 0;

    if (loading) {
        return <LoadingSpinner message="Generating resolution notes..." />;
    }

    return (
        <div className="ai-content">
            {error && <div className="ai-error">{error}</div>}

            <div className="ai-card">
                <div className="ai-card-header">
                    <span className="ai-card-title">Resolution Steps</span>
                </div>
                <div className="ai-textarea-wrapper">
                    <Textarea
                        label="Describe the steps taken to resolve"
                        value={steps}
                        onValueSet={(e: any) => setSteps(e.detail?.value ?? e.target?.value ?? '')}
                        rows={4}
                        resize="vertical"
                    />
                    <div className="ai-word-count">{wordCount} words</div>
                </div>
                <div className="ai-actions">
                    <Button
                        label="Generate Resolution Notes"
                        variant="primary"
                        onClick={() => onGenerate(steps)}
                        disabled={!steps.trim()}
                    />
                </div>
            </div>

            {result && (
                <div className="ai-card">
                    <div className="ai-card-header">
                        <span className="ai-card-title">Generated Notes</span>
                    </div>
                    <div className="ai-summary-text">{result}</div>
                    <div className="ai-actions">
                        {onSave && (
                            <Button 
                                label={saving ? "Saving..." : "Copy to Resolution Notes"} 
                                variant="primary" 
                                size="sm" 
                                onClick={onSave}
                                disabled={saving}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
