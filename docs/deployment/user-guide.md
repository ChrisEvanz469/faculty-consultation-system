# Faculty Consultation Booking System — User Guide

This guide walks you through every task available in the **Faculty Consultation Booking System** (`https://faculty-consultation-system-cobk.onrender.com`), organized by user role and task. All examples use invented test accounts (`Student Smoke Test` and `Prof. Smoke Test`).

---

## 1. Getting Started (All Users)

### Task 1.1: Register and Log In for the First Time
Create your portal account and sign in to access your role-specific workspace.

1. Open `https://faculty-consultation-system-cobk.onrender.com/login` in your web browser.
2. Click **Create an Account** below the **Sign In** button.
3. Enter your invented or assigned details in **Full Name**, **ID Number**, **Department**, **Username**, **Email**, **Password**, and **Confirm Password**, then click **Register**.
4. Return to `/login`, type your **Username** and **Password**, and click **Sign In** (or click **Sign in with CSPC Google** if your institution email is linked).
5. **Expected Result:** You land on your role dashboard (`/dashboard`) displaying your name, role badge, and active consultation metrics.

![Student First-Time Dashboard](screenshots/02-register-dashboard.png)

---

## 2. Student Tasks

### Task 2.1: Browse Faculty Availability and Book a Consultation
Schedule an academic consultation session with an available faculty member.

1. From the top navigation bar, click **Directory** (or click the **Book New Consultation** button on your **Dashboard**).
2. Browse the list of faculty members and click **Book Consultation** next to your chosen instructor (for example, `Prof. Smoke Test`).
3. Select an open **Consultation Date** and **Time Window** from the faculty member's active schedule.
4. Type your **Course Code** (such as `CCIT113`) and enter a clear **Agenda** describing what you need help with.
5. Click **Submit Consultation Request**.
6. **Expected Result:** The system generates a unique reference number (such as `CONS-2026-6815`) and displays your new appointment under **Active Consultation Records** with a **Pending** status.

![Booked Student Consultation Record](screenshots/03-faculty-student-booking.png)

### Task 2.2: Track, Cancel, or Rate a Consultation
Monitor appointment status changes, cancel an upcoming request, or submit feedback after a completed session.

1. Click **Appointments** or **Dashboard** in the top navigation bar to view **Active Consultation Records**.
2. Check the **STATUS** badge (`Pending`, `Confirmed`, `Completed`, or `Cancelled`) and inspect the **DATE & SLOT** column for confirmed meeting room or online link details.
3. If you need to withdraw a pending request, click the **Cancel** icon under the **ACTIONS** column and confirm the prompt.
4. Once a faculty member marks your session as **Completed**, click the **Rate Session** button next to that record, select a star rating (`1`–`5`), write an optional comment, and click **Submit Review**.
5. **Expected Result:** Your consultation status updates immediately in the table, or your feedback is saved to the session record.

---

## 3. Faculty Tasks

### Task 3.1: Configure Weekly Office Hours and Consultation Settings
Publish the weekly days, time windows, student capacity, and meeting location where students can book you.

1. Sign in with your Faculty account and click **Manage Schedule** in the top navigation bar (`/faculty/schedule`).
2. Under **Add New Availability Slot**, choose a **Day of Week**, set the **Start Time** and **End Time**, and enter the **Max Students** capacity.
3. Click **Add Slot** to publish the window under **Active Consultation Windows**.
4. Under **Consultation Location & Settings** on the right, enter your **Office / Cubicle Location** (for example, `CCS Faculty Lounge`), choose your **Primary Consultation Mode**, and optionally paste an **Online Meeting Link**.
5. Click **Save Settings**.
6. **Expected Result:** Your consultation windows appear under **Active Consultation Windows** and become selectable by students in the directory.

![Faculty Office Hours Configuration](screenshots/03-faculty-student-booking2.png)

### Task 3.2: Approve, Decline, or Complete Student Consultation Requests
Review incoming student requests and update their appointment status as sessions progress.

1. Click **Appointments** in the top navigation bar (`/faculty/appointments`) or open your **Dashboard**.
2. Locate a student request marked **Pending** and review their **Course Code**, **Agenda**, and requested **Date & Slot**.
3. Click **Approve** to confirm the booking, or click **Decline** if you are unavailable during that window.
4. After conducting the consultation, click **Mark Completed** on the confirmed appointment row.
5. **Expected Result:** The appointment status updates immediately and notifies the student on their dashboard.

---

## 4. Administrator Tasks

### Task 4.1: Manage User Roles and Archive Inactive Records
Oversee user accounts, assign Faculty or Admin privileges, and maintain clean active ledgers.

1. Sign in with an Administrator account and click **Admin Panel** in the top navigation bar (`/admin`).
2. Under **User Management**, locate a newly registered user account and select their target role (`STUDENT`, `FACULTY`, or `ADMIN`) from the role dropdown, then click **Update Role**.
3. To deactivate an account or clean up old records without losing audit history, click **Archive** next to the user or consultation entry (and click **Unarchive** if you need to restore it later).
4. **Expected Result:** Role permissions update immediately upon the user's next request, and archived records move out of active lists while remaining preserved in the database.

---

## 5. Logging Out Safely

### Task 5.1: End Your Session
Protect your account on shared lab computers by logging out when finished.

1. Click the **Logout** icon on the far right of the top navigation bar.
2. **Expected Result:** Your session cookie is destroyed and you are redirected back to `/login`. Attempting to revisit `/dashboard` redirects straight back to `/login`.

![Logout Route Guard Redirect](screenshots/05-logout-guard.png)

---

## 6. Troubleshooting Guide

| Problem | Likely Cause | How to Fix It |
| :--- | :--- | :--- |
| **Page takes 20–30 seconds to load on first visit** | The Render free-tier web service spun down after 15 minutes of inactivity. | Wait 30 seconds for the container to wake up, then refresh the page. |
| **"Invalid username or password." banner appears** | Typo in your username or password, or `Caps Lock` is enabled. | Re-enter your credentials carefully or click **Create an Account** if you have not registered yet. |
| **No available time slots appear for a faculty member** | The faculty member has not published active consultation windows yet. | Choose another faculty member from **Directory** or check back after the instructor updates **Manage Schedule**. |
| **Redirected to `/login` after clicking a menu link** | Your session expired or you were logged out. | Sign in again on `/login` to resume your session. |
| **Cannot submit a consultation booking** | Required fields (**Date**, **Time Window**, **Course Code**, or **Agenda**) are empty, or the slot reached max capacity. | Fill in every required field or pick a different open time window. |