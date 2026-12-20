# Round 1 Critique / QA-to-Change Table

System: Faculty Consultation System (ChrisEvanz469/faculty-consultation-system)
Branch: main (merged from docs/round2-uat-critique)
Date: December 20, 2026

| Critique / ID | Raised in Round 1 / QA | Issue | What changed | Evidence |

| DEF-010 | Missing ownership check on consultation status updates | [#30](https://github.com/ChrisEvanz469/faculty-consultation-system/issues/30) | Enforced ownership/authorization verification on status update routes | Merged branch fix/DEF-010-status-ownership; npm test green (21/21 passed: tests/routes.test.js 8/8, tests/validation.test.js 13/13) |
| DEF-011 | Missing ownership check on printable attendance slip | [#31](https://github.com/ChrisEvanz469/faculty-consultation-system/issues/31) | Enforced ownership check before rendering printable attendance slips | Merged branch fix/DEF-011-slip-ownership; npm test green (21/21 passed) |
| DEF-013 | Potential data leak on booking page | [#32](https://github.com/ChrisEvanz469/faculty-consultation-system/issues/32) | Restricted exposed data on booking page responses | Merged branch fix/DEF-013-booking-page-leak; npm test green (21/21 passed) |
| DEF-014 | Missing or mismatched database schema columns | [#33](https://github.com/ChrisEvanz469/faculty-consultation-system/issues/33) | Updated and aligned database schema columns | Merged branch fix/DEF-014-schema-columns; npm test green (21/21 passed) |
| DEF-022 | Incorrect timezone handling on booked consultation slots | [#34](https://github.com/ChrisEvanz469/faculty-consultation-system/issues/34) | Fixed timezone handling for booked consultation slots | Merged branch fix/DEF-022-booked-slots-timezone; npm test green (21/21 passed) |