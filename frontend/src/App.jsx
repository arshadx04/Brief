import { useMemo, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Check, CheckCheck, CheckCircle2, ChevronDown, Download,
  CircleHelp, ClipboardCheck, Copy, FileCheck2, FileText, Flag, Layers3,
  ListChecks, LoaderCircle, MessageCircleQuestion, PencilLine, Plus,
  ScanSearch, ShieldCheck, Sparkles, WandSparkles, X
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const sampleRequest = "Build a modern business website with a contact page. We need it quickly. Please include our services and make it easy for customers to reach us.";

function Brand({ compact = false }) {
  return <div className="brand"><div className="brand-mark"><FileCheck2 size={19} strokeWidth={2.4} /></div>{!compact && <span>brief<span className="brand-light">ready</span></span>}</div>;
}

function App() {
  const [page, setPage] = useState("home");
  const [requestText, setRequestText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState("analysis");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [brief, setBrief] = useState(null);
  const [checked, setChecked] = useState({});

  const counts = useMemo(() => ({
    confirmed: analysis?.confirmed?.length || 0,
    unclear: analysis?.unclear?.length || 0,
    missing: analysis?.missing?.length || 0,
  }), [analysis]);

  async function analyseRequest() {
    if (requestText.trim().length < 12) {
      setError("Paste a little more detail so BriefReady can review the request.");
      return;
    }
    setBusy(true);
    setError("");
    setAnalysis(null);
    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_text: requestText.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Analysis could not be completed.");
      setAnalysis(data);
      setBrief(data.brief);
      setChecked({});
      setActiveTab("analysis");
      setPage("workspace");
    } catch (err) {
      setError(err.message || "Could not connect to BriefReady. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText(value, key) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  function downloadText(value, filename) {
    const file = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function updateBrief(field, value) {
    setBrief((current) => ({ ...current, [field]: value }));
  }

  function updateDeliverable(index, field, value) {
    setBrief((current) => ({
      ...current,
      deliverables: current.deliverables.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));
  }

  const briefText = brief ? [
    brief.title, "", brief.summary, "", "Confirmed scope",
    ...(brief.confirmed_scope || []).map((item) => `- ${item}`),
    "", "Deliverables", ...(brief.deliverables || []).map((item) => `- [${item.done ? "x" : " "}] ${item.item}`),
    "", `Responsibilities: ${brief.responsibilities}`,
    `Deadline: ${brief.deadline}`,
    `Definition of done: ${brief.definition_of_done}`,
  ].join("\n") : "";

  const questionsText = (analysis?.questions || []).map((q, i) => `${i + 1}. [${q.priority}] ${q.question}`).join("\n");

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand-button" onClick={() => setPage("home")} aria-label="BriefReady home"><Brand /></button>
        <nav className="main-nav">
          <button className={page === "home" ? "nav-link active" : "nav-link"} onClick={() => setPage("home")}>Overview</button>
          <button className={page === "workspace" ? "nav-link active" : "nav-link"} onClick={() => setPage("workspace")}>Workspace</button>
        </nav>
        <div className="top-actions"><span className="local-pill"><span className="live-dot" /> Workspace ready</span><button className="avatar">B</button></div>
      </header>

      {page === "home" ? (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={14} /> PROJECT CLARITY, BEFORE THE BUILD</div>
              <h1>Make the brief clear.<br /><span>Make the work better.</span></h1>
              <p className="hero-lead">Turn scattered client requests into a project brief your team can actually work from — without guessing what the client meant.</p>
              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => setPage("workspace")}>Review a request <ArrowRight size={17} /></button>
                <button className="text-btn" onClick={() => { setRequestText(sampleRequest); setPage("workspace"); }}>See an example <ArrowUpRight size={16} /></button>
              </div>
              <div className="trust-line"><ShieldCheck size={16} /> Your team stays in control. Every assumption stays a question.</div>
            </div>
            <div className="hero-visual">
              <div className="visual-glow" />
              <div className="preview-window">
                <div className="preview-head"><div className="window-dots"><i /><i /><i /></div><span>Request review</span><span className="preview-tag">DRAFT</span></div>
                <div className="preview-body">
                  <div className="preview-label">CLIENT MESSAGE</div>
                  <p className="quote-preview">“Build a modern business website with a contact page. We need it quickly.”</p>
                  <div className="preview-rule" />
                  <div className="preview-stats">
                    <div><b className="green-text">02</b><span>Confirmed</span></div>
                    <div><b className="amber-text">02</b><span>Unclear</span></div>
                    <div><b className="red-text">03</b><span>Missing</span></div>
                  </div>
                  <div className="preview-row"><span className="mini-check"><Check size={12} /></span><span>Contact page</span><em>Confirmed</em></div>
                  <div className="preview-row"><span className="mini-help">?</span><span>“Modern” design</span><em className="unclear-em">Unclear</em></div>
                  <div className="preview-row"><span className="mini-missing">—</span><span>Delivery date</span><em className="missing-em">Missing</em></div>
                </div>
              </div>
              <div className="float-note"><div className="float-icon"><ClipboardCheck size={17} /></div><div><b>Clarity, not assumptions</b><span>Every detail has a status.</span></div></div>
            </div>
          </section>

          <section className="how-section">
            <div className="section-heading"><div className="eyebrow">A MORE RELIABLE START</div><h2>From a message to a mutual understanding.</h2><p>BriefReady makes the unknowns visible before the work begins.</p></div>
            <div className="steps-grid">
              <Step number="01" icon={<FileText />} title="Paste the request" text="Start with the message exactly as your client sent it." />
              <Step number="02" icon={<ScanSearch />} title="Review the details" text="See confirmed facts, unclear wording and missing decisions." />
              <Step number="03" icon={<PencilLine />} title="Create the brief" text="Edit the scope, checklist and questions before sharing." />
            </div>
          </section>
          <section className="bottom-cta"><div><div className="eyebrow">START WITH WHAT YOU KNOW</div><h2>Better projects begin with better questions.</h2></div><button className="primary-btn" onClick={() => setPage("workspace")}>Analyse a request <ArrowRight size={17} /></button></section>
        </main>
      ) : (
        <main className="workspace-page">
          <div className="workspace-heading"><div><div className="eyebrow">PROJECT WORKSPACE</div><h1>Clarify the request.</h1><p>Paste the client's words. We'll help separate facts from open decisions.</p></div><div className="secure-note"><ShieldCheck size={17} /> No project history stored</div></div>

          {!analysis && (
            <section className="input-card">
              <div className="card-topline"><div><span className="step-label">STEP 01</span><h2>Original project request</h2><p>Keep the client's wording intact so every finding can be traced back.</p></div><span className="source-badge"><FileText size={14} /> Source text</span></div>
              <textarea value={requestText} onChange={(e) => setRequestText(e.target.value)} placeholder="Paste the project request from your client here..." maxLength={12000} />
              <div className="input-footer"><span>{requestText.length.toLocaleString()} / 12,000 characters</span><div><button className="subtle-btn" onClick={() => setRequestText(sampleRequest)}>Use example</button><button className="subtle-btn" onClick={() => { setRequestText(""); setError(""); }}>Clear</button></div></div>
              {error && <div className="error-banner"><CircleHelp size={16} />{error}</div>}
              <div className="analyse-row"><span><ShieldCheck size={15} /> No assumptions are treated as facts.</span><button className="primary-btn" disabled={busy || requestText.trim().length < 12} onClick={analyseRequest}>{busy ? <><LoaderCircle className="spin" size={17} /> Analysing request</> : <><WandSparkles size={17} /> Analyse request</>}</button></div>
            </section>
          )}

          {analysis && brief && (
            <div className="results-layout">
              <aside className="results-sidebar">
                <div className="sidebar-title">YOUR REVIEW <button className="icon-btn" title="Start a new review" onClick={() => { setAnalysis(null); setBrief(null); setRequestText(""); setError(""); }}><Plus size={16} /></button></div>
                <div className="source-mini"><FileText size={16} /><div><b>Original request</b><span>{analysis.original_request.length} characters</span></div></div>
                <div className="sidebar-nav">
                  <button className={activeTab === "analysis" ? "side-link selected" : "side-link"} onClick={() => setActiveTab("analysis")}><ScanSearch size={17} /> Analysis <span>{counts.confirmed + counts.unclear + counts.missing}</span></button>
                  <button className={activeTab === "brief" ? "side-link selected" : "side-link"} onClick={() => setActiveTab("brief")}><FileCheck2 size={17} /> Project brief</button>
                  <button className={activeTab === "questions" ? "side-link selected" : "side-link"} onClick={() => setActiveTab("questions")}><MessageCircleQuestion size={17} /> Client questions <span>{analysis.questions.length}</span></button>
                </div>
                <div className="sidebar-tip"><ShieldCheck size={17} /><p><b>Human review matters</b><br />Check the source wording and edit the draft before sharing.</p></div>
              </aside>

              <section className="results-main">
                <div className="results-top"><div><div className="eyebrow">REQUEST REVIEW</div><h2>{activeTab === "analysis" ? "What the request tells us" : activeTab === "brief" ? "Your editable project brief" : "Questions for the client"}</h2><p>{activeTab === "analysis" ? "Each finding is separated by how clearly the client stated it." : activeTab === "brief" ? "Only confirmed details belong in the agreed scope." : "Resolve the most important unknowns before work begins."}</p></div><button className="outline-btn" onClick={() => { setAnalysis(null); setBrief(null); setError(""); }}>New review</button></div>

                {activeTab === "analysis" && <AnalysisPanel analysis={analysis} counts={counts} copyText={copyText} copied={copied} />}
                {activeTab === "brief" && <BriefPanel brief={brief} updateBrief={updateBrief} updateDeliverable={updateDeliverable} checked={checked} setChecked={setChecked} copyText={copyText} copied={copied} briefText={briefText} downloadText={downloadText} />}
                {activeTab === "questions" && <QuestionsPanel questions={analysis.questions} copyText={copyText} copied={copied} questionsText={questionsText} />}
              </section>
            </div>
          )}
          {!analysis && <div className="privacy-footnote"><ShieldCheck size={15} /> Your request is sent to the configured AI service for analysis. This version does not save it in a database.</div>}
        </main>
      )}
      <footer className="footer"><Brand /><span>Clear expectations. Better collaboration.</span><span>BriefReady · Hackathon edition</span></footer>
    </div>
  );
}

function Step({ number, icon, title, text }) {
  return <article className="step-card"><div className="step-card-top"><span>{number}</span><div>{icon}</div></div><h3>{title}</h3><p>{text}</p></article>;
}

function AnalysisPanel({ analysis, counts, copyText, copied }) {
  return <div className="analysis-content">
    <div className="metric-grid">
      <Metric tone="green" number={counts.confirmed} label="Confirmed" caption="Explicitly stated" />
      <Metric tone="amber" number={counts.unclear} label="Unclear" caption="Needs interpretation" />
      <Metric tone="red" number={counts.missing} label="Missing" caption="Decision not provided" />
    </div>
    <div className="source-card"><div className="panel-heading"><div><span className="step-label">SOURCE OF TRUTH</span><h3>Original client request</h3></div><button className="copy-btn" onClick={() => copyText(analysis.original_request, "source")}>{copied === "source" ? <Check size={15} /> : <Copy size={15} />}{copied === "source" ? "Copied" : "Copy"}</button></div><p className="source-quote">“{analysis.original_request}”</p></div>
    <div className="finding-section"><div className="finding-title"><span className="status-dot green-dot" /><h3>Confirmed requirements</h3><span>{counts.confirmed}</span></div>{analysis.confirmed.length ? analysis.confirmed.map((item, i) => <Finding key={i} item={item} tone="green" />) : <Empty text="No explicit requirements were identified." />}</div>
    <div className="finding-section"><div className="finding-title"><span className="status-dot amber-dot" /><h3>Unclear statements</h3><span>{counts.unclear}</span></div>{analysis.unclear.length ? analysis.unclear.map((item, i) => <Finding key={i} item={item} tone="amber" />) : <Empty text="No unclear statements were identified." />}</div>
    <div className="finding-section"><div className="finding-title"><span className="status-dot red-dot" /><h3>Missing decisions</h3><span>{counts.missing}</span></div>{analysis.missing.length ? analysis.missing.map((item, i) => <div className="missing-card" key={i}><div><b>{item.decision}</b><p>{item.why_it_matters || "This detail is not settled in the request."}</p></div><span>To be confirmed</span></div>) : <Empty text="No additional missing decisions were identified." />}</div>
    {analysis.vague_terms.length > 0 && <div className="vague-card"><div className="vague-heading"><Flag size={16} /><h3>Vague wording detected</h3></div><div className="vague-list">{analysis.vague_terms.map((term, i) => <div key={i}><b>“{term.term}”</b><span>{term.why_vague}</span></div>)}</div></div>}
  </div>;
}

function Metric({ tone, number, label, caption }) {
  return <div className={`metric-card ${tone}`}><span className="metric-number">{String(number).padStart(2, "0")}</span><b>{label}</b><small>{caption}</small></div>;
}

function Finding({ item, tone }) {
  return <article className="finding-card"><div className="finding-main"><b>{item.text}</b>{item.note && <p>{item.note}</p>}<div className="evidence"><span>Evidence</span><q>{item.evidence}</q></div></div><span className={`status-chip ${tone}`}>{tone === "green" ? "Confirmed" : "Unclear"}</span></article>;
}

function Empty({ text }) {
  return <div className="empty-state"><CheckCircle2 size={17} />{text}</div>;
}

function BriefPanel({ brief, updateBrief, updateDeliverable, checked, setChecked, copyText, copied, briefText, downloadText }) {
  return <div className="brief-editor">
    <div className="editor-toolbar"><span><PencilLine size={15} /> Editable draft</span><div className="toolbar-actions"><button className="copy-btn" onClick={() => copyText(briefText, "brief")}>{copied === "brief" ? <Check size={15} /> : <Copy size={15} />}{copied === "brief" ? "Copied" : "Copy brief"}</button><button className="copy-btn" onClick={() => downloadText(briefText, "briefready-project-brief.txt")}><Download size={15} />Download .txt</button></div></div>
    <label className="field-label">PROJECT TITLE<input value={brief.title} onChange={(e) => updateBrief("title", e.target.value)} /></label>
    <label className="field-label">PROJECT SUMMARY<textarea rows={3} value={brief.summary} onChange={(e) => updateBrief("summary", e.target.value)} /></label>
    <div className="editor-section"><h3>Confirmed scope</h3>{brief.confirmed_scope.length ? brief.confirmed_scope.map((item, i) => <div className="scope-line" key={i}><CheckCircle2 size={16} />{item}</div>) : <p className="muted">No confirmed scope yet. Clarify the request before adding scope.</p>}</div>
    <div className="editor-section"><div className="section-inline"><h3>Deliverables checklist</h3><span>{brief.deliverables.length} items</span></div>{brief.deliverables.length ? brief.deliverables.map((item, i) => <label className="deliverable-row" key={i}><input type="checkbox" checked={!!item.done} onChange={(e) => updateDeliverable(i, "done", e.target.checked)} /><span><input className="deliverable-edit" aria-label={`Edit deliverable ${i + 1}`} value={item.item} onChange={(e) => updateDeliverable(i, "item", e.target.value)} /><small>Source: “{item.source}”</small></span></label>) : <p className="muted">No explicit deliverables were stated.</p>}</div>
    <div className="editor-grid">
      <label className="field-label">RESPONSIBILITIES<textarea rows={2} value={brief.responsibilities} onChange={(e) => updateBrief("responsibilities", e.target.value)} /></label>
      <label className="field-label">DEADLINE<input value={brief.deadline} onChange={(e) => updateBrief("deadline", e.target.value)} /></label>
      <label className="field-label full-field">DEFINITION OF DONE<textarea rows={2} value={brief.definition_of_done} onChange={(e) => updateBrief("definition_of_done", e.target.value)} /></label>
    </div>
    <div className="confirm-note"><ShieldCheck size={16} /> Unresolved fields remain marked “To be confirmed”. Review all edits before sharing.</div>
  </div>;
}

function QuestionsPanel({ questions, copyText, copied, questionsText }) {
  return <div className="questions-panel"><div className="questions-intro"><div className="question-icon"><MessageCircleQuestion size={21} /></div><div><h3>Close the gaps before kickoff.</h3><p>These questions are suggested from details the client has not settled.</p></div></div><div className="question-list">{questions.length ? questions.map((q, i) => <article className="question-card" key={i}><div className="question-number">{String(i + 1).padStart(2, "0")}</div><div className="question-copy"><p>{q.question}</p><div className="question-meta"><span className={`priority ${q.priority.toLowerCase()}`}>{q.priority} priority</span>{q.relates_to && <span>{q.relates_to}</span>}</div></div><button className="icon-btn" title="Copy question" onClick={() => copyText(q.question, `question-${i}`)}>{copied === `question-${i}` ? <Check size={16} /> : <Copy size={16} />}</button></article>) : <Empty text="No clarification questions were generated." />}</div><button className="primary-btn wide-btn" onClick={() => copyText(questionsText, "questions")}>{copied === "questions" ? <Check size={16} /> : <Copy size={16} />}{copied === "questions" ? "Questions copied" : "Copy all questions"}</button></div>;
}

export default App;
