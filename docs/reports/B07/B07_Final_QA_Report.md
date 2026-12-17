# B07 Final QA Report

## 1. Executive summary

B07 independently built and exercised the exact B06-integrated DEV main revision. Backend tests passed (17 passed, 0 failures, 0 errors, 0 skipped); frontend lint and production build passed; PostgreSQL 17 and Flyway V1 were verified. The health endpoint and API connectivity are N/A under the approved scope. A follow-up reset test passed against a dedicated disposable database, including Flyway reinitialization, synthetic QA seed initialization, and application reconnection.

**Overall outcome: PASS for B07 smoke acceptance.** All mandatory checks passed or were accepted as N/A under the approved scope. This is not a claim of broader release readiness.

## 2. Task and branch information

- Task: B07 - Initial Application Build and QA Smoke Verification.
- QA repository: `dev-javedali/BookTix-Quality-Assurance`.
- QA branch: `qa/smoke-setup`.
- Target/base: `main`.
- QA base SHA: `1254dec92ab44aa9d5a64499b81cdf6bc7799ce0`.
- Current QA branch SHA: `1254dec92ab44aa9d5a64499b81cdf6bc7799ce0` (no commit created).
- Evidence directory: `docs/reports/B07/`.
- The QA repository had no prior B07 branch or B07 PR. Existing QA PR #1 is on a different branch.

## 3. Tested DEV build

- Repository: `dev-javedali/BookTix-Application`.
- Tested branch: `main`.
- Exact SHA: `87fc866f6847d616be6fee404d96cef6b2275850`.
- Commit: `docs(project): record B06 database foundation completion`.
- B06 integration: DEV PR #3 is merged; the live main SHA was verified before testing.
- Build date: 2026-12-17.
- Exact source was built from a separate temporary clone; the DEV application worktree was not used for builds or edits.

## 4. Environment

Windows 11 Pro x64; Temurin Java 21.0.13.1; Maven Wrapper 3.10.2; Node.js 24.20.0; npm 12.0.2; Docker 29.10.2; Docker Compose 5.8.1; PostgreSQL 17.12 (`postgres:17-alpine`); Spring Boot 4.2.0; Vite 8.4.4.

## 5. Build and test results

- Backend `.\mvnw.cmd -B clean verify`: **PASS**, BUILD SUCCESS, 17 tests / 0 failures / 0 errors / 0 skipped.
- Repeated backend `.\mvnw.cmd -B test`: **PASS**, 17 tests / 0 failures / 0 errors / 0 skipped.
- Frontend `npm ci`: **PASS**.
- Frontend `npm run lint`: **PASS**.
- Frontend `npm run build`: **PASS**; TypeScript check and Vite production build completed.
- Maven reported non-blocking HTTP 401 metadata warnings from optional repositories and test runtime agent warnings. No failures resulted.

Details: [backend-test-results.md](./backend-test-results.md), [frontend-test-results.md](./frontend-test-results.md), and [build-verification.md](./build-verification.md).

## 6. Database and Flyway verification

The pre-existing project PostgreSQL service was not used or modified: it occupied port 5432 and used a persistent project volume. B07 used a separate ephemeral PostgreSQL 17.12 container on port 55432; the image-created anonymous volume was scoped to the container and removed with it.

Both `booktix_b06_test` and `booktix_b07_qa` were confirmed as isolated databases. V1 validated and applied successfully; each database recorded one successful V1 migration and contained 39 application tables, 66 foreign keys, and 162 constraints. The backend connected to the migrated application database on startup and after restart.

Details: [database-smoke-results.md](./database-smoke-results.md).

The follow-up reset used only `booktix_b07_reset_qa` in its dedicated disposable container. The target identity was confirmed before dropping and recreating that database. PostgreSQL `SELECT 1` passed; application startup reapplied Flyway V1, restored 39 application tables, and established database sessions. The previous synthetic QA seed row was cleared and a new fixture was inserted and read back. The container and its temporary storage were removed afterward.

