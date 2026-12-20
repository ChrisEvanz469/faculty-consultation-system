Round 2 Peer Critique Draft

Evaluated Repository: rizza-p/faculty-consultation-booking
Live URL Tested: https://github.com/rizza-p/faculty-consultation-booking
Reviewer Group: Group 8 (Faculty Consultation System)
Date Tested: December 20, 2026

1. What Works Well
- Clean login and landing screen layout that keeps the primary actions easy to locate.
- Straightforward navigation between viewing faculty availability and submitting a consultation booking.
- Clear status labels that help both students and faculty track pending and confirmed requests.

2. Usability / Functional Findings
| # | Area / Page | Issue Observed | Severity | Suggested Improvement |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Login / Auth | Error feedback on failed sign-in could give clearer guidance on whether credentials, session state, or OAuth configuration caused the failure | Medium | Display specific, user-friendly messages for invalid credentials vs. authentication errors |
| 2 | Booking Form | Form fields should clearly indicate required inputs and date/time constraints before submission | Low | Add inline field hints and client-side validation messages next to each input |
| 3 | Status Updates | After submitting or modifying a booking, confirmation feedback is easy to miss if the page reloads without a persistent banner | Low | Show a clear toast or confirmation alert with the updated consultation status and timestamp |

3. Overall Takeaway
The core student and faculty consultation booking workflows are easy to follow and cover the essential scheduling tasks end-to-end. Polishing error messages, inline form validation, and post-action confirmation banners would make the user experience noticeably smoother for first-time users.