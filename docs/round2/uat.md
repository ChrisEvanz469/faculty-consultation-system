User Acceptance Testing (UAT) Record

System: Faculty Consultation System (ChrisEvanz469/faculty-consultation-system)
Environment: Local (http://localhost:3000)
Test Date: December 20, 2026

Session 1 - Student Role
- Participant: P1 - College student, first use (no names recorded)
- Login Method Used: Sign in with CSPC Google (Google OAuth)

| Step | Task | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Sign in to the portal | Redirects to Student Dashboard | Signed in cleanly using Sign in with CSPC Google (Google OAuth) and reached the Student Dashboard | Pass |
| 2 | View available faculty schedules | Lists faculty and open consultation slots | Faculty list and available consultation schedules loaded on the portal | Pass |
| 3 | Book a consultation slot | Creates booking and shows confirmation | Selected an open slot, submitted consultation details, and received booking confirmation | Pass |
| 4 | View or cancel booked consultation | Updates status cleanly | Booked consultation appeared in the student list with clear status tracking | Pass |

Participant Notes / Pain Points:
- Google OAuth sign-in worked smoothly after configuring a valid OAuth 2.0 Client ID and Client Secret in the local .env file.
- Navigation and consultation booking steps were straightforward to complete.

Session 2 - Faculty Role
- Participant: P2 - Faculty tester (no names recorded)
- Login Method Used: Username and Password

| Step | Task | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Sign in to the portal | Redirects to Faculty Dashboard | Signed in cleanly using faculty credentials and reached the dashboard | Pass |
| 2 | Set or update consultation schedule | Saves new availability slot | Added a consultation availability slot and saw it persist on refresh | Pass |
| 3 | View incoming booking requests | Displays student request details | Incoming student consultation request appeared with expected details | Pass |
| 4 | Approve or decline a request | Updates request status | Status updated accurately after taking action on the booking request | Pass |

Participant Notes / Pain Points:
- Core faculty scheduling and request handling flows worked as expected.

Summary of Issues Found
- Initial local Google OAuth setup returned invalid_client due to an outdated Client Secret in the local .env file; resolved by creating a dedicated local OAuth 2.0 Client ID and updating .env.
- Related closed QA issues verified prior to Round 2: #30 to #34 (DEF-010, DEF-011, DEF-013, DEF-014, DEF-022).