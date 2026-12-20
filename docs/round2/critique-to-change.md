Round 1 Critique / QA-to-Change Table

System: Faculty Consultation System (`ChrisEvanz469/faculty-consultation-system`)  
Branch: `docs/round2-uat-critique`  
Date: December 20, 2026

| ID | Raised in QA / Inspection | Issue | What changed | Evidence |
| --- | --- | --- | --- | --- |
| DEF-010 | Missing ownership check on consultation status updates | `#30` | Enforced ownership/authorization verification on status update routes | Branch `fix/DEF-010-status-ownership`; `npm test` |
| DEF-011 | Missing ownership check on printable attendance slip | `#31` | Enforced ownership check before rendering printable attendance slips | Branch `fix/DEF-011-slip-ownership`; `npm test` |
| DEF-013 | Potential data leak on booking page | `#32` | Restricted exposed data on booking page responses | Branch `fix/DEF-013-booking-page-leak`; `npm test` |
| DEF-014 | Missing or mismatched database schema columns | `#33` | Updated and aligned database schema columns | Branch `fix/DEF-014-schema-columns` |
| DEF-022 | Incorrect timezone handling on booked consultation slots | `#34` | Fixed timezone handling for booked consultation slots | Branch `fix/DEF-022-booked-slots-timezone` |