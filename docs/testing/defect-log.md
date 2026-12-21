# Defect Log — Faculty Consultation Booking System

CCIT 106 · Final Laboratory 1, Part C step 8 and Part D

Results come from the test runs of 5-6 December 2026 (TC-01 to TC-40). Update `Status` and `Retest` when a fix is merged.

## Summary

| ID | Title | Severity | Priority | Status | Assigned |
| --- | --- | --- | --- | --- | --- |
| DEF-022 | Booked time slots are shown as Available (date compared in UTC) | Major | P2 | Fixed (3687c27) | Jasmine Baldoza |
| DEF-021 | Rating of 6 returns a server error instead of a validation message | Minor | P3 | Fixed (961c7ec) | Jasmine Baldoza |
| DEF-020 | Meeting link accepts javascript: URLs | Major | P2 | Open | |
| DEF-019 | Booking accepted with an agenda of only spaces | Minor | P3 | Open | |
| DEF-018 | Over-length subject code is silently cut to 50 characters | Minor | P3 | Open | |
| DEF-017 | Student cannot choose In-Person or Virtual when booking | Major | P2 | Open | |
| DEF-016 | Calendar days have no button role or accessible name | Major | P2 | Fixed (5dcce6e) | Jasmine Baldoza |
| DEF-015 | Faculty is not notified when a booking is confirmed | Minor | P2 | Open | |
| DEF-014 | Database built from repo schema.sql is missing columns; dashboard fails | Critical | P1 | Fixed (6a8b936) | Jasmine Baldoza |
| DEF-013 | Booking page embeds other students' names, ID numbers and e-mails in its source | Critical | P1 | Fixed (08134b1) | Jasmine Baldoza |
| DEF-012 | Text typed in the agenda breaks the booking page for every visitor (script injection) | Critical | P1 | Fixed (08134b1) | Jasmine Baldoza |
| DEF-011 | Student can open any student's printable slip by reference number | Critical | P1 | Fixed (21cb6bb) | Jasmine Baldoza |
| DEF-010 | Any logged-in user can change the status of any consultation | Critical | P1 | Fixed (dcd350f) | Jasmine Baldoza |
| DEF-009 | Student can review a consultation that is not theirs | Major | P1 | Fixed (961c7ec) | Jasmine Baldoza |
| DEF-008 | Registration lets anyone choose the Faculty role | Critical | P1 | Fixed (f67d463) | Jasmine Baldoza |
| DEF-007 | Booking calendar cannot be used with the keyboard | Major | P1 | Fixed (5dcce6e) | Jasmine Baldoza |
| DEF-006 | Booking accepts past and impossible dates | Major | P2 | Open | |
| DEF-005 | Slot list ignores the instructor's configured office hours | Major | P2 | Open | |
| DEF-004 | Review accepted for a consultation that is not completed | Minor | P2 | Fixed (961c7ec) | Jasmine Baldoza |
| DEF-003 | Booking conflict is blocked but the student is not told why | Minor | P2 | Open | |
| DEF-002 | Registration does not validate name length or ID number | Minor | P3 | Open | |
| DEF-001 | Office hours accept end before start and capacity above 10 | Minor | P3 | Open | |

---

## Reports

```
ID           DEF-022
Title        Booked time slots are shown as Available (date compared in UTC)
Found by     Jasmine Baldoza, 07 Dec 2026     Test case   TC-18 retest (related to TC-05)
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2; open /faculty/9/book
 2. Click a date that already has a Pending or Confirmed booking (for example 15 December, 01:00 PM - 02:30 PM, held by R1)

ACTUAL       The slot is shown as "Available" and can be chosen, although it is already booked. book.ejs formats the booking date with toISOString(), which gives the previous day (Manila midnight = 16:00 UTC of the day before), so the date never matches the clicked day.
EXPECTED     The slot is shown as "Booked" and cannot be chosen.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    FR-2, TC-05
Evidence     docs/evidence/DEF-022-booked-shown-available.png, docs/evidence/DEF-022-retest-booked.png
Assigned     Jasmine Baldoza
Status       Fixed (3687c27)
Retest       07 Dec 2026, Pass (15 December 01:00 PM - 02:30 PM now shows Booked and cannot be chosen), Jasmine Baldoza
```
**Suggested fix:** Build the date string from local getFullYear/getMonth/getDate instead of toISOString().

```
ID           DEF-021
Title        Rating of 6 returns a server error instead of a validation message
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-37
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s1
 2. In the Console, POST /consultations/review with consultation_id=9, faculty_id=9, rating=6

ACTUAL       Console prints 500. No row is saved (count 0), but the student gets a server error, not "Rating must be 1-5".
EXPECTED     A validation response (422 or a message), not a 500, per TC-37.

Severity     Minor (misbehaves; workaround exists)
Priority     P3 (fix if time allows)
Traces to    FR-7 (proposed), TC-37
Evidence     docs/evidence/TC-37-rating-6-console.png, docs/evidence/TC-37-rating-6-db.png, docs/evidence/TC-37-retest-422.png
Assigned     Jasmine Baldoza
Status       Fixed (961c7ec)
Retest       07 Dec 2026, Pass (TC-37: rating 6 returns 422, no row saved), Jasmine Baldoza
```
**Suggested fix:** Validate rating is an integer 1-5 before the insert.

```
ID           DEF-020
Title        Meeting link accepts javascript: URLs
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-23
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_f1
 2. In the Console, POST /faculty/profile/update with meeting_link=javascript:alert(1)

ACTUAL       Console prints 200. faculty_profiles.meeting_link for user 9 is saved as javascript:alert(1) and is shown to students as a clickable "Online Meeting Link".
EXPECTED     Refused with a message that the link must start with https://, per TC-23.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    INC-3, FR-3, TC-23
Evidence     docs/evidence/TC-23-meeting-link-console.png, docs/evidence/TC-23-meeting-link-db.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** In updateProfile, accept only values that start with https:// (or http://); reject others with a message.

```
ID           DEF-019
Title        Booking accepted with an agenda of only spaces
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-09
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open F1's booking page, pick 29 December, 02:30 PM - 04:00 PM
 3. Subject IT 312, Agenda = three spaces; submit

ACTUAL       No message. Redirected to /consultations; booking id 14 is saved with an agenda of one space.
EXPECTED     Refused with "Agenda is required", per TC-09.

Severity     Minor (misbehaves; workaround exists)
Priority     P3 (fix if time allows)
Traces to    FR-2, TC-09
Evidence     docs/evidence/TC-09-agenda-spaces.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Trim topic_agenda in bookConsultation and reject it if empty.

```
ID           DEF-018
Title        Over-length subject code is silently cut to 50 characters
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-08
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open F1's booking page, pick 29 December, 01:00 PM - 02:30 PM
 3. Subject = 51 "S" characters, Agenda = Boundary test 51; submit

ACTUAL       No message. Booking id 13 is saved and subject_code holds 50 characters; the 51st is dropped.
EXPECTED     Form shown again naming the 50-character limit; no row inserted, per TC-08.

Severity     Minor (misbehaves; workaround exists)
Priority     P3 (fix if time allows)
Traces to    FR-2, TC-08
Evidence     docs/evidence/TC-08-subject-51.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Check length <= 50 in bookConsultation and re-show the form with the message and typed values.

```
ID           DEF-017
Title        Student cannot choose In-Person or Virtual when booking
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-22
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open /faculty/9/book, pick 17 December, 09:00 AM - 10:30 AM
 3. Look at the booking form

ACTUAL       The form has only Subject / Course Code and Consultation Concern / Agenda. No meeting-mode choice; the consultations table has no column for it.
EXPECTED     The form offers In-Person and Virtual, and the ledger shows the choice, per TC-22.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    INC-3, TC-22
Evidence     docs/evidence/TC-22-meeting-mode.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Add a meeting_mode column and a radio choice on the form; show it in the ledger.

```
ID           DEF-016
Title        Calendar days have no button role or accessible name
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-20
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2; open /faculty/9/book
 2. Right-click day 15, Inspect, read the highlighted element

ACTUAL       The day is <div class="calendar-cell cell-available cell-selected" title="Tuesday - Available">15</div>: no role and no aria-label. A screen reader says only "15".
EXPECTED     Role button and a Name with the full date, per TC-20.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    NFR-3, INC-2, TC-20
Evidence     docs/evidence/TC-20-calendar-a11y.png, docs/evidence/TC-20-retest-a11y.png
Assigned     Jasmine Baldoza
Status       Fixed (5dcce6e)
Retest       07 Dec 2026, Pass (TC-20: day 17 shows role=button and full-date aria-label), Jasmine Baldoza
```
**Suggested fix:** Make days <button> elements with aria-label="Tuesday, December 15" (fix together with DEF-007).

```
ID           DEF-015
Title        Faculty is not notified when a booking is confirmed
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-14
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_f1 and confirm the 8 December booking (TC-13)
 2. Open the bell menu as tc_f1

ACTUAL       F1's bell has no item about the confirmation of CONS-2026-6841. updateStatus notifies only the student.
EXPECTED     F1's bell lists the confirmation, per TC-14 (FR-5: both student and faculty).

Severity     Minor (misbehaves; workaround exists)
Priority     P2 (fix this sprint)
Traces to    FR-5, TC-14
Evidence     docs/evidence/TC-14-faculty-notified.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** In updateStatus, also create a Notification for the faculty member when status is confirmed.

```
ID           DEF-014
Title        Database built from repo schema.sql is missing columns; dashboard fails
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-39
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Create an empty database, import database/schema.sql
 2. Point .env at it, run node database/seed.js and node app.js
 3. Log in as engr_reyes / password123; open /dashboard

ACTUAL       "Internal Server Error loading dashboard." Terminal: Unknown column 'is_archived' in 'where clause'.
EXPECTED     Dashboard loads with status 200, per TC-39.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    NFR-5 (proposed), TC-39
Evidence     docs/evidence/TC-39-fresh-install.png, docs/evidence/TC-39-retest-dashboard.png
Assigned     Jasmine Baldoza
Status       Fixed (6a8b936)
Retest       07 Dec 2026, Pass (TC-39: dashboard loads on a database built from schema.sql), Jasmine Baldoza
```
**Suggested fix:** Add google_id, is_archived and archived_at columns (users, consultations, availability_slots) to schema.sql, and make password_hash nullable.

```
ID           DEF-013
Title        Booking page embeds other students' names, ID numbers and e-mails in its source
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-34
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open /faculty/9/book, press Ctrl+U
 3. Search for liliene.altamirano, 2400101, Thesis chapter 2

ACTUAL       All three are found in the page source, with every student's name, ID, e-mail, agenda and faculty notes for F1's bookings.
EXPECTED     None of S1's details appear, per TC-34.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    NFR-4 (proposed), TC-34
Evidence     docs/evidence/TC-34-source-leak.png, docs/evidence/TC-34-retest-source.png
Assigned     Jasmine Baldoza
Status       Fixed (08134b1)
Retest       06 Dec 2026, Pass (TC-34: 0 results for liliene in page source), Jasmine Baldoza
```
**Suggested fix:** In showBookingPage pass only consultation_date, time_slot and status to the view.

```
ID           DEF-012
Title        Text typed in the agenda breaks the booking page for every visitor (script injection)
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-35
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s1; book F1 on 10 December 09:00 AM - 10:30 AM with agenda </script><script>alert('TC35')</script>
 2. Log in as tc_s2; open /faculty/9/book

ACTUAL       The calendar does not render (no days shown). The agenda text closes the page's script block, because book.ejs prints the JSON unescaped.
EXPECTED     No alert, calendar renders normally, per TC-35.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    NFR-4 (proposed), TC-35
Evidence     docs/evidence/TC-35-script-alert.png, docs/evidence/TC-35-retest-calendar.png
Assigned     Jasmine Baldoza
Status       Fixed (08134b1)
Retest       06 Dec 2026, Pass (TC-35: calendar loads, no alert), Jasmine Baldoza
```
**Suggested fix:** Send only needed fields (DEF-013) and escape < as \u003c in the JSON.

```
ID           DEF-011
Title        Student can open any student's printable slip by reference number
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-33
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. Open /consultations/slip/CONS-2026-1386 (owned by tc_s1)

ACTUAL       Status 200. The slip shows Liliene Ylena Altamirano's name, ID number and e-mail.
EXPECTED     404 (or 403) with none of her details, per TC-33.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    FR-7 (proposed), NFR-4 (proposed), TC-33
Evidence     docs/evidence/TC-33-other-slip.png, docs/evidence/TC-33-retest-404.png
Assigned     Jasmine Baldoza
Status       Fixed (21cb6bb)
Retest       06 Dec 2026, Pass (TC-33 returns 404; owner and teacher still open the slip), Jasmine Baldoza
```
**Suggested fix:** In showPrintSlip, return 404 unless the user is the slip's student, its faculty, or admin.

```
ID           DEF-010
Title        Any logged-in user can change the status of any consultation
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-15, TC-16
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s1; in the Console POST /consultations/status with consultation_id=8, status=confirmed
 2. Log in as tc_f2; POST the same with status=rejected

