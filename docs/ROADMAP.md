# Roadmap

Each phase ends with a stop for the owner's approval.

- [x] **1. Foundation:** navigation, RTL, theme, menu, case selection, conversation, one draft case
- [x] **2. Examination:** vital signs and physical examination screens
- [x] **3. Assessment:** diagnosis, management by training level, scoring, debriefing
- [x] **Visual upgrade**
  - [x] Step 1: motion components, transitions, buttons, score reveal
  - [x] Step 2: vital signs monitor and equipment animations
  - [x] Step 3: animated patient and expressions
  - [x] Step 4: body map
  - [x] Step 5: XP and levels, stored on the device
  - [x] Step 6: patient pane in every section, an animation for every examination
  - [x] Step 7: comic-book style, patients in uniform, clinic background
- [x] **4. Progress:** statistics, settings, eight cases, saved records, changing condition, hints,
  timed mode, sound and vibration, saved unfinished cases, patient record, guide, achievements,
  summary sharing, app icon
- [x] **Sick parade and documentation:** an animation for every treatment, a visit note, and several
  soldiers one after another with eleven new draft problems
- [x] **Medic's authority:** referral urgency, vital signs and treatments of the sick parade aligned with a
  medic's role, consultation before an infusion, stiff neck questions, and point-by-point deductions
- [x] **History-taking by body system:** 17 new sick parade problems (eyes, ears, nose, teeth, skin,
  wounds, muscles, joints, urinary system), the existing ones aligned with a medic's referral urgency,
  new questions, examinations and local treatments, and treatments shown in groups
- [x] **Learning tools:** four more problems, practice by subject, a learning mode with a history-taking
  guide, a scored report to the doctor, urgency practice, and an outbreak parade.
- [x] **Night-clinic look:** darker theme with cyan light, icon tabs, a framed conversation with portraits and
  times, a larger shaded patient scene that lists only measured values, and a "known information" card.
  Voice input would need a native module, so a new APK.
- [x] **Study cards and medicine table:** 24 narrower questions that every patient answers, 12 new problems,
  study cards for 14 complaints, and an animated table with only the medicines that a medic may give, an emergency drawer and supplies.
- [x] **Seeing the case:** animated close-ups of what an examination found, an illustration of every diagnosis
  in the debriefing, and two presses to skip an animation.
- [x] **Better conversations:** freely worded and follow-up questions, "did you mean…?", credit for what was
  measured or examined, specific advice in every case, and the inside of the body during the key examination.
- [x] **Medic-level examinations:** the player does only what fits a medic, and the debriefing shows what a doctor
  would find. The division still needs confirmation against the full official scope of practice.
- [x] **What happened before the visit:** 27 narrower questions, such as effort, readings taken, earlier
  examinations and medicine, answered by every patient. DRAFT: the answers need medical review
- [x] **Slang and typing mistakes:** military and everyday slang, abbreviations, spelling and keyboard mistakes, and
  an answer from every patient to every question of a general history form
- [x] **Medical profiles:** every soldier has a profile that follows from a known condition before the visit, shown in
  the debriefing and explained in the study cards. DRAFT: the link between conditions and values is an example
- [x] **Conversation:** several questions in one message (four answered at once, the rest on request), follow-ups that
  depend on the question before, repeated questions, and measuring or examining from the chat
- [x] **Nothing found:** four complaints without a finding (ankle, back, head, abdomen), a soldier who may come back in the same parade, and types of
  patients that describe behaviour and never prove anything. DRAFT
- [x] **Effort and rest:** every patient says whether it happens during effort and at rest, in many wordings. DRAFT
- [x] **The patient shows the complaint:** every case has its own posture or visible sign (a tissue, a raised leg, a red eye), and only what the patient already says. DRAFT
- [x] **Nothing scored is hidden:** five more treatments, table supplies also listed by name, and every missed item says where it is done. A test enforces it. DRAFT
- [ ] **5. Backend:** Supabase, sign-in, hidden case data moved to the server
- [ ] **6. AI patient:** server-side Claude API (paid; needs explicit approval)
- [ ] **7. More game modes and store release** (needs explicit approval)

## Open items

- Medical review of all eight cases, 44 common problems, 14 study cards, the medicine information, the 47 urgency situations and the drawings of findings
  and diagnoses (`scripts/medical-review.js` writes the document), including scoring, penalties, condition changes and their
  timing, body sounds,
  accepted names (`medicalTerms.ts`) and
  scope of practice (`managementActions.ts`), including which medicines a medic may hand out.
- Confirm the keyboard fix on a real Android phone (RTL and fonts were confirmed in phase 1).
- Sound, vibration and animation speed have not been checked on a real phone.
