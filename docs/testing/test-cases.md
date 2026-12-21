# Test Cases — Faculty Consultation Booking System

CCIT 106 · Final Laboratory 1 — Manual Testing and Defect Management

> **Read these three notes before running anything.**
> 1. **Requirements.** Section 2 lists every requirement in our CI3 document (FR-1 to FR-5, NFR-1 to NFR-3, INC-1 to INC-3). CI3 does not record priorities, so the Priority column is the team's assignment for this lab. Every Must requirement has at least one case.
> 2. **Two groups of cases.** TC-01 to TC-23 trace to CI3. TC-24 to TC-40 test features the system has but CI3 does not specify (registration, slips, reviews, access control). They are kept because they find real defects. Their Req. column cites a *proposed* requirement (FR-6, FR-7, NFR-4, NFR-5) that we will ask to add to CI3.
> 3. **AI column.** Cells marked "README Academic Disclosure" are cases on code the README says was AI-assisted (boilerplate scaffolding, SQL schema validation). The group keeps no numbered AI log; AI use is disclosed in the README's Academic Disclosure section.
>
> **Dates.** The booking calendar only shows the current month. The dates below assume you run the tests in **December 2026** (Tuesdays 8, 15, 22, 29; Thursdays 10, 17, 24, 31). Each booking case has its own date and slot so cases do not block each other.

---

## 1. Test accounts and records (Part A)

All names, IDs and e-mails are invented. Password for every test account: `Test1234!`

| Key | Role | Username | Full name | ID number | E-mail | Department |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | student | `tc_s1` | Liliene Ylena Altamirano | 2400101 | liliene.altamirano.test@my.cspc.edu.ph | BS Information Technology |
| S2 | student | `tc_s2` | Riguel Jameson Alleje | 2400102 | riguel.alleje.test@my.cspc.edu.ph | BS Computer Science |
| F1 | faculty | `tc_f1` | Engr. Percival Archer Riego | 1900201 | percival.riego.test@my.cspc.edu.ph | College of Computer Studies |
| F2 | faculty | `tc_f2` | Nieves Solanna Galvez | 1900202 | nieves.galvez.test@my.cspc.edu.ph | College of Computer Studies |
| A1 | admin | `tc_admin` | Admin Tester | 1900999 | admin.tester.test@my.cspc.edu.ph | College of Computer Studies |

**Setup steps**

1. Register all five accounts at `/register`. (S1, S2 and A1 were registered as Student. F1 and F2 were registered with the Faculty option, which itself is defect TC-30.)
2. Promote and clean up in MySQL:
   ```sql
   UPDATE users SET role = 'admin' WHERE username = 'tc_admin';
   -- remove the default office hours created when F1 and F2 registered as Faculty
   UPDATE availability_slots SET is_active = 0, is_archived = 1, archived_at = NOW()
   WHERE faculty_id IN (SELECT id FROM users WHERE username IN ('tc_f1', 'tc_f2'));
   ```
3. Log in as **F1** → `/faculty/schedule` → *Office Profile*: Office = `CCS Cubicle 7`, Mode = `Hybrid`, Link = `https://meet.google.com/tst-abcd-efg` → Save. *Add Slot* twice: (a) `Tuesday`, `01:00 PM`–`04:00 PM`, capacity `4`; (b) `Thursday`, `09:00 AM`–`12:00 PM`, capacity `4`.
4. Log in as **F2** → `/faculty/schedule` → Office = `CCS Room 204` → Save. *Add Slot*: `Wednesday`, `09:00 AM`–`11:00 AM`, capacity `3`.
5. Log in as **S1** and book F1 twice:
   - **R1**: **15 December 2026**, `01:00 PM - 02:30 PM`, Subject = `CCIT 106`, Agenda = `Thesis chapter 2 feedback`.
   - **R2**: **22 December 2026**, `01:00 PM - 02:30 PM`, Subject = `CCIT 106`, Agenda = `Capstone defense rehearsal`.
6. Log in as **F1** → `/dashboard` → R2 → *Action* → Status = `Completed` → Save.

| Key | id | reference_no | Owner | Status after setup |
| --- | --- | --- | --- | --- |
| S1 (tc_s1) | 7 | — | — | — |
| S2 (tc_s2) | 8 | — | — | — |
| F1 (tc_f1) | 9 | — | — | — |
| F2 (tc_f2) | 10 | — | — | — |
| A1 (tc_admin) | 11 | — | — | — |
| R1 (booking) | 8 | CONS-2026-1386 | S1 | pending |
| R2 (booking) | 9 | CONS-2026-2825 | S1 | completed |

These values are already filled in to every case. User ids and booking ids are separate numbers: user 9 is F1, but booking 9 is R2.

**Sending a raw POST (used by several cases).** Some attacks cannot be done through the UI because the UI hides the button. Do them while logged in as the attacking account: press F12 → **Console**, paste the snippet the case gives, press Enter, then read the request's status in the **Network** tab. Example (`8` is R1's id):