ACTUAL       Both return 200 and redirect to /dashboard. R1 becomes confirmed (student) and rejected (other faculty).
EXPECTED     403 and the status unchanged, per TC-15 and TC-16.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    FR-4, TC-15, TC-16
Evidence     docs/evidence/TC-15-student-confirms-console.png, docs/evidence/TC-15-student-confirms-db.png, docs/evidence/TC-16-other-faculty-console.png, docs/evidence/TC-16-other-faculty-db.png, docs/evidence/TC-15-retest-403.png, docs/evidence/TC-16-retest-403.png
Assigned     Jasmine Baldoza
Status       Fixed (dcd350f)
Retest       06 Dec 2026, Pass (TC-15, TC-16 return 403; status unchanged), Jasmine Baldoza
```
**Suggested fix:** Add requireRole('faculty','admin') to the route; update only where faculty_id = the session user and return 403 if no row changed; allow only valid status values.

```
ID           DEF-009
Title        Student can review a consultation that is not theirs
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-36
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. In the Console POST /consultations/review with consultation_id=9, faculty_id=9, rating=1

ACTUAL       Console prints 200. A 1-star review is saved on S1's completed session (count 1).
EXPECTED     403 (or 404) and no review row, per TC-36.

Severity     Major (main function fails or is unusable for some users)
Priority     P1 (fix first; blocks the showcase)
Traces to    FR-7 (proposed), NFR-4 (proposed), TC-36
Evidence     docs/evidence/TC-36-fake-review-console.png, docs/evidence/TC-36-fake-review-db.png, docs/evidence/TC-36-retest-403.png
Assigned     Jasmine Baldoza
Status       Fixed (961c7ec)
Retest       07 Dec 2026, Pass (TC-36: other student gets 403, no review row; owner can still review), Jasmine Baldoza
```
**Suggested fix:** Load the consultation; refuse unless student_id is the session user and status is completed; take faculty_id from the row.

```
ID           DEF-008
Title        Registration lets anyone choose the Faculty role
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-30
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log out; open /register
 2. Click Faculty, fill the form (tc_role), submit
 3. SELECT role FROM users WHERE username='tc_role'

ACTUAL       The query returns faculty. The account can see students' names, IDs and agendas.
EXPECTED     student, per TC-30.

Severity     Critical (data exposure, privilege escalation or system unusable)
Priority     P1 (fix first; blocks the showcase)
Traces to    FR-6 (proposed), NFR-4 (proposed), TC-30
Evidence     docs/evidence/TC-30-faculty-option.png, docs/evidence/TC-30-role-db.png, docs/evidence/TC-30-retest-no-role.png, docs/evidence/TC-30-retest-role-db.png
Assigned     Jasmine Baldoza
Status       Fixed (f67d463)
Retest       07 Dec 2026, Pass (TC-30: no role choice on /register; new account tc_role2 saved as student), Jasmine Baldoza
```
**Suggested fix:** Remove the role choice from register.ejs and always create role student; admins promote faculty from the admin dashboard.

```
ID           DEF-007
Title        Booking calendar cannot be used with the keyboard
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-18
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2; open /faculty and reach F1's booking page with Tab and Enter
 2. Press Tab to try to reach day 10

ACTUAL       Tab never lands on any calendar day, so no date or slot can be chosen without a mouse.
EXPECTED     Booking completed by keyboard alone with visible focus, per TC-18.

Severity     Major (main function fails or is unusable for some users)
Priority     P1 (fix first; blocks the showcase)
Traces to    NFR-3, INC-2, TC-18
Evidence     docs/evidence/TC-18-keyboard-booking.png, docs/evidence/TC-18-retest-focus.png
Assigned     Jasmine Baldoza
Status       Fixed (5dcce6e)
Retest       07 Dec 2026, Pass (TC-18: booking made with keyboard only, purple focus outline visible), Jasmine Baldoza
```
**Suggested fix:** Make days and slots <button> elements (or tabindex=0 with Enter/Space handlers).

```
ID           DEF-006
Title        Booking accepts past and impossible dates
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-06, TC-07
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. In the Console POST /consultations/book with faculty_id=9 and consultation_date=2026-12-01, then 2027-02-30

