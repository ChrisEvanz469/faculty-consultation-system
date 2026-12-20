Faculty Consultation Booking System

A centralized web-based scheduling platform that optimizes academic consultation management by enabling structured appointment booking, real-time availability tracking, and consultation verification for Students, Faculty, and Administrators.

Live URL: https://github.com/ChrisEvanz469/faculty-consultation-system

Project Contributors (Group 8)

- Cris Ivan M. Nual: System Architecture, Database Schema, Authentication, Session Management, Deployment
- Jasmine T. Baldoza: Faculty Directory, Client-side Search, Instructor Booking Profiles
- April D. Peñones: Consultation Records Ledger, Printable Attendance Slips, Slot Conflict Safeguards
- Kyle Daniel F. Martirez: Analytics Dashboard, Schedule Matrix View, In-App Notifications, Office Hours Management

Technology Stack

- Runtime Environment: Node.js (`>=20.0.0`)
- Web Framework: Express.js (`express-session` + `express-mysql-session`)
- Database: MySQL 8.x / TiDB Cloud Serverless with connection pooling (`mysql2` over TLS)
- Template Engine: EJS (Embedded JavaScript)
- User Interface: Bootstrap 5.3, Bootstrap Icons, and Custom CSS
- Authentication & Security: `bcryptjs` password hashing, Passport.js (Local & Google OAuth 2.0), and MySQL-backed HTTP-only session cookies
- Hosting & Version Control: Render (Web Service), TiDB Cloud (Managed MySQL), Git & GitHub

System Features

Student Portal
- Account Registration: Student self-registration with institutional ID validation (`/register`).
- Faculty Directory: Real-time search by instructor name, department, or office room.
- Consultation Booking: Structured appointment requests with slot conflict prevention and unique reference codes (`CONS-YYYY-XXXX`).
- Records Ledger & Slips: Centralized appointment tracker with printable verification slips, cancellation controls, and post-session ratings.

Faculty Portal
- Office Hours Configuration: Interface to add or remove weekly availability windows, student capacities, office locations, and online meeting links (`/faculty/schedule`).
- Appointment Management: Dashboard KPI counters and controls to approve, decline, complete, or archive student requests (`/faculty/appointments`).

Administrator & Global Features
- Admin Governance: User role management (`STUDENT`, `FACULTY`, `ADMIN`) and soft-archive controls (`/admin`).
- In-App Notification Center: Alert bell notifying users of bookings, status updates, and cancellations.
- Health Monitoring: Public `GET /health` endpoint returning `{"status":"ok"}` for uptime verification.

Setup from a Clean Clone

Follow these steps in order to run the application locally on a fresh machine:

1. Clone the repository and enter the project directory:
   ```bash
   git clone [https://github.com/ChrisEvanz469/faculty-consultation-system.git](https://github.com/ChrisEvanz469/faculty-consultation-system.git)
   cd faculty-consultation-system
   ```

## Known Issues

- Local Google OAuth setup: Running Google Sign-In locally requires creating your own Google Cloud OAuth 2.0 credentials and adding `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to a local, untracked `.env` file.
- No automated email notifications: Consultation updates and reminders are currently delivered through the in-app notification center only; external email alerts are out of scope for this version.
- Free-tier cold starts: The deployed Render instance may take a few seconds to wake up after periods of inactivity.