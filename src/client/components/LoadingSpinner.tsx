import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
}

export default function LoadingSpinner({ message = 'Loading...' }: LoadingSpinnerProps) {
    return (
        <div className="ai-spinner-container">
            <div className="ai-spinner" />
            <span className="ai-spinner-text">{message}</span>
        </div>
    );
}