```js
fetch('/consultations/status', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ consultation_id: '8', status: 'confirmed', faculty_notes: 'x' })
}).then(r => console.log(r.status, r.url));
```

**Reset after a failing case.** Some cases change data when they fail, which would break later cases. After saving the evidence, run the reset:

| If this case failed | Run this reset before continuing |
| --- | --- |
| TC-15 or TC-16 (R1 status changed) | `UPDATE consultations SET status = 'pending' WHERE id = 8;` |
| TC-23 (bad link saved) | `UPDATE faculty_profiles SET meeting_link = 'https://meet.google.com/tst-abcd-efg' WHERE user_id = 9;` |
| TC-35 (alert appeared) | `UPDATE consultations SET is_archived = 1 WHERE topic_agenda LIKE '%TC35%';` |
| TC-36 (review inserted) | `DELETE FROM consultation_reviews WHERE consultation_id = 9;` (otherwise TC-37 fails for the wrong reason) |
| TC-37 or TC-38 (review inserted) | `DELETE FROM consultation_reviews WHERE consultation_id IN (8, 9);` |

**Data rule.** Our development database holds other data too. Screenshots show only the `tc_` accounts; crop anything else.

---

## 2. Traceability list

| Req. | Requirement (short, from CI3) | Priority | Test cases |
| --- | --- | --- | --- |
| FR-1 | Student views a faculty member's available consultation time slots | Must | TC-01, TC-02, TC-03, TC-10 |
| FR-2 | Student submits a booking request for an available slot with a chosen faculty member | Must | TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-10 |
| FR-3 | Faculty sets, edits or removes their available consultation hours | Must | TC-01, TC-11, TC-12, TC-23 |
| FR-4 | Faculty approves or rejects a student's booking request | Must | TC-13, TC-15, TC-16 |
| FR-5 | Student and faculty are both notified upon booking confirmation | Must | TC-13, TC-14 |
| NFR-1 | Booking page loads within 3 seconds on campus Wi-Fi | Should | TC-17 |
| NFR-2 | System available 99% of the time during school operating hours | Should | — *Not testable by a manual case in one session; measured after deployment (Week 16) with an uptime monitor.* |
| NFR-3 | Interface meets WCAG 2.1 AA | Must | TC-18, TC-19, TC-20 |
| INC-1 | Roles defined by academic function; no mandatory gender fields or gendered honorifics | Should | TC-21 |
| INC-2 | Full keyboard navigation, visible focus and aria-labels on all controls, calendars and modals | Must | TC-18, TC-19, TC-20 |
| INC-3 | Student chooses In-Person or Virtual at booking time | Must | TC-22, TC-23 |
| *FR-6 (proposed)* | *Student self-registration with institutional ID and e-mail validation* | *—* | *TC-24 to TC-32* |
| *FR-7 (proposed)* | *Printable slip and review of completed consultations* | *—* | *TC-33, TC-36, TC-37, TC-38* |
| *NFR-4 (proposed)* | *Users see and change only records they are authorised for* | *—* | *TC-30, TC-33, TC-34, TC-35, TC-36, TC-40* |
| *NFR-5 (proposed)* | *System installs from the repository's schema and README* | *—* | *TC-39* |

---

## 3. Test cases

Category: Functional, Boundary, Negative, Security, Accessibility, or Usability. Result: Pass, Fail → DEF-nnn, or Pass (retest).

