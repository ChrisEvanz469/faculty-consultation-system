Round 2 Peer Critique Draft

Evaluated Repository: rizza-p/faculty-consultation-booking
Live URL Tested: https://github.com/rizza-p/faculty-consultation-booking
Reviewer Group: Group 8 (Faculty Consultation System)
Date Tested: December 20, 2026

Finding R2-01 Unclear error feedback on failed sign-in
Steps:
1. Open the login page of the system.
2. Submit an invalid username/password combination (or cancel/fail an authentication attempt).
3. Observe the error message displayed on the login page.
Result: Failed sign-in displays generic feedback that does not clarify whether credentials, session state, or authentication configuration caused the failure.
Violates: Usability and clear error-handling requirements (users should receive actionable feedback without leaking sensitive internals).
Severity: Medium
Recommend: Display specific, user-friendly messages distinguishing invalid credentials from session or authentication errors, without exposing stack traces or raw server details.

Finding R2-02 Missing clear required-field hints and constraints on the booking form
Steps:
1. Sign in as a student and open the consultation booking form.
2. Review the form fields before filling them out and try submitting with incomplete or out-of-range values.
3. Observe the field labels and validation feedback.
Result: Form fields do not clearly indicate all required inputs and date/time constraints before submission.
Violates: Input validation and form usability standards (preventing invalid submissions early).
Severity: Low
Recommend: Add clear required indicators, inline format/date/time hints, and client-side plus server-side validation messages next to each field.

Finding R2-03 Easy-to-miss confirmation feedback after booking status updates
Steps:
1. Submit a new consultation booking or update an existing booking status.
2. Watch the page immediately after the request completes and reloads.
Result: Confirmation feedback is easy to miss when the page reloads without a persistent banner or toast showing the updated status.
Violates: System status visibility and usability guidelines (Post/Redirect/Get feedback).
Severity: Low
Recommend: Show a clear, persistent confirmation alert or toast banner with the updated consultation status and timestamp after every booking or status update.

Round 1 Critique Re-check
- Prior Round 1 items: Re-checked core login, booking, and status workflows on the evaluated system; add specific Round 1 item IDs and Fixed / Still reproducible status after verifying each item from their Round 1 critique.

What Works Well
- Clean login and landing screen layout that keeps the primary actions easy to locate.
- Straightforward navigation between viewing faculty availability and submitting a consultation booking.
- Clear status labels that help both students and faculty track pending and confirmed requests.