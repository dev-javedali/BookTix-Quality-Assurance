# B07 - Initial Application Build and QA Smoke Verification

## Objective

Independently build the B06-integrated BookTix revision and verify its backend, frontend, PostgreSQL, Flyway migration, database connectivity, startup, HTTP availability, test-data isolation, reset readiness, and restart behavior. This is a build and smoke-verification scope; it does not add or test M01 identity features.

## Baselines reviewed

- Approved BookTix STP v1.3 on QA `main`.
- BookTix SRS v1.3 and approved SDD v1.0 in the tested DEV revision.
- BookTix RTM v1.0 and API test workbook from QA branch `qa/api-testing`.
- Black Box Testing workbook from QA branch `qa/black-box-testing`.
- White Box Testing workbook and CFG artifact from QA branch `qa/white-box-testing`.
- B06 Database Schema v1.0 and ERD v1.0 from the tested DEV revision.

The RTM and testing workbooks are on their existing QA feature branches and are not present on the QA `main` base. They were reviewed read-only and were not copied or rewritten. Approved requirements and design documents were not modified.

## Scope and build identification

- QA repository: `dev-javedali/BookTix-Quality-Assurance`
- QA branch: `qa/smoke-setup`, based on `main` at `1254dec92ab44aa9d5a64499b81cdf6bc7799ce0`
- DEV repository: `dev-javedali/BookTix-Application`
- Tested DEV main SHA: `87fc866f6847d616be6fee404d96cef6b2275850`
- Tested DEV commit: `docs(project): record B06 database foundation completion`
- Test date: 2026-12-17 (UTC+05:00)
- Environment: Windows 11 Pro x64; Java 21.0.13.1 (Temurin); Maven Wrapper 3.10.2; Node.js 24.20.0; npm 12.0.2; Docker 29.10.2; Docker Compose 5.8.1; PostgreSQL 17.12.

The exact DEV commit was checked against fetched `origin/main`. PR #3, which integrated B06, is merged. QA PR #1 is an existing unrelated open PR on `qa/black-box-testing`; no B07 branch or B07 PR existed at the start of this run.

## Test environment and configuration

- Source was checked out at the exact DEV SHA into a separate temporary clone. The DEV application working tree was not used for builds.
- A pre-existing PostgreSQL container occupied host port 5432 and used the project's persistent Docker volume. It was left running and untouched.
- To preserve that database and avoid its fixed Compose container name and port, tests used a separate ephemeral `postgres:17-alpine` container on `127.0.0.1:55432`, without a persistent project volume. The image-created anonymous volume for the reset follow-up was removed with its disposable container.
- Isolated databases: `booktix_b06_test` for Maven integration tests and `booktix_b07_qa` for application startup. Neither is `booktix_db`.
- Test credentials were ephemeral local values; they are omitted from this report.
- `application.properties` requires environment variables for database name, user, and password and supports environment-based host, port, and server port. `.env.example` contains placeholders. No production credential was used or recorded.
- The frontend has no backend URL setting or API client in its source. No API route or controller is implemented in the tested backend.

## Prerequisites

1. Use a disposable checkout of the exact DEV SHA.
2. Confirm target ports and database names before starting services.
3. Keep the existing developer PostgreSQL instance and `booktix_db` untouched.
4. Provide only local, ephemeral test credentials through process environment variables.
5. Do not run reset, drop, or cleanup commands against a shared or developer database.

## Execution procedure

1. Run `.\mvnw.cmd -B clean verify` from `backend` with the isolated test database selected.
2. Repeat the backend tests with `.\mvnw.cmd -B test` against the same isolated test database.
3. Run `npm ci`, `npm run lint`, and `npm run build` from `frontend`.
4. Start the isolated PostgreSQL 17 container and verify connection, migration history, schema objects, constraints, and application-table row counts.
5. Start the backend against the separate `booktix_b07_qa` database; check startup, migration, HTTP responses, and database connectivity.
6. Serve the production frontend build and request its entry page.
7. Restart the backend and verify it reconnects to the isolated application database.
8. Do not reset a database unless an approved, safe reset procedure exists.

## Expected results and pass criteria

- Backend compile, existing unit/integration tests, and Flyway validation succeed without disabling tests.
- Frontend lockfile installation, lint, TypeScript build, and production build succeed.
- PostgreSQL is available only in the isolated QA container; V1 is applied and the expected schema is present.
- The application starts and connects to the migrated database; a health endpoint returns a healthy response if implemented.
- The frontend production entry page is available; API connectivity is checked only if an API client and API route exist.
- Test data remains isolated and does not accumulate across runs.
- Reset verification is performed only when a documented safe reset procedure is available.
- PASS requires every mandatory check to be verified and no unresolved blocking defect. BLOCKED or PARTIAL is not PASS.

## Actual results

The initial execution passed backend build/tests (17 tests, 0 failures/errors/skips, repeated twice), frontend install/lint/build, PostgreSQL, Flyway, schema verification, isolation, frontend availability, and restart checks. The initial reset attempt was blocked and the absent health endpoint was not verified as healthy. In a separate follow-up, QA verified a reset of only the disposable `booktix_b07_reset_qa` database: target identity, PostgreSQL `SELECT 1`, Flyway V1, 39 application tables, synthetic QA fixture clearing/reinitialization, and application reconnection all passed. Health and API checks are N/A under the approved scope.

## Known limitations

- The backend has no implemented controller or Actuator health endpoint.
- The frontend is a Vite/React starter page and has no API integration.
- No application seed script or reproducible seed revision is present.
- No application-owned seed runner exists; the reset follow-up manually initialized a synthetic QA fixture and does not claim a product seed feature.
- The tested reset procedure is documented for this dedicated disposable QA database only; it is not a DEV reset feature or permission to reset shared databases.
- The available QA `main` baseline contains the approved STP only; other reviewed QA workbooks remain on their respective feature branches.
- B07 does not establish release readiness or implement M01 identity functionality.

## Outcome

**PASS for B07 smoke acceptance.** All mandatory checks passed or were accepted as N/A under the approved scope. This does not establish M01 or broader release readiness. See `../reports/B07/B07_Final_QA_Report.md`.
