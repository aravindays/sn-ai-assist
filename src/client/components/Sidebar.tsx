import "./Sidebar.css";

interface SidebarProps {
  active: string;
  onNavigate: (view: string) => void;
}

const NAV_ITEMS = [
  { key: "overview", icon: "📋", label: "Overview" },
  { key: "architecture", icon: "🏗️", label: "Architecture" },
  { key: "features", icon: "⚡", label: "Features" },
  { key: "status", icon: "📊", label: "Status" },
  { key: "configure", icon: "⚙️", label: "Configure" },
  { key: "usage", icon: "🚀", label: "Usage" },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-icon">🤖</span>
        <span className="sidebar-title">AI Summary</span>
      </div>
      <div className="sidebar-subtitle">Documentation</div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <div
            key={item.key}
            className={`nav-item ${active === item.key ? "nav-item--active" : ""}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="sidebar-version">v1.0.0</span>
      </div>
    </aside>
  );
}
