# Microskills Reasoning Reps

Microskills is a clinical reasoning practice platform for medical educators. It turns 3 to 5 minute teaching moments into repeatable, measurable reasoning reps.

The app is built for medical students first, with a clean path to residents later. The core habit stays the same: reason early, tolerate uncertainty, and separate most likely from most dangerous.

## Product Shape

This should be one app with multiple teaching faces, not 10 separate apps.

The 10-card deck is the curriculum spine. Each card is a repeatable microskill session with one prompt, one learner output, one faculty probe, and one teaching pearl.

## First Working Mode

The first working mode is **Live Room Demo Workspace**.

Faculty choose one of the 10 microskills, select learner level, pick a synthetic case, and collect anonymous learner outputs. The app shows aggregate reasoning patterns so the room can debrief the way clinicians actually think.

This is formative practice, not grading.

## Learner Difficulty Scaling

The same case can scale by learner level:

| Level | Learner receives | Expected output |
| --- | --- | --- |
| M1 | Chief complaint only | List plausible causes and include one life threat |
| M2 | Chief complaint plus basic demographic | Group causes by system, mechanism, or acuity |
| M3 | Demographic, symptoms, and medical history | Prioritize, justify, and name the danger diagnosis |
| M4 | Full case frame with medications and known risk factors | Risk-stratify and state what data would change the plan |

Resident expansion can add unstable vitals, competing management constraints, consult decisions, admission level, reassessment, and handoff pressure.

## Current Live Room Sections

### Facilitator Mode

Faculty selects learner level and a synthetic chief complaint. The app reveals only the amount of case information appropriate to that level.

### Live Room Mode

Learners submit anonymous responses for the selected microskill. The v1 demo uses local browser state and rotating demo IDs. A pilot version should use QR/session-code entry with no names.

### Aggregate Assistant

The assistant organizes group-level patterns:

- diagnostic categories represented
- ambiguous clinical shorthand that needs faculty review
- microskill-specific pattern evidence
- faculty probe questions
- one teaching pearl for debrief

The assistant is not a grader. It does not evaluate individual students.

Diagnosis matching should use a curated clinical vocabulary, not loose semantic matching. The same concept can have accepted aliases, such as ACS, MI, STEMI, NSTEMI, myocardial infarction, and heart attack for cardiac ischemia. Ambiguous shorthand should be treated differently. For example, PE can mean pulmonary embolism in a differential, but it can also mean physical exam in medical education language, so the app should flag that term for faculty review instead of silently counting it as confirmed coverage. The interface should show what term was matched so faculty can correct the room if needed.

### Research/Admin Mode

The v1 demo exports a session JSON. A pilot can add fidelity logs, session counts, prompt IDs, learner level, anonymous responses, aggregate category labels, and rubric-ready exports.

## 10-Card Curriculum Spine

1. Chief Complaint: Rapid Differential
2. Problem Representation Drill
3. 4-Sentence HPI Challenge
4. Red Flag Recognition
5. Abnormal Vitals Lightning Round
6. Lab Interpretation Drill
7. First Three Questions
8. First Three Exam Maneuvers
9. Most Likely vs Most Dangerous
10. What Would Change Your Mind?

All 10 cards are playable in the current live room demo. Each card has its own learner output fields, example anonymous responses, aggregate assistant language, faculty probes, and teaching pearl.

## Privacy And Compliance Defaults

- Synthetic cases only.
- No PHI.
- No chart excerpts, images, labs, notes, or patient identifiers.
- No student names in the live interface.
- Random learner IDs only.
- Session-level IDs rotate by default.
- Longitudinal tracking requires explicit IRB and leadership approval.
- Stored learner response data should be treated as FERPA-relevant educational data.
- Avoid third-party model logging unless explicitly approved.

## AI / SLM Role

AI or SLM support should be framed as an aggregate assistant and research assistant.

Quality rule: minimize AI slop. The app should prefer short, concrete, faculty-reviewable outputs over fluent generic summaries. Automated language should expose what it matched, what it did not understand, and what needs clinician review.

Appropriate uses:

- Cluster anonymous responses by organ system, mechanism, acuity, or reasoning pattern.
- Identify can't-miss diagnoses represented by the room.
- Flag missing high-risk categories for faculty to probe.
- Generate faculty-facing debrief summaries.
- Help code aggregate data for education research after IRB approval.

Inappropriate uses:

- Grading students.
- Ranking students.
- Displaying individual performance judgments.
- Replacing faculty interpretation.
- Making patient care recommendations.

Preferred framing: AI with the clinician in the loop.

## Research Direction

Working question:

Does repeated, anonymous, low-information differential generation improve medical students' ability to produce broad, prioritized, and safety-oriented differentials?

Potential outcomes:

- DDx breadth
- category coverage
- safety coverage
- most likely vs most dangerous separation
- justification quality
- learner comfort with uncertainty
- perceived psychological safety
- faculty time burden
- adoption fidelity

Fidelity tracking is non-negotiable. If the intervention is not delivered consistently, the study becomes hard to interpret.

## Technical Notes

This repo is a Vite React TypeScript demo.

Current defaults:

- browser-only state
- no backend
- no auth
- no external model calls
- deterministic local aggregate assistant
- Netlify-ready static deployment

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
