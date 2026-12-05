# Defect Log — Faculty Consultation Booking System

CCIT 106 · Final Laboratory 1, Part C step 8 and Part D

> **How to use this file.** The reports below are **drafts prepared from a code review**. They predict which test cases will fail and why. A defect is real only once the test case has been run and failed. For each one:
> 1. Run the linked test case.
> 2. If it **fails**, fill in *Found by*, *Build*, *Environment*, *ACTUAL* (what you actually saw, including the status code from the Network tab), and *Evidence*. Then move the row into the summary table.
> 3. If it **passes**, delete the draft.
> 4. Add a new report for any failure not predicted here. One failure, one defect.
>
> Number defects in the order you **find** them, and keep the summary table newest first. The DEF numbers below are placeholders, so renumber them if needed.

## Summary

| ID | Title | Severity | Priority | Status | Assigned |
| --- | --- | --- | --- | --- | --- |
| DEF-014 | Database built from repo schema.sql is missing columns; dashboard fails | Critical | P1 | Open | |
| DEF-013 | Booking page embeds other students' names, ID numbers and e-mails in its source | Critical | P1 | Open | |
| DEF-012 | Script typed in the agenda runs on the booking page of every visitor (stored XSS) | Critical | P1 | Open | |
| DEF-011 | Student can open any student's printable slip by reference number | Critical | P1 | Open | |
| DEF-010 | Any logged-in user can change the status of any consultation | Critical | P1 | Open | |
| DEF-009 | Student can review a consultation that is not theirs | Major | P1 | Open | |
| DEF-008 | Registration lets anyone choose the Faculty role | Critical | P1 | Open | |
| DEF-007 | Booking calendar and slots cannot be selected with the keyboard | Major | P2 | Open | |
| DEF-006 | Booking accepts past and impossible dates | Major | P2 | Open | |
| DEF-005 | Slot list ignores the instructor's configured office hours | Major | P2 | Open | |
| DEF-004 | Review accepted for a consultation that is not completed | Minor | P2 | Open | |
| DEF-003 | Booking errors (conflict, too-long field) are not shown and typed values are lost | Minor | P2 | Open | |
| DEF-002 | Whitespace-only and over-length registration fields give no proper validation message | Minor | P3 | Open | |
| DEF-001 | Office hours accept end before start and capacity above 10 | Minor | P3 | Open | |

---

## Reports

```
ID           DEF-014
Title        Database built from repo schema.sql is missing columns; dashboard fails
Found by     <name>, <date>               Test case   TC-27
Build        commit 92b5370, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Drop faculty_consultation_db, import database/schema.sql
 2. node database/seed.js; node app.js
 3. Log in as engr_reyes / password123; open /dashboard

ACTUAL       <fill in — predicted: 500 "Internal Server Error loading dashboard."; terminal
             shows "Unknown column 'is_archived'". schema.sql has no is_archived / archived_at
             columns (users, consultations, availability_slots) and no users.google_id,
             and password_hash is NOT NULL though Google sign-up inserts NULL.>
EXPECTED     Dashboard loads with status 200, per TC-27.

Severity     Critical (system unusable on a fresh install)
Priority     P1 (the panel / a new member cannot run the system from the repo)
Traces to    NFR-05, TC-27
Evidence     docs/evidence/DEF-014.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** add the missing columns to `database/schema.sql` (and a `database/migrations/001_archive_columns.sql` for existing databases):

```sql
ALTER TABLE users
  ADD COLUMN google_id VARCHAR(64) NULL UNIQUE,
  ADD COLUMN is_archived TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN archived_at DATETIME NULL,
  MODIFY password_hash VARCHAR(255) NULL;
ALTER TABLE consultations
  ADD COLUMN is_archived TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN archived_at DATETIME NULL;
ALTER TABLE availability_slots
  ADD COLUMN is_archived TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN archived_at DATETIME NULL;