ACTUAL       Both are saved as Pending with no message. The 2027-02-30 booking (id 12) has an empty date (0000-00-00).
EXPECTED     Both refused with a visible message and no row, per TC-06 and TC-07.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    FR-2, TC-06, TC-07
Evidence     docs/evidence/TC-06-past-date-page.png, docs/evidence/TC-06-past-date-count.png, docs/evidence/TC-07-bad-date-page.png, docs/evidence/TC-07-bad-date-count.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Validate the YYYY-MM-DD format, that the date exists, and that it is not in the past and falls on an office-hours day.

```
ID           DEF-005
Title        Slot list ignores the instructor's configured office hours
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-01
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2; open /faculty/9/book
 2. Click 29 December (F1's Tuesday hours: 01:00 PM - 04:00 PM)

ACTUAL       All four fixed slots are offered, including 09:00 AM - 10:30 AM and 10:30 AM - 12:00 PM.
EXPECTED     Only 01:00 PM - 02:30 PM and 02:30 PM - 04:00 PM, per TC-01.

Severity     Major (main function fails or is unusable for some users)
Priority     P2 (fix this sprint)
Traces to    FR-1, FR-3, TC-01
Evidence     docs/evidence/TC-01-office-hours.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Build the slot list from the faculty's availability_slots instead of the fixed array in book.ejs.

```
ID           DEF-004
Title        Review accepted for a consultation that is not completed
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-38
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s1
 2. In the Console POST /consultations/review with consultation_id=8 (pending), rating=5

ACTUAL       Console prints 200. A 5-star review is saved on the pending booking (count 1).
EXPECTED     Refused (4xx) with no row, per TC-38.

Severity     Minor (misbehaves; workaround exists)
Priority     P2 (fix this sprint)
Traces to    FR-7 (proposed), TC-38
Evidence     docs/evidence/TC-38-early-review-console.png, docs/evidence/TC-38-early-review-db.png, docs/evidence/TC-38-retest-400.png
Assigned     Jasmine Baldoza
Status       Fixed (961c7ec)
Retest       07 Dec 2026, Pass (TC-38: review of a pending booking returns 400, no row), Jasmine Baldoza
```
**Suggested fix:** Same fix as DEF-009: require status = completed.

```
ID           DEF-003
Title        Booking conflict is blocked but the student is not told why
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-05
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_s2
 2. In the Console POST /consultations/book for faculty_id=9, 2026-12-15, 01:00 PM - 02:30 PM (held by R1)
 3. Open the URL printed

ACTUAL       Redirected to /faculty?error=conflict. The duplicate is blocked (count stays 1) but the page shows no message.
EXPECTED     A visible "slot already booked" message, per TC-05.

Severity     Minor (misbehaves; workaround exists)
Priority     P2 (fix this sprint)
Traces to    FR-2, TC-05
Evidence     docs/evidence/TC-05-duplicate-page.png, docs/evidence/TC-05-duplicate-count.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Make faculty/index.ejs read the error query value and show a message for conflict, missing_fields and server_error.

```
ID           DEF-002
Title        Registration does not validate name length or ID number
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-27, TC-28, TC-29
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log out; open /register in a private window
 2. Register with a 101-character full name; then with an ID of three spaces; then with ID abc

ACTUAL       All three are accepted with the success message. The name is cut to 100 characters (id 15), the ID is saved empty (id 16), and abc is saved as the ID (id 17).
EXPECTED     A specific validation message for each and no account created, per TC-27, TC-28, TC-29.

Severity     Minor (misbehaves; workaround exists)
Priority     P3 (fix if time allows)
Traces to    FR-6 (proposed), TC-27, TC-28, TC-29
Evidence     docs/evidence/TC-27-name-101.png, docs/evidence/TC-27-name-101-db.png, docs/evidence/TC-28-id-spaces.png, docs/evidence/TC-28-id-spaces-db.png, docs/evidence/TC-29-id-format.png, docs/evidence/TC-29-id-format-db.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** Trim all fields, check lengths against the column sizes, and validate the ID number format.

```
ID           DEF-001
Title        Office hours accept end before start and capacity above 10
Found by     Jasmine Baldoza, 06 Dec 2026     Test case   TC-11, TC-12
Build        commit 92b5370 (main), local dev
Environment  Microsoft Edge 158.0.4370.61 (64-bit), Windows 11 26H2

