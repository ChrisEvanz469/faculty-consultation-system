# Database Schema Documentation

**Database Engine:** MySQL 8.0 / TiDB Cloud Serverless (`test` database)  
**Schema Source:** `database/schema.sql`  

| Table.column | Type | Purpose | Required | Retention |
| :--- | :--- | :--- | :--- | :--- |
| `users.id` | `INT AUTO_INCREMENT` | Primary key identifying each user account | Yes | Until account deletion |
| `users.google_id` | `VARCHAR(255)` | OAuth identifier for CSPC Google Sign-In accounts | No | Until account deletion |
| `users.id_number` | `VARCHAR(50)` | Student or faculty institutional ID number | No | Until account deletion |
| `users.username` | `VARCHAR(100)` | Unique login username | Yes | Until account deletion |
| `users.email` | `VARCHAR(120)` | Account email address and portal identity | Yes | Until account deletion |
| `users.password_hash` | `VARCHAR(255)` | Bcrypt-hashed user password | No | Until password change or deletion |
| `users.role` | `ENUM('STUDENT','FACULTY','ADMIN')` | Role-based access control level | Yes | Until account deletion |
| `users.full_name` | `VARCHAR(150)` | Display name shown on dashboards and booking slips | Yes | Until account deletion |
| `users.department` | `VARCHAR(100)` | Academic college or department affiliation | No | Until account deletion |
| `users.archived_at` | `TIMESTAMP` | Soft-delete timestamp for deactivated accounts | No | Retained until permanent purge |
| `users.created_at` | `TIMESTAMP` | Timestamp when the account was registered | Yes | Until account deletion |
| `availability_slots.id` | `INT AUTO_INCREMENT` | Primary key for a faculty consultation window | Yes | Until slot deletion |
| `availability_slots.faculty_id` | `INT` | Foreign key referencing `users.id` (Faculty) | Yes | Cascades on user deletion |
| `availability_slots.day_of_week` | `VARCHAR(20)` | Recurring weekday of consultation availability | Yes | Until slot deletion |
| `availability_slots.start_time` | `TIME` | Start time of the consultation window | Yes | Until slot deletion |
| `availability_slots.end_time` | `TIME` | End time of the consultation window | Yes | Until slot deletion |
| `availability_slots.max_students` | `INT` | Maximum student bookings allowed per slot | Yes | Until slot deletion |
| `availability_slots.location` | `VARCHAR(150)` | Office cubicle or online meeting link | No | Until slot deletion |
| `availability_slots.archived_at` | `TIMESTAMP` | Soft-delete timestamp for retired schedule slots | No | Retained until permanent purge |
| `consultations.id` | `INT AUTO_INCREMENT` | Primary key for a consultation booking record | Yes | Retained for academic audit |
| `consultations.reference_no` | `VARCHAR(50)` | Human-readable booking reference code (e.g., `CONS-2026-6815`) | Yes | Retained for academic audit |
| `consultations.student_id` | `INT` | Foreign key referencing `users.id` (Student) | Yes | Retained for academic audit |
| `consultations.faculty_id` | `INT` | Foreign key referencing `users.id` (Faculty) | Yes | Retained for academic audit |
| `consultations.consultation_date` | `DATE` | Scheduled date of the consultation session | Yes | Retained for academic audit |
| `consultations.time_slot` | `VARCHAR(50)` | Selected time window string for the session | Yes | Retained for academic audit |
| `consultations.course_code` | `VARCHAR(50)` | Course code associated with the consultation | Yes | Retained for academic audit |
| `consultations.agenda` | `TEXT` | Topic or purpose submitted by the student | Yes | Retained for academic audit |
| `consultations.status` | `ENUM('Pending','Confirmed','Completed','Cancelled')` | Current lifecycle status of the appointment | Yes | Retained for academic audit |
| `consultations.archived_at` | `TIMESTAMP` | Soft-delete timestamp for archived ledger records | No | Retained for academic audit |
| `consultations.created_at` | `TIMESTAMP` | Timestamp when the consultation was booked | Yes | Retained for academic audit |
| `reviews.id` | `INT AUTO_INCREMENT` | Primary key for post-consultation feedback | Yes | Retained for academic audit |
| `reviews.consultation_id` | `INT` | Foreign key referencing `consultations.id` | Yes | Cascades on record deletion |
| `reviews.rating` | `INT` | Numeric session rating (`1`–`5`) | Yes | Retained for academic audit |
| `reviews.comment` | `TEXT` | Written feedback from the student | No | Retained for academic audit |
| `notifications.id` | `INT AUTO_INCREMENT` | Primary key for in-app user alerts | Yes | Until cleared by user |
| `notifications.user_id` | `INT` | Foreign key referencing `users.id` (Recipient) | Yes | Cascades on user deletion |
| `notifications.message` | `VARCHAR(255)` | Alert text for booking updates | Yes | Until cleared by user |
| `notifications.is_read` | `BOOLEAN` | Read/unread status flag | Yes | Until cleared by user |
| `sessions.session_id` | `VARCHAR(128)` | Primary key storing Express session ID (`sid`) | Yes | Until session expiration |
| `sessions.expires` | `INT UNSIGNED` | Unix timestamp when the session expires | Yes | Purged automatically on expiry |
| `sessions.data` | `MEDIUMTEXT` | Serialized Passport user session payload | No | Purged automatically on expiry |