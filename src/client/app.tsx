import React, { useState, useEffect } from "react";
import "./app.css";
import Sidebar from "./components/Sidebar";
import Overview from "./components/Overview";
import Architecture from "./components/Architecture";
import Features from "./components/Features";
import Status from "./components/Status";
import Configure from "./components/Configure";
import Usage from "./components/Usage";
import AISummaryWorkspace from "./workspace/AISummaryWorkspace";

const VIEWS: Record<string, () => React.JSX.Element> = {
  overview: Overview,
  architecture: Architecture,
  features: Features,
  status: Status,
  configure: Configure,
  usage: Usage,
  workspace: AISummaryWorkspace,
};

export default function App() {
  const [view, setView] = useState("overview");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window?.location?.search || "");
      const v = params.get("view");
      if (v && VIEWS[v]) setView(v);
    } catch (e) {
      console.warn("View context not available in URL, defaulting to overview.");
    }
  }, []);

  const navigate = (v: string) => {
    setView(v);
    try {
      if (window?.location) {
        const url = new URL(window.location.href);
        url.searchParams.set("view", v);
        window.history.replaceState(null, "", url.toString());
      }
    } catch (e) {
      console.warn("Navigation state persistence not supported in this container.");
    }
    
    if (window?.self !== window?.top) {
      try {
        document.title = `AI Summary Docs - ${v.charAt(0).toUpperCase() + v.slice(1)}`;
      } catch (e) {}
    }
  };

  const ActiveView = VIEWS[view] || Overview;

  if (view === 'workspace') {
    return <ActiveView />;
  }

  return (
    <div className="docs-layout">
      <Sidebar active={view} onNavigate={navigate} />
      <main className="docs-content">
        <ActiveView />
      </main>
    </div>
  );
}
