import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Activity, Brain, ClipboardCheck, Download, GraduationCap, Play, RotateCcw, ShieldCheck, Sparkles, Users } from "lucide-react";
import "./styles.css";

type LearnerLevel = "M1" | "M2" | "M3" | "M4";

type CasePrompt = {
  id: string;
  chiefComplaint: string;
  demographic: string;
  symptoms: string;
  history: string;
  medications: string;
  riskFactors: string;
  canMiss: string[];
  pearl: string;
};

type LearnerResponse = {
  id: string;
  text: string;
  likely: string;
  dangerous: string;
};

type DiagnosisConcept = {
  concept: string;
  category: string;
  acceptedTerms: string[];
  reviewTerms?: string[];
};

const levels: Array<{
  id: LearnerLevel;
  label: string;
  signal: string;
  expectation: string;
}> = [
  {
    id: "M1",
    label: "M1",
    signal: "Chief complaint only",
    expectation: "List plausible causes and include one life threat.",
  },
  {
    id: "M2",
    label: "M2",
    signal: "Complaint plus demographic",
    expectation: "Group causes by system, mechanism, or acuity.",
  },
  {
    id: "M3",
    label: "M3",
    signal: "Symptoms plus medical history",
    expectation: "Prioritize, justify, and name the danger diagnosis.",
  },
  {
    id: "M4",
    label: "M4",
    signal: "Full case frame",
    expectation: "Risk-stratify and commit to disposition logic.",
  },
];

const curriculum = [
  ["Rapid Differential", "Include one life threat. Always."],
  ["Problem Representation", "Specificity sharpens reasoning."],
  ["4-Sentence HPI", "Chronology beats storytelling."],
  ["Red Flag Recognition", "Disposition follows danger."],
  ["Abnormal Vitals", "Vitals declare instability first."],
  ["Lab Interpretation", "Labs form patterns, not lists."],
  ["First Three Questions", "Every question tests a hypothesis."],
  ["First Three Exam Maneuvers", "Exam confirms or refutes."],
  ["Likely vs Dangerous", "Likelihood is not lethality."],
  ["Disposition Decision", "Disposition operationalizes risk."],
];

const cases: CasePrompt[] = [
  {
    id: "chest-pain",
    chiefComplaint: "Chest pain",
    demographic: "54-year-old man",
    symptoms: "Pressure-like substernal pain for 45 minutes with diaphoresis and mild dyspnea.",
    history: "History of hypertension and diabetes.",
    medications: "Takes metformin and lisinopril.",
    riskFactors: "Smokes half a pack per day. Father had an MI at 58.",
    canMiss: ["ACS", "Aortic dissection", "Pulmonary embolism", "Tension pneumothorax", "Esophageal rupture"],
    pearl: "Chest pain teaching starts by separating common from catastrophic before the ECG rescues the room.",
  },
  {
    id: "shortness-breath",
    chiefComplaint: "Shortness of breath",
    demographic: "68-year-old woman",
    symptoms: "Progressive dyspnea since last night with pleuritic discomfort and new fatigue.",
    history: "History of COPD and breast cancer in remission.",
    medications: "Uses albuterol and tiotropium.",
    riskFactors: "Recent flight and decreased mobility after knee pain.",
    canMiss: ["Pulmonary embolism", "ACS", "Pneumonia", "CHF", "Pneumothorax", "Sepsis"],
    pearl: "Dyspnea is a physiology problem first. Airway, oxygenation, perfusion, and ventilation come before labels.",
  },
  {
    id: "headache",
    chiefComplaint: "Headache",
    demographic: "32-year-old woman",
    symptoms: "Sudden severe headache that peaked within one minute with nausea.",
    history: "History of migraines, but this feels different.",
    medications: "Takes sertraline and an oral contraceptive.",
    riskFactors: "No trauma. No anticoagulation.",
    canMiss: ["Subarachnoid hemorrhage", "Meningitis", "Cerebral venous thrombosis", "Intracranial mass", "Carbon monoxide poisoning"],
    pearl: "A familiar diagnosis can be dangerous when the time course changes.",
  },
  {
    id: "abdominal-pain",
    chiefComplaint: "Abdominal pain",
    demographic: "24-year-old pregnant patient",
    symptoms: "Lower abdominal pain with lightheadedness and scant vaginal bleeding.",
    history: "Positive home pregnancy test. No confirmed intrauterine pregnancy.",
    medications: "Prenatal vitamin only.",
    riskFactors: "Prior pelvic infection.",
    canMiss: ["Ectopic pregnancy", "Ovarian torsion", "Appendicitis", "Sepsis", "Ruptured ovarian cyst"],
    pearl: "In early pregnancy, location matters less than hemodynamics and ectopic risk until proven otherwise.",
  },
];

const starterResponses: LearnerResponse[] = [
  {
    id: "A17",
    text: "ACS, GERD, pneumonia, PE, anxiety",
    likely: "GERD",
    dangerous: "ACS",
  },
  {
    id: "B42",
    text: "MI, aortic dissection, pneumothorax, pericarditis",
    likely: "MI",
    dangerous: "Aortic dissection",
  },
  {
    id: "C08",
    text: "Musculoskeletal pain, PE, esophageal rupture, panic attack",
    likely: "Musculoskeletal pain",
    dangerous: "PE",
  },
];

const diagnosisConcepts: DiagnosisConcept[] = [
  {
    concept: "ACS",
    category: "Cardiac ischemia",
    acceptedTerms: ["acs", "acute coronary syndrome", "mi", "myocardial infarction", "stemi", "nstemi", "heart attack"],
  },
  {
    concept: "Aortic dissection",
    category: "Vascular catastrophe",
    acceptedTerms: ["aortic dissection"],
    reviewTerms: ["dissection"],
  },
  {
    concept: "Pulmonary embolism",
    category: "Pulmonary vascular",
    acceptedTerms: ["pulmonary embolism", "pulm embolism"],
    reviewTerms: ["pe", "p e", "embolism"],
  },
  {
    concept: "Pneumonia",
    category: "Infectious",
    acceptedTerms: ["pneumonia", "pna"],
  },
  {
    concept: "CHF",
    category: "Cardiopulmonary",
    acceptedTerms: ["chf", "heart failure", "pulmonary edema"],
  },
  {
    concept: "Pneumothorax",
    category: "Pulmonary",
    acceptedTerms: ["pneumothorax", "ptx", "tension pneumothorax"],
  },
  {
    concept: "Esophageal rupture",
    category: "GI catastrophe",
    acceptedTerms: ["esophageal rupture", "boerhaave", "boerhaave syndrome"],
  },
  {
    concept: "GERD",
    category: "GI",
    acceptedTerms: ["gerd", "reflux"],
  },
  {
    concept: "Pericarditis",
    category: "Cardiac",
    acceptedTerms: ["pericarditis", "myopericarditis"],
  },
  {
    concept: "Anxiety or panic",
    category: "Behavioral health",
    acceptedTerms: ["anxiety", "panic attack", "panic"],
  },
  {
    concept: "Musculoskeletal pain",
    category: "MSK",
    acceptedTerms: ["musculoskeletal pain", "costochondritis", "chest wall pain", "msk"],
  },
  {
    concept: "Subarachnoid hemorrhage",
    category: "Neuro catastrophe",
    acceptedTerms: ["subarachnoid hemorrhage", "sah", "aneurysmal bleed"],
  },
  {
    concept: "Meningitis",
    category: "Infectious",
    acceptedTerms: ["meningitis", "encephalitis", "meningoencephalitis"],
  },
  {
    concept: "Cerebral venous thrombosis",
    category: "Neuro vascular",
    acceptedTerms: ["cerebral venous thrombosis", "cvt", "cvst", "venous sinus thrombosis"],
  },
  {
    concept: "Intracranial mass",
    category: "Neuro mass effect",
    acceptedTerms: ["intracranial mass", "brain tumor", "mass lesion"],
  },
  {
    concept: "Carbon monoxide poisoning",
    category: "Toxicologic",
    acceptedTerms: ["carbon monoxide", "co poisoning", "carbon monoxide poisoning"],
  },
  {
    concept: "Ectopic pregnancy",
    category: "OB/GYN catastrophe",
    acceptedTerms: ["ectopic pregnancy", "ectopic", "ruptured ectopic"],
  },
  {
    concept: "Ovarian torsion",
    category: "OB/GYN catastrophe",
    acceptedTerms: ["ovarian torsion"],
    reviewTerms: ["torsion"],
  },
  {
    concept: "Appendicitis",
    category: "Surgical abdomen",
    acceptedTerms: ["appendicitis", "appy"],
  },
  {
    concept: "Sepsis",
    category: "Infectious",
    acceptedTerms: ["sepsis", "septic shock", "urosepsis"],
  },
  {
    concept: "Ruptured ovarian cyst",
    category: "OB/GYN",
    acceptedTerms: ["ruptured ovarian cyst", "hemorrhagic cyst"],
  },
];

