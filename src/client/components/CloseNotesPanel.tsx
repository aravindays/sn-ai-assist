import React, { useState } from 'react';
import { Button } from '@servicenow/react-components/Button';
import { Textarea } from '@servicenow/react-components/Textarea';
import LoadingSpinner from './LoadingSpinner';

interface CloseNotesPanelProps {
    loading: boolean;
    error: string;
    result: string;
    onGenerate: (steps: string, technicalNotes: string) => void;
    onSave?: () => void;
    saving?: boolean;
}

export default function CloseNotesPanel(props: CloseNotesPanelProps) {
    const { loading, error, result, onGenerate, onSave, saving } = props;
    const [steps, setSteps] = useState('');
    const [techNotes, setTechNotes] = useState('');

    const wordCount = (steps.trim() ? steps.trim().split(/\s+/).length : 0) + 
                     (techNotes.trim() ? techNotes.trim().split(/\s+/).length : 0);

    if (loading) {
        return <LoadingSpinner message="Generating close notes..." />;
    }

    return (
        <div className="ai-content">
            {error && <div className="ai-error">{error}</div>}

            <div className="ai-card">
                <div className="ai-card-header">
                    <span className="ai-card-title">Close Notes Assistant</span>
                </div>
                <div className="ai-textarea-wrapper">
                    <Textarea
                        label="Resolution Steps"
                        placeholder="What was done to fix it?"
                        value={steps}
                        onValueSet={(e: any) => setSteps(e.detail?.value ?? e.target?.value ?? '')}
                        rows={3}
                        resize="vertical"
                    />
                </div>
                <div className="ai-textarea-wrapper">
                    <Textarea
                        label="Technical Details"
                        placeholder="Any technical specifics?"
                        value={techNotes}
                        onValueSet={(e: any) => setTechNotes(e.detail?.value ?? e.target?.value ?? '')}
                        rows={3}
                        resize="vertical"
                    />
                    <div className="ai-word-count">{wordCount} words total</div>
                </div>
                <div className="ai-actions">
                    <Button
                        label="Generate Close Notes"
                        variant="primary"
                        onClick={() => onGenerate(steps, techNotes)}
                        disabled={!steps.trim() && !techNotes.trim()}
                    />
                </div>
            </div>

            {result && (
                <div className="ai-card">
                    <div className="ai-card-header">
                        <span className="ai-card-title">Generated Close Notes</span>
                    </div>
                    <div className="ai-summary-text">{result}</div>
                    <div className="ai-actions">
                        {onSave && (
                            <Button 
                                label={saving ? "Saving..." : "Copy to Close Notes"} 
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