## 7. Application health, frontend/API

- Backend startup and database reconnect: **PASS**.
- Health endpoint: **N/A**. No Actuator dependency or application health/controller route exists, and a dedicated health endpoint is not required by the approved STP. The recorded HTTP probes do not establish an endpoint response.
- Frontend availability: **PASS**, production preview returned HTTP 200 with an HTML entry page.
- API connectivity: **N/A**; no API route or frontend API client exists in the approved B07 scope.

Details: [application-health-results.md](./application-health-results.md).

## 8. Seed isolation and reset

- Test-data isolation: **PASS**, repeated tests left zero rows in all 39 application tables in both isolated databases.
- Seed workflow: no application-owned seed runner, script, or revision exists. A synthetic QA fixture was manually initialized and verified after Flyway; this does not claim an application seed feature.
- Database reset: **PASS** on the dedicated disposable database. See the follow-up procedure and results in [database-reset-results.md](./database-reset-results.md).

Details: [seed-isolation-results.md](./seed-isolation-results.md) and [database-reset-results.md](./database-reset-results.md).

## 9. Smoke execution summary

## **B07 — Smoke Testing Results**

| Test ID | Test Description | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| B07-SM-01 | Backend Build | Backend builds successfully | Maven build completed successfully | PASS |
| B07-SM-02 | Backend Startup | Backend starts successfully | Application started successfully | PASS |
| B07-SM-03 | PostgreSQL Startup | Database starts | PostgreSQL started successfully | PASS |
| B07-SM-04 | Database Connectivity | Application connects to database | Database connection successful | PASS |
| B07-SM-05 | Flyway Migration | V1 migration executes | Flyway V1 migration completed successfully | PASS |
| B07-SM-06 | Schema Verification | Required database schema exists | Database schema initialization verified | PASS |
| B07-SM-07 | Health Endpoint | Health endpoint responds | Dedicated health endpoint not implemented; not required by STP | N/A |
| B07-SM-08 | Frontend Build | Production build succeeds | Frontend production build completed successfully | PASS |
| B07-SM-09 | Frontend Availability | Frontend loads | Frontend HTTP availability verified | PASS |
| B07-SM-10 | API Connectivity | Frontend communicates with backend | No backend API route or frontend API client is in the approved B07 scope | N/A |
| B07-SM-11 | Seed Data Isolation | Test data remains isolated | Database isolation verified | PASS |
| B07-SM-12 | Database Reset | Database resets and initializes again | Dedicated `booktix_b07_reset_qa` recreated; `SELECT 1` passed; Flyway V1 reapplied; 39 tables restored; QA seed fixture recreated; application reconnected | PASS |
| B07-SM-13 | Restart Verification | Application reconnects after restart | Backend restart and reconnection verified | PASS |

The initial reset attempt was blocked; the separate follow-up attempt verified reset and reinitialization. See [smoke-test-execution.md](./smoke-test-execution.md) and [database-reset-results.md](./database-reset-results.md) for the recorded evidence.

**Summary:** 11 PASS, 2 N/A, 0 BLOCKED, 0 FAIL. The per-test execution record and evidence references remain in [smoke-test-execution.md](./smoke-test-execution.md).

## 10. Defects and blockers

- `B07-DEF-001` - No verifiable health endpoint; accepted as N/A for B07 under the approved STP scope, not an open DEV defect.
- `B07-BLK-001` - Database reset process blocker; resolved for B07 by the successful dedicated-database reset follow-up.
- No other application defect was confirmed by the executed checks.

Original execution-time observations remain recorded in [defects.md](./defects.md); current dispositions and closure status are updated there and below.

## 11. Evidence and traceability

