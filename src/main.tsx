import { StrictMode, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Brain,
  ClipboardCheck,
  Download,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import "./styles.css";

type LearnerLevel = "M1" | "M2" | "M3" | "M4";
type FieldKey = "primary" | "secondary" | "tertiary";

type CasePrompt = {
  id: string;
  chiefComplaint: string;
  demographic: string;
  symptoms: string;
  history: string;
  medications: string;
  riskFactors: string;
  vitals: string;
  labs: string;
  exam: string;
};

type Microskill = {
  id: string;
  title: string;
  shortTitle: string;
  pearl: string;
  prompt: string;
  expectation: Record<LearnerLevel, string>;
  outputLabel: string;
  fields: Array<{
    key: FieldKey;
    label: string;
    placeholder: string;
  }>;
  exampleResponses: LiveResponse[];
  evidenceTerms: Array<{
    label: string;
    terms: string[];
  }>;
  probes: string[];
};

type LiveResponse = {
  id: string;
  values: Record<FieldKey, string>;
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
}> = [
  { id: "M1", label: "M1", signal: "Chief complaint only" },
  { id: "M2", label: "M2", signal: "Complaint plus demographic" },
  { id: "M3", label: "M3", signal: "Symptoms plus history" },
  { id: "M4", label: "M4", signal: "Full case frame" },
];

const cases: CasePrompt[] = [
  {
    id: "chest-pain",
    chiefComplaint: "Chest pain",
    demographic: "54-year-old man",
    symptoms: "Pressure-like substernal pain for 45 minutes with diaphoresis and mild dyspnea.",
    history: "History of hypertension and diabetes.",
    medications: "Metformin and lisinopril.",
    riskFactors: "Smokes half a pack per day. Father had an MI at 58.",
    vitals: "BP 168/94, HR 108, RR 22, SpO2 95%, T 37.1 C.",
    labs: "Troponin pending. Glucose 248. Creatinine 1.1.",
    exam: "Diaphoretic, anxious, clear lungs, regular tachycardia, no leg swelling.",
  },
  {
    id: "shortness-breath",
    chiefComplaint: "Shortness of breath",
    demographic: "68-year-old woman",
    symptoms: "Progressive dyspnea since last night with pleuritic discomfort and new fatigue.",
    history: "History of COPD and breast cancer in remission.",
    medications: "Albuterol and tiotropium.",
    riskFactors: "Recent flight and decreased mobility after knee pain.",
    vitals: "BP 102/66, HR 118, RR 28, SpO2 90%, T 37.8 C.",
    labs: "WBC 13.2, BNP 140, troponin 0.04, lactate 2.3.",
    exam: "Mild distress, scattered wheeze, right calf tenderness, no JVD.",
  },
  {
    id: "headache",
    chiefComplaint: "Headache",
    demographic: "32-year-old woman",
    symptoms: "Sudden severe headache that peaked within one minute with nausea.",
    history: "History of migraines, but this feels different.",
    medications: "Sertraline and oral contraceptive.",
    riskFactors: "No trauma. No anticoagulation.",
    vitals: "BP 154/92, HR 94, RR 18, SpO2 99%, T 37.3 C.",
    labs: "Pregnancy negative. CBC and BMP normal.",
    exam: "Photophobic, neck discomfort, no focal weakness, normal speech.",
  },
  {
    id: "abdominal-pain",
    chiefComplaint: "Abdominal pain",
    demographic: "24-year-old pregnant patient",
    symptoms: "Lower abdominal pain with lightheadedness and scant vaginal bleeding.",
    history: "Positive home pregnancy test. No confirmed intrauterine pregnancy.",
    medications: "Prenatal vitamin only.",
    riskFactors: "Prior pelvic infection.",
    vitals: "BP 88/54, HR 124, RR 20, SpO2 99%, T 36.8 C.",
    labs: "Hemoglobin 9.8. Quant hCG pending.",
    exam: "Pale, lower abdominal tenderness, no peritonitis documented yet.",
  },
];

const diagnosisConcepts: DiagnosisConcept[] = [
  {
    concept: "Cardiac ischemia",
    category: "Cardiac ischemia",
    acceptedTerms: ["acs", "acute coronary syndrome", "mi", "myocardial infarction", "stemi", "nstemi", "heart attack"],
  },
  { concept: "Aortic dissection", category: "Vascular catastrophe", acceptedTerms: ["aortic dissection"], reviewTerms: ["dissection"] },
  { concept: "Pulmonary embolism", category: "Pulmonary vascular", acceptedTerms: ["pulmonary embolism", "pulm embolism"], reviewTerms: ["pe", "p e", "embolism"] },
  { concept: "Pneumonia", category: "Infectious", acceptedTerms: ["pneumonia", "pna"] },
  { concept: "CHF", category: "Cardiopulmonary", acceptedTerms: ["chf", "heart failure", "pulmonary edema"] },
  { concept: "Pneumothorax", category: "Pulmonary", acceptedTerms: ["pneumothorax", "ptx", "tension pneumothorax"] },
  { concept: "Esophageal rupture", category: "GI catastrophe", acceptedTerms: ["esophageal rupture", "boerhaave"] },
  { concept: "Subarachnoid hemorrhage", category: "Neuro catastrophe", acceptedTerms: ["subarachnoid hemorrhage", "sah"] },
  { concept: "Meningitis", category: "Infectious", acceptedTerms: ["meningitis", "encephalitis"] },
  { concept: "Ectopic pregnancy", category: "OB/GYN catastrophe", acceptedTerms: ["ectopic pregnancy", "ectopic", "ruptured ectopic"] },
  { concept: "Ovarian torsion", category: "OB/GYN catastrophe", acceptedTerms: ["ovarian torsion"], reviewTerms: ["torsion"] },
  { concept: "Appendicitis", category: "Surgical abdomen", acceptedTerms: ["appendicitis", "appy"] },
  { concept: "Sepsis", category: "Infectious", acceptedTerms: ["sepsis", "septic shock"] },
];

const microskills: Microskill[] = [
  {
    id: "rapid-differential",
    title: "Chief Complaint: Rapid Differential",
    shortTitle: "Rapid Differential",
    pearl: "Include one life threat. Always.",
    prompt: "Generate a differential from the case frame before more data arrives.",
    outputLabel: "Differential set",
    expectation: {
      M1: "List plausible causes and include one life threat.",
      M2: "Group causes by system, mechanism, or acuity.",
      M3: "Prioritize likely vs dangerous with a brief reason.",
      M4: "Risk-stratify the differential and name what changes your next step.",
    },
    fields: [
      { key: "primary", label: "Differential", placeholder: "ACS, pulmonary embolism, pneumonia, GERD..." },
      { key: "secondary", label: "Most likely", placeholder: "Working diagnosis" },
      { key: "tertiary", label: "Most dangerous", placeholder: "Most dangerous diagnosis" },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "ACS, GERD, pneumonia, PE, anxiety", secondary: "GERD", tertiary: "ACS" } },
      { id: "B42", values: { primary: "MI, aortic dissection, pneumothorax, pericarditis", secondary: "MI", tertiary: "Aortic dissection" } },
      { id: "C08", values: { primary: "Musculoskeletal pain, PE, esophageal rupture, panic attack", secondary: "Musculoskeletal", tertiary: "PE" } },
    ],
    evidenceTerms: [],
    probes: ["Which diagnosis would kill the patient first?", "What data would move your dangerous diagnosis up or down?"],
  },
  {
    id: "problem-representation",
    title: "Problem Representation Drill",
    shortTitle: "Problem Representation",
    pearl: "Specificity sharpens reasoning.",
    prompt: "Compress the case into a one-line problem representation.",
    outputLabel: "Problem representation",
    expectation: {
      M1: "Name age, symptom, and time course.",
      M2: "Add key context and relevant syndrome.",
      M3: "Use semantic qualifiers that change the differential.",
      M4: "Frame the problem so it implies risk, acuity, and next decision.",
    },
    fields: [
      { key: "primary", label: "One-liner", placeholder: "54M with acute pressure-like chest pain and diaphoresis..." },
      { key: "secondary", label: "Key qualifier", placeholder: "acute, exertional, pleuritic, sudden, unstable..." },
      { key: "tertiary", label: "Why it matters", placeholder: "This raises concern for..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "54M with acute substernal chest pain and diaphoresis", secondary: "acute pressure-like", tertiary: "concerning for ACS" } },
      { id: "B42", values: { primary: "Older diabetic man with sudden chest pressure", secondary: "high-risk vascular patient", tertiary: "danger diagnoses stay high" } },
    ],
    evidenceTerms: [
      { label: "Time course", terms: ["acute", "sudden", "progressive", "45 minutes", "last night"] },
      { label: "Risk language", terms: ["high-risk", "unstable", "danger", "vascular", "pregnant"] },
      { label: "Semantic qualifier", terms: ["pressure", "pleuritic", "severe", "different", "lightheaded"] },
    ],
    probes: ["What word in your one-liner does the most diagnostic work?", "What detail did you leave out that might change acuity?"],
  },
  {
    id: "hpi-challenge",
    title: "4-Sentence HPI Challenge",
    shortTitle: "4-Sentence HPI",
    pearl: "Chronology beats storytelling.",
    prompt: "Write a four-sentence HPI that preserves chronology and decision-relevant negatives.",
    outputLabel: "HPI draft",
    expectation: {
      M1: "State onset, symptom, and one associated feature.",
      M2: "Add chronology and pertinent positives.",
      M3: "Include decision-relevant negatives without bloating the story.",
      M4: "Make the HPI support risk stratification and the next clinical question.",
    },
    fields: [
      { key: "primary", label: "4-sentence HPI", placeholder: "Sentence 1 onset. Sentence 2 symptoms. Sentence 3 context. Sentence 4 risk/negatives." },
      { key: "secondary", label: "Decision-relevant negative", placeholder: "No syncope, no fever, no confirmed IUP..." },
      { key: "tertiary", label: "What this HPI sets up", placeholder: "ECG now, pelvic US, CT/LP discussion..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "Pain began 45 minutes ago. It is pressure-like and associated with sweating. He has diabetes and hypertension. No fever or trauma.", secondary: "No fever", tertiary: "ECG and troponin" } },
      { id: "B42", values: { primary: "Symptoms started suddenly and have persisted. Dyspnea is worse with exertion. Cancer history and flight raise PE risk. No clear infectious prodrome.", secondary: "No infectious prodrome", tertiary: "PE vs COPD vs pneumonia" } },
    ],
    evidenceTerms: [
      { label: "Chronology", terms: ["began", "started", "since", "minutes", "last night"] },
      { label: "Pertinent negative", terms: ["no", "denies", "without"] },
      { label: "Decision setup", terms: ["ecg", "troponin", "ultrasound", "ct", "next step"] },
    ],
    probes: ["Which sentence changed management?", "What negative did you include because it changes risk?"],
  },
  {
    id: "red-flags",
    title: "Red Flag Recognition",
    shortTitle: "Red Flags",
    pearl: "Danger changes the next step.",
    prompt: "Name the red flags before naming the final diagnosis.",
    outputLabel: "Red flag scan",
    expectation: {
      M1: "Identify one danger feature.",
      M2: "Separate symptom red flags from vital-sign red flags.",
      M3: "Tie red flags to specific can't-miss diagnoses.",
      M4: "State what red flag changes monitoring, imaging, or who needs help now.",
    },
    fields: [
      { key: "primary", label: "Red flags", placeholder: "Hypotension, thunderclap onset, pregnancy with pain..." },
      { key: "secondary", label: "Can't-miss concern", placeholder: "Ectopic pregnancy, SAH, ACS..." },
      { key: "tertiary", label: "Action triggered", placeholder: "Resuscitation bay, ECG, ultrasound, CT, consult..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "Diaphoresis and acute pressure chest pain", secondary: "ACS", tertiary: "ECG now" } },
      { id: "B42", values: { primary: "Hypotension and pregnancy", secondary: "ruptured ectopic", tertiary: "resus and ultrasound" } },
    ],
    evidenceTerms: [
      { label: "Vital sign danger", terms: ["hypotension", "tachycardia", "hypoxia", "fever", "unstable"] },
      { label: "Time-course danger", terms: ["sudden", "thunderclap", "acute", "syncope"] },
      { label: "Action language", terms: ["resus", "ecg", "ultrasound", "ct", "consult"] },
    ],
    probes: ["Which red flag changes the room you put them in?", "What is the danger diagnosis even if the common diagnosis is benign?"],
  },
  {
    id: "abnormal-vitals",
    title: "Abnormal Vitals Lightning Round",
    shortTitle: "Abnormal Vitals",
    pearl: "Vitals declare instability first.",
    prompt: "Interpret abnormal vitals as physiology, not decoration.",
    outputLabel: "Vitals interpretation",
    expectation: {
      M1: "Name the abnormal vital sign.",
      M2: "Connect the abnormal vital to a physiologic problem.",
      M3: "Generate competing explanations for the abnormal vital.",
      M4: "State the immediate response and reassessment trigger.",
    },
    fields: [
      { key: "primary", label: "Abnormal vital", placeholder: "HR 124, BP 88/54, SpO2 90%..." },
      { key: "secondary", label: "Physiology problem", placeholder: "Shock, hypoxia, sepsis, hemorrhage..." },
      { key: "tertiary", label: "Immediate response", placeholder: "Oxygen, IV access, fluids, monitor, reassess..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "HR 118 and SpO2 90%", secondary: "hypoxia with possible obstructive physiology", tertiary: "oxygen and monitor" } },
      { id: "B42", values: { primary: "BP 88/54 and HR 124", secondary: "shock until proven otherwise", tertiary: "resus, IV access, blood/fluids" } },
    ],
    evidenceTerms: [
      { label: "Shock physiology", terms: ["shock", "hypotension", "hemorrhage", "sepsis", "obstructive"] },
      { label: "Respiratory physiology", terms: ["hypoxia", "oxygen", "ventilation", "work of breathing"] },
      { label: "Reassessment", terms: ["reassess", "monitor", "repeat", "trend"] },
    ],
    probes: ["What physiology explains two abnormal vitals at once?", "What would you repeat in five minutes?"],
  },
  {
    id: "lab-interpretation",
    title: "Lab Interpretation Drill",
    shortTitle: "Lab Interpretation",
    pearl: "Labs form patterns, not lists.",
    prompt: "Interpret the lab pattern and connect it to the clinical story.",
    outputLabel: "Lab pattern",
    expectation: {
      M1: "Name one abnormal lab.",
      M2: "Cluster abnormal labs into a pattern.",
      M3: "Explain how the pattern changes the differential.",
      M4: "State what result would change treatment or urgency.",
    },
    fields: [
      { key: "primary", label: "Lab pattern", placeholder: "Elevated lactate + tachycardia suggests..." },
      { key: "secondary", label: "Differential impact", placeholder: "Moves sepsis/PE/bleeding higher..." },
      { key: "tertiary", label: "Next data or action", placeholder: "Repeat lactate, troponin trend, type and screen..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "Troponin pending with high-risk chest pain", secondary: "ACS remains high", tertiary: "serial ECG and troponin" } },
      { id: "B42", values: { primary: "Low hemoglobin with hypotension", secondary: "bleeding ectopic rises", tertiary: "type and screen" } },
    ],
    evidenceTerms: [
      { label: "Pattern language", terms: ["pattern", "trend", "cluster", "together"] },
      { label: "Risk movement", terms: ["raises", "moves", "higher", "lower", "concerning"] },
      { label: "Serial data", terms: ["repeat", "serial", "trend", "delta"] },
    ],
    probes: ["What lab does not fit your leading diagnosis?", "What result would change your next 10 minutes?"],
  },
  {
    id: "first-three-questions",
    title: "First Three Questions",
    shortTitle: "First Questions",
    pearl: "Every question tests a hypothesis.",
    prompt: "Ask the first three history questions and explain what each question tests.",
    outputLabel: "Question set",
    expectation: {
      M1: "Ask three relevant questions.",
      M2: "Tie each question to a possible diagnosis.",
      M3: "Prioritize questions that discriminate between dangerous diagnoses.",
      M4: "Ask questions that change immediate management or urgency.",
    },
    fields: [
      { key: "primary", label: "Three questions", placeholder: "When did it start? Exertional? Shortness of breath?" },
      { key: "secondary", label: "Hypothesis tested", placeholder: "ACS vs PE vs dissection..." },
      { key: "tertiary", label: "Management impact", placeholder: "If yes, I would..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "Onset? radiation? dyspnea?", secondary: "ACS and PE", tertiary: "ECG and PE risk stratification" } },
      { id: "B42", values: { primary: "Sudden onset? neuro symptoms? worst headache?", secondary: "SAH", tertiary: "CT/LP pathway" } },
    ],
    evidenceTerms: [
      { label: "Hypothesis language", terms: ["tests", "differentiate", "distinguish", "because"] },
      { label: "Danger discrimination", terms: ["acs", "pe", "dissection", "sah", "ectopic"] },
      { label: "Management impact", terms: ["if yes", "would", "changes", "pathway"] },
    ],
    probes: ["Which question has the highest yield?", "Which answer would change your first order?"],
  },
  {
    id: "first-three-exam",
    title: "First Three Exam Maneuvers",
    shortTitle: "First Exam",
    pearl: "Exam confirms or refutes, not decorates.",
    prompt: "Choose the first three exam maneuvers and what each maneuver tests.",
    outputLabel: "Exam set",
    expectation: {
      M1: "Name three relevant exam maneuvers.",
      M2: "Connect each maneuver to a body system.",
      M3: "Explain what finding would change the differential.",
      M4: "Prioritize exam maneuvers that change immediate action.",
    },
    fields: [
      { key: "primary", label: "Three exam maneuvers", placeholder: "Lung exam, pulse symmetry, calf exam..." },
      { key: "secondary", label: "Finding sought", placeholder: "Wheeze, neuro deficit, peritonitis..." },
      { key: "tertiary", label: "If abnormal", placeholder: "Moves diagnosis/action toward..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "Lung exam, pulses, leg exam", secondary: "pneumothorax, dissection, DVT", tertiary: "imaging and monitor" } },
      { id: "B42", values: { primary: "Neuro exam, neck stiffness, fundoscopic if possible", secondary: "SAH or meningitis signs", tertiary: "CT and antibiotics depending pattern" } },
    ],
    evidenceTerms: [
      { label: "Target finding", terms: ["finding", "looking for", "if abnormal", "sign"] },
      { label: "Focused exam", terms: ["lung", "pulse", "neuro", "abdomen", "calf", "pelvic"] },
      { label: "Action link", terms: ["moves", "changes", "imaging", "consult", "treatment"] },
    ],
    probes: ["Which exam finding would make you move faster?", "What maneuver is low-yield here?"],
  },
  {
    id: "likely-vs-dangerous",
    title: "Most Likely vs Most Dangerous",
    shortTitle: "Likely vs Dangerous",
    pearl: "Likelihood is not lethality.",
    prompt: "Separate the common diagnosis from the diagnosis you cannot miss.",
    outputLabel: "Risk separation",
    expectation: {
      M1: "Name a likely cause and a dangerous cause.",
      M2: "Explain why they differ.",
      M3: "State what data separates them.",
      M4: "State what you do while uncertainty remains.",
    },
    fields: [
      { key: "primary", label: "Most likely", placeholder: "GERD, migraine, COPD exacerbation..." },
      { key: "secondary", label: "Most dangerous", placeholder: "ACS, SAH, PE, ectopic..." },
      { key: "tertiary", label: "Bridge data/action", placeholder: "ECG, CT, ultrasound, serial exam..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "GERD", secondary: "ACS", tertiary: "ECG and troponin before discharge thinking" } },
      { id: "B42", values: { primary: "Migraine", secondary: "SAH", tertiary: "CT timing and LP/CTA discussion" } },
    ],
    evidenceTerms: [
      { label: "Explicit separation", terms: ["likely", "dangerous", "lethal", "can't miss", "cannot miss"] },
      { label: "Bridge test", terms: ["ecg", "troponin", "ct", "ultrasound", "serial"] },
      { label: "Uncertainty plan", terms: ["while", "until", "before", "reassess"] },
    ],
    probes: ["What makes the dangerous diagnosis dangerous in this patient?", "What must be true before you stop worrying?"],
  },
  {
    id: "change-your-mind",
    title: "What Would Change Your Mind?",
    shortTitle: "Change Your Mind",
    pearl: "Good reasoning stays updateable.",
    prompt: "Name the next piece of data that would change your leading diagnosis or level of concern.",
    outputLabel: "Uncertainty plan",
    expectation: {
      M1: "Name one result or finding that would make you rethink your answer.",
      M2: "Connect that data point to a diagnosis moving up or down.",
      M3: "State how the result changes your priority or next step.",
      M4: "Name the reassessment trigger and what you would do if it appears.",
    },
    fields: [
      { key: "primary", label: "Data that would change your mind", placeholder: "ECG changes, falling BP, positive pregnancy ultrasound, focal neuro deficit..." },
      { key: "secondary", label: "What moves up or down", placeholder: "ACS moves up, migraine moves down..." },
      { key: "tertiary", label: "Reassessment trigger", placeholder: "Worse pain, new hypoxia, repeat vitals, new exam finding..." },
    ],
    exampleResponses: [
      { id: "A17", values: { primary: "ECG with ST elevation or rising troponin", secondary: "ACS moves up", tertiary: "repeat ECG if pain worsens" } },
      { id: "B42", values: { primary: "Positive FAST or no IUP with hypotension", secondary: "ruptured ectopic moves up", tertiary: "repeat vitals and worsening pain" } },
    ],
    evidenceTerms: [
      { label: "Update data", terms: ["ecg", "troponin", "ultrasound", "ct", "vitals", "exam", "pregnancy"] },
      { label: "Movement language", terms: ["moves up", "moves down", "higher", "lower", "rethink", "changes"] },
      { label: "Reassessment trigger", terms: ["repeat", "reassess", "worse", "new", "trend", "if"] },
    ],
    probes: ["What single result would most change your concern?", "What would make your current answer wrong?"],
  },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[.,;:()[\]{}]/g, " ");
}

function escapeRegExp(term: string) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function termMatches(normalizedText: string, term: string) {
  const normalizedTerm = normalize(term).trim();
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
    lines.push(`Vitals: ${item.vitals}`);
    lines.push(`Labs: ${item.labs}`);
    lines.push(`Exam: ${item.exam}`);
  }
  return lines;
}

function blankValues(): Record<FieldKey, string> {
  return { primary: "", secondary: "", tertiary: "" };
}

function responseText(response: LiveResponse) {
  return Object.values(response.values).join(" ");
}

function analyzeResponses(responses: LiveResponse[], microskill: Microskill) {
  const joined = normalize(responses.map(responseText).join(" "));
  const completedFields = responses.reduce((count, response) => {
    return count + Object.values(response.values).filter((value) => value.trim()).length;
  }, 0);
  const totalFields = responses.length * microskill.fields.length;
  const evidenceMatches = microskill.evidenceTerms
    .map((entry) => ({
      label: entry.label,
      matches: entry.terms.filter((term) => termMatches(joined, term)),
    }))
    .filter((entry) => entry.matches.length > 0);

  const diagnosisMatches = diagnosisConcepts.flatMap((entry) => {
    const acceptedMatches = entry.acceptedTerms.filter((term) => termMatches(joined, term));
    const reviewMatches = acceptedMatches.length > 0 ? [] : (entry.reviewTerms ?? []).filter((term) => termMatches(joined, term));
    if (acceptedMatches.length === 0 && reviewMatches.length === 0) return [];
    return [{ ...entry, acceptedMatches, reviewMatches }];
  });
  const categories = new Map<string, number>();
  diagnosisMatches.forEach((match) => {
    if (match.acceptedMatches.length > 0) categories.set(match.category, (categories.get(match.category) ?? 0) + 1);
  });
  const needsReview = diagnosisMatches.filter((match) => match.acceptedMatches.length === 0 && match.reviewMatches.length > 0);

  return {
    completedFields,
    totalFields,
    evidenceMatches,
    diagnosisMatches,
    categories: Array.from(categories.entries()).sort((a, b) => b[1] - a[1]),
    needsReview,
  };
}

function App() {
  const [level, setLevel] = useState<LearnerLevel>("M3");
  const [caseId, setCaseId] = useState(cases[0].id);
  const [microskillId, setMicroskillId] = useState(microskills[0].id);
  const activeMicroskill = microskills.find((item) => item.id === microskillId) ?? microskills[0];
  const [responsesBySkill, setResponsesBySkill] = useState<Record<string, LiveResponse[]>>(
    Object.fromEntries(microskills.map((skill) => [skill.id, skill.exampleResponses])),
  );
  const [draft, setDraft] = useState<Record<FieldKey, string>>(blankValues());

  const activeCase = cases.find((item) => item.id === caseId) ?? cases[0];
  const frame = renderCaseFrame(level, activeCase);
  const responses = responsesBySkill[activeMicroskill.id] ?? [];
  const analysis = useMemo(() => analyzeResponses(responses, activeMicroskill), [responses, activeMicroskill]);
  const isRapidDifferential = activeMicroskill.id === "rapid-differential";

  function switchMicroskill(id: string) {
    setMicroskillId(id);
    setDraft(blankValues());
  }

  function addResponse() {
    const hasContent = activeMicroskill.fields.some((field) => draft[field.key].trim());
    if (!hasContent) return;
    setResponsesBySkill((current) => {
      const currentResponses = current[activeMicroskill.id] ?? [];
      return {
        ...current,
        [activeMicroskill.id]: [
          ...currentResponses,
          {
            id: `S${String(currentResponses.length + 1).padStart(2, "0")}`,
            values: { ...draft },
          },
        ],
      };
    });
    setDraft(blankValues());
  }

  function resetRoom() {
    setResponsesBySkill((current) => ({
      ...current,
      [activeMicroskill.id]: activeMicroskill.exampleResponses,
    }));
    setDraft(blankValues());
  }

  function exportSession() {
    const payload = {
      app: "Microskills Reasoning Reps",
      mode: "Live Room Demo Workspace",
      microskill: activeMicroskill.title,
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
    anchor.download = `microskills-${activeMicroskill.id}-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="shell">
      <section className="masthead">
        <div>
          <p className="eyebrow">Microskills live room</p>
          <h1>Ten clinical reasoning reps, one teaching rhythm.</h1>
          <p className="lede">
            Pick a microskill, scale the case to learner level, collect anonymous outputs, and debrief aggregate reasoning patterns without turning it into grading.
          </p>
        </div>
        <div className="status-strip" aria-label="Product defaults">
          <span><ShieldCheck size={16} /> No PHI</span>
          <span><Users size={16} /> Anonymous room</span>
          <span><Brain size={16} /> Clinician in loop</span>
        </div>
      </section>

      <section className="workspace" aria-label="Microskills live room workspace">
        <aside className="rail">
          <div className="rail-section">
            <div className="section-title">
              <Layers size={18} />
              Microskill
            </div>
            <div className="skill-list">
              {microskills.map((item, index) => (
                <button className={item.id === activeMicroskill.id ? "skill-tab active" : "skill-tab"} key={item.id} onClick={() => switchMicroskill(item.id)}>
                  <span>{index + 1}</span>
                  <strong>{item.shortTitle}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="rail-section">
            <div className="section-title">
              <GraduationCap size={18} />
              Learner level
            </div>
            <div className="level-list">
              {levels.map((item) => (
                <button className={item.id === level ? "level active" : "level"} key={item.id} onClick={() => setLevel(item.id)}>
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
                <option value={item.id} key={item.id}>{item.chiefComplaint}</option>
              ))}
            </select>
          </div>
        </aside>

        <section className="case-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Facilitator frame</p>
              <h2>{activeMicroskill.title}</h2>
            </div>
            <button className="icon-button" onClick={resetRoom} title="Reset room">
              <RotateCcw size={18} />
            </button>
          </div>
          <p className="prompt-line">{activeMicroskill.prompt}</p>
          <div className="case-frame">
            {frame.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="expectation">
            <Sparkles size={18} />
            <span>{activeMicroskill.expectation[level]}</span>
          </div>

          <div className="input-grid">
            {activeMicroskill.fields.map((field) => (
              <label key={field.key}>
                {field.label}
                {field.key === "primary" ? (
                  <textarea value={draft[field.key]} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
                ) : (
                  <input value={draft[field.key]} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
                )}
              </label>
            ))}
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
                <div>
                  <p>{response.values.primary}</p>
                  <small>
                    {activeMicroskill.fields
                      .filter((field) => field.key !== "primary")
                      .map((field) => `${field.label}: ${response.values[field.key] || "Not stated"}`)
                      .join(" | ")}
                  </small>
                </div>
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
              <strong>{responses.length}</strong>
              <span>{activeMicroskill.outputLabel}s captured</span>
            </div>
            <div>
              <strong>{analysis.completedFields}/{analysis.totalFields}</strong>
              <span>response fields completed</span>
            </div>
          </div>

          {isRapidDifferential ? (
            <>
              <div className="tag-block">
                <p>Reasoning categories</p>
                <div className="tags">
                  {analysis.categories.map(([category, count]) => (
                    <span key={category}>{category} x{count}</span>
                  ))}
                </div>
              </div>
              <div className="tag-block">
                <p>Curated matches</p>
                <div className="match-list">
                  {analysis.diagnosisMatches.slice(0, 6).map((match) => (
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
            </>
          ) : (
            <>
              <div className="tag-block">
                <p>Pattern evidence</p>
                <div className="tags">
                  {analysis.evidenceMatches.map((match) => (
                    <span key={match.label}>{match.label}: {match.matches.slice(0, 3).join(", ")}</span>
                  ))}
                </div>
              </div>
              <div className="tag-block">
                <p>Faculty probes</p>
                <div className="match-list">
                  {activeMicroskill.probes.map((probe) => (
                    <span key={probe}>{probe}</span>
                  ))}
                </div>
              </div>
            </>
          )}
          <blockquote>{activeMicroskill.pearl}</blockquote>
        </section>
      </section>

      <section className="curriculum">
        <div>
          <p className="eyebrow">Live room curriculum</p>
          <h2>All ten cards are now playable.</h2>
        </div>
        <div className="card-grid">
          {microskills.map((skill, index) => (
            <button className={skill.id === activeMicroskill.id ? "skill-card active" : "skill-card"} key={skill.id} onClick={() => switchMicroskill(skill.id)}>
              <span>{index + 1}</span>
              <strong>{skill.shortTitle}</strong>
              <p>{skill.pearl}</p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
