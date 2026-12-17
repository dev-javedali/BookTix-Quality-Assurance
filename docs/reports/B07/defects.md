# B07 Defects and Blockers

## Accepted limitation (not an open DEV defect)

### B07-DEF-001 - No verifiable application health endpoint

- **Severity:** Medium; initially blocked B07-SM-07.
- **Owner:** Project owner / QA disposition.
- **Status:** Accepted as N/A for B07; no open DEV defect.
- **Lifecycle:** Open -> In Progress -> Ready for Retest -> Closed / Reopened.
- **Test:** B07-SM-07.
- **Tested DEV SHA:** `87fc866f6847d616be6fee404d96cef6b2275850`.
- **Expected:** The initial B07 execution looked for a verifiable health response; the approved STP does not require a dedicated endpoint.
- **Actual:** Unauthenticated `GET /` and `GET /actuator/health` each returned HTTP 401. The source has no Actuator dependency or application controller/health route, so a healthy endpoint response could not be verified.
- **Reproduction:** Start the packaged JAR against a fresh migrated isolated PostgreSQL database on port 18080; request `/actuator/health`; inspect backend dependencies and routes at the tested SHA.
- **Evidence:** [application-health-results.md](./application-health-results.md).
- **Disposition:** The absence of a dedicated endpoint is accepted as N/A under the approved B07 scope. No DEV code change or retest is required unless scope or acceptance criteria change.

## Resolved process blocker (not an application defect)

### B07-BLK-001 - No approved database reset procedure (resolved for B07)

- **Severity:** Medium; initially blocked B07-SM-12.
- **Owner:** QA/DevOps.
- **Status:** Closed for B07 after successful follow-up verification.
- **Tested DEV SHA:** `87fc866f6847d616be6fee404d96cef6b2275850`.
- **Expected:** A documented safe procedure verifies an isolated target database, resets only that target, reapplies Flyway, and recreates required seed data.
- **Actual:** The initial attempt did not run. In the follow-up, QA verified `booktix_b07_reset_qa`, stopped the application, dropped/recreated only that disposable database, confirmed `SELECT 1`, reapplied Flyway V1, verified 39 application tables, recreated a synthetic QA seed fixture, and confirmed application database sessions after restart.
- **Evidence:** [database-reset-results.md](./database-reset-results.md).
- **Closure scope:** This closes the B07 check for the tested disposable database only. Never apply the procedure to `booktix_db`, production, or a developer database.

## Other scope notes

- No application-owned seed mechanism exists. The reset follow-up used a manually initialized synthetic QA fixture; no product seed workflow is claimed.
- API connectivity is N/A under the approved scope because the tested frontend and backend expose no API integration.
- No other application defect was confirmed by the executed B07 checks.