function escapeRegExp(term: string) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function termMatches(normalizedText: string, term: string) {
  const normalizedTerm = normalize(term);
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedTerm)}([^a-z0-9]|$)`, "i");
  return pattern.test(normalizedText);
}

function renderCaseFrame(level: LearnerLevel, item: CasePrompt) {
  const lines = [`Chief complaint: ${item.chiefComplaint}`];
  if (level === "M2" || level === "M3" || level === "M4") lines.push(`Demographic: ${item.demographic}`);
  if (level === "M3" || level === "M4") {
    lines.push(`Symptoms: ${item.symptoms}`);
    lines.push(`History: ${item.history}`);
  }
  if (level === "M4") {
    lines.push(`Medications: ${item.medications}`);
    lines.push(`Risk factors: ${item.riskFactors}`);
  }
  return lines;
}

function normalize(text: string) {
  return text.toLowerCase().replaceAll(".", "").replaceAll(",", " ");
}

function analyzeResponses(responses: LearnerResponse[], item: CasePrompt) {
  const joined = normalize(responses.map((response) => `${response.text} ${response.dangerous}`).join(" "));
  const categories = new Map<string, number>();
  const matchedConcepts = diagnosisConcepts.flatMap((entry) => {
    const acceptedMatches = entry.acceptedTerms.filter((term) => termMatches(joined, term));
    const reviewMatches = acceptedMatches.length > 0 ? [] : (entry.reviewTerms ?? []).filter((term) => termMatches(joined, term));
    if (acceptedMatches.length === 0 && reviewMatches.length === 0) return [];
    if (acceptedMatches.length > 0) categories.set(entry.category, (categories.get(entry.category) ?? 0) + 1);
    return [{ ...entry, acceptedMatches, reviewMatches }];
  });
  const coveredDanger = item.canMiss.filter((diagnosis) => {
    const concept = diagnosisConcepts.find((entry) => entry.concept === diagnosis);
    if (concept) return concept.acceptedTerms.some((term) => termMatches(joined, term));
    return termMatches(joined, diagnosis);
  });
  const needsReview = matchedConcepts.filter((match) => match.acceptedMatches.length === 0 && match.reviewMatches.length > 0);
  const missingDanger = item.canMiss.filter((diagnosis) => !coveredDanger.includes(diagnosis));
  return {
    categories: Array.from(categories.entries()).sort((a, b) => b[1] - a[1]),
    coveredDanger,
    missingDanger,
    matchedConcepts,
    needsReview,
  };
}

function App() {
  const [level, setLevel] = useState<LearnerLevel>("M3");
  const [caseId, setCaseId] = useState(cases[0].id);
  const [responses, setResponses] = useState<LearnerResponse[]>(starterResponses);
  const [text, setText] = useState("");
  const [likely, setLikely] = useState("");
  const [dangerous, setDangerous] = useState("");

  const activeCase = cases.find((item) => item.id === caseId) ?? cases[0];
  const activeLevel = levels.find((item) => item.id === level) ?? levels[2];
  const frame = renderCaseFrame(level, activeCase);
  const analysis = analyzeResponses(responses, activeCase);

  function addResponse() {
    if (!text.trim()) return;
    setResponses((current) => [
      ...current,
      {
        id: `S${String(current.length + 1).padStart(2, "0")}`,
        text: text.trim(),
        likely: likely.trim() || "Not separated",
        dangerous: dangerous.trim() || "Not separated",
      },
    ]);
    setText("");
    setLikely("");
    setDangerous("");
  }

  function resetRoom() {
    setResponses(starterResponses);
  }

  function exportSession() {
    const payload = {
      app: "Microskills Reasoning Reps",
      mode: "Rapid Differential",
      learnerLevel: level,
      caseId: activeCase.id,
      caseFrame: frame,
      responses,
      aggregate: analysis,
      privacy: "Synthetic prompt. Anonymous demo IDs. No PHI.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `microskills-session-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="shell">
      <section className="masthead">
        <div>
          <p className="eyebrow">Microskills clinical reasoning</p>
          <h1>Reasoning reps for the space between lecture and patient care.</h1>
          <p className="lede">
            Faculty cold open with a synthetic case. Learners submit anonymous differentials. The room debriefs aggregate reasoning patterns in 3 to 5 minutes.
          </p>
        </div>
        <div className="status-strip" aria-label="Product defaults">
          <span><ShieldCheck size={16} /> No PHI</span>
          <span><Users size={16} /> Anonymous room</span>
          <span><Brain size={16} /> Clinician in loop</span>
        </div>
      </section>

      <section className="workspace" aria-label="Microskills demo workspace">
        <aside className="rail">
          <div className="rail-section">
            <div className="section-title">
              <GraduationCap size={18} />
              Learner level
            </div>
            <div className="level-list">
              {levels.map((item) => (
                <button
                  className={item.id === level ? "level active" : "level"}
                  key={item.id}
                  onClick={() => setLevel(item.id)}
                >
                  <strong>{item.label}</strong>
                  <span>{item.signal}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rail-section">
            <div className="section-title">
              <Activity size={18} />
              Case prompt
            </div>
            <select value={caseId} onChange={(event) => setCaseId(event.target.value)}>
              {cases.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.chiefComplaint}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <section className="case-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Facilitator frame</p>
              <h2>{activeCase.chiefComplaint}</h2>
            </div>
            <button className="icon-button" onClick={resetRoom} title="Reset room">
              <RotateCcw size={18} />
            </button>
          </div>
          <div className="case-frame">
            {frame.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="expectation">
            <Sparkles size={18} />
            <span>{activeLevel.expectation}</span>
          </div>

          <div className="input-grid">
            <label>
              Differential
              <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="ACS, PE, pneumonia, GERD..." />
            </label>
            <label>
              Most likely
              <input value={likely} onChange={(event) => setLikely(event.target.value)} placeholder="Working diagnosis" />
            </label>
            <label>
              Most dangerous
              <input value={dangerous} onChange={(event) => setDangerous(event.target.value)} placeholder="Can-miss diagnosis" />
            </label>
          </div>
          <button className="primary" onClick={addResponse}>
            <Play size={18} />
            Add anonymous response
          </button>
        </section>

        <section className="board">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Aggregate board</p>
              <h2>{responses.length} anonymous reps</h2>
            </div>
            <button className="icon-button" onClick={exportSession} title="Export session JSON">
              <Download size={18} />
            </button>
          </div>

          <div className="response-list">
            {responses.map((response) => (
              <article className="response" key={response.id}>
                <span>{response.id}</span>
                <p>{response.text}</p>
                <small>Likely: {response.likely} | Dangerous: {response.dangerous}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="assistant-panel">
          <div className="section-title">
            <ClipboardCheck size={18} />
            Aggregate assistant
          </div>
          <div className="metric-row">
            <div>
              <strong>{analysis.categories.length}</strong>
              <span>categories represented</span>
            </div>
            <div>
              <strong>{analysis.coveredDanger.length}</strong>
              <span>can-miss diagnoses named</span>
            </div>
          </div>
          <div className="tag-block">
            <p>Reasoning categories</p>
            <div className="tags">
              {analysis.categories.map(([category, count]) => (
                <span key={category}>{category} x{count}</span>
              ))}
            </div>
          </div>
          <div className="tag-block">
            <p>Missing danger to probe</p>
            <div className="tags danger">
              {analysis.missingDanger.slice(0, 4).map((diagnosis) => (
                <span key={diagnosis}>{diagnosis}</span>
              ))}
            </div>
          </div>
          <div className="tag-block">
            <p>Curated matches</p>
            <div className="match-list">
              {analysis.matchedConcepts.slice(0, 5).map((match) => (
                <span key={match.concept}>
                  {match.concept}: {match.acceptedMatches.join(", ") || "needs review"}
                  {match.reviewMatches.length > 0 ? ` | check: ${match.reviewMatches.join(", ")}` : ""}
                </span>
              ))}
            </div>
          </div>
          {analysis.needsReview.length > 0 ? (
            <div className="review-note">
              Faculty check: {analysis.needsReview.map((match) => `${match.concept} from "${match.reviewMatches.join(", ")}"`).join("; ")}
            </div>
          ) : null}
          <blockquote>{activeCase.pearl}</blockquote>
        </section>
      </section>

      <section className="curriculum">
        <div>
          <p className="eyebrow">10-card spine</p>
          <h2>One app, ten teaching faces.</h2>
        </div>
        <div className="card-grid">
          {curriculum.map(([skill, pearl], index) => (
            <article className="skill-card" key={skill}>
              <span>{index + 1}</span>
              <strong>{skill}</strong>
              <p>{pearl}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
