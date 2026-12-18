"use client";

import { useState } from "react";

const sampleResume = `ALEX MORGAN
Product Designer
alex.morgan@email.com | (555) 018-2041 | San Francisco, CA | linkedin.com/in/alexmorgan

SUMMARY
Product designer with 4 years of experience creating accessible, research-led digital products. Skilled at connecting user needs with measurable business outcomes.

EXPERIENCE
Senior Product Designer | Northstar Studio | 2023-Present
- Led user research and usability testing for a customer onboarding redesign, improving activation by 18%.
- Built a Figma design system adopted by 4 product teams; documented accessible interaction patterns.
- Prototyped and shipped responsive workflows with engineering and product partners.

Product Designer | Fieldwork Labs | 2021-2023
- Ran interviews and synthesized findings into journey maps and product recommendations.
- Improved task completion by 22% through iterative interface design and usability tests.
- Partnered with engineers to deliver WCAG-aware components and maintain design consistency.

EDUCATION
Bachelor's degree, Interaction Design | Pacific Arts University | 2021

SKILLS
Figma, user research, prototyping, accessibility, design systems, usability testing, journey mapping, wireframing`;

const normalize = (value) => value.toLocaleLowerCase().replace(/\s+/g, " ").trim();
const hasHeading = (text, names) => names.some((name) => new RegExp(`(^|\\n)\\s*${name}\\s*(?:\\n|$|[:|])`, "i").test(text));

function analyzeResume({ role, years, keywords, qualification, resume, fileType }) {
  const normalizedText = normalize(resume);
  const terms = keywords.split(",").map((term) => term.trim()).filter(Boolean);
  const matched = terms.filter((term) => normalizedText.includes(normalize(term)));
  const missing = terms.filter((term) => !normalizedText.includes(normalize(term)));
  const experienceMatch = resume.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/i);
  const foundYears = experienceMatch ? Number(experienceMatch[1]) : 0;
  const experienceOkay = foundYears >= Number(years || 0);
  const qualificationOkay = !qualification.trim() || normalizedText.includes(normalize(qualification));
  const headings = [
    hasHeading(resume, ["experience", "work experience", "employment history", "professional experience"]),
    hasHeading(resume, ["education", "qualifications", "academic background"]),
    hasHeading(resume, ["skills", "technical skills", "core competencies"]),
  ];
  const headingCount = headings.filter(Boolean).length;
  const contactsOkay = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(resume) && /(?:\+?\d[\d ()-]{7,}\d)/.test(resume);
  const fileOkay = ["sample", "text", "docx", "pdf"].includes(fileType);
  const lines = resume.split(/\r?\n/).filter(Boolean);
  const noisySymbols = (resume.match(/[|•▪◆★]{2,}/g) || []).length;
  const longLines = lines.filter((line) => line.length > 160).length;
  const layoutOkay = noisySymbols < 4 && longLines < Math.max(3, lines.length * 0.2);
  const keywordRatio = terms.length ? matched.length / terms.length : 1;
  const score = Math.round(keywordRatio * 30 + (experienceOkay ? 20 : 6) + (qualificationOkay ? 15 : 3) + (headingCount / 3) * 15 + (layoutOkay ? 10 : 3) + (fileOkay ? 5 : 0) + (contactsOkay ? 5 : 0));
  const hardStop = (terms.length > 0 && keywordRatio < 0.5) || !experienceOkay || !qualificationOkay;
  const category = score <= 30 ? "Poor resume" : score < 40 ? "Needs review" : score <= 60 ? "Average resume" : score < 70 ? "Nearly there" : "Good resume";
  const reasons = [];
  if (terms.length > 0 && keywordRatio < 0.5) reasons.push("fewer than half of the requested keywords were found");
  if (!experienceOkay) reasons.push(`experience evidence is below the ${years}-year target`);
  if (!qualificationOkay) reasons.push("the requested qualification was not found");
  if (missing.length && !(terms.length > 0 && keywordRatio < 0.5)) reasons.push(`add evidence for ${missing.slice(0, 3).join(", ")}`);
  if (headingCount < 3) reasons.push("use standard Experience, Education, and Skills headings");
  if (!layoutOkay) reasons.push("simplify long lines and decorative symbols");
  if (!fileOkay) reasons.push("export the resume as a standard PDF, DOCX, or TXT file");
  if (!contactsOkay) reasons.push("include a clearly labeled email and phone number");

  const weekOne = [];
  const weekTwo = [];
  if (missing.length) weekOne.push(`Work in these exact terms where accurate: ${missing.slice(0, 3).join(", ")}.`);
  else weekOne.push("Keep the strongest role-specific terms near your summary and recent work.");
  if (!experienceOkay) weekOne.push("Add dates and concrete evidence of relevant experience; never inflate tenure.");
  if (!qualificationOkay) weekOne.push("Clarify your education or equivalent qualification if you have it.");
  if (headingCount < 3) weekTwo.push("Use standard headings: Experience, Education, and Skills.");
  if (!layoutOkay) weekTwo.push("Remove decorative symbols and shorten unusually long lines.");
  if (!contactsOkay) weekTwo.push("Add a professional email and readable phone number.");
  if (!fileOkay) weekTwo.push("Export a standard PDF, DOCX, or TXT file with selectable text.");
  if (!weekTwo.length) weekTwo.push("Keep a one-column layout and make dates, titles, and employers easy to scan.");

  return {
    role,
    score,
    category,
    matched,
    missing,
    experienceOkay,
    qualificationOkay,
    headingCount,
    layoutOkay,
    contactsOkay,
    hardStop: hardStop || score <= 30,
    reasons,
    roadmap: [weekOne, weekTwo, ["Rewrite two bullets with action, scope, and measurable outcome.", "Export a clean PDF or DOCX, then rerun this check against the actual posting."]],
    details: [
      { title: "Role keywords", okay: missing.length === 0, detail: `${matched.length} / ${terms.length} found` },
      { title: "Relevant experience", okay: experienceOkay, detail: foundYears ? `${foundYears} years found · ${years} required` : `No duration found · ${years} required` },
      { title: "Required qualification", okay: qualificationOkay, detail: qualification.trim() ? (qualificationOkay ? "Listed in resume" : "Not found in resume") : "No qualification specified" },
      { title: "Standard section headings", okay: headingCount === 3, detail: `${headingCount} of 3 sections recognized` },
      { title: "Simple, readable layout", okay: layoutOkay, detail: layoutOkay ? "Text flow looks consistent" : "Long lines or repeated symbols found" },
      { title: "File type & contact details", okay: fileOkay && contactsOkay, detail: `${fileType.toUpperCase()} · ${contactsOkay ? "email and phone found" : "check email and phone"}` },
    ],
  };
}

