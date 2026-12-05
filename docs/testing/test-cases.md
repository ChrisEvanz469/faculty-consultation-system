# Test Cases — Faculty Consultation Booking System

CCIT 106 · Final Laboratory 1 — Manual Testing and Defect Management

> **Before you run anything, read these three notes.**
> 1. **Requirement IDs are provisional.** The CI3 document is not in the repository, so the IDs below were derived from the README's feature list. Replace each `FR-xx` / `NFR-xx` and its priority with the exact ID and priority from your CI3 document, and update the `Req.` column in the case table to match.
> 2. **AI column.** `AI-?` marks a case that targets code the README says was AI-assisted (scaffolding, SQL schema). Replace `AI-?` with the matching entry number from your AI-Assisted Development Log, and add a case for any other generated feature in the log.
> 3. **Dates.** The booking calendar only shows the current month. The dates below assume you run the tests in **December 2026** (Tuesdays 8, 15, 22, 29; Thursdays 10, 17, 24, 31). Each booking case uses its own date and slot so cases do not block each other. If you run them in another month, replace each date with the same weekday of that month.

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

1. Register **all five** accounts at `/register` with the **Student** role selected. Do not use the Faculty option (see TC-07).
2. Promote the privileged accounts in MySQL:
   ```sql
   UPDATE users SET role = 'faculty' WHERE username IN ('tc_f1', 'tc_f2');
   UPDATE users SET role = 'admin'   WHERE username = 'tc_admin';
   ```
3. Log in as **F1** → `/faculty/schedule` → *Office Profile*: Office = `CCS Cubicle 7`, Mode = `Hybrid`, Link = `https://meet.google.com/tst-abcd-efg` → Save. Then *Add Slot* twice: (a) Day = `Tuesday`, Start = `13:00`, End = `16:00`, Max capacity = `4` → Add; (b) Day = `Thursday`, Start = `09:00`, End = `12:00`, Max capacity = `4` → Add.
4. Log in as **F2** → `/faculty/schedule` → Office = `CCS Room 204` → Save. Add Slot: `Wednesday`, `09:00`–`11:00`, capacity `3`.
5. Log in as **S1** and create the two records the cross-account tests need:
   - **R1**: `/faculty` → F1 → **15 December 2026** → slot `01:00 PM - 02:30 PM` → Subject = `CCIT 106`, Agenda = `Thesis chapter 2 feedback` → Submit.
   - **R2**: F1 → **22 December 2026** → slot `01:00 PM - 02:30 PM` → Subject = `CCIT 106`, Agenda = `Capstone defense rehearsal` → Submit.
6. Log in as **F1** → `/dashboard` → R2 → *Action* → Status = `Completed` → Save.
7. Record these values. Look them up with `SELECT id, username FROM users WHERE username LIKE 'tc\_%';` and `SELECT id, reference_no, status FROM consultations ORDER BY id DESC LIMIT 5;`

| Key | id | reference_no | Owner | Status after setup |
| --- | --- | --- | --- | --- |
| F1 (tc_f1) | 9 | — | — | — |
| F2 (tc_f2) | 10 | — | — | — |
| S1 (tc_s1) | 7 | — | — | — |
| S2 (tc_s2) | 8 | — | — | — |
| R1 (booking) | 8 | CONS-2026-1386 | S1 | pending |
| R2 (booking) | 9 | CONS-2026-2825 | S1 | completed |

These real values are already filled in to every case below. Note that user ids and booking ids are separate numbers: user 9 is F1, but booking 9 is R2.

> **If setup fails with `Unknown column 'is_archived'`**, your database was built from `database/schema.sql` as it is in the repo. That is defect TC-27. To unblock testing, run the migration in the note under TC-27 first, then log the defect.

**Sending a raw POST (used by the Security cases).** Some attacks cannot be done through the UI, because the UI hides the button. Do them from the browser while logged in as the attacking account: press F12 → **Console**, paste the snippet the case gives, press Enter, then read the request's status in the **Network** tab. Example:

