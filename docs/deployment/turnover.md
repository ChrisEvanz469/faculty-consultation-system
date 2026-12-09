# TURNOVER NOTE — Faculty Consultation Booking System
**Written:** December 9, 2026  

## 1. Accounts
* **GitHub Repository (`ChrisEvanz469/faculty-consultation-system`):** Managed by Group 8 repository owner (`ChrisEvanz469`). To transfer ownership or grant access, go to **Repository Settings → Collaborators** (or **Transfer ownership** at the bottom of General Settings) and enter the incoming maintainer's GitHub username.
* **Hosting (Render — `faculty-consultation-system-cobk`):** Hosted under Group 8's Render account. To hand over, invite the incoming team's email under **Workspace Settings → Members** or connect a fork of the repository to a new Render Web Service using the environment variables listed in `.env.example`.
* **Managed Database (TiDB Cloud Serverless):** Hosted under Group 8's TiDB Cloud organization (`test` database). To transfer, invite the incoming administrator under **Organization Settings → Members** with Project Owner privileges, or export the schema/data and import it into a new TiDB cluster.
* **Domain:** Uses Render's built-in managed subdomain (`[https://faculty-consultation-system-cobk.onrender.com](https://faculty-consultation-system-cobk.onrender.com)`); no external registrar account is required.

## 2. Secrets
All production secrets are stored exclusively inside **Render Dashboard → `faculty-consultation-system-cobk` → Environment** (never committed to Git).

* **`SESSION_SECRET`**: Signs Express session cookies.
  * *How to rotate:* Generate a new 96-character hex string locally using `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`, replace `SESSION_SECRET` in Render's Environment tab, and click **Save Changes** (Render automatically restarts the service and invalidates old sessions).
* **`DB_PASSWORD`**: Authenticates the MySQL connection pool to TiDB Cloud.
  * *How to rotate:* Open **TiDB Cloud Console → Cluster → Security → Reset Password**, generate a new strong password, update `DB_PASSWORD` in Render's Environment tab, and save to trigger a redeploy.
* **`GOOGLE_CLIENT_SECRET`** *(if Google OAuth is enabled)*: Authenticates CSPC Google Sign-In.
  * *How to rotate:* Open **Google Cloud Console → APIs & Services → Credentials**, reset the OAuth 2.0 Client Secret, update `GOOGLE_CLIENT_SECRET` in Render's Environment tab, and save.

## 3. When It Fails (First-Response Checklist)
If the live site stops responding or throws errors, check in this exact order:
1. **Render Service Status:** Open the Render Dashboard for `faculty-consultation-system-cobk` and check the top status badge (confirm it is `Live` and not `Suspended`, `Build Failed`, or waking from a 30-second free-tier cold start).
2. **Application Logs:** Click the **Logs** tab in Render to inspect recent Node.js stack traces, missing environment variables, or port binding errors.
3. **Health Endpoint:** Run `curl -i [https://faculty-consultation-system-cobk.onrender.com/health](https://faculty-consultation-system-cobk.onrender.com/health)` — a healthy server returns `HTTP/1.1 200 OK` with `{"status":"ok"}`. If `/health` fails, the Express server crashed on startup.
4. **Database Connection:** If `/health` returns `200` but login or dashboard routes fail with `ECONNREFUSED`, `ETIMEDOUT`, or `ER_NO_SUCH_TABLE`, verify that the TiDB Cloud cluster is active, `DB_SSL=true` is set in Render, and all tables (`users`, `availability_slots`, `consultations`, `sessions`) exist in the target database.

## 4. Backups
* **Backup Command:** Export the full schema and data from TiDB Cloud using `mysqldump`:
  ```bash
  mysqldump -h <DB_HOST> -P 4000 -u <DB_USER> -p --ssl-mode=REQUIRED --set-gtid-purged=OFF test > backup_$(date +%F).sql
  ```
* **Storage Location:** Encrypted SQL dump files are stored offline by the Group 8 Deployment Lead in a private Google Drive archive (never committed to the public GitHub repository).
* **Last Tested Restore:** December 9, 2026 — verified schema creation and table structure restoration against the TiDB Cloud `test` database during deployment setup.

## 5. Known Issues
See the **Known Issues** section in the root [`README.md`](../../README.md#known-issues) for current deferred defects (including Render free-tier cold-start latency after 15 minutes of inactivity).

## 6. Next Steps
1. **Configure Automated Keep-Alive / Upgrade Tier:** Set up an external uptime monitor (such as UptimeRobot) pinging `/health` every 10 minutes—or upgrade to a paid Render instance—to eliminate the 30-second free-tier cold start.
2. **Add Automated Schema Migrations:** Introduce a migration runner (such as `db-migrate` or `knex`) so future column additions (like `archived_at`) apply automatically during deployment without manual SQL execution.
3. **Enable Automated Off-Site Database Backups:** Schedule a weekly GitHub Actions or cron job to run `mysqldump` and upload compressed backups to cloud storage automatically.