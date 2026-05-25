declare namespace global {
    class AbstractAjaxProcessor {
        initialize(request?: any, responseXML?: any, gc?: any);
        process();
        newItem(name?: any);
        getParameter(name?: any);
        getDocument();
        getRootElement();
        getName();
        getValue();
        getType();
        getChars();
        setAnswer(value?: any);
        setError(error?: any);
    }
}

class AISumIncidentSummarizer {
}

class AISumIncidentSummarizerNew {
    initialize();
    summarizeIncidentBySysId(incidentSysId?: any);
    generateResNotes(incidentSysId?: any);
}

class AISumTaskSummarizer {
}

class AISumTaskAjax {
}

class AISumIncidentAjax {
}

class AISumTemplateRenderer {
    initialize();
    renderFromIncident(incGr?: any, template?: any, extraContext?: any);
}

class AISumLlmClient {
    initialize();
    summarize(message?: any, llmType?: any, systemPrompt?: any);
}

