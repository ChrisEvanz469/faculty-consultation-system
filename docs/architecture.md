# System Architecture

## Request Flow Diagram

```text
+-------------------------------------------------------------------+
|                        Client Web Browser                         |
|            (HTML5, Bootstrap 5, Custom CSS, EJS Views)            |
+---------------------------------+---------------------------------+
                                  |
                                  | HTTP / HTTPS Requests
                                  v
+-------------------------------------------------------------------+
|                   Express.js Application (app.js)                 |
|  Session Store (express-mysql-session) · Passport Auth · Guards   |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                        Routes (routes/*.js)                       |
|    authRoutes · consultationRoutes · facultyRoutes · adminRoutes  |
+-----------------+---------------------------------+---------------+
                  |                                 |
                  | Invokes Controller / Model      | Renders HTML
                  v                                 v
+---------------------------------+ +-------------------------------+
|  Controllers & Models           | |  Views (views/**/*.ejs)       |
|  (controllers/*.js, models/*.js)| |  Login, Dashboard, Schedules, |
|  Business Logic & SQL Queries   | |  Consultations, Admin Panel   |
+-----------------+---------------+ +-------------------------------+
                  |
                  | Parameterized SQL over TLS (mysql2)
                  v
+-------------------------------------------------------------------+
|              Managed MySQL Database (TiDB Cloud)                  |
|      users · availability_slots · consultations · sessions        |
+-------------------------------------------------------------------+
```

## Folder Structure & Responsibilities

* **`config/`**: Stores external service and runtime configuration files, including the MySQL/TiDB connection pool (`db.js` with TLS support) and Passport authentication strategies (`passport.js`).
* **`routes/`**: Maps incoming HTTP endpoints (`GET`, `POST`) to middleware guards and controller handlers, separated by domain (`authRoutes.js`, `consultationRoutes.js`, `facultyRoutes.js`, and `adminRoutes.js`).
* **`controllers/`**: Contains request-handling logic that validates user input, coordinates model calls, sets flash/error messages, and chooses whether to redirect or render a view.
* **`models/`**: Encapsulates all parameterized SQL queries and database interactions for each entity (`User.js`, `Faculty.js`, `Consultation.js`, `Notification.js`, and `Review.js`), keeping raw SQL out of routes and templates.
* **`middleware/`**: Holds reusable Express middleware functions such as authentication checks (`ensureAuthenticated`) and role-based access guards (`Student`, `Faculty`, `Admin`).
* **`views/`**: Houses server-rendered EJS templates and shared layout partials (`partials/`, `auth/`, `dashboard/`, `consultations/`, `faculty/`, and `admin/`) that generate the HTML sent to the browser.
* **`public/`**: Serves static front-end assets directly to the client, including custom stylesheets (`public/css/custom.css`) and client-side scripts.
* **`database/`**: Contains the relational schema definition (`schema.sql`) and development seed script (`seed.js`) used to initialize and populate the MySQL database.
* **`docs/`**: Stores project documentation, including architecture notes (`architecture.md`), database schema documentation (`schema.md`), and deployment verification artifacts (`docs/deployment/`).