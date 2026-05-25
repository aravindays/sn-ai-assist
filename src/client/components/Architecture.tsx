import "./Architecture.css";

export default function Architecture() {
  return (
    <div className="architecture">
      <h1>🏗️ Architecture</h1>
      <p className="section-subtitle">System component flow and data architecture</p>

      <h2>Request Flow</h2>
      <div className="flow-diagram">
        <div className="flow-node flow-client">🖥️ Client UI</div>
        <div className="flow-arrow">▼</div>
        <div className="flow-node flow-ajax">📡 GlideAjax Endpoint</div>
        <div className="flow-arrow">▼</div>
        <div className="flow-node flow-summarizer">🧠 Summarizer</div>
        <div className="flow-split">
          <div className="flow-branch">
            <div className="flow-arrow">▼</div>
            <div className="flow-node flow-template">📝 Template Renderer</div>
          </div>
          <div className="flow-branch">
            <div className="flow-arrow">▼</div>
            <div className="flow-node flow-llm">🔌 LLM Client</div>
          </div>
        </div>
        <div className="flow-arrow">▼</div>
        <div className="flow-node flow-api">🌐 External LLM API</div>
      </div>

      <h2>Component Map</h2>
      <div className="comp-grid">
        <div className="comp-card">
          <div className="comp-title">AISumIncidentAjax</div>
          <div className="comp-desc">GlideAjax bridge for incident operations</div>
        </div>
        <div className="comp-card">
          <div className="comp-title">AISumTaskAjax</div>
          <div className="comp-desc">GlideAjax bridge for task operations</div>
        </div>
        <div className="comp-card">
          <div className="comp-title">AISumIncidentSummarizer</div>
          <div className="comp-desc">Core incident summary + KB logic</div>
        </div>
        <div className="comp-card">
          <div className="comp-title">AISumTaskSummarizer</div>
          <div className="comp-desc">RITM/SC Task summarization</div>
        </div>
        <div className="comp-card">
          <div className="comp-title">AISumTemplateRenderer</div>
          <div className="comp-desc">{"{{token}}"} replacement engine</div>
        </div>
        <div className="comp-card">
          <div className="comp-title">AISumLlmClient</div>
          <div className="comp-desc">Multi-LLM HTTP client</div>
        </div>
      </div>

      <h2>Config Table Schema</h2>
      <pre>{`x_680668_snow_as_0_prompt
├── key (string)        — Unique config identifier
├── value (string)      — Config value
├── prompt (string)     — Prompt template text
├── record_data (string)— Data template with {{tokens}}
├── llm (string)        — Target LLM name
├── payload (string)    — Request payload template
├── active (boolean)    — Enable/disable toggle
└── order (integer)     — Execution priority`}</pre>
    </div>
  );
}
