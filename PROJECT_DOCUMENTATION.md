# Sn-ai-assist: AI-Powered Smart Assistant

## 1. Functional Overview
The "Sn-ai-assist" is a ServiceNow custom application designed to leverage Large Language Models (LLMs) to assist IT support agents. The goal of this application is to reduce Mean Time to Resolution (MTTR) by providing AI-powered incident and task summarizations, automated resolution notes generation, customer-friendly closure notes, and AI-driven semantic search to find similar historical incidents.

### Key Capabilities
- **Multi-LLM Routing**: Support for Gemini, OpenAI, Claude, Kimi, Qwen, and custom models.
- **Incident Summarization**: Summarizes incident details to help triage and analyze tickets quickly.
- **Resolution & Close Notes**: Generates technical RCA-oriented resolution notes and customer-facing closure notes.
- **Task Summarization**: Works on `sc_task` and `sc_req_item` tables to provide context, including catalog variables and approval flows.
- **Knowledge Article Generation**: Automatically drafts KB articles from resolved incidents.
- **Semantic Search**: Optimizes user descriptions into search queries to find similar past issues and generates actionable resolution recommendations.

---

## 2. Technical Architecture

### Application Details
- **Scope**: `x_680668_snow_as_0`
- **Application Name**: Sn-ai-assist
- **Version**: 1.1.0

### Core Components
#### Backend (Script Includes)
- **`AISumIncidentAjax` / `AISumTaskAjax`**: Client-callable Ajax processors serving as the bridge between UI actions and core logic.
- **`AISumIncidentSummarizer` / `AISumTaskSummarizer`**: Server-side core logic classes that handle data aggregation, token resolution, and enforcement of LLM limits.
- **`AISumTemplateRenderer`**: Processes prompt templates, handling dot-walking and data binding.
- **`AISumLlmClient`**: Multi-LLM client that routes requests to various providers (Gemini, OpenAI, Claude, etc.) based on configurations stored in the Prompt table.

#### Data Model
- **`x_680668_snow_as_0_prompt` Table**: Stores all Prompt configurations. There are two types of records:
  - **Category A (LLM Configs)**: `key="llm"`. Stores API endpoints, headers, and JSON body payloads for different LLM providers.
  - **Category B (Feature Prompts)**: `key="sn-ai-prompt"`. Stores the actual prompt strings and variables (e.g., `{{short_description}}`, `{{work_notes}}`) for features like `summary`, `resNotes`, `closeNotes`, `kbDraft`, etc.
- **Incident / Task Extensions**:
  - `x_680668_snow_as_0_u_ai_summary`: Stores the AI Summary text.
  - `x_680668_snow_as_0_ai_semantic_search`: Stores enriched data for semantic search embeddings.

#### Frontend (UI Components)
- **Classic UI**: Uses UI Macros (e.g., `sn_ai_summary_task`), UI Formatters (`inc_SNow_assist`), UI Actions, and Client Scripts to inject AI capabilities into standard forms.
- **Workspace UI (Now Experience)**: A BYOUI (Bring Your Own UI) implementation utilizing React and TypeScript. Configured through Fluent API (`workspace-setup.now.ts`, `workspace-uib.now.ts`) creating a dedicated `AI Assistant` sidebar extension in the Service Operations Workspace (SOW).

---

## 3. Application Flow Charts

### Incident Resolution & KB Generation Flow

```mermaid
flowchart TD
    A[Agent Resolves Incident] --> B[Generate Resolution Notes]
    B --> C[LLM reads Incident + Work Notes]
    C --> D[Generate RCA & Technical Notes]
    D --> E[Generate Close Notes]
    E --> F[LLM reads RCA + Generates Customer-Facing Message]
    F --> G[Generate KB Article Draft]
    G --> H[Create kb_knowledge Record]
    
    A --> I[Async Business Rule]
    I --> J[Generate Semantic Data]
    J --> K[Update ai_semantic_search field]
```

### Similar Incident Search Flow (Semantic Search)

```mermaid
flowchart TD
    A[Agent clicks 'Find Similar'] --> B[AISumIncidentAjax.getSimilarIncidentSuggestion]
    B --> C[Render 'searchQ' Prompt]
    C --> D[LLM extracts optimized search query]
    D --> E[Query Vector Search/Meilisearch]
    E --> F{Confidence > Threshold?}
    F -- Yes --> G[Retrieve Matched Historical Incident]
    G --> H[Render 'similerTask' Prompt]
    H --> I[LLM suggests resolution steps for current issue]
    I --> J[Display to Agent]
    F -- No --> K[Display 'No Similar Issues Found']
```

### Multi-LLM Execution Flow

```mermaid
flowchart LR
    A[Client Request] --> B[Ajax Processor]
    B --> C[Summarizer Class]
    C --> D[Template Renderer]
    D --> E[Load Feature Prompt from DB]
    E --> F[Bind Record Data to Tokens]
    F --> G[AISumLlmClient]
    G --> H[Load LLM Config from DB]
    H --> I[Execute REST Message]
    I --> J((LLM API: Gemini / OpenAI / Claude))
    J --> K[Parse Response & Return]
```

---

## 4. Setup and Configuration
1. **API Keys**: Configure System Properties:
   - `x_680668_snow_as_0.llm.gemini.api_key`
   - `x_680668_snow_as_0.llm.openai.api_key`
   (etc.)
2. **Prompts**: Navigate to the `x_680668_snow_as_0_prompt` table to modify the `system_prompt` instructions for generating summaries, resolution notes, and KB articles.
3. **Workspace**: The application is integrated into the Service Operations Workspace (SOW) as a Sidebar Extension tab (using `st_ai_assist_v3` screen type).

---

## 5. Coding Assistant Reference Notes
When modifying this application, adhere to the following guidelines:
- **LLM Integrations**: To add a new LLM provider, insert a new record in `x_680668_snow_as_0_prompt` with `key=llm`, and define the JSON `payload` schema (endpoint, method, headers, response extraction path).
- **Prompt Engineering**: Always use `{{field_name}}` or `{{dot_walk.field_name}}` format for inserting data into prompts. Modify the `record_data` field on the prompt records.
- **Client/Server Interaction**: Ensure UI scripts invoke `x_680668_snow_as_0.AISumTaskAjax` or `AISumIncidentAjax`. The backend returns a JSON object with `summary` and `usage` fields. 
- **Workspace UI**: Modern React components are located under `/src/client/`. Make sure to rebuild using the `now-sdk build` script when updating React code.