```

```
ID           DEF-013
Title        Booking page embeds other students' names, ID numbers and e-mails in its source
Found by     <name>, <date>               Test case   TC-21
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open /faculty/<F1 id>/book, press Ctrl+U
 3. Search the source for "liliene.altamirano"

ACTUAL       <fill in — predicted: found inside "const bookedConsultations = [...]", together with
             student_id_no, student_email and topic_agenda of every booking for F1.
             facultyController.showBookingPage passes Consultation.getByFaculty() rows to the page.>
EXPECTED     None of S1's details appear in the source, per TC-21.

Severity     Critical (personal data exposure, RA 10173)
Priority     P1 (blocks the showcase)
Traces to    NFR-01, TC-21
Evidence     docs/evidence/DEF-013.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** pass only what the calendar needs. In `showBookingPage`, map the rows to `{ consultation_date, time_slot, status }` before `JSON.stringify` (this also removes most of DEF-012's attack surface).

```
ID           DEF-012
Title        Script typed in the agenda runs on the booking page of every visitor (stored XSS)
Found by     <name>, <date>               Test case   TC-22
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s1; book F1 with agenda </script><script>alert('TC22')</script>
 2. Log in as tc_s2; open /faculty/<F1 id>/book

ACTUAL       <fill in — predicted: alert "TC22" appears. book.ejs line 200 prints the JSON with
             unescaped <%- %>, and JSON.stringify does not escape "</script>".>
EXPECTED     No alert; calendar renders normally, per TC-22.

Severity     Critical (any student can run code in other users' sessions)
Priority     P1
Traces to    NFR-01, NFR-03, TC-22
Evidence     docs/evidence/DEF-012.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** with DEF-013's field reduction, also escape `<` in the JSON: `JSON.stringify(data).replace(/</g, '\\u003c')`.

```
ID           DEF-011
Title        Student can open any student's printable slip by reference number
Found by     <name>, <date>               Test case   TC-20
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open /consultations/slip/<R1 reference_no> (owned by tc_s1)

ACTUAL       <fill in — predicted: 200, slip shows Liliene Ylena Altamirano's name, ID number and e-mail.
             showPrintSlip does not compare the slip's student_id / faculty_id with the session
             user. Reference numbers are CONS-2026-1000..9999, so they can be guessed.>
EXPECTED     404 (or 403), per TC-20.

Severity     Critical (personal data exposure, RA 10173)
Priority     P1
Traces to    FR-07, NFR-01, TC-20
Evidence     docs/evidence/DEF-011.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** in `showPrintSlip`, return 404 unless `user.role === 'admin' || c.student_id === user.id || c.faculty_id === user.id`.

```
ID           DEF-010
Title        Any logged-in user can change the status of any consultation
Found by     <name>, <date>               Test case   TC-18, TC-19
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s1 (student)
 2. In the Console, POST /consultations/status with consultation_id=<R1 id>, status=confirmed

ACTUAL       <fill in — predicted: 302 to /dashboard; R1 status becomes "confirmed". Same for
             tc_f2 changing F1's booking (TC-19). The route has only requireAuth, and
             updateStatus does not check role or that faculty_id = session user.>
EXPECTED     403; status unchanged, per TC-18 and TC-19.

Severity     Critical (users can alter records they do not own)
Priority     P1
Traces to    FR-13, NFR-01, TC-18, TC-19
Evidence     docs/evidence/DEF-010-student.png, docs/evidence/DEF-010-faculty.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** add `requireRole('faculty', 'admin')` to the route; in `Consultation.updateStatus` add `AND faculty_id = ?` for faculty and check `affectedRows` (0 → 403). Also reject any status outside `pending, confirmed, completed, rejected, cancelled`. (TC-18 and TC-19 are one root cause, so one defect is acceptable. Split it if your instructor wants one per failure.)

```
ID           DEF-009
Title        Student can review a consultation that is not theirs
Found by     <name>, <date>               Test case   TC-23
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. In the Console, POST /consultations/review with consultation_id=<R2 id>, faculty_id=<F1 id>, rating=1

ACTUAL       <fill in — predicted: 302 to /consultations; review row inserted under tc_s2 and
             F1's average rating drops. faculty_id is also taken from the form, so a review can
             be attached to any instructor.>
EXPECTED     403; no review row, per TC-23.

Severity     Major (falsifies faculty ratings; no personal data exposed)
Priority     P1 (README lists it as a known gap; reviewers will try it)
Traces to    FR-08, FR-14, NFR-01, TC-23
Evidence     docs/evidence/DEF-009.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** load the consultation by id. Refuse unless `student_id === user.id` and `status === 'completed'`. Take `faculty_id` from the row, not the form. Validate `rating` is an integer 1–5. This one fix also closes DEF-004 and TC-24.

```
ID           DEF-008
Title        Registration lets anyone choose the Faculty role
Found by     <name>, <date>               Test case   TC-07
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Open /register, choose Faculty, fill the form (tc_role), submit
 2. SELECT role FROM users WHERE username='tc_role'

ACTUAL       <fill in — predicted: "faculty". The account appears in the directory, receives
             bookings, and sees students' names, ID numbers and agendas.>
EXPECTED     "student", per TC-07.

Severity     Critical (privilege escalation; leads to data exposure)
Priority     P1
Traces to    NFR-02, TC-07
Evidence     docs/evidence/DEF-008.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** remove the role radio from `register.ejs` and hard-code `role: 'student'` in `authController.register`. Faculty accounts are promoted by the admin dashboard (`/admin/users/:id/role`). If faculty need a profile and default slots on promotion, create them in `updateUserRole`.

```
ID           DEF-007
Title        Booking calendar and slots cannot be selected with the keyboard
Found by     <name>, <date>               Test case   TC-26
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2; open /faculty/<F1 id>/book
 2. Press Tab repeatedly

ACTUAL       <fill in — predicted: focus skips the calendar days and slot items entirely; there is
             no way to pick a date or slot without a mouse. They are <div>s with click handlers
             only (book.ejs), with no tabindex or key handler.>
EXPECTED     Booking completed by keyboard alone, per TC-26.

Severity     Major (main function unusable for keyboard users; no workaround for them)
Priority     P2
Traces to    FR-05, NFR-04, TC-26
Evidence     docs/evidence/DEF-007.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

```
ID           DEF-006
Title        Booking accepts past and impossible dates
Found by     <name>, <date>               Test case   TC-13, TC-14
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. POST /consultations/book with consultation_date=2026-12-01 (TC-13), then 2027-02-30 (TC-14)

ACTUAL       <fill in — predicted: 2026-12-01 is inserted as a pending booking; 2027-02-30 either
             redirects with error=server_error or is stored, depending on MySQL sql_mode.>
EXPECTED     Both refused with a visible message; no row, per TC-13 and TC-14.

Severity     Major (faculty queue fills with impossible appointments)
Priority     P2
Traces to    FR-05, NFR-03, TC-13, TC-14
Evidence     docs/evidence/DEF-006-past.png, docs/evidence/DEF-006-invalid.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

**Suggested fix:** in `bookConsultation`, require `/^\d{4}-\d{2}-\d{2}$/`, and check that the date round-trips through `new Date()`, is not before today (Asia/Manila), and falls on one of the faculty's office-hours days. Also confirm that `faculty_id` belongs to a user whose role is `faculty`.

```
ID           DEF-005
Title        Slot list ignores the instructor's configured office hours
Found by     <name>, <date>               Test case   TC-15
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2; open F1's booking page (Tuesday office hours 13:00–16:00)
 2. Click 29 December 2026

ACTUAL       <fill in — predicted: all four fixed slots are offered, including 09:00 AM - 10:30 AM
             and 10:30 AM - 12:00 PM, which fall outside F1's Tuesday hours
             (book.ejs availableSlotsTemplates is hard-coded).>
EXPECTED     Only 01:00 PM - 02:30 PM and 02:30 PM - 04:00 PM, per TC-15.

Severity     Major (students book times the instructor is not available)
Priority     P2
Traces to    FR-04, FR-10, TC-15
Evidence     docs/evidence/DEF-005.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

```
ID           DEF-004
Title        Review accepted for a consultation that is not completed
Found by     <name>, <date>               Test case   TC-25
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s1
 2. POST /consultations/review with consultation_id=<R1 id> (pending), rating=5

ACTUAL       <fill in>
EXPECTED     Refused with a message; no review row, per TC-25.

Severity     Minor (rating appears early; data otherwise correct)
Priority     P2 (closed by the DEF-009 fix)
Traces to    FR-08, TC-25
Evidence     docs/evidence/DEF-004.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

```
ID           DEF-003
Title        Booking errors (conflict, too-long field) are not shown and typed values are lost
Found by     <name>, <date>               Test case   TC-12, TC-16, TC-17
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_s2; attempt the TC-12 duplicate booking, then the TC-16 51-character subject

ACTUAL       <fill in — predicted: redirect to /faculty?error=conflict (or server_error) and the
             directory page shows no message (faculty/index.ejs never reads "error"). The agenda the
             student typed is gone. TC-17: a spaces-only agenda is accepted.>
EXPECTED     Visible message; agenda kept; no row, per TC-12, TC-16, TC-17.

Severity     Minor (no bad data stored; student can retry)
Priority     P2
Traces to    FR-05, NFR-03, TC-12, TC-16, TC-17
Evidence     docs/evidence/DEF-003.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

```
ID           DEF-002
Title        Whitespace-only and over-length registration fields give no proper validation message
Found by     <name>, <date>               Test case   TC-04, TC-05, TC-06
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Register with ID = "   " (TC-05); then with a 101-character full name (TC-04); then ID = "abc" (TC-06)

ACTUAL       <fill in — predicted: TC-05 creates a user with an empty id_number; TC-04 shows
             "Failed to create account due to a database error."; TC-06 is accepted (no format check).>
EXPECTED     Specific validation messages; no row, per TC-04, TC-05, TC-06.

Severity     Minor
Priority     P3
Traces to    FR-01, NFR-03, TC-04, TC-05, TC-06
Evidence     docs/evidence/DEF-002.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

```
ID           DEF-001
Title        Office hours accept end before start and capacity above 10
Found by     <name>, <date>               Test case   TC-31, TC-32
Build        commit <hash>, local dev
Environment  <browser + version>, <OS>

STEPS TO REPRODUCE
 1. Log in as tc_f2; add Friday 15:00–13:00 (TC-31); POST a Saturday slot with max_students=11 (TC-32)

ACTUAL       <fill in>
EXPECTED     Both refused with a message; no rows, per TC-31 and TC-32.

Severity     Minor
Priority     P3
Traces to    FR-10, NFR-03, TC-31, TC-32
Evidence     docs/evidence/DEF-001.png
Assigned     <name>
Status       Open
Retest       <date>, <result>, <tester>
```

---

## Also noticed (not tied to a Must requirement — log if your CI3 covers them)

- **Logout is a GET link** (`/logout`), so any page can log a user out with an image tag. This is the same pattern as triage item H-12.
- **No CSRF tokens** on any POST form (booking, status, review, schedule). This is the same pattern as triage item H-05.
- **Meeting link is not validated on the server** (TC-33). A `javascript:` link would be stored and rendered as a clickable link on the booking page.
- **Login is case-sensitive** after registration lowercases the username: registering `Tc_S4` then logging in as `Tc_S4` may fail, depending on the collation.
- **Status messages are rendered as plain HTML errors** (`res.status(500).send(...)`) instead of a page with navigation.
- **Repository hygiene**: `faculty-consultation-system-submission.zip` and `filename.ext` are committed to the repo root. The README's demo student `ivan_nual` is not created by `seed.js`, which creates `juan_student` instead.
