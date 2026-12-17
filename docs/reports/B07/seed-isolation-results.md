# B07 Seed and Test-Data Isolation Results

## Candidate and database isolation

DEV SHA: `87fc866f6847d616be6fee404d96cef6b2275850`.

All runs used the separate ephemeral PostgreSQL container on port 55432. The Maven test database (`booktix_b06_test`) and application smoke database (`booktix_b07_qa`) were distinct from each other and from the existing developer database.

## Findings

- No application seed script, startup seed runner, or seed revision is present in the tested source.
- No application-owned seed rows were created by the application; the reset follow-up manually inserted a synthetic QA fixture.
- Existing database integration tests create per-test fixtures; generated unique values prevent key collisions, transaction-scoped tests roll back, and the concurrency test deletes its fixture in `finally`.
- The full existing backend test suite was run twice against the same isolated test database.
- After the second run, a row-count loop over all 39 application tables found 0 application rows in `booktix_b06_test`.
- The application database also had 0 application rows after startup and restart.
- In the original isolation runs, the only persisted rows were Flyway migration-history records, excluded from application-table totals.
- The database-reset follow-up used one manually inserted synthetic QA fixture in `public.city`; that fixture was removed by database recreation and then inserted and read back again after Flyway V1.

## Result and limitation

**B07-SM-11 isolation: PASS.** Repeated test execution did not contaminate the application tables or create accumulated records, and the databases remained isolated.

There is no application-owned seed runner or seed revision. The reset follow-up verified that a synthetic QA fixture can be initialized manually after migration and that recreation clears the old fixture. This is not evidence of an application-managed seed workflow.

## Evidence

Database names, table counts, Flyway state, and zero application-row totals are recorded in [database-smoke-results.md](./database-smoke-results.md). Backend repeat-run results are in [backend-test-results.md](./backend-test-results.md).