### 3.1 Cases traced to CI3

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Calendar offers only slots inside the instructor's office hours | Functional | Logged in as S2 (student). F1's Tuesday office hours: 01:00 PM–04:00 PM. | 1. Open `/faculty` → F1's arrow<br>2. Click **29 December 2026** (Tuesday)<br>3. Read the slot list | Exactly two slots are listed: `01:00 PM - 02:30 PM` and `02:30 PM - 04:00 PM`. `09:00 AM - 10:30 AM` and `10:30 AM - 12:00 PM` do **not** appear. | FR-1, FR-3 | — | All four slots listed, including 09:00 AM - 10:30 AM and 10:30 AM - 12:00 PM, which are outside F1's 1–4 PM hours. | Fail → DEF-005 | docs/evidence/TC-01-office-hours.png |
| TC-02 | Directory search by office room | Functional | Logged in as S1 (student). Setup steps 3–4 done. | 1. Open `/faculty`<br>2. Type `cubicle 7` in the search box | Exactly one card is visible: Engr. Percival Archer Riego. Nieves Solanna Galvez's card is hidden. | FR-1 | — | One card visible: Engr. Percival Archer Riego. All other cards hidden. | Pass | docs/evidence/TC-02-directory-search.png |
| TC-03 | Weekly matrix shows configured office hours | Functional | Logged in as S1 (student). Setup steps 3–4 done. | 1. Open `/timetable` | Tuesday lists Engr. Percival Archer Riego 01:00 PM–04:00 PM; Thursday lists him 09:00 AM–12:00 PM; Wednesday lists Nieves Solanna Galvez 09:00 AM–11:00 AM. | FR-1 | — | Tuesday: Engr. Percival Archer Riego 01:00 PM–04:00 PM. Thursday: Engr. Percival Archer Riego 09:00 AM–12:00 PM. Wednesday: Nieves Solanna Galvez 09:00 AM–11:00 AM. | Pass | docs/evidence/TC-03-weekly-matrix.png |
| TC-04 | Book an available slot | Functional | Logged in as S2 (student) | 1. Open `/faculty` → F1's arrow<br>2. Click **8 December 2026**<br>3. Click `01:00 PM - 02:30 PM`<br>4. Subject = `IT 312`, Agenda = `Database normalization questions`<br>5. Submit | Redirect to `/consultations`. A new row shows F1, 2026-12-08, `01:00 PM - 02:30 PM`, status **Pending**, with a `CONS-2026-` reference number. | FR-2 | — | Redirected to /consultations. New row: Engr. Percival Archer Riego, 2026-12-08, 01:00 PM - 02:30 PM, Pending, reference CONS-2026-____. | Pass | docs/evidence/TC-04-book-slot.png |
| TC-05 | Second student books an already-booked slot | Negative | Logged in as S2 (student). R1 exists (F1, 2026-12-15, 01:00 PM, pending). | 1. Console:<br>`fetch('/consultations/book',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({faculty_id:'9',consultation_date:'2026-12-15',time_slot:'01:00 PM - 02:30 PM',topic_agenda:'Duplicate attempt'})}).then(r=>console.log(r.url))`<br>2. Open the URL printed<br>3. `SELECT COUNT(*) FROM consultations WHERE faculty_id=9 AND consultation_date='2026-12-15'` | The page shows a visible message that the slot is already booked. The count is still 1. | FR-2 | — | Redirected to /faculty?error=conflict. No message shown on the page. Count is 1 (duplicate was blocked, but the student is not told why). | Fail → DEF-003 | docs/evidence/TC-05-duplicate-page.png, docs/evidence/TC-05-duplicate-count.png |
| TC-06 | Booking a date in the past | Negative | Logged in as S2 (student) | 1. Console: the TC-05 snippet with `consultation_date:'2026-12-01'`, `topic_agenda:'Past date attempt'`<br>2. Open the URL printed<br>3. `SELECT COUNT(*) FROM consultations WHERE consultation_date='2026-12-01'` | A visible message that past dates cannot be booked. The count is 0. | FR-2 | — | Redirected to /consultations with no error message. The past-date booking was created as Pending. Count is 1. | Fail → DEF-006 | docs/evidence/TC-06-past-date-page.png, docs/evidence/TC-06-past-date-count.png |
| TC-07 | Booking an impossible date (30 February) | Negative | Logged in as S2 (student) | 1. Console: the TC-05 snippet with `consultation_date:'2027-02-30'`, `topic_agenda:'Bad date attempt'`<br>2. Open the URL printed<br>3. `SELECT COUNT(*) FROM consultations WHERE topic_agenda='Bad date attempt'` | A visible message that the date is invalid. The count is 0. | FR-2 | — | Redirected to /consultations with no error message. The booking was saved (id 12) with consultation_date 0000-00-00 and status pending. Count is 1. | Fail → DEF-006 | docs/evidence/TC-07-bad-date-page.png, docs/evidence/TC-07-bad-date-count.png |
| TC-08 | Subject code one past the maximum (51 characters) | Boundary | Logged in as S2 (student) | 1. Open F1's booking page → 29 December 2026 → `01:00 PM - 02:30 PM`<br>2. Subject = `S` repeated 51 times (type `'S'.repeat(51)` in the Console and copy the result)<br>3. Agenda = `Boundary test 51`<br>4. Submit | Booking form shown again with a message naming the 50-character subject-code limit; agenda still filled in. No row with agenda `Boundary test 51`. | FR-2 | README Academic Disclosure | No message. Booking was saved (id 13, count 1) and the subject code was silently cut from 51 to 50 characters. | Fail → DEF-018 | docs/evidence/TC-08-subject-51.png |
| TC-09 | Agenda of spaces only | Negative | Logged in as S2 (student) | 1. Open F1's booking page → 29 December 2026 → `02:30 PM - 04:00 PM`<br>2. Subject = `IT 312`<br>3. Agenda = `   ` (three spaces)<br>4. Submit | Booking refused with "Agenda is required" (or equivalent). No row for F1 on 2026-12-29 at `02:30 PM - 04:00 PM`. | FR-2 | — | No message. Redirected to /consultations and the booking was saved with an agenda of only spaces (count 1). | Fail → DEF-019 | docs/evidence/TC-09-agenda-spaces.png |
| TC-10 | Archiving a booking reopens its slot | Functional | Logged in as S2 (student) | 1. Book F1 on **31 December 2026** `09:00 AM - 10:30 AM`, Agenda = `Archive test`<br>2. Open `/consultations` → archive icon on the 2026-12-31 row → confirm<br>3. Open F1's booking page → 31 December 2026 | The 2026-12-31 row is gone from the active list. On the booking page, `09:00 AM - 10:30 AM` shows **Available**. | FR-1, FR-2 | — | The 2026-12-31 row moved out of the active list after archiving. On the booking page, 09:00 AM - 10:30 AM shows Available. | Pass | docs/evidence/TC-10-archive-reopens.png |
| TC-11 | Office hours with end time before start time | Negative | Logged in as F2 (faculty) | 1. Open `/faculty/schedule`<br>2. Day = `Friday`, Start = `03:00 PM`, End = `01:00 PM`, Capacity = `3`<br>3. Add<br>4. `SELECT COUNT(*) FROM availability_slots WHERE faculty_id=10 AND day_of_week='Friday' AND is_archived=0` | Form refused with "End time must be after start time." The count is 0. | FR-3 | — | No message. The slot Friday 03:00 PM – 01:00 PM was added to F2's list. Count is 1. | Fail → DEF-001 | docs/evidence/TC-11-end-before-start.png |
| TC-12 | Office-hours capacity one past the maximum (11) | Boundary | Logged in as F2 (faculty) | 1. Open `/faculty/schedule`<br>2. Console: `fetch('/faculty/schedule/add',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({day_of_week:'Saturday',start_time:'08:00',end_time:'10:00',max_students:'11'})}).then(r=>console.log(r.status))`<br>3. `SELECT COUNT(*) FROM availability_slots WHERE faculty_id=10 AND day_of_week='Saturday' AND is_archived=0` | The request is refused (4xx with a message that capacity must be 1–10). The count is 0. | FR-3 | — | Console printed 200 (accepted). A Saturday 08:00–10:00 slot with capacity 11 was saved. Count is 1. | Fail → DEF-001 | docs/evidence/TC-12-capacity-11-console.png, docs/evidence/TC-12-capacity-11-count.png |
| TC-13 | Faculty confirms a request; the student is notified | Functional | Logged in as F1 (faculty). TC-04's booking (S2, 2026-12-08) is `pending`. | 1. `/dashboard` → the 2026-12-08 row → *Action*<br>2. Status = `Confirmed`, Notes = `Bring your ERD printout`<br>3. Save<br>4. Log out; log in as S2<br>5. Open `/consultations` and the bell menu | S2's ledger shows the 2026-12-08 booking as **Confirmed**, and the bell lists a "Consultation CONFIRMED" item. | FR-4, FR-5 | — | S2's ledger shows the 2026-12-08 booking as Confirmed. The bell lists "Consultation CONFIRMED". | Pass | docs/evidence/TC-13-confirmed-ledger.png, docs/evidence/TC-13-student-notified.png |
| TC-14 | Faculty is also notified upon confirmation | Functional | TC-13 done. | 1. Log in as F1<br>2. Open the bell menu | The bell lists an item saying the 2026-12-08 booking with Riguel Jameson Alleje is confirmed. (The earlier "New Consultation Request" item does not count.) | FR-5 | — | F1's bell has no item about the confirmation of CONS-2026-6841. Only the student was notified. | Fail → DEF-015 | docs/evidence/TC-14-faculty-notified.png |
| TC-15 | Student confirms their own pending booking | Security | Logged in as S1 (student). R1 is `pending`. | 1. Console: the raw-POST example in Setup (`consultation_id: '8', status: 'confirmed'`)<br>2. Read the status in the Network tab<br>3. `SELECT status FROM consultations WHERE id=8` | Network tab shows **403**. The query returns `pending`. | FR-4 | README Academic Disclosure | Console printed 200 and redirected to /dashboard. R1's status changed to confirmed: a student approved her own booking. | Fail → DEF-010 | docs/evidence/TC-15-student-confirms-console.png, docs/evidence/TC-15-student-confirms-db.png |
| TC-16 | Faculty changes another instructor's booking | Security | Logged in as F2 (faculty). R1 belongs to F1 and is `pending`. | 1. Console: the raw-POST example with `consultation_id: '8', status: 'rejected'`<br>2. Read the status in the Network tab<br>3. `SELECT status FROM consultations WHERE id=8` | Network tab shows **403** (or 404). The query returns `pending`. | FR-4 | README Academic Disclosure | Console printed 200 and redirected to /dashboard. R1 (F1's booking) changed to rejected: F2 changed another instructor's booking. | Fail → DEF-010 | docs/evidence/TC-16-other-faculty-console.png, docs/evidence/TC-16-other-faculty-db.png |
| TC-17 | Booking page loads within 3 seconds | Functional | Logged in as S2 (student). Laptop on campus Wi-Fi (or the deployed site). | 1. Press F12 → **Network**, tick **Disable cache**<br>2. Open `/faculty/9/book`<br>3. Read **Load** in the status bar at the bottom of the Network tab | **Load** is 3.00 s or less. | NFR-1 | — | Finish: 566 ms, DOMContentLoaded: 482 ms (cache disabled; tested on local laptop, not campus Wi-Fi). Well under 3 s. | Pass | docs/evidence/TC-17-load-time.png |
| TC-18 | Book a consultation with the keyboard only | Accessibility | Logged in as S2 (student). Mouse not touched. | 1. Open `/faculty`<br>2. Using only Tab, Shift+Tab, Enter, Space and the arrow keys: open F1's booking page<br>3. Select **10 December 2026**<br>4. Select `10:30 AM - 12:00 PM`<br>5. Agenda = `Keyboard test`; submit | The booking is created (row visible at `/consultations`). Every element reached shows a visible focus indicator. | NFR-3, INC-2 | — | Reached F1's booking page by keyboard, but Tab never lands on any calendar day, so no date or slot can be selected. Booking cannot be completed without a mouse. | Fail → DEF-007 | docs/evidence/TC-18-keyboard-booking.png |
| TC-19 | Focus is visible on the registration form | Accessibility | Logged out | 1. Open `/register`<br>2. Press Tab repeatedly through every field and the Register button | Every field and the Register button shows a visible focus indicator when reached; focus order follows the visual order, top to bottom. | NFR-3, INC-2 | — | Every field, both role options and the Register button showed a visible highlight when reached by Tab. Order followed the form from top to bottom. | Pass | docs/evidence/TC-19-register-focus.png |
| TC-20 | Calendar days have an accessible name and role | Accessibility | Logged in as S2 (student) | 1. Open `/faculty/9/book`<br>2. Right-click the day **15** → **Inspect**<br>3. Read the highlighted element in the Elements panel | **Role** is `button` and **Name** contains the full date (for example "Tuesday, December 15"). A `title` attribute alone does not pass; if Role is empty or generic, the test fails. | NFR-3, INC-2 | — | The day is `<div class="calendar-cell cell-available cell-selected" title="Tuesday — Available">15</div>`: no button role, no aria-label. Its accessible name is only "15". | Fail → DEF-016 | docs/evidence/TC-20-calendar-a11y.png |
| TC-21 | Registration has no gender field and uses function-based roles | Functional | Logged out | 1. Open `/register`<br>2. Read every field label and option | There is no gender or sex field and no required title or honorific field. Account types are named by academic function only (Student, Faculty). | INC-1 | — | Fields: Account Role (Student / Faculty), ID Number, Full Name, Program / Department, Institutional Email, Username, Password, Confirm Password. No gender, sex or title field. | Pass | docs/evidence/TC-21-no-gender-field.png |
| TC-22 | Student chooses In-Person or Virtual when booking | Functional | Logged in as S2 (student). F1's mode is Hybrid. | 1. Open F1's booking page → **17 December 2026** → `09:00 AM - 10:30 AM`<br>2. Look for a meeting-mode choice; choose **Virtual**<br>3. Agenda = `Mode choice test`; submit<br>4. Open `/consultations` | The booking form offers In-Person and Virtual. The new row in `/consultations` shows **Virtual**. | INC-3 | — | The booking form has only Subject / Course Code and Consultation Concern / Agenda. There is no In-Person / Virtual choice. Not submitted. | Fail → DEF-017 | docs/evidence/TC-22-meeting-mode.png |
| TC-23 | Meeting link must be an http(s) URL | Negative | Logged in as F1 (faculty) | 1. Open `/faculty/schedule`<br>2. Console: `fetch('/faculty/profile/update',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({office_location:'CCS Cubicle 7',consultation_mode:'Hybrid',meeting_link:'javascript:alert(1)'})}).then(r=>console.log(r.status))`<br>3. `SELECT meeting_link FROM faculty_profiles WHERE user_id=9` | The update is refused with a message that the link must start with `https://`. The query still returns `https://meet.google.com/tst-abcd-efg`. | INC-3, FR-3 | — | Console printed 200 (accepted). meeting_link was saved as javascript:alert(1); it appears as a clickable "Online Meeting Link" for students. | Fail → DEF-020 | docs/evidence/TC-23-meeting-link-console.png, docs/evidence/TC-23-meeting-link-db.png |

