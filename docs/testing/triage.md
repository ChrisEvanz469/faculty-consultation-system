# Triage Exercise — Campus Document Request System (H-01 to H-15)

CCIT 106 · Final Laboratory 1, Part D, step 9

**Situation.** Three days before the Round 2 showcase. Three developers, 16 hours of fixing time in total. Estimates are the developer's own; together they add up to 27.75 h, so at least 11.75 h has to be deferred.

**How we ordered the work**
1. Data exposure and credential leaks first, whatever the severity label, because personal data is covered by RA 10173 and cannot be un-leaked.
2. Then other security holes an outsider can trigger (CSRF).
3. Then anything that breaks or embarrasses the showcase path: duplicate records, keyboard access, the visible typo.
4. Then correctness that misleads staff (wrong times, colour-only status).
5. Last: cosmetics and features that the showcase doesn't use or that only fail at scale or at month end.

Severity measures how bad the defect is. Priority measures how soon it has to be fixed. They are recorded separately: H-02, for example, is Trivial but P1.

## Ordered fix plan

| Order | ID | Defect | Severity | Priority | Est. (h) | Running total (h) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | H-01 | Any student can open another student's request by changing the URL id | Critical | P1 | 2 | 2.00 |
| 2 | H-04 | Failed logins write the typed password to the server log | Critical | P1 | 1 | 3.00 |
| 3 | H-11 | DB outage shows the full stack trace, file paths and DB user | Critical | P1 | 1 | 4.00 |
| 4 | H-05 | Request form has no CSRF token; cross-site submission works | Major | P1 | 2 | 6.00 |
| 5 | H-10 | Stylesheet removes focus outlines on every page | Major | P1 | 0.5 | 6.50 |
| 6 | H-02 | Login heading reads "Registar Office" | Trivial | P1 | 0.25 | 6.75 |
| 7 | H-07 | F5 after submitting files a second, identical request | Major | P1 | 1.5 | 8.25 |
| 8 | H-12 | Logout is a GET link; any page can log the user out | Minor | P2 | 1 | 9.25 |
| 9 | H-06 | Request status shown by colour alone | Major | P2 | 1.5 | 10.75 |
| 10 | H-14 | Staff queue shows times 8 h behind (UTC, not PHT) | Major | P2 | 2 | 12.75 |
| 11 | H-13 | Long purpose pushes the request table off phone screens | Minor | P3 | 1 | 13.75 |
| 12 | H-08 | ñ garbled in the CSV export when opened in Excel | Minor | P3 | 2 | 15.75 |
| **—** | **—** | **16-hour line: 15.75 h used, 0.25 h left as buffer for retesting** | | | | |
| 13 | H-09 | Staff queue takes 9 s with 500 requests (NFR-01 requires 2 s) | Major | P2 | 4 | *deferred* |
| 14 | H-03 | Monthly report returns 500 when a month has no requests | Major | P3 | 3 | *deferred* |
| 15 | H-15 | Bulk import fails above 1,000 rows | Major | P4 | 5 | *deferred* |

Deferred: 4 + 3 + 5 = **12 h** (at least 11.75 h was required). 15.75 + 12 = 27.75 h, which matches the total of the estimates.

## Severity and priority reasoning (fixed items)

- **H-01**: Critical because it exposes another student's personal data. P1 because it is a data-privacy breach under RA 10173 and blocks the showcase.
- **H-04**: Critical because plain-text passwords in a log are exposed credentials, and students often reuse passwords elsewhere. P1 because it is a one-hour fix.
- **H-11**: Critical because it discloses internal paths and the database user to anyone. P1 because a single DB hiccup during the showcase would display it on the projector.
- **H-05**: Major rather than Critical because it needs a victim to be logged in and lured to another site. Still P1 because it lets an outsider file requests in a student's name.
- **H-10**: Major because keyboard users cannot see where they are, so the system is effectively unusable for them. P1 because it is the cheapest fix on the list (0.5 h).
- **H-02**: Trivial because it is cosmetic. P1 because it is on the first screen every panelist sees. This is the low-severity, high-priority example.
- **H-07**: Major because it creates duplicate records the office then has to process. P1 because pressing F5 during a demo is likely.
- **H-12**: Minor because the only harm is being logged out, and logging in again is the workaround. P2 because it shares the CSRF fix pattern from H-05, so doing it next is cheap.
- **H-06**: Major because colour-blind users cannot tell a request's status. P2 because adding text to the pills is a small change.
- **H-14**: Major because staff read wrong submission times and may process requests in the wrong order. P2 because it misleads the people who use the queue every day.
- **H-13**: Minor because rotating the phone or using a laptop works. P3, but it fits in the window and phones are likely at the showcase.
- **H-08**: Minor because the data in the database is correct and opening the CSV with UTF-8 import works. P3; fixed last because Filipino names with ñ are common and the fix fits the remaining hours.

## Deferrals

- **H-09 (queue performance, 4 h), deferred.** At showcase volume (well under 500 requests) the queue loads in time, and the fix needs pagination and indexing work that does not fit in the remaining 0.25 h. *Known issues:* "The staff queue exceeds the 2-second target (NFR-01) above roughly 500 requests; pagination is planned for the next sprint."
- **H-03 (empty-month report crash, 3 h), deferred.** Only the office head uses it, only at month end, and the showcase is not at month end, so nobody hits it before the next sprint. *Known issues:* "The monthly report returns an error for a month with no requests; select a month that has at least one request."
- **H-15 (bulk import over 1,000 rows, 5 h), deferred.** The feature is planned for next semester, is hidden at the showcase, and has the largest estimate on the list. *Known issues:* "Bulk import of student accounts supports files up to 1,000 rows; split larger files."
