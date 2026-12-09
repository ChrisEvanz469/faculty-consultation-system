# Live Deployment Smoke Test
**Live URL:** https://faculty-consultation-system-cobk.onrender.com  
**Date Tested:** December 9, 2026  

## 1. Terminal HTTP Checks

### Health Endpoint (`GET /health`)
```text
HTTP/1.1 200 OK
Date: Wed, 09 Dec 2026 10:43:59 GMT
Content-Type: application/json; charset=utf-8
Transfer-Encoding: chunked
Connection: keep-alive
cf-cache-status: DYNAMIC
etag: W/"f-VaSQ4oDUiZb1ZNAEkkN+sX+qJ5g"
rndr-id: a28e975e-17b5-491b
Server: cloudflare
vary: Accept-Encoding
x-powered-by: Express
x-render-origin-server: Render
CF-RAY: a673695c9f4c0414-MNL
alt-svc: h3=":443"; ma=86400

{"status":"ok"}
```

### Protected Route Guard (`GET /dashboard` unauthenticated)
```text
HTTP/1.1 302 Found
Date: Wed, 09 Dec 2026 10:51:49 GMT
Content-Type: text/plain; charset=utf-8
Transfer-Encoding: chunked
Connection: keep-alive
location: /login
rndr-id: 872ccd54-80e1-4fd4
Server: cloudflare
vary: Accept
vary: Accept-Encoding
x-powered-by: Express
x-render-origin-server: Render
cf-cache-status: DYNAMIC
CF-RAY: a67374ebfef31554-MNL
alt-svc: h3=":443"; ma=86400

Found. Redirecting to /login
```

---

## 2. Browser Smoke Tests

### Check 1: Health Check & HTTPS Login Page
* **Expected:** `/health` returns `{"status":"ok"}` and `/login` loads cleanly over HTTPS.
* **Evidence:**
![Terminal Health Check](screenshots/01-health-login2.png)
![HTTPS Login Page](screenshots/01-health-login.png)

### Check 2: Account Registration & Login
* **Expected:** New student account (`Student Smoke Test`) registers and lands on `/dashboard`.
* **Evidence:**
![Registered Student Dashboard](screenshots/02-register-dashboard.png)

### Check 3: Core Workflow & Database Persistence (TiDB Cloud)
* **Expected:** Faculty (`Prof. Smoke Test`) configures availability windows and Student books a consultation (`CONS-2026-6815`) that persists across reloads.
* **Evidence:**
![Faculty Schedule Configuration](screenshots/03-faculty-student-booking2.png)
![Student Persisted Consultation Record](screenshots/03-faculty-student-booking.jpg)

### Check 4: Error Handling
* **Expected:** Invalid login credentials display a clean validation banner (`Invalid username or password.`) without a stack trace.
* **Evidence:**
![Login Error Validation](screenshots/04-login-error.png)

### Check 5: Logout & Route Guard
* **Expected:** Navigating directly to `/dashboard` after logging out redirects to `/login`.
* **Evidence:**
![Route Guard Redirect](screenshots/05-logout-guard.png)