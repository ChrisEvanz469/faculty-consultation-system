# Deployment Record

```text
DEPLOYMENT  1
Date        December 9, 2026, 6:50 PM PHT     By   Group 8
Commit      e21ffa2 (main)
Target      Render / faculty-consultation-system-cobk
Changes     Configure MySQL-backed session store, SSL database pool, portal UI color theme, and database schema updates
Schema      Applied database/schema.sql + added archived_at column to consultations, users, and availability_slots
Smoke       /health 200 · login OK · main task OK · privileged action OK · logout redirect OK
Rollback    Open Render Dashboard → faculty-consultation-system-cobk → Events tab → select previous healthy deploy → click "Rollback to this deploy"
```

## Hosting Checklist Verification

| Check | Status | Notes |
| :--- | :--- | :--- |
| **Free use lasts until Week 18** | Verified | Render Free Web Service tier and TiDB Cloud Serverless tier remain active without expiration through the final defense. |
| **Managed MySQL reachable by host** | Verified | TiDB Cloud Serverless MySQL-compatible cluster connected over TLS (`DB_SSL=true`, port `4000`). |
| **Sign-up without credit card** | Verified | Both Render and TiDB Cloud provisioned on free tiers without requiring a credit card. |
| **Sleeps when idle?** | Yes (Handled) | Render free instances spin down after 15 minutes of inactivity (~30s cold start); `/health` endpoint pinged prior to live defense. |
| **Readable logs** | Verified | Real-time stdout/stderr logs accessible under the Render service **Logs** tab. |
| **Automatic HTTPS** | Verified | TLS certificate automatically provisioned at `[https://faculty-consultation-system-cobk.onrender.com](https://faculty-consultation-system-cobk.onrender.com)`, supporting `secure: true` session cookies. |