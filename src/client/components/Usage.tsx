import "./Usage.css";

export default function Usage() {
  return (
    <div className="usage">
      <h1>🚀 Usage</h1>
      <p className="section-subtitle">How to use each AI Summary feature</p>

      <div className="usage-card">
        <h2>📋 Generate Incident Summary</h2>
        <div className="usage-steps">
          <p>1. Open any incident record</p>
          <p>2. The AI Summary workspace page automatically summarizes the incident</p>
          <p>3. Summary includes: description, work notes timeline, affected CI, priority context</p>
        </div>
        <div className="usage-endpoint">
          <span className="endpoint-label">Ajax Endpoint:</span>
          <code>AISumIncidentAjax</code>
        </div>
      </div>

      <div className="usage-card">
        <h2>✍️ Generate Resolution Notes</h2>
        <div className="usage-steps">
          <p>1. Open a resolved incident</p>
          <p>2. Trigger via the workspace page or script</p>
          <p>3. LLM analyzes work notes and generates structured resolution steps</p>
        </div>
      </div>

      <div className="usage-card">
        <h2>📚 Generate Knowledge Article</h2>
        <div className="usage-steps">
          <p>1. Open a resolved incident</p>
          <p>2. Click <strong>"Generate Knowledge"</strong> UI action</p>
          <p>3. System checks for duplicate KB articles</p>
          <p>4. If unique, creates a draft KB article from the incident resolution</p>
        </div>
        <div className="usage-endpoint">
          <span className="endpoint-label">Dedup:</span>
          <code>Automatic via KB title/content similarity</code>
        </div>
      </div>

      <div className="usage-card">
        <h2>✅ Summarize Tasks (RITM/SC Task)</h2>
        <div className="usage-steps">
          <p>1. Open a RITM or SC Task record</p>
          <p>2. Summary includes: variables, approvals, related tasks, MRVS data</p>
          <p>3. SLA breach information is included when available</p>
        </div>
        <div className="usage-endpoint">
          <span className="endpoint-label">Ajax Endpoint:</span>
          <code>AISumTaskAjax</code>
        </div>
      </div>

      <h2>🔧 Template Tokens</h2>
      <p>Available tokens for <code>record_data</code> templates:</p>
      <pre>{`{{number}}       — Record number
{{short_description}} — Short description
{{description}}  — Full description
{{work_notes}}   — Work notes history
{{comments}}     — Additional comments
{{assigned_to}}  — Assigned user
{{priority}}     — Priority level
{{state}}        — Current state
{{category}}     — Category
{{close_notes}}  — Close notes (if resolved)`}</pre>
    </div>
  );
}
