# API defect register — current application baseline

Application SHA: `ae564d473cada21307c3b7777922ad12933b4bc0`  
Independent execution: [51649994949](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649994949)  
Evidence: [17794560730](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649994949/artifacts/17794560730). All defects are **OPEN** pending DEV remediation and independent retest.

## API-D01 — High | Checkout rejects valid replaced hold

- Scenario: API-PAY-01. Verified customer holds two available seats, replaces one with another valid seat, then submits APPROVE simulated checkout using the same hold and a fresh idempotency key.
- Expected: HTTP 200, one booking and only the two currently ACTIVE hold lines, correct total PKR 2800.
- Actual: replacement succeeds; checkout returns HTTP 409. Reproduced on both independent runs.
- Investigation: `SeatHoldService.replace` retains historical RELEASED hold lines; `CheckoutService.pay` selects ACTIVE lines but compares count against all lines for the hold. The count mismatch is a source-supported candidate cause.
- Recommended DEV action: compare current active rows only, preserve audit history, verify atomicity and price/idempotency invariants.
- Retest: API-HOLD-04/06/07B, API-PAY-01/02; test partial replacement, repeat replacement and replacement then decline/approve.

## API-D02 — High | Business/validation errors incorrectly returned as authorization failures

The authenticated and anonymous contexts were established via real session and CSRF requests. Success paths and all 70 wrong-role cases passed. The test runner captured the JSON authorization-denial envelope on the non-race errors below; business state safety checks still prevented partial mutations. The concurrent case resulted in one winner only, but the losing status was incorrect.

| Case | Expected | Actual |
|---|---:|---:|
| API-ID-08 (mail delivery unavailable) | 503 | 403 |
| API-HOLD-03B (duplicate IDs) | 400 | 403 |
| API-HOLD-05 (blocked seat) | 409 | 403 |
| API-HOLD-05A (booked seat) | 409 | 403 |
| API-HOLD-05B (foreign-screen seat) | 409 | 403 |
| API-HOLD-05C (held seat) | 409 | 403 |
| API-HOLD-07 (replace another user's hold) | 404 | 403 |
| API-HOLD-07A (release another user's hold) | 404 | 403 |
| API-HOLD-07B (invalid replacement) | 409 | 403 |
| API-HOLD-08A (non-active hold) | 409 | 403 |
| API-HOLD-08B (unknown hold) | 404 | 403 |
| API-HOLD-10 (two customers racing) | 200 + 409 | 200 + 403 |
| API-HOLD-12 (expired replacement) | 409 | 403 |
| API-HOLD-14 (started screening) | 404 | 403 |
| API-PAY-03 (missing idempotency key) | 400 | 403 |

- Source-supported hypothesis: `SeatHoldController` lacks a local `ResponseStatusException` handler while other controllers translate those exceptions directly. Framework error handling may dispatch to an error path rejected by `SecurityConfig.anyRequest().denyAll()`; missing headers also produce framework errors. Verify the precise dispatcher behavior before changing security configuration.
- Recommended DEV action: map relevant exceptions to intended safe JSON status codes without weakening genuine role/CSRF enforcement. Ensure anonymous 401 and actual forbidden 403 remain distinct.
- Retest: all 15 cases plus all 70 access checks, CSRF negative tests and no-partial-mutation assertions.

## API-D03 — High | Restore drill returns HTTP 200 but fails persisted verification

- Scenario: API-OPS-01/02 create manual and pre-migration encrypted backups in PostgreSQL 17 isolated service; API-OPS-03 triggers the recovery drill.
- Expected: HTTP 200, stored restore_test result SUCCESS, isolated restore DB cleaned up.
- Actual: both backup creation cases passed; restore returned HTTP 200 but stored status was not SUCCESS. The temporary DB cleanup assertion passed.
- Source-supported investigation: `RecoveryDrillService` supplies literal `-` as an archive filename to `pg_restore`; the separate `BackupMigrationConfiguration` explicitly documents that stdin is read when a filename is omitted. Verify stderr in a safe test environment; do not assume this is the only cause.
- Recommended DEV action: correct stdin restore invocation, validate restored foreign keys and business records, and ensure API communicates actual failure accurately.
- Retest: API-OPS-01/02/03 against PostgreSQL 17 with synthetic data, plus retained encrypted backup verification and orphan-restore DB check.

## Exit criteria
Fix in separate application DEV changes; rerun with exact merged application commit. Do not close these findings or claim release approval until all affected assertions and dependent regression tests pass.
