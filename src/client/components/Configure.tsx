import "./Configure.css";

export default function Configure() {
  return (
    <div className="configure">
      <h1>⚙️ Configure</h1>
      <p className="section-subtitle">Step-by-step setup guide for AI Summary</p>

      <div className="step">
        <div className="step-number">1</div>
        <div className="step-content">
          <h2>Set API Keys</h2>
          <p>Navigate to <code>System Properties</code> and configure your LLM API keys:</p>
          <ul>
            <li><code>x_680668_snow_as_0.llm.gemini.api_key</code> — Google Gemini</li>
            <li><code>x_680668_snow_as_0.llm.openai.api_key</code> — OpenAI GPT</li>
            <li><code>x_680668_snow_as_0.llm.claude.api_key</code> — Anthropic Claude</li>
            <li><code>x_680668_snow_as_0.llm.kimi.api_key</code> — Moonshot Kimi</li>
            <li><code>x_680668_snow_as_0.llm.qwen.api_key</code> — Alibaba Qwen</li>
            <li><code>x_680668_snow_as_0.llm.custom.api_key</code> — Custom endpoint</li>
          </ul>
        </div>
      </div>

      <div className="step">
        <div className="step-number">2</div>
        <div className="step-content">
          <h2>Configure HTTP Timeout</h2>
          <p>Set timeout for LLM API calls (default: 60000ms):</p>
          <pre>x_680668_snow_as_0.llm.http_timeout_ms = 60000</pre>
        </div>
      </div>

      <div className="step">
        <div className="step-number">3</div>
        <div className="step-content">
          <h2>Configure Prompt Table</h2>
          <p>Open <code>x_680668_snow_as_0_prompt</code> table to manage configs:</p>
          <ul>
            <li><strong>key=sn-ai-prompt</strong> + <strong>value=summary</strong> — Incident summary</li>
            <li><strong>key=sn-ai-prompt</strong> + <strong>value=resNotes</strong> — Resolution notes</li>
            <li><strong>key=sn-ai-prompt</strong> + <strong>value=closeNotes</strong> — Close notes</li>
            <li><strong>key=sn-ai-prompt</strong> + <strong>value=kbDraft</strong> — KB article draft</li>
            <li><strong>key=llm</strong> + <strong>value=[name]</strong> — LLM endpoint config</li>
          </ul>
        </div>
      </div>

      <div className="step">
        <div className="step-number">4</div>
        <div className="step-content">
          <h2>Configure LLM Payload</h2>
          <p>Each LLM config record (key=llm) needs a JSON <code>payload</code> field:</p>
          <pre>{`{
  "endpoint": "https://api.provider.com/v1/chat",
  "method": "POST",
  "content_type": "application/json",
  "auth_header_name": "Authorization",
  "auth_header_value": "Bearer {{api_key}}",
  "body": { "messages": [{"role":"user","content":"{{message}}"}] },
  "response_path": "choices[0].message.content"
}`}</pre>
        </div>
      </div>

      <div className="step">
        <div className="step-number">5</div>
        <div className="step-content">
          <h2>Verify Setup</h2>
          <p>Test by opening a resolved incident and clicking <strong>"Generate Knowledge"</strong> button.</p>
          <p>Required role: <code>itil</code></p>
        </div>
      </div>
    </div>
  );
}