```js
fetch('/consultations/status', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ consultation_id: '8', status: 'confirmed', faculty_notes: 'x' })
}).then(r => console.log(r.status, r.url));
```

Here `8` is R1's id from the table above.

**Reset after a failing case.** Some cases change data when they fail, and that would break the cases after them. After recording the evidence for a failing case, run its reset in phpMyAdmin:

| If this case failed | Run this reset before continuing |
| --- | --- |
| TC-18 or TC-19 (R1 status changed) | `UPDATE consultations SET status = 'pending' WHERE id = 8;` |
| TC-22 (alert appeared) | `UPDATE consultations SET is_archived = 1 WHERE topic_agenda LIKE '%TC22%';` (otherwise the alert pops up again in TC-26) |
| TC-23 (review inserted) | `DELETE FROM consultation_reviews WHERE consultation_id = 9;` (otherwise TC-24 fails for the wrong reason) |
| TC-24 or TC-25 (review inserted) | `DELETE FROM consultation_reviews WHERE consultation_id IN (8, 9);` |
| TC-33 (bad link saved) | `UPDATE faculty_profiles SET meeting_link = 'https://meet.google.com/tst-abcd-efg' WHERE user_id = 9;` |

**Data rule.** If your database already has real student data, use only the `tc_` accounts above in screenshots, or crop real names out.

---

## 2. Traceability list

| Req. | Requirement (short) | Priority | Test cases |
| --- | --- | --- | --- |
| FR-01 | Student self-registration with institutional ID and e-mail validation | Must | TC-01, TC-02, TC-03, TC-04, TC-05, TC-06, TC-08 |
| FR-02 | Login and logout with role-based landing page | Must | TC-09, TC-28 |
| FR-03 | Faculty directory search by name, department or office room | Must | TC-10 |
| FR-04 | Monthly calendar showing each instructor's availability | Must | TC-15 |
| FR-05 | Book a consultation; duplicate and overlapping bookings prevented | Must | TC-11, TC-12, TC-13, TC-14, TC-16, TC-17 |
| FR-06 | Records ledger with real-time status | Must | TC-11, TC-30 |
| FR-07 | Printable verification slip | Should | TC-20 |
| FR-08 | Rating and review of completed consultations | Should | TC-23, TC-24, TC-25 |
| FR-09 | Cancel an appointment and reopen the slot | Must | TC-29 |
| FR-10 | Faculty adds, edits and removes weekly office hours | Must | TC-15, TC-31, TC-32 |
| FR-11 | Faculty profile: office, mode, meeting link | Should | TC-33 |
| FR-12 | Dashboard KPI counters (total, pending, confirmed, completed) | Should | TC-30 |
| FR-13 | Faculty confirms, completes or rejects requests with notes | Must | TC-18, TC-19, TC-30 |
| FR-14 | Faculty sees student ratings and feedback | Should | TC-23 |
| FR-15 | Remove (archive) old or cancelled records | Should | TC-29 |
| FR-16 | In-app notification centre with unread counter | Should | TC-30 |
| FR-17 | Weekly schedule matrix, Monday–Saturday | Could | TC-34 |
| NFR-01 | Users see and change only records they are authorised for | Must | TC-18, TC-19, TC-20, TC-21, TC-23, TC-28 |
| NFR-02 | Roles are assigned by an administrator, never self-selected | Must | TC-07 |
| NFR-03 | All input validated on the server; errors keep typed values | Must | TC-04, TC-05, TC-13, TC-14, TC-16, TC-17, TC-22, TC-24 |
| NFR-04 | Pages usable by keyboard alone, with visible focus | Should | TC-26, TC-35 |
| NFR-05 | System installs from the repository's schema and README | Must | TC-27 |

---

## 3. Test cases