export default function ResumeAnalyzer() {
  const [role, setRole] = useState("Product Designer");
  const [years, setYears] = useState("3");
  const [keywords, setKeywords] = useState("Figma, user research, prototyping, accessibility, design systems");
  const [qualification, setQualification] = useState("Bachelor's degree");
  const [resume, setResume] = useState("");
  const [fileName, setFileName] = useState("No file selected");
  const [fileType, setFileType] = useState("pasted");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  function runAnalysis(event) {
    event?.preventDefault();
    if (!resume.trim()) {
      setMessage("Add or paste resume text before running the check.");
      return;
    }
    setMessage("");
    setResult(analyzeResume({ role: role.trim() || "Target role", years, keywords, qualification, resume, fileType }));
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const extension = file.name.split(".").pop().toLowerCase();
    if (!["txt", "docx", "pdf"].includes(extension)) {
      setFileName(file.name);
      setFileType("other");
      setMessage("This format is not supported. Choose PDF, DOCX, or TXT and paste extracted text if needed.");
      return;
    }
    setFileName(file.name);
    setFileType(extension === "txt" ? "text" : extension);
    if (extension === "txt") {
      setResume(await file.text());
      setMessage("Text loaded locally. Run the check when ready.");
    } else {
      setMessage(`${extension.toUpperCase()} selected. Paste its extracted text above for local analysis.`);
    }
  }

  function loadSample() {
    setResume(sampleResume);
    setFileName("Sample resume loaded");
    setFileType("sample");
    setMessage("");
    setResult(analyzeResume({ role, years, keywords, qualification, resume: sampleResume, fileType: "sample" }));
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#analyzer" aria-label="Clearpath home"><span className="brand-mark">c</span><span>clearpath<small>resume match lab</small></span></a>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Main navigation"><a className="nav-item active" href="#analyzer"><span className="nav-icon" aria-hidden="true">⌕</span>Resume analysis</a></nav>
        <div className="sidebar-spacer" />
        <aside className="privacy-note"><strong>Private by design</strong><p>Your resume is analyzed in this browser. Nothing is uploaded or shared with a recruiter.</p></aside>
      </aside>
      <main id="analyzer">
        <div className="topbar"><div className="crumb">Workspace <span aria-hidden="true">/</span> Resume analysis</div><div className="top-actions"><span className="offline-pill"><i className="dot" /> Offline analysis</span><span className="avatar" aria-label="Guest profile">G</span></div></div>
        <div className="content">
          <header className="heading"><div><p className="eyebrow">A clearer next step</p><h1>Resume match lab</h1><p className="subhead">See how your resume reads against a role, then make the next edit count.</p></div><button className="button" type="button" onClick={loadSample}>Load sample</button></header>
          <section className="workspace" aria-label="Resume analysis workspace">
            <section className="panel"><div className="panel-head"><h2>Role &amp; resume</h2><span className="step-tag">01 / Inputs</span></div>
              <form className="form-body" onSubmit={runAnalysis}>
                <div className="field-row"><div className="field"><label htmlFor="role">Target role</label><input id="role" value={role} onChange={(event) => setRole(event.target.value)} /></div><div className="field"><label htmlFor="years">Minimum experience (years)</label><input id="years" type="number" min="0" max="50" value={years} onChange={(event) => setYears(event.target.value)} /></div></div>
                <div className="field"><label htmlFor="keywords">Must-have keywords</label><input id="keywords" value={keywords} onChange={(event) => setKeywords(event.target.value)} /><p className="small-help">Separate keywords with commas. Add the role's real requirements.</p></div>
                <div className="field"><label htmlFor="qualification">Required qualification <span className="optional">(optional)</span></label><input id="qualification" value={qualification} onChange={(event) => setQualification(event.target.value)} /></div>
                <div className="field"><label htmlFor="resume">Resume text</label><textarea id="resume" value={resume} onChange={(event) => setResume(event.target.value)} spellCheck="false" /><p className="small-help">Paste resume text or choose a .txt file. For PDF or DOCX, paste extracted text. Everything stays on this device.</p></div>
                <div className="field"><label htmlFor="resumeFile">Resume file</label><div className="upload"><div className="upload-info"><span className="file-icon" aria-hidden="true">▤</span><div className="upload-copy"><strong>{fileName}</strong><span>Local .txt extraction · PDF/DOCX format check</span></div></div><label className="button compact" htmlFor="resumeFile">Browse</label><input id="resumeFile" className="file-input" type="file" accept=".txt,.docx,.pdf,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFile} /></div></div>
                {message && <p className="small-help" role="status">{message}</p>}
                <div className="form-actions"><button className="button primary" type="submit">Run resume check <span aria-hidden="true">→</span></button><button className="button" type="button" onClick={() => { setResume(""); setFileName("No file selected"); setFileType("pasted"); setResult(null); setMessage(""); }}>Clear</button></div>
              </form>
            </section>
            <section className="panel result-panel" aria-live="polite" aria-label="Analysis results"><div className="panel-head"><h2>Match report</h2><span className="step-tag">02 / Results</span></div>
              {result ? <>
                <div className="result-top"><div className="result-title"><h2>{result.role}</h2><span>Checked just now · local analysis</span></div></div>
                <div className="score-area"><div className="score-ring" style={{ "--score": `${result.score}%` }} role="img" aria-label={`Resume score ${result.score} out of 100`}><div className="score-number"><span>{result.score}</span><small>OUT OF 100</small></div></div><div className="score-copy"><span className={`status ${result.score <= 30 ? "poor" : result.score < 40 || (result.score > 60 && result.score < 70) ? "review" : result.score <= 60 ? "average" : ""}`}>{result.category}</span><h3>{result.hardStop ? "Key requirement not met" : "Worth a closer look"}</h3><p>{result.matched.length} role keywords found. Review the checks and roadmap to sharpen your application.</p></div></div>
                <div className="match-list">{result.details.map((item) => <div className="match-row" key={item.title}><div className="match-name"><span className={`check-icon ${item.okay ? "" : "fail"}`} aria-hidden="true">{item.okay ? "✓" : "×"}</span><div>{item.title}{item.title === "Role keywords" && <div className="keywords">{result.matched.map((word) => <span className="keyword" key={word}>{word} · found</span>)}{result.missing.map((word) => <span className="keyword missing" key={word}>{word} · missing</span>)}</div>}</div></div><span className="match-detail">{item.detail}</span></div>)}</div>
                <div className={`decision ${result.hardStop ? "fail" : ""}`}><h3>Mock screening outcome · {result.hardStop ? "Not shortlisted in this mock screen" : "Advance to recruiter review"}</h3><p>{result.reasons.length ? `Reason to improve: ${result.reasons.join("; ")}.` : "No major screening gaps found."} This is not a real hiring decision. No application is sent.</p></div>
              </> : <div className="empty-result"><p>Add resume text and run a check to see your local match report.</p></div>}
            </section>
          </section>
          <section className="lower-grid" aria-label="Improvement plan and score guide"><section className="panel section-panel"><div className="section-head"><h2>Your week-by-week improvement plan</h2><span>Practical next steps</span></div><div className="roadmap">{(result?.roadmap || [["Add your resume to identify missing role keywords and evidence."], ["Use standard section headings and a clean, single-column layout."], ["Rewrite two bullets with measurable outcomes and rerun the check."]]).map((items, index) => <article className="week" key={index}><h3>Week {index + 1}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div></section>
            <section className="panel section-panel"><div className="section-head"><h2>Score guide</h2><span>Match score</span></div><div className="legend"><div className="legend-row"><span className="legend-label"><i className="legend-dot" />Poor resume</span><strong>0–30%</strong></div><div className="legend-row"><span className="legend-label"><i className="legend-dot neutral" />Needs review</span><strong>31–39%</strong></div><div className="legend-row"><span className="legend-label"><i className="legend-dot avg" />Average resume</span><strong>40–60%</strong></div><div className="legend-row"><span className="legend-label"><i className="legend-dot neutral" />Nearly there</span><strong>61–69%</strong></div><div className="legend-row"><span className="legend-label"><i className="legend-dot good" />Good resume</span><strong>70–100%</strong></div></div></section></section>
          <p className="footer-note">A practice tool, not an actual ATS or recruiter. Scores are heuristic and can miss context, transferable skills, and nontraditional experience. Hiring decisions should always include human review.</p>
        </div>
      </main>
    </div>
  );
}
