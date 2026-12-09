# Mutation Check — Faculty Consultation System

| ID | File & Location | Deliberate Break | Failing Test(s) Caught | Result |
|---|---|---|---|---|
| **M1** | `lib/validation.js:11` | Changed minimum length check from `topic.length < 5` to `topic.length < 3` | `validateConsultation > topic_agenda of 4 characters (below minimum)` and `POST /consultations/book > rejects an invalid topic_agenda with 422` | Caught (2 failed) |
| **M2** | `controllers/consultationController.js` (`showPrintSlip`) | Inverted ownership check (`consultation.student_id !== user.id` → `===`) | `ownership and roles > student2 cannot read student1 consultation slip CONS-TEST-0007` | Caught (2 failed) |
| **M3** | `routes/adminRoutes.js:6` | Bypassed `requireRole('admin')` with `(req, res, next) => next()` | `ownership and roles > a student is refused the /admin/dashboard page with 403` | Caught (1 failed) |
