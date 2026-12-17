# M04 QA Status Report — Seat Selection and Temporary Holds

## Status: M04 AUTOMATED INTEGRATION REGRESSION VERIFIED; FULL EXTERNAL QA SIGN-OFF OUTSTANDING

### Development evidence
- M04 implementation merge: `1b0041c27f4a696773019031b1aa869f9a2a1f82`.
- Expired-hold correction: [PR #8](https://github.com/dev-javedali/BookTix-Application/pull/8), merge `c688ac62bf42e7af50c1fbbc76ad80f52a1d3a79`.
- Correction CI: [50170160307](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170160307) — backend and frontend passed.
- Post-merge CI: [50170568035](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170568035) — backend and frontend passed.
- Main CI: [50170921672](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170921672) — success, commit `38cf5881b082b77356f256ff140a5cbd84131a62`.
- Backend: 55 tests, 0 failures, 0 errors, 0 skipped; CinemaIntegrationTests: 18 tests, 0 failures.
- Frontend build and lint: passed.

### QA design artifacts
- API cases: 21 scenarios (including API-021 inactive-parent eligibility).
- Black-box cases: 21 scenarios (including BB-021 inactive-parent eligibility; independent external execution remains NOT RUN).
- White-box cases: 15 branch/condition scenarios (including WB-015; measured branch coverage remains pending).
- Regression focus: direct DELETE after hold expiry must leave hold EXPIRED, hold lines RELEASED and seat AVAILABLE.

### Independent QA status
A QA-owned GitHub Actions workflow has now been added. Initial run [50173327315](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50173327315) exposed a QA workflow configuration mismatch: the application test profile's datasource URL defaults to `booktix_b06_test`, while the QA job created `booktix_m04_qa`. The workflow was corrected to explicitly set `SPRING_DATASOURCE_URL` to the isolated `booktix_m04_qa` database. Corrected rerun [50173622974](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50173622974) completed successfully: 18 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; Maven BUILD SUCCESS. The Surefire report artifact is [17171207838](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50173622974/artifacts/17171207838). After the HTTP-level regression tests were added and merged to DEV as [PR #9](https://github.com/dev-javedali/BookTix-Application/pull/9) (merge `b272df39f1120968625485992e1fbca455607fe2`), pinned-source QA rerun [50174090433](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174090433) **passed** against the disposable PostgreSQL 17 database: 21 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; Maven BUILD SUCCESS. Surefire artifact: [17170608826](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174090433/artifacts/17170608826). The corresponding DEV branch verification [50173761824](https://github.com/dev-javedali/BookTix-Application/actions/runs/50173761824) passed: 58 backend tests total, including 21 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; frontend build/lint also passed. Post-merge main CI is tracked separately. This is a separate QA pipeline execution of the application's integration regression suite against its disposable PostgreSQL database, not an external deployed staging environment. API, UI/black-box, exploratory and independent concurrency scenarios remain NOT RUN until their environment and evidence are available.

### Remaining M04 acceptance blockers
1. Provision a separate disposable QA deployment/database and synthetic CUSTOMER A/B plus admin test accounts.
2. Execute all Critical and High API/black-box/white-box cases and attach evidence.
3. Verify concurrency and expiry boundaries.
4. Fix and independently retest all open defects.
5. QA lead signs the final report.

**Decision:** QA-007 is closed. M04 is not fully signed off: the remaining external staging/API/UI black-box cases, measured white-box coverage, deployed HTTP concurrency validation and QA lead approval remain outstanding. Do not represent the entire M04 suite as passed.


### Additional concurrency regression
- DEV PR [#10](https://github.com/dev-javedali/BookTix-Application/pull/10) merged as `87ff1f27bb8c6a2e99f573e39b419f986f7e8248`.
- Added a two-thread/two-transaction test using separate synthetic customers and the same screening/seat. The assertion requires exactly one successful hold, one ACTIVE hold row and a HELD inventory state.
- DEV CI [50174505301](https://github.com/dev-javedali/BookTix-Application/actions/runs/50174505301) passed: 59 backend tests total; 22 CinemaIntegrationTests; 0 failures, 0 errors, 0 skipped; frontend build/lint passed.
- QA workflow [50174771916](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174771916) **passed** the pinned merged source against disposable PostgreSQL 17: 22 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; Maven BUILD SUCCESS. Surefire artifact: [17172162116](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174771916/artifacts/17172162116). This is service-layer concurrent transaction coverage; simultaneous HTTP requests from separate deployed customer sessions remain to be tested.


### Additional HTTP validation and lifecycle regression
- DEV PR [#11](https://github.com/dev-javedali/BookTix-Application/pull/11) merged as `4ff7c6cf936aa1696f564827a2f798f53db8462c`.
- Added tests for missing CSRF, empty/null/zero/negative/duplicate/13-distinct-seat payloads, unknown/already-released hold IDs, and hold attempts after the screening starts.
- Extended assertions for the eight-minute expiry window and persisted hold-line price snapshot.
- DEV CI [50175407620](https://github.com/dev-javedali/BookTix-Application/actions/runs/50175407620) passed: 63 backend tests total; 26 CinemaIntegrationTests; 0 failures, 0 errors, 0 skipped; frontend lint/build passed. Post-merge main CI [50175762380](https://github.com/dev-javedali/BookTix-Application/actions/runs/50175762380) also passed: 63 backend tests, including 26 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; frontend lint/build passed.
- QA-owned isolated rerun [50175797943](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50175797943) **passed** against pinned DEV merge `4ff7c6cf936aa1696f564827a2f798f53db8462c` and disposable PostgreSQL 17: 26 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; Maven BUILD SUCCESS. Surefire artifact: [17173605038](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50175797943/artifacts/17173605038).


### Defect QA-007 — inactive cinema branch accepts direct hold request
- QA issue: [#7](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/7) — OPEN.
- DEV tracking issue: [#12](https://github.com/dev-javedali/BookTix-Application/issues/12).
- Priority: High.
- Finding: public inventory filters inactive screen/branch/city/movie records, but the original hold-creation eligibility query checked only the screening status and start time.
- Added test design: M04-API-021, M04-BB-021 and M04-WB-015.
- Reproduction confirmed: expected HTTP 404, actual HTTP 200; run [50176686849](https://github.com/dev-javedali/BookTix-Application/actions/runs/50176686849), attempt 2.
- Test-first commit: `103e80a717f1d8f8e439e7607d6eb84dee463269`; fix commit: `c3351b1f05165fc078a9b768d18e330a1acd38db` on `fix/M04-inactive-parent-hold-eligibility`.
- DEV fix and expanded four-parent regression matrix are merged in PRs [#13](https://github.com/dev-javedali/BookTix-Application/pull/13) and [#14](https://github.com/dev-javedali/BookTix-Application/pull/14).
- Final independent QA-owned isolated PostgreSQL run [50178502418](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418) passed against DEV merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045`: 30 CinemaIntegrationTests, 0 failures/errors/skips; Maven BUILD SUCCESS. Surefire artifact [17174520673](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418/artifacts/17174520673).
- QA-007 is closed after verifying inactive screen, branch, city and movie rejection, no hold records and unchanged seat inventory.


### Final QA-007 retest — 18 December 2026
- Tested DEV source: `3be08c52bb3ba5a8c83967a50e676a34df4c8045`.
- QA workflow: [50178502418](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418).
- Result: 30 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped; Maven BUILD SUCCESS.
- Artifact: [Surefire reports](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418/artifacts/17174520673).
- Four inactive-parent scenarios passed: screen, branch, city and movie. The test asserts inventory is empty, POST is rejected with 404, no hold/hold-line rows are created, and the seat remains AVAILABLE.
- QA-007 [closed](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/7). This is automated integration verification, not external deployed black-box testing or measured branch coverage.
