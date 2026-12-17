# M04 QA Execution Readiness and Runbook

## Current state
Test design and repository artifacts are committed. Independent QA execution has NOT started because no QA base URL, disposable database, or synthetic test accounts have been provided. Do not interpret DEV CI as independent QA acceptance.

## Preconditions
- A dedicated QA/staging deployment built from the M04 merged DEV commit.
- A dedicated disposable PostgreSQL database with schema migrations applied.
- Synthetic Customer A and Customer B accounts; admin account only for role-denial checks.
- A future scheduled screening with known seat IDs, prices, and a mixture of AVAILABLE, HELD, BOOKED and BLOCKED seats.
- Ability to inspect QA database state read-only or through approved test fixtures.
- QA logs and evidence storage location.
- Confirm the application’s actual CSRF cookie/header conventions and request/response DTOs before using the Postman collection.

## Safety gate
1. Confirm the hostname and database are QA-only.
2. Confirm no production or developer database credentials are present.
3. Use synthetic data only.
4. Do not force-update database timestamps or bypass application transactions in shared environments.
5. Capture UTC timestamps and redact session cookies, CSRF tokens and passwords from evidence.

## Execution order
1. Smoke: health/readiness, authentication, inventory GET.
2. Positive API: create one-seat, multiple-seat and maximum-12-seat holds.
3. Negative API: anonymous, wrong role, CSRF, invalid IDs, unavailable seats, foreign screening.
4. Ownership: Customer A must not release Customer B's hold.
5. Lifecycle: active release; expiry via normal passage of time; inventory refresh; direct DELETE of expired hold before any inventory GET.
6. Concurrency: two independent customer sessions contend for the same seat; only one reservation may succeed.
7. Consistency: compare API inventory with persisted hold, hold_line and screening_seat records.
8. Re-run all affected tests after any defect correction.

## Evidence per case
Record case ID, build SHA, environment identifier, UTC timestamp, synthetic account role, request (secrets redacted), response status/body, before/after state, result (PASS/FAIL/BLOCKED), evidence link and defect ID.

## Exit criteria
All Critical and High cases executed; concurrency and expiry behavior demonstrated; no open Critical/High defects; fixes retested; QA lead sign-off recorded.
