import React from 'react';
import { Modal } from '@servicenow/react-components/Modal';
import { Button } from '@servicenow/react-components/Button';

interface KnowledgeModalProps {
    open: boolean;
    onClose: () => void;
    loading: boolean;
    error: string;
    result: any;
    onForceCreate: () => void;
}

export default function KnowledgeModal(props: KnowledgeModalProps) {
    const { open, onClose, loading, error, result, onForceCreate } = props;

    const renderContent = () => {
        if (loading) {
            return <div className="ai-modal-content">Generating knowledge article...</div>;
        }
        if (error) {
            return (
                <div className="ai-modal-content">
                    <div className="ai-error">{error}</div>
                    {error.includes('exists') && (
                        <div className="ai-actions" style={{ marginTop: '12px' }}>
                            <Button label="Create Anyway" variant="primary" onClick={onForceCreate} />
                        </div>
                    )}
                </div>
            );
        }
        if (result) {
            return (
                <div className="ai-modal-content">
                    <div className="ai-success">Knowledge article created successfully!</div>
                    {result.number && <p style={{ marginTop: '8px' }}>Article: {result.number}</p>}
                    {result.title && <p>Title: {result.title}</p>}
                </div>
            );
        }
        return null;
    };

    return (
        <Modal
            opened={open}
            onOpenedSet={(e: any) => { if (!e.detail.value) onClose(); }}
            headerLabel="Generate Knowledge Article"
            size="sm"
        >
            {renderContent()}
            <div className="ai-actions" style={{ padding: '0 16px 16px' }}>
                <Button label="Close" variant="secondary" onClick={onClose} />
            </div>
        </Modal>
    );
}