All B07 reports are under `docs/reports/B07/`. The scope, procedure, criteria, and limitations are in [B07_Initial_Application_Build_and_QA_Smoke_Verification.md](../../test-plan/B07_Initial_Application_Build_and_QA_Smoke_Verification.md). Approved baseline documents were reviewed but not changed or copied into this branch.

## 12. Final decision and recommendation

**PASS for B07 smoke acceptance.** The mandatory smoke checks passed; B07-SM-07 and B07-SM-10 are N/A under the approved scope. The reset follow-up is recorded as a separate attempt, preserving the initial blocked result. This outcome does not establish formal readiness for M01 or broader release readiness.

B07 does not assess release readiness and does not implement M01 identity features.

## 13. Git handoff

- No commit made.
- No push performed.
- No pull request created.
- No DEV application files or approved SRS/SDD/STP baselines were modified.
- The owner should review the staged B07 QA files before committing.

## 14. Formal acceptance review against approved STP v1.3

The complete approved [BookTix STP v1.3](../../test-plan/BookTix_STP_v1.3_Approved.docx) was reviewed. Relevant provisions are:

- **§2.3, Environment and Configuration:** readiness includes confirming service health, home page, and seat map response; it also calls for a disposable PostgreSQL database, Flyway migrations, a clean snapshot, and initial row counts. It does not prescribe an HTTP health route or require Spring Actuator.
- **§2.4, Repeatable Test Data:** independent cases use reset data and synthetic identities. This is test-data control; it does not specify a particular database reset utility.
- **§7.3, Backup and Restore Drill:** the monthly recovery drill uses a documented procedure on an isolated target. This is a backup/restore exercise, not the same operation as B07's database reset check.
- **§8.2, Entry, Suspension and Resumption:** entry requires a named build, reachable dependencies and passing migrations; resumption restores clean data. This supports safe test readiness, not a requirement for a new application endpoint.
- **§9.1, Exit Criteria:** the broad release gate covers all in-scope cases, P0 and AT checks, performance/recovery thresholds, and S1/S2 findings. It is not the acceptance gate for this initial B07 smoke milestone.

### B07-DEF-001 - Health endpoint

- **B07 acceptance:** the B07 smoke scope includes a health check, and its own execution instructions allow an absent endpoint to be recorded as Not applicable or Blocked. The project owner has accepted the absent dedicated endpoint as N/A because the approved STP does not require one.
- **STP status:** service-health readiness is in scope (§2.3), but a specific HTTP health endpoint is not specified. The application did start and connect to PostgreSQL; the recorded HTTP probes did not establish a healthy endpoint response.
- **Classification:** **accepted limitation; not an open DEV defect and no DEV code change is required by the approved STP.** B07-SM-07 is N/A because a dedicated health endpoint is not required. Do not reclassify the recorded probe as a pass.

### B07-BLK-001 - Database reset procedure

- **B07 acceptance:** reset verification is explicitly listed as a B07 smoke check and acceptance condition. The B07 instructions also explicitly prohibit improvising a destructive reset if no safe procedure is documented.
- **STP status:** repeatable test data and clean-state restoration are required for independent cases (§2.4 and §8.2); a documented procedure is explicitly required for the separate backup/restore drill (§7.3). The STP does not require a DEV application reset feature or prescribe a reset command.
- **Classification:** **mandatory B07 check, passed for the dedicated disposable database; not a DEV application defect.** The follow-up reset and reinitialization were verified; see [database-reset-results.md](./database-reset-results.md).

### Acceptance recommendation

The overall recommendation is **PASS for B07 smoke acceptance**: 11 checks passed and two are N/A under the approved scope. No checks are blocked or failed. The health finding does not justify a DEV defect or a new product requirement.

### Remaining actions for B07 closure

1. Retain the reset follow-up evidence as a separate attempt; do not apply the procedure to `booktix_db` or any shared database.
2. No B07 acceptance blocker remains. The application still has no product seed initializer, health endpoint, or API integration; these were not required by the approved B07 scope.
