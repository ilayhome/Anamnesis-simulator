# Anamnesis Simulator

An educational game for medics and medical students. The player takes a history from a
fictional patient, examines, diagnoses and treats them, and gets a scored debriefing.

> **For education only.** This is not a diagnostic or treatment tool and not an official medical
> protocol. All patients are fictional. Cases labelled *draft* have not been medically reviewed.

## Status

Phases 1–4: Hebrew patient conversation, vital signs, body map, diagnosis, treatment and referral,
a patient whose condition changes, debriefing, XP, hints, a timed mode, sound and vibration.
It also has a patient record, a guide for new players, achievements and a summary to share.
There are eight extended draft cases and 44 common draft problems. The problems can be practised one
at a time, by subject, or in a sick parade, which may hide an outbreak. The player can also write a
visit note, report to a doctor, use a history-taking guide, practise urgency on 47 short situations, and
read study cards for 14 common complaints. Medicines are chosen from an animated table.
See [docs/ROADMAP.md](docs/ROADMAP.md). To try it on a phone, see
[docs/PREVIEW.md](docs/PREVIEW.md).

## Stack

React Native, Expo SDK 58, TypeScript, Expo Router. No backend, accounts, paid services or API keys.

## Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm start` | Start the development server |
| `npm test` | Run the tests |
| `npm run typecheck` | Check types |

## Structure

| Path | Contents |
|---|---|
| `src/app/` | Screens (each file is a route) |
| `src/components/`, `src/theme/` | Reusable UI and design values |
| `src/data/medicalTerms.ts` | Accepted names of every condition, shared by all cases |
| `src/components/patient/`, `src/presentation/` | Patient drawings (`PatientScene` is the pane at the top), poses, expressions and the look of each case |
| `src/components/drawing/comic.ts` | The drawing style (outlines, tones, clinic colors) shared by every drawing; `Shading.tsx` adds soft gradients |
| `src/components/examination/` | One animation per examination; it shows the technique, never the finding |
| `src/components/findings/` | Animated close-ups of findings (after the examination) and of the inside of the body (in one key examination per case, without a name, and in the debriefing); `src/presentation/findings.ts` says which case uses which |
| `src/components/medicine/`, `src/data/medicines.ts` | The medicine table, our own package drawings, and general information on each item |
| `src/data/complaintCards.ts` | Study cards; a test checks that every patient can answer every question on them |
| `src/components/treatment/` | One animation per treatment; the same whether or not it suits the patient |
| `src/data/parade/` | Common problems and soldiers, for the sick parade and for practice by subject |
| `src/data/triage.ts` | Short situations for practising urgency |
| `src/components/monitor/`, `equipment/` | Vital signs monitor and device animations (SVG) |
| `src/components/motion/` | Reusable animations (Reanimated); timing is in `src/theme/motion.ts` |
| `src/i18n/he.ts` | Interface text |
| `src/engine/` | Question matching, patient replies, action lists, scoring; no UI code |
| `src/data/` | Cases and the repository that guards them |
| `src/state/` | Session state, and the player's records and settings (saved on the device) |
| `src/services/feedback.ts` | Sound and vibration |
| `src/components/bodyMap/` | Body map; `regions.ts` places every examination |
| `scripts/generate-sounds.py`, `generate-icons.js` | Create the sounds, the app icon and the splash image |
| `scripts/medical-review.js` | Writes a Word document with all case content, for a clinician to correct |
| `src/types/` | The medical case model |

## How it works

- `caseRepository` gives screens only a case's public data and a `VirtualPatient`. The hidden
  profile is never passed to a screen.
- The local responder matches Hebrew key phrases to topics, then returns the scripted answer. A
  server-side AI can later implement the same interface.
- **Details:** `detailTopics` are narrower questions, most with a `usual` answer. Every case must say whether it
  happens during effort and at rest (`duringExertion`, `atRest`). A case adds an answer only where the
  usual one does not fit, and asking a detail also covers its `parent` for the score.
- **Pain relief:** every medicine is its own treatment, but a case assesses and scores the class `treat.analgesia` once.
  It adds an assessment for one medicine only when that medicine differs (an allergy, for example).
- Measuring a vital sign changes some later answers (`answersAfterVitals` in the case).
- The player finishes the case after submitting a diagnosis and choosing a referral. `scoring.ts`
  then applies the case's own criteria (100 points) plus the fixed `PENALTIES`. Victory needs the
  correct diagnosis, at least `VICTORY_SCORE` points and no critical error.
