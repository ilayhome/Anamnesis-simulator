# Roadmap

Each phase ends with a stop for the owner's approval.

- [x] **1. Foundation:** navigation, RTL, theme, menu, case selection, conversation, one draft case
- [x] **2. Examination:** vital signs and physical examination screens
- [x] **3. Assessment:** diagnosis, management by training level, scoring, debriefing
- [ ] **Visual upgrade** (presentation only; no gameplay or case data changes)
  - [x] Step 1: motion components, transitions, buttons, score reveal
  - [x] Step 2: vital signs monitor and equipment animations
  - [x] Step 3: animated patient and expressions
  - [ ] Step 4: body map
  - [ ] Step 5: XP and levels, stored on the device
- [ ] **4. Progress:** statistics, settings, more cases, saved progress
- [ ] **5. Backend:** Supabase, sign-in, hidden case data moved to the server
- [ ] **6. AI patient:** server-side Claude API (paid; needs explicit approval)
- [ ] **7. Game modes and store release** (needs explicit approval)

## Open items

- Medical review of `abdominal-pain-01` and `breathlessness-01`, including scoring, penalties,
  accepted names (`medicalTerms.ts`) and
  scope of practice (`restrictedTo` in `managementActions.ts`).
- Replace the template app icon.
- Confirm the keyboard fix on a real Android phone (RTL and fonts were confirmed in phase 1).
- Findings are fixed: the case's `conditionChanges` are not applied yet.