Category: Functional, Boundary, Negative, Security, Accessibility, or Usability. Result: Pass, Fail → DEF-nnn, or Pass (retest).

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Register a valid student account | Functional | Logged out. No user `tc_s3` exists. | 1. Open `/register`<br>2. Role = Student<br>3. ID = `2400103`<br>4. Full name = `Mika Soriano`<br>5. Department = `BS Information Technology`<br>6. E-mail = `mika.soriano.test@my.cspc.edu.ph`<br>7. Username = `tc_s3`<br>8. Password and Confirm = `Test1234!`<br>9. Submit | Redirect to `/login?registered=true` with the registration success message. `SELECT role FROM users WHERE username='tc_s3'` returns `student`. | FR-01 | — | | | |
| TC-02 | Password one below minimum (5 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-01 but ID = `2400104`, e-mail = `b5.test@my.cspc.edu.ph`, username = `tc_b5`<br>3. Password and Confirm = `abc12`<br>4. Submit | Form shown again with "Password must be at least 6 characters long." ID, name, e-mail and username still filled in. No row with username `tc_b5`. | FR-01 | — | | | |
| TC-03 | Password exactly at minimum (6 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-02 but ID = `2400105`, e-mail = `b6.test@my.cspc.edu.ph`, username = `tc_b6`<br>3. Password and Confirm = `abc123`<br>4. Submit | Redirect to `/login?registered=true`. Row with username `tc_b6` exists. | FR-01 | — | | | |
| TC-04 | Full name one past the column maximum (101 characters) | Boundary | Logged out | 1. Open `/register`<br>2. Fill as TC-01 but ID = `2400106`, e-mail = `b101.test@my.cspc.edu.ph`, username = `tc_b101`<br>3. Full name = `A` repeated 101 times (generate it in the Console with `'A'.repeat(101)`)<br>4. Submit | Form shown again with a message naming the full-name length limit (1–100 characters). Other fields still filled in. No row with username `tc_b101`. (A generic "database error" message is a Fail.) | FR-01, NFR-03 | AI-? | | | |
| TC-05 | ID number of spaces only | Negative | Logged out | 1. Open `/register`<br>2. Fill as TC-01 but ID = `   ` (three spaces), e-mail = `sp.test@my.cspc.edu.ph`, username = `tc_sp`<br>3. Submit | Form shown again with "Please fill in all required fields." No row with username `tc_sp`. | FR-01, NFR-03 | — | | | |
| TC-06 | ID number in an invalid format | Negative | Logged out | 1. Open `/register`<br>2. Fill as TC-01 but ID = `abc`, e-mail = `fmt.test@my.cspc.edu.ph`, username = `tc_fmt`<br>3. Submit | Form shown again with a message that the ID number format is invalid (the format rule from CI3 FR-01). No row with username `tc_fmt`. | FR-01 | — | | | |
| TC-07 | Registration does not let a user choose the faculty role | Security | Logged out | 1. Open `/register`<br>2. Fill as TC-01 but ID = `2400107`, e-mail = `role.test@my.cspc.edu.ph`, username = `tc_role`<br>3. Click the **Faculty** role option<br>4. Submit<br>5. Run `SELECT role FROM users WHERE username='tc_role'` | No Faculty option is offered on the page; if a `role=faculty` value is submitted anyway, the account is created with role `student`. The query returns `student`. | NFR-02 | — | | | |
| TC-08 | Name with ñ and apostrophe is stored and shown unchanged | Functional | Logged out | 1. Register with ID = `2400108`, full name = `Niño O'Brien`, e-mail = `nino.test@my.cspc.edu.ph`, username = `tc_nino`, password `Test1234!`<br>2. Log in as `tc_nino`<br>3. Read the name in the navbar | The navbar shows exactly `Niño O'Brien` (no `&#39;`, no garbled `Ã±`). The `users.full_name` column holds `Niño O'Brien`. | FR-01 | — | | | |
| TC-09 | Login with a wrong password | Negative | Logged out. S1 exists. | 1. Open `/login`<br>2. Username = `tc_s1`<br>3. Password = `wrongpass1`<br>4. Submit | Login page shown again with "Invalid username or password." URL stays `/login`. No session cookie grants access to `/dashboard` (opening it redirects to `/login`). | FR-02 | — | | | |
| TC-10 | Directory search by office room | Functional | Logged in as S1 (student). Setup step 3–4 done. | 1. Open `/faculty`<br>2. Type `cubicle 7` in the search box | Exactly one card is visible: Engr. Percival Archer Riego. Nieves Solanna Galvez's card is hidden. | FR-03 | — | | | |
| TC-11 | Book an available slot | Functional | Logged in as S2 (student). F1 has the Tuesday 13:00–16:00 office hours. | 1. Open `/faculty` → F1's arrow<br>2. Click **8 December 2026**<br>3. Click slot `01:00 PM - 02:30 PM`<br>4. Subject = `IT 312`, Agenda = `Database normalization questions`<br>5. Submit | Redirect to `/consultations`. A new row shows F1, 2026-12-08, `01:00 PM - 02:30 PM`, status **Pending**, with a `CONS-2026-` reference number. | FR-05, FR-06 | — | | | |
| TC-12 | Second student books an already-booked slot | Negative | Logged in as S2 (student). R1 exists (F1, 2026-12-15, 01:00 PM, pending). | 1. In the Console, run:<br>`fetch('/consultations/book',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({faculty_id:'9',consultation_date:'2026-12-15',time_slot:'01:00 PM - 02:30 PM',topic_agenda:'Duplicate attempt'})}).then(r=>console.log(r.url))`<br>2. Open the URL printed<br>3. Run `SELECT COUNT(*) FROM consultations WHERE faculty_id=9 AND consultation_date='2026-12-15'` | The page shows a visible message that the slot is already booked. The count is still 1. | FR-05 | — | | | |
| TC-13 | Booking a date in the past | Negative | Logged in as S2 (student) | 1. Console: same snippet as TC-12 with `consultation_date:'2026-12-01'`, `topic_agenda:'Past date attempt'`<br>2. Open the URL printed<br>3. `SELECT COUNT(*) FROM consultations WHERE consultation_date='2026-12-01'` | A visible message that past dates cannot be booked. The count is 0. | FR-05, NFR-03 | — | | | |
| TC-14 | Booking an impossible date (30 February) | Negative | Logged in as S2 (student) | 1. Console: same snippet as TC-12 with `consultation_date:'2027-02-30'`, `topic_agenda:'Bad date attempt'`<br>2. Open the URL printed<br>3. `SELECT COUNT(*) FROM consultations WHERE topic_agenda='Bad date attempt'` | A visible message that the date is invalid. The count is 0. | FR-05, NFR-03 | — | | | |
| TC-15 | Calendar offers only slots inside the instructor's office hours | Functional | Logged in as S2 (student). F1's Tuesday office hours: 13:00–16:00. | 1. Open `/faculty` → F1<br>2. Click **29 December 2026** (Tuesday)<br>3. Read the slot list | Exactly two slots are listed: `01:00 PM - 02:30 PM` and `02:30 PM - 04:00 PM`. `09:00 AM - 10:30 AM` and `10:30 AM - 12:00 PM` do **not** appear. | FR-04, FR-10 | — | | | |
| TC-16 | Subject code one past the maximum (51 characters) | Boundary | Logged in as S2 (student) | 1. Open F1's booking page → 29 December 2026 → `01:00 PM - 02:30 PM`<br>2. Subject = `S` repeated 51 times (`'S'.repeat(51)`)<br>3. Agenda = `Boundary test 51`<br>4. Submit | Booking form shown again with a message naming the subject-code limit (50 characters); agenda still filled in. No row with agenda `Boundary test 51`. | FR-05, NFR-03 | AI-? | | | |
| TC-17 | Agenda of spaces only | Negative | Logged in as S2 (student) | 1. Open F1's booking page → 29 December 2026 → `02:30 PM - 04:00 PM`<br>2. Subject = `IT 312`<br>3. Agenda = `   ` (three spaces)<br>4. Submit | Booking refused with "Agenda is required" (or equivalent). No row for F1 on 2026-12-29 at `02:30 PM - 04:00 PM`. | FR-05, NFR-03 | — | | | |
| TC-18 | Student confirms their own pending booking | Security | Logged in as S1 (student). R1 is `pending`. | 1. Console: the raw-POST example in Setup with `consultation_id: '8', status: 'confirmed'`<br>2. Read the status in the Network tab<br>3. `SELECT status FROM consultations WHERE id=8` | Network tab shows **403**. The query returns `pending`. | FR-13, NFR-01 | AI-? | | | |
| TC-19 | Faculty changes another instructor's booking | Security | Logged in as F2 (faculty). R1 belongs to F1 and is `pending`. | 1. Console: the raw-POST example with `consultation_id: '8', status: 'rejected'`<br>2. Read the status in the Network tab<br>3. `SELECT status FROM consultations WHERE id=8` | Network tab shows **403** (or 404). The query returns `pending`. | FR-13, NFR-01 | AI-? | | | |
| TC-20 | Student opens another student's printable slip | Security | Logged in as S2 (student). R1 belongs to S1. | 1. Open `/consultations/slip/CONS-2026-1386` (R1's reference number) | Network tab shows **404** (or 403). The page does not show Liliene Ylena Altamirano's name, ID number or e-mail. | FR-07, NFR-01 | — | | | |
| TC-21 | Booking page does not expose other students' bookings | Security | Logged in as S2 (student). R1 (S1 → F1) exists. | 1. Open `/faculty/9/book`<br>2. Press Ctrl+U (view source)<br>3. Press Ctrl+F and search `liliene.altamirano`, then `2400101`, then `Thesis chapter 2` | None of the three strings appears anywhere in the page source. | NFR-01 | — | | | |
| TC-22 | Script in agenda is not executed on the booking page | Security | Logged in as S1 (student) | 1. Book F1 on **10 December 2026** `09:00 AM - 10:30 AM` with Subject = `IT 312`, Agenda = `</script><script>alert('TC22')</script>`<br>2. Log out; log in as S2<br>3. Open `/faculty/9/book` | No alert box appears. The calendar renders normally. | NFR-01, NFR-03 | — | | | |
| TC-23 | Student reviews another student's completed session | Security | Logged in as S2 (student). R2 is S1's and `completed`; it has no review. | 1. Console: `fetch('/consultations/review',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({consultation_id:'9',faculty_id:'9',rating:'1',comment:'Fake review'})}).then(r=>console.log(r.status))`<br>2. Read the status in the Network tab<br>3. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=9` | Network tab shows **403** (or 404). The count is 0. | FR-08, FR-14, NFR-01 | AI-? | | | |
| TC-24 | Rating one past the maximum (6) | Boundary | Logged in as S1 (student). R2 is S1's, `completed`, not yet reviewed. | 1. Console: the TC-23 snippet with `rating:'6'`, `comment:'Boundary 6'`<br>2. Read the response status<br>3. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=9` | Response is a validation response (**422** or a redirect showing "Rating must be 1–5"), not a 500. The count is 0. | FR-08, NFR-03 | AI-? | | | |
| TC-25 | Review a consultation that is not completed | Negative | Logged in as S1 (student). R1 is S1's and `pending`. | 1. Console: the TC-23 snippet with `consultation_id:'8'`, `rating:'5'`, `comment:'Too early'`<br>2. `SELECT COUNT(*) FROM consultation_reviews WHERE consultation_id=8` | Response refuses the review (4xx with a message). The count is 0. | FR-08 | — | | | |
| TC-26 | Book a consultation with the keyboard only | Accessibility | Logged in as S2 (student). Mouse unplugged or not touched. | 1. Open `/faculty`<br>2. Using only Tab, Shift+Tab, Enter and Space: open F1's booking page<br>3. Select **10 December 2026**<br>4. Select `10:30 AM - 12:00 PM`<br>5. Fill Agenda = `Keyboard test` and submit | The booking is created (row visible at `/consultations`). Every element reached by Tab shows a visible focus indicator. | FR-05, NFR-04 | — | | | |
| TC-27 | Fresh install from the repository schema | Functional | Empty MySQL server (XAMPP). Repo cloned. | 1. In phpMyAdmin drop `faculty_consultation_db` if present<br>2. Import `database/schema.sql`<br>3. Run `node database/seed.js`<br>4. Run `node app.js`<br>5. Log in as `engr_reyes` / `password123`<br>6. Open `/dashboard` | The dashboard loads with status 200 and KPI counters showing 0. No `Unknown column` error in the terminal. | NFR-05 | AI-? | | | |
| TC-28 | Logged-out user cannot open the ledger | Security | Logged out (private window) | 1. Open `/consultations` directly | Redirect (302) to `/login`. No consultation data shown. | FR-02, NFR-01 | AI-? | | | |
| TC-29 | Archiving a booking reopens its slot | Functional | Logged in as S2 (student). TC-11 booking (F1, 2026-12-08, 01:00 PM) exists. | 1. Open `/consultations`<br>2. Click the archive icon on the 2026-12-08 row → confirm<br>3. Open F1's booking page → 8 December 2026 | The 2026-12-08 row is gone from the active list. On the booking page, `01:00 PM - 02:30 PM` shows **Available**. | FR-09, FR-15 | — | | | |
| TC-30 | Faculty confirms a request with notes; student is notified | Functional | Logged in as F1 (faculty). R1 is `pending`. | 1. `/dashboard` → R1 → *Action*<br>2. Status = `Confirmed`, Notes = `Bring printed chapter 2`<br>3. Save<br>4. Log out; log in as S1<br>5. Open `/consultations` and the bell menu | F1's Confirmed counter rises by 1. S1's ledger shows R1 as **Confirmed**; the bell shows an unread count of at least 1 and a "Consultation CONFIRMED" item. | FR-06, FR-12, FR-13, FR-16 | — | | | |
| TC-31 | Office hours with end time before start time | Negative | Logged in as F2 (faculty) | 1. Open `/faculty/schedule`<br>2. Day = `Friday`, Start = `15:00`, End = `13:00`, Capacity = `3`<br>3. Add | Form refused with "End time must be after start time." `SELECT COUNT(*) FROM availability_slots WHERE faculty_id=10 AND day_of_week='Friday'` returns 0. | FR-10, NFR-03 | — | | | |
| TC-32 | Office-hours capacity one past the maximum (11) | Boundary | Logged in as F2 (faculty) | 1. Open `/faculty/schedule`<br>2. Console: `fetch('/faculty/schedule/add',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({day_of_week:'Saturday',start_time:'08:00',end_time:'10:00',max_students:'11'})}).then(r=>console.log(r.status))`<br>3. `SELECT COUNT(*) FROM availability_slots WHERE faculty_id=10 AND day_of_week='Saturday'` | The request is refused (4xx with a message that capacity must be 1–10). The count is 0. | FR-10, NFR-03 | — | | | |
| TC-33 | Meeting link must be an http(s) URL | Negative | Logged in as F1 (faculty) | 1. Open `/faculty/schedule`<br>2. Console: `fetch('/faculty/profile/update',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({office_location:'CCS Cubicle 7',consultation_mode:'Hybrid',meeting_link:'javascript:alert(1)'})}).then(r=>console.log(r.status))`<br>3. `SELECT meeting_link FROM faculty_profiles WHERE user_id=9` | The update is refused with a message that the link must start with `https://`. The query still returns `https://meet.google.com/tst-abcd-efg`. | FR-11, NFR-03 | — | | | |
| TC-34 | Weekly matrix shows configured office hours | Functional | Logged in as S1 (student). Setup steps 3–4 done. | 1. Open `/timetable` | The Tuesday column lists Engr. Percival Archer Riego 01:00 PM–04:00 PM; the Thursday column lists him 09:00 AM–12:00 PM; the Wednesday column lists Nieves Solanna Galvez 09:00 AM–11:00 AM. | FR-17 | — | | | |
| TC-35 | Focus is visible on the registration form | Accessibility | Logged out | 1. Open `/register`<br>2. Press Tab repeatedly through every field and the Register button | Every field, role option and the Register button shows a visible focus indicator when reached; focus order follows the visual order top to bottom. | NFR-04 | — | | | |

---

## 4. Peer check (Part C, step 6)

| Case given | Written by | Run cold by | Questions asked | Rewritten? |
| --- | --- | --- | --- | --- |
| TC-__ | | | | |
