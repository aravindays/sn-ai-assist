import "./Overview.css";

export default function Overview() {
  return (
    <div className="overview">
      <h1>🤖 AI Summary</h1>
      <p className="section-subtitle">
        AI-powered incident &amp; task summarization using multi-LLM routing
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">6</span>
          <span className="stat-label">Script Includes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">6</span>
          <span className="stat-label">Supported LLMs</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">7</span>
          <span className="stat-label">System Properties</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">2</span>
          <span className="stat-label">UI Actions</span>
        </div>
      </div>

      <h2>Purpose</h2>
      <p>
        AI Summary leverages multiple Large Language Models to automatically generate
        summaries, resolution notes, close notes, and knowledge base articles from
        incident and task records in ServiceNow.
      </p>

      <h2>Key Capabilities</h2>
      <ul>
        <li>🔀 <strong>Multi-LLM Routing</strong> — Dynamically route to Gemini, GPT, Claude, Kimi, Qwen, or Custom</li>
        <li>📝 <strong>Template Engine</strong> — Configurable prompt templates with token replacement</li>
        <li>📋 <strong>Incident Summarization</strong> — Full summary, resolution notes, close notes</li>
        <li>📚 <strong>KB Generation</strong> — Auto-generate knowledge articles with dedup</li>
        <li>✅ <strong>Task Support</strong> — RITM and SC Task summarization</li>
        <li>⚙️ <strong>Config Table</strong> — UI-driven prompt and LLM configuration</li>
      </ul>

      <h2>Scope</h2>
      <p>
        Application scope: <code>x_680668_snow_as_0</code><br />
        Config table: <code>x_680668_snow_as_0_prompt</code>
      </p>
    </div>
  );
}