STEPS TO REPRODUCE
 1. Log in as tc_f2
 2. Add Friday 03:00 PM - 01:00 PM, capacity 3
 3. In the Console POST /faculty/schedule/add with Saturday 08:00-10:00 and max_students=11

ACTUAL       Both are saved with no message (Friday slot, Saturday slot with capacity 11); the Console prints 200.
EXPECTED     Both refused with a message and no rows, per TC-11 and TC-12.

Severity     Minor (misbehaves; workaround exists)
Priority     P3 (fix if time allows)
Traces to    FR-3, TC-11, TC-12
Evidence     docs/evidence/TC-11-end-before-start.png, docs/evidence/TC-12-capacity-11-console.png, docs/evidence/TC-12-capacity-11-count.png
Assigned     Jasmine Baldoza
Status       Open
Retest       <date>, <result>, <tester>
```
**Suggested fix:** In addSlot, require end_time after start_time and 1 <= max_students <= 10.

---

## Retest summary

Each retest repeats the steps of the original test case on the fix branch. Original results stay as they were; this table records the retest.

| Test case | Defect | Fix branch | Commit | Retest date | Retest result | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| TC-15 | DEF-010 | fix/DEF-010 | dcd350f | 06 Dec 2026 | Pass (retest): 403, status stays pending | docs/evidence/TC-15-retest-403.png |
| TC-16 | DEF-010 | fix/DEF-010 | dcd350f | 06 Dec 2026 | Pass (retest): 403, status stays pending | docs/evidence/TC-16-retest-403.png |
| TC-33 | DEF-011 | fix/DEF-011 | 21cb6bb | 06 Dec 2026 | Pass (retest): 404, no details shown | docs/evidence/TC-33-retest-404.png |
| TC-34 | DEF-013 | fix/DEF-012-013 | 08134b1 | 06 Dec 2026 | Pass (retest): 0 results in page source | docs/evidence/TC-34-retest-source.png |
| TC-35 | DEF-012 | fix/DEF-012-013 | 08134b1 | 06 Dec 2026 | Pass (retest): no alert, calendar renders | docs/evidence/TC-35-retest-calendar.png |
| TC-36 | DEF-009 | fix/DEF-009 | 961c7ec | 07 Dec 2026 | Pass (retest): 403, count 0 | docs/evidence/TC-36-retest-403.png |
| TC-37 | DEF-021 | fix/DEF-009 | 961c7ec | 07 Dec 2026 | Pass (retest): 422, count 0 | docs/evidence/TC-37-retest-422.png |
| TC-38 | DEF-004 | fix/DEF-009 | 961c7ec | 07 Dec 2026 | Pass (retest): 400, count 0 | docs/evidence/TC-38-retest-400.png |
| TC-39 | DEF-014 | fix/DEF-014 | 6a8b936 | 07 Dec 2026 | Pass (retest): dashboard loads on a fresh install | docs/evidence/TC-39-retest-dashboard.png |
| TC-18 | DEF-007 | fix/DEF-007-keyboard-calendar | 5dcce6e | 07 Dec 2026 | Pass (retest): keyboard-only booking created, focus visible | docs/evidence/TC-18-retest-focus.png |
| TC-20 | DEF-016 | fix/DEF-007-keyboard-calendar | 5dcce6e | 07 Dec 2026 | Pass (retest): role=button and full-date aria-label | docs/evidence/TC-20-retest-a11y.png |
| TC-30 | DEF-008 | fix/DEF-008-registration-role | f67d463 | 07 Dec 2026 | Pass (retest): no role choice on /register; new account tc_role2 saved as student | docs/evidence/TC-30-retest-no-role.png, docs/evidence/TC-30-retest-role-db.png |
| TC-05 (related) | DEF-022 | fix/DEF-022-booked-slots-timezone | 3687c27 | 07 Dec 2026 | Pass (retest): booked slot shows Booked and cannot be chosen | docs/evidence/DEF-022-retest-booked.png |