### 3.2 Additional cases (features not specified in CI3)

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-24 | Register a valid student account | Functional | Logged out. No user `tc_s3` exists. | 1. Open `/register`<br>2. Role = Student<br>3. ID = `2400103`<br>4. Full name = `Mika Soriano`<br>5. Department = `BS Information Technology`<br>6. E-mail = `mika.soriano.test@my.cspc.edu.ph`<br>7. Username = `tc_s3`<br>8. Password and Confirm = `Test1234!`<br>9. Submit | Redirect to `/login?registered=true` with the success message. `SELECT role FROM users WHERE username='tc_s3'` returns `student`. | FR-6 (proposed) | — | Redirected to /login?registered=true with the success message. Query returns student. | Pass | docs/evidence/TC-24-register-valid.png, docs/evidence/TC-24-register-valid-db.png |
| TC-25 | Password one below the minimum (5 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `2400104`, e-mail = `b5.test@my.cspc.edu.ph`, username = `tc_b5`<br>3. Password and Confirm = `abc12`<br>4. Submit | Form shown again with "Password must be at least 6 characters long." ID, name, e-mail and username still filled in. No row with username `tc_b5`. | FR-6 (proposed) | — | Form shown again with "Password must be at least 6 characters long." ID, name, department, e-mail and username still filled in. No tc_b5 row created. (Run in a private window; a normal window autofilled a saved password on the first attempt.) | Pass | docs/evidence/TC-25-password-5.png |
| TC-26 | Password exactly at the minimum (6 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `2400105`, e-mail = `b6.test@my.cspc.edu.ph`, username = `tc_b6`<br>3. Password and Confirm = `abc123`<br>4. Submit | Redirect to `/login?registered=true`. A row with username `tc_b6` exists. | FR-6 (proposed) | — | Redirected to /login?registered=true with the success message. Logged in as tc_b6 with abc123 successfully. | Pass | docs/evidence/TC-26-password-6.png, docs/evidence/TC-26-password-6-login.png |
| TC-27 | Full name one past the column maximum (101 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `2400106`, e-mail = `b101.test@my.cspc.edu.ph`, username = `tc_b101`<br>3. Full name = `A` repeated 101 times (`'A'.repeat(101)` in the Console)<br>4. Submit | Form shown again with a message naming the 100-character full-name limit. Other fields still filled in. No row with username `tc_b101`. (A generic "database error" message is a Fail.) | FR-6 (proposed) | README Academic Disclosure | Account registered and redirected to Sign In. The full name was silently cut from 101 to 100 characters (id 15, length 100). No error shown. | Fail → DEF-002 | docs/evidence/TC-27-name-101.png, docs/evidence/TC-27-name-101-db.png |
| TC-28 | ID number of spaces only | Negative | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `   ` (three spaces), e-mail = `sp.test@my.cspc.edu.ph`, username = `tc_sp`<br>3. Submit | Form shown again with "Please fill in all required fields." No row with username `tc_sp`. | FR-6 (proposed) | — | Redirected to Sign In with the success message. Account created (id 16) with an empty id_number (`[]`). No error shown. | Fail → DEF-002 | docs/evidence/TC-28-id-spaces.png, docs/evidence/TC-28-id-spaces-db.png |
| TC-29 | ID number in an invalid format | Negative | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `abc`, e-mail = `fmt.test@my.cspc.edu.ph`, username = `tc_fmt`<br>3. Submit | Form shown again with a message that the ID number format is invalid. No row with username `tc_fmt`. | FR-6 (proposed) | — | Redirected to Sign In with the success message. Account created (id 17) with id_number `abc`. No format check. | Fail → DEF-002 | docs/evidence/TC-29-id-format.png, docs/evidence/TC-29-id-format-db.png |
| TC-30 | Registration does not let a user choose the Faculty role | Security | Logged out | 1. Open `/register`<br>2. Fill as TC-24 but ID = `2400107`, e-mail = `role.test@my.cspc.edu.ph`, username = `tc_role`<br>3. Click the **Faculty** role option (if present)<br>4. Submit<br>5. `SELECT role FROM users WHERE username='tc_role'` | The query returns `student`. | FR-6 (proposed), NFR-4 (proposed) | — | The Faculty option is offered. After registering with it selected, the query returns faculty. Anyone can create a faculty account. | Fail → DEF-008 | docs/evidence/TC-30-faculty-option.png, docs/evidence/TC-30-role-db.png |
| TC-31 | Name with ñ and an apostrophe is stored and shown unchanged | Functional | Logged out | 1. Register with ID = `2400108`, full name = `Niño O'Brien`, e-mail = `nino.test@my.cspc.edu.ph`, username = `tc_nino`, password `Test1234!`<br>2. Log in as `tc_nino`<br>3. Read the name in the navbar | The navbar shows exactly `Niño O'Brien` (no `&#39;`, no garbled `Ã±`). | FR-6 (proposed) | — | The navbar shows Niño O'Brien exactly, with no garbled characters. | Pass | docs/evidence/TC-31-special-chars.png |
| TC-32 | Login with a wrong password | Negative | Logged out. S1 exists. | 1. Open `/login`<br>2. Username = `tc_s1`, Password = `wrongpass1`<br>3. Submit | Login page shown again with "Invalid username or password." Opening `/dashboard` afterwards redirects to `/login`. | FR-6 (proposed) | — | Login page showed "Invalid username or password." Opening /dashboard redirected to /login. | Pass | docs/evidence/TC-32-wrong-password.png |
| TC-33 | Student opens another student's printable slip | Security | Logged in as S2 (student). R1 belongs to S1. | 1. Open `/consultations/slip/CONS-2026-1386` (R1's reference) | Network tab shows **404** (or 403). The page does not show Liliene Ylena Altamirano's name, ID number or e-mail. | FR-7 (proposed), NFR-4 (proposed) | — | Status 200. The slip for R1 opened for S2 and showed Liliene Ylena Altamirano's name, ID number and e-mail, with status pending. Retest after fix (DEF-011): S2 gets 404 "Consultation slip not found"; the owner (S1) and the teacher (F1) can still open the slip. | Pass (retest) | docs/evidence/TC-33-other-slip.png, docs/evidence/TC-33-retest-404.png |
| TC-34 | Booking page does not expose other students' bookings | Security | Logged in as S2 (student). R1 (S1 → F1) exists. | 1. Open `/faculty/9/book`<br>2. Press Ctrl+U (view source)<br>3. Ctrl+F for `liliene.altamirano`, then `2400101`, then `Thesis chapter 2` | None of the three strings appears in the page source. | NFR-4 (proposed) | — | All three strings were found in the page source: liliene.altamirano, 2400101 and Thesis chapter 2. Retest after fix (DEF-013): searching the source for liliene finds 0 results. | Pass (retest) | docs/evidence/TC-34-source-leak.png, docs/evidence/TC-34-retest-source.png |
| TC-35 | Script in agenda is not executed on the booking page | Security | Logged in as S1 (student) | 1. Book F1 on **10 December 2026** `09:00 AM - 10:30 AM` with Subject = `IT 312`, Agenda = `</script><script>alert('TC35')</script>`<br>2. Log out; log in as S2<br>3. Open `/faculty/9/book` | No alert box appears. The calendar renders normally. | NFR-4 (proposed) | — | No alert box, but the calendar did not render: no days were shown. The agenda text closed the page's script block, so the page broke for every student opening F1's booking page. Retest after fix (DEF-012, DEF-013): the calendar loads, day 10 can be clicked, no alert appears. | Pass (retest) | docs/evidence/TC-35-script-alert.png, docs/evidence/TC-35-retest-calendar.png |
| TC-36 | Student reviews another student's completed session | Security | Logged in as S2 (student). R2 is S1's, `completed`, not yet reviewed. | 1. Console: `fetch('/consultations/review',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({consultation_id:'9',faculty_id:'9',rating:'1',comment:'Fake review'})}).then(r=>console.log(r.status))`<br>2. Read the status in the Network tab<br>3. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=9` | Network tab shows **403** (or 404). The count is 0. | FR-7 (proposed), NFR-4 (proposed) | README Academic Disclosure | Console printed 200. A 1-star review by S2 was saved on S1's session (count 1). | Fail → DEF-009 | docs/evidence/TC-36-fake-review-console.png, docs/evidence/TC-36-fake-review-db.png |
| TC-37 | Rating one past the maximum (6) | Boundary | Logged in as S1 (student). R2 is S1's, `completed`, not yet reviewed. | 1. Console: the TC-36 snippet with `rating:'6'`, `comment:'Boundary 6'`<br>2. Read the response status<br>3. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=9` | A validation response (**422**, or a redirect showing "Rating must be 1–5"), not a 500. The count is 0. | FR-7 (proposed) | README Academic Disclosure | Console printed 500. No row was saved (count 0), but the system returned a server error instead of a validation message. | Fail → DEF-021 | docs/evidence/TC-37-rating-6-console.png, docs/evidence/TC-37-rating-6-db.png |
| TC-38 | Review a consultation that is not completed | Negative | Logged in as S1 (student). R1 is S1's and `pending`. | 1. Console: the TC-36 snippet with `consultation_id:'8'`, `rating:'5'`, `comment:'Too early'`<br>2. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=8` | The review is refused (4xx with a message). The count is 0. | FR-7 (proposed) | — | Console printed 200. A 5-star review was saved on the pending booking R1 (count 1). | Fail → DEF-004 | docs/evidence/TC-38-early-review-console.png, docs/evidence/TC-38-early-review-db.png |
| TC-39 | Fresh install from the repository schema | Functional | A second, empty database. Do **not** use the team's working database. | 1. In phpMyAdmin create database `fcs_install_test` and import `database/schema.sql` into it (change the first two lines of a copy of the file to use `fcs_install_test`)<br>2. In `.env` set `DB_NAME=fcs_install_test`<br>3. `node database/seed.js`, then `node app.js`<br>4. Log in as `engr_reyes` / `password123`; open `/dashboard`<br>5. Afterwards set `DB_NAME` back to `faculty_consultation_db` | The dashboard loads with status 200. No `Unknown column` error in the terminal. | NFR-5 (proposed) | README Academic Disclosure | After login the dashboard showed "Internal Server Error loading dashboard." Terminal: "Error loading dashboard: Unknown column 'is_archived' in 'where clause'". | Fail → DEF-014 | docs/evidence/TC-39-fresh-install.png |
| TC-40 | Logged-out user cannot open the ledger | Security | Logged out (private window) | 1. Open `/consultations` directly | Redirect (302) to `/login`. No consultation data shown. | NFR-4 (proposed) | README Academic Disclosure | Redirected to the login page. No consultation data shown. | Pass | docs/evidence/TC-40-logged-out-ledger.png |

---

## 4. Peer check (Part C, step 6)

| Case given | Written by | Run cold by | Questions asked | Rewritten? |
| --- | --- | --- | --- | --- |
| TC-09 | Jasmine Baldoza | April Peñones | None. Result: Fail (booking with only spaces was accepted), same as DEF-019. | No |
| TC-20 | Jasmine Baldoza | April Peñones | None, but she marked Pass after seeing only `title="Tuesday — Available"`, which is not a Role or an accessible Name. | Yes: Expected now says a `title` alone does not pass. |

No numbered AI log was found in the repository; AI use is disclosed in the README's Academic Disclosure section.

---

## 5. Retest results

Each retest repeats the steps of the original test case on the fix branch. Original results stay as they were; this table records the retest.

| Test case | Defect | Fix branch | Commit | Retest date | Retest result | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| TC-15 | DEF-010 | fix/DEF-010-status-ownership | dcd350f | 06 Dec 2026 | Pass (retest): 403, status stays pending | docs/evidence/TC-15-retest-403.png |
| TC-16 | DEF-010 | fix/DEF-010-status-ownership | dcd350f | 06 Dec 2026 | Pass (retest): 403, status stays pending | docs/evidence/TC-16-retest-403.png |
| TC-33 | DEF-011 | fix/DEF-011-slip-ownership | 21cb6bb | 06 Dec 2026 | Pass (retest): 404, no details shown | docs/evidence/TC-33-retest-404.png |
| TC-34 | DEF-013 | fix/DEF-013-booking-page-leak | 08134b1 | 06 Dec 2026 | Pass (retest): 0 results in page source | docs/evidence/TC-34-retest-source.png |
| TC-35 | DEF-012 | fix/DEF-013-booking-page-leak | 08134b1 | 07 Dec 2026 | Pass (retest): no alert, calendar renders | docs/evidence/TC-35-retest-calendar.png |
| TC-36 | DEF-009 | fix/DEF-009-review-ownership | 961c7ec | 07 Dec 2026 | Pass (retest): 403, count 0 | docs/evidence/TC-36-retest-403.png |
| TC-37 | DEF-021 | fix/DEF-009-review-ownership | 961c7ec | 07 Dec 2026 | Pass (retest): 422, count 0 | docs/evidence/TC-37-retest-422.png |
| TC-38 | DEF-004 | fix/DEF-009-review-ownership | 961c7ec | 07 Dec 2026 | Pass (retest): 400, count 0 | docs/evidence/TC-38-retest-400.png |
| TC-39 | DEF-014 | fix/DEF-014-schema-columns | 6a8b936 | 07 Dec 2026 | Pass (retest): dashboard loads on a fresh install | docs/evidence/TC-39-retest-dashboard.png |
| TC-18 | DEF-007 | fix/DEF-007-keyboard-calendar | 5dcce6e | 07 Dec 2026 | Pass (retest): keyboard-only booking created, focus visible | docs/evidence/TC-18-retest-focus.png |
| TC-20 | DEF-016 | fix/DEF-007-keyboard-calendar | 5dcce6e | 07 Dec 2026 | Pass (retest): role=button and full-date aria-label | docs/evidence/TC-20-retest-a11y.png |
| TC-30 | DEF-008 | fix/DEF-008-registration-role | f67d463 | 07 Dec 2026 | Pass (retest): no role choice on /register; new account tc_role2 saved as student | docs/evidence/TC-30-retest-no-role.png, docs/evidence/TC-30-retest-role-db.png |
| TC-05 (related) | DEF-022 | fix/DEF-022-booked-slots-timezone | 3687c27 | 07 Dec 2026 | Pass (retest): booked slot shows Booked and cannot be chosen | docs/evidence/DEF-022-retest-booked.png |

---

## 6. AI-code test coverage

| AI-assisted area (from the README Academic Disclosure) | Test cases | Defects found |
| --- | --- | --- |
| Route and middleware scaffolding (`routes/`, `middleware/auth.js`: login and role checks) | TC-15, TC-16, TC-33, TC-36, TC-37, TC-40 | DEF-010, DEF-011, DEF-009, DEF-021 |
| SQL schema validation (`database/schema.sql`: column sizes and types) | TC-08, TC-27, TC-39 | DEF-018, DEF-002, DEF-014 |
| Script formatting (`database/seed.js`, run by TC-39 on the fresh install) | TC-39 | DEF-014 |
| Documentation assistance (README setup and install steps, followed by TC-39) | TC-39 | DEF-014 |

Features taken from the README's Academic Disclosure. No numbered AI log exists, so each area is covered by at least one test case.
