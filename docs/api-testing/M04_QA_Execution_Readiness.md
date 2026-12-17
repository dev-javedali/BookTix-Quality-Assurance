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
- DEV source review confirms `GET /api/v1/auth/csrf` returns the token in `ApiResponse.data`; security uses `HttpSessionCsrfTokenRepository` and the `X-CSRF-TOKEN` request header. Postman must retain the session cookie automatically in its cookie jar.
- Obtain a CSRF token before login, send it on `POST /api/v1/auth/login`, then fetch a fresh token after login. Use a verified synthetic CUSTOMER account; login JSON fields are `email` and `password`.
- Hold creation JSON uses numeric seat IDs: `{"seatIds":[101,102]}`. Successful response data contains `holdId`, `expiresAt`, `total`, and `seats`.
- DEV source confirms `CUSTOMER` role is required for `/api/v1/holds/**` and `/api/v1/showtimes/*/holds`; anonymous requests should be 401 and authenticated wrong-role requests 403.

## Safety gate
1. Confirm the hostname and database are QA-only.
2. Confirm no production or developer database credentials are present.
3. Use synthetic data only.
4. Do not force-update database timestamps or bypass application transactions in shared environments.
5. Capture UTC timestamps and redact session cookies, CSRF tokens and passwords from evidence.

## Postman collection setup
1. Import `M04_Postman_Collection.json`.
2. Set `baseUrl`, `screeningId`, `seatId`, `customerEmail`, and `customerPassword` to QA-only values in a local environment; do not commit credentials.
3. Run requests 0 through 5 in order. The collection captures CSRF token and hold ID in collection variables; the Postman cookie jar retains the session cookie.
4. Verify actual DTO and cookie behavior in QA before bulk-running the remaining negative and concurrency cases.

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
