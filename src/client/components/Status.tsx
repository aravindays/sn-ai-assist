import "./Status.css";

const WORKING = [
  "Multi-LLM routing via config table",
  "Incident summarization",
  "Resolution notes generation",
  "Close notes generation",
  "KB article draft generation",
  "KB duplicate detection",
  "Task (RITM/SC Task) summarization",
  "Template rendering engine",
  "Base64 encoding for safe data transfer",
  "SLA details extraction",
  "MRVS (Multi-Row Variable Set) parsing",
  "Approval details extraction",
];

const PENDING = [
  "Multimodal attachment support",
  "AI Summary panel button activation",
  "Batch summarization",
  "Summarization analytics/dashboard",
  "Custom template editor UI",
  "LLM cost tracking",
  "Response caching",
];

const BROKEN = [
  "AI Summary panel UI action is deactivated",
  "Attachment-based multimodal not connected to LLM calls",
  "No error retry mechanism for failed LLM calls",
  "No rate limiting protection",
];

export default function Status() {
  return (
    <div className="status">
      <h1>📊 Status</h1>
      <p className="section-subtitle">Detailed breakdown of implementation progress</p>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: "52%" }} />
      </div>
      <p className="progress-label">12 of 23 features complete (52%)</p>

      <h2>✅ Working ({WORKING.length})</h2>
      <ul className="status-list status-list--working">
        {WORKING.map((item) => <li key={item}>{item}</li>)}
      </ul>

      <h2>🔄 Pending ({PENDING.length})</h2>
      <ul className="status-list status-list--pending">
        {PENDING.map((item) => <li key={item}>{item}</li>)}
      </ul>

      <h2>❌ Known Limitations ({BROKEN.length})</h2>
      <ul className="status-list status-list--broken">
        {BROKEN.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
