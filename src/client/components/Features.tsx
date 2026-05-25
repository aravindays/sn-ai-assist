import "./Features.css";

const FEATURES = [
  { name: "Multi-LLM Routing", desc: "Dynamic routing via config table", status: "working", icon: "🔀" },
  { name: "Incident Summarization", desc: "Full incident summary generation", status: "working", icon: "📋" },
  { name: "Resolution Notes", desc: "Auto-generate resolution notes", status: "working", icon: "✍️" },
  { name: "Close Notes", desc: "Generate structured close notes", status: "working", icon: "📝" },
  { name: "KB Article Generation", desc: "Create KB drafts with dedup", status: "working", icon: "📚" },
  { name: "Task Summarization", desc: "RITM and SC Task support", status: "working", icon: "✅" },
  { name: "Template Engine", desc: "{{token}} replacement from records", status: "working", icon: "⚙️" },
  { name: "SLA Extraction", desc: "Pull SLA details into summaries", status: "working", icon: "⏱️" },
  { name: "MRVS Parsing", desc: "Multi-Row Variable Set support", status: "working", icon: "📊" },
  { name: "Multimodal Attachments", desc: "Image/file analysis via LLM", status: "pending", icon: "🖼️" },
  { name: "Batch Summarization", desc: "Bulk processing of records", status: "pending", icon: "📦" },
  { name: "Analytics Dashboard", desc: "Summarization usage metrics", status: "pending", icon: "📈" },
  { name: "LLM Cost Tracking", desc: "Token/cost monitoring", status: "pending", icon: "💰" },
  { name: "Response Caching", desc: "Cache repeated LLM responses", status: "pending", icon: "💾" },
  { name: "Error Retry", desc: "Auto-retry on LLM failures", status: "broken", icon: "🔄" },
  { name: "Rate Limiting", desc: "API call rate protection", status: "broken", icon: "🛡️" },
];

export default function Features() {
  return (
    <div className="features">
      <h1>⚡ Features</h1>
      <p className="section-subtitle">Complete feature inventory with current status</p>

      <div className="legend">
        <span className="badge badge--working">✅ Working</span>
        <span className="badge badge--pending">🔄 Pending</span>
        <span className="badge badge--broken">❌ Not Working</span>
      </div>

      <div className="feature-grid">
        {FEATURES.map((f) => (
          <div key={f.name} className={`feature-card feature-card--${f.status}`}>
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-info">
              <div className="feature-name">{f.name}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
            <span className={`badge badge--${f.status}`}>
              {f.status === "working" ? "✅" : f.status === "pending" ? "🔄" : "❌"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
