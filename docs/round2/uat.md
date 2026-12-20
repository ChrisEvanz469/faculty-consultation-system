User Acceptance Testing (UAT) Record

System: Faculty Consultation System (ChrisEvanz469/faculty-consultation-system)
Environment: Local (http://localhost:3000)
Date: December 20, 2026

Participant 1
Participant: P1 — College student, first use (no names recorded)
Date: December 20, 2026 | Device: laptop, browser
Task: "You need to consult your instructor about a subject concern. Sign in, book an available consultation slot, and check its status."
Result: Completed | Time: 2 min s

Observations:
- <0:00> Signed in using Sign in with CSPC Google (Google OAuth) and reached the Student Dashboard
- <0:00> Viewed available faculty schedules and open consultation slots
- <0:00> Selected an open slot, submitted consultation details, and received booking confirmation
- <0:00> Checked the booked consultation status in the student list. No hesitations over 5 seconds or wrong turns observed.

Afterwards:
- Confusing: "None — the flow from login to booking was straightforward."
- Expected: "I expected to see my booked slot and its status right away, and it showed up clearly."

Participant 2
Participant: P2 — Faculty member, first use (no names recorded)
Date: December 20, 2026 | Device: laptop, browser
Task: "Add a new consultation availability slot, review an incoming student request, and approve or decline it."
Result: Completed | Time: 2 min s

Observations:
- <0:00> Signed in using Username and Password and reached the Faculty Dashboard
- <0:00> Added a consultation availability slot and confirmed it persisted after refresh
- <0:00> Reviewed incoming student consultation request details
- <0:00> Approved or declined the request and confirmed the status updated accurately. No hesitations over 5 seconds or wrong turns observed.

Afterwards:
- Confusing: "None — managing schedules and requests was easy to follow."
- Expected: "I expected the updated slot and request status to stay saved after refresh, and both did."

Summary
- Participants: 2
- Tasks: 2
- Completion rate: 2/2 (100%)
- Median time: 2 min 00 s
- Defects produced: 0 new UAT defects (initial local Google OAuth invalid_client resolved via dedicated local OAuth 2.0 Client ID; prior QA defects verified closed: #30-#34 / DEF-010, DEF-011, DEF-013, DEF-014, DEF-022)