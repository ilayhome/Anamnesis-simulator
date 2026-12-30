# Anamnesis Simulator

An educational game for medics and medical students. The player takes a history from a
fictional patient, and in later phases will also examine, diagnose and treat them.

> **For education only.** This is not a diagnostic or treatment tool and not an official medical
> protocol. All patients are fictional. Cases labelled *draft* have not been medically reviewed.

## Status

Phases 1–2 plus the diagnosis part of phase 3: main menu, case selection, Hebrew patient
conversation, vital signs, physical examination, diagnosis, and one draft case. The correct
diagnosis ends the case. See [docs/ROADMAP.md](docs/ROADMAP.md). To try it on a phone, see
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
| `src/i18n/he.ts` | Interface text |
| `src/engine/` | Question matching, patient replies, list of examinations; no UI code |
| `src/data/` | Cases and the repository that guards them |
| `src/state/` | Session state: messages, measurements, findings |
| `src/types/` | The medical case model |

## How it works

- `caseRepository` gives screens only a case's public data and a `VirtualPatient`. The hidden
  profile is never passed to a screen.
- The local responder matches Hebrew key phrases to topics, then returns the scripted answer. A
  server-side AI can later implement the same interface.
- Measuring a vital sign changes some later answers (`answersAfterVitals` in the case).
- Every case offers the same measurements and examinations, so the list never hints at the diagnosis.
- **Limitation:** cases are bundled in the app and visible in this repository. Real secrecy needs
  the server planned for a later phase.

## Adding a case

Copy `src/data/cases/abdominalPain01.ts`, keep `reviewStatus: 'draft'`, and add it to
`caseRepository.ts`. The type checker reports any missing answer or finding. Only a qualified clinician's
review justifies changing the status.