- Time is simulated: each understood question, measurement, examination and treatment takes minutes
  (`ACTION_MINUTES`). A case's `conditionChanges` then change the vital signs and findings, after a
  treatment or when time passes. A deterioration that treatment would have prevented costs points.
- **Scope of practice:** `managementActions.ts` lists the levels that may give each treatment. For now only the
  medic level is offered (`offeredLevelIds`). A medic
  may open an infusion, or give loperamide, only after the *consult a senior caregiver* action, which reveals nothing about the case.
- **Case ids:** `parade-<problem>-<soldier>` (with `-<visit>` when the same soldier comes back) and `practice-<problem>-<soldier>` are the same problem with
  separate sessions; both keep one best score. A case's `subject` follows the complaint, never the diagnosis.
- **Report to the doctor:** `report.ts` scores it apart from the case, from the same criteria. It never changes the case score.
- **Outbreak:** only problems with `variants` (other wordings) can spread. `evaluateOutbreak` judges the player's report.
- **Deductions:** `scoring.ts` lists every reason for losing points; they always add up to 100 minus the score.
- **Examinations:** `examinations` are what a medic does by looking, measuring and asking. `doctorExaminations`
  (auscultation, palpation of the abdomen and spine, flank percussion, lymph nodes) are never offered or scored: the
  debriefing shows what a doctor would find (`doctorFindings`). The source material has no official list, so this division needs review.
- A hint names a missing history, vital signs or examination criterion, never the diagnosis or treatment.
- An unfinished case is saved as a log of the player's actions (`actionLog.ts`). When the app opens,
  a new patient replays the log, so the hidden data of an open case is never saved. Changing a case's content may
  change how a saved log replays.
- Questions no patient understood are kept on the device and leave it only through the share button.
- XP is the sum of the best score in each case, so replaying helps only when it improves the score.
- **Sick parade:** `drawParade` picks different problems and soldiers, and avoids those of the previous
  parade. A case id such as `parade-ankle-3` holds both, so saved cases can be rebuilt. `build.ts`
  completes each problem with a healthy soldier's answers and findings, and `{male|female}` texts
  follow the soldier. The debriefing of every soldier already seen is saved with the parade and can be
  opened from the list, until the next parade starts. Best scores are kept per problem, whoever the soldier was.
  At most one other soldier has nothing when nobody returns (`nothingProblems.ts`), and never in an outbreak.
- **Visit note:** free text. The add button inserts only what the player has already discovered. The
  note is saved with the case, shown in the debriefing and never scored.
- Questions are understood on the device: fixed phrases (`topics.ts`) and similarity to example questions
  (`questionExamples.ts`, `similarQuestion.ts`). An unsure patient asks what was meant. To improve it, add
  the missed question to `__fixtures__/questions.ts` and a similar example to `questionExamples.ts`.
- Before matching, `normalizeQuestion.ts` spells out slang and abbreviations (`slang.ts`) and fixes typing
  mistakes (`spelling.ts`): similar sounds, neighbouring keys, missing, doubled or swapped letters, words stuck
  together, and the keyboard left in English. Diagnoses the player submits are not changed by it. A real word
  that gets "corrected" belongs in `ordinaryWords`.
- What a measurement or an examination answers (`answeredBy`) need not be asked. Differential diagnoses are
  optional and never scored.
- Body sounds are synthesized illustrations, not clinical recordings.
- Every case offers the same examinations and treatments, so the list never hints at the diagnosis.
- **Limitation:** cases are bundled in the app and visible in this repository. Real secrecy needs
  the server planned for a later phase.

## Adding a case

Copy `src/data/cases/abdominalPain01.ts`, keep `reviewStatus: 'draft'`, and add it to
`caseRepository.ts` and to the list in `__tests__/cases.test.ts`. Set its look in
`patientAppearance.ts` and, if a finding needs it, the sound of a doctor's finding in `auscultationSounds.ts`. The type checker reports any missing answer or finding. Only a qualified clinician's
review justifies changing the status.

To add a sick parade problem, add it to one of the files that `src/data/parade/problems.ts` joins and its look to `problemLooks`
in `patientAppearance.ts`. New soldiers go only at the end of `soldiers.ts`, because saved cases refer
to them by index.
