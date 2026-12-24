# BookTix API testing — current application baseline

Application under test: [BookTix-Application main](https://github.com/dev-javedali/BookTix-Application/tree/ae564d473cada21307c3b7777922ad12933b4bc0), exact commit `ae564d473cada21307c3b7777922ad12933b4bc0`. The older M04 collection/workbook and their historic evidence are retained without alteration; this suite supersedes their eight-minute assumptions for current regression. Current requirements: 600-second original hold deadline capped by show start, atomic replacement preserving the original ID/deadline, maximum 12 distinct seats, and verified customer email.

## Artifacts

- `BookTix_API_Regression.postman_collection.json` — importable Postman v2.1 collection (103 requests). Generated deterministically by `generate-postman.mjs`.
- `API_Endpoint_Inventory.csv` / `endpoint-inventory.mjs` — 89 method/path combinations from the current controllers, including non-*Controller* email and invitation classes.
- `API_Test_Case_Register.csv` — planned functional, validation, lifecycle, ownership, and access-control cases; the baseline register intentionally says NOT RUN. Use actual execution CSV/JSON for observed outcomes.
- `api-regression.mjs` — independent real HTTP runner, not a mock or the application's own integration tests. Node 24 built-ins; no npm dependencies.
- `qa-fixtures.sql` — deterministic synthetic DB fixtures including multiple cities/screens, bookings prerequisites, and a branch admin. Requires a fresh disposable database.
- `../../.github/workflows/api-regression.yml` — isolated GitHub Actions job using PostgreSQL 17, Java 21 and Node 24, exact application SHA and actual server startup.

## Execute in GitHub Actions

Push changes to `qa/api-testing` to trigger the workflow (or dispatch it once available from the default branch). The workflow brings up a real Spring Boot application, checks the pinned application SHA, initializes a disposable PostgreSQL database, and exercises loopback HTTP requests. It uploads `booktix-api-evidence` with the case status CSV and JSON, including actual HTTP status, method, path, timing, test ID, timestamps, source SHAs and redacted reason. Failures and blocked prerequisites fail CI; these are not product passes. The logs use synthetic data only. No external deployment, mail provider or real payment processing is contacted.

## Postman execution

1. Import the collection. Run against an isolated backend only with seeded QA fixtures, synthetic verified customer accounts, and synthetic staff identity. Never use a live/production URL.
2. Set collection `qaConfirmed=true` and `baseUrl=http://127.0.0.1:8080` (or localhost). The collection refuses nonloopback hosts.
3. Set `customerEmail`, `customerPassword`, `staffEmail`, `staffPassword`, and a current `staffOtp` as needed **in your local session only**. The committed collection contains no real credentials. Check that `screeningId`, `seatId`, `replacementSeatId` and `branchId` match available fixture seats. Use fresh state for each run.
4. Start with Public smoke. Run Customer workflow folder; its real cookie jar retains the session and refreshes CSRF after login. It creates a synthetic booking via simulated payment, then logs out. For staff folder enter a fresh TOTP immediately before starting. Do not run staff folder if no live synthetic TOTP is available.
5. Export collection-run results separately; don't infer CI results from the collection design. Reset the disposable DB or use fresh seats before rerunning.
6. For independent two-session races, DB state, time boundaries, email-token lifecycle, admin and payment cases use the Node suite, not the single-cookie-jar collection.

Regenerate and verify collection:

```sh
node docs/api-testing/generate-postman.mjs
node docs/api-testing/generate-postman.mjs --check
node --check docs/api-testing/api-regression.mjs
```

## Coverage boundaries / exit criteria

Full route inventory is not equivalent to full positive functional coverage. Every protected method/path is included in the wrong-role matrix. Functional scenarios cover catalogue and schedule, identity/CSRF/TOTP, session management, seat state and concurrency, hold expiry/replacement, simulated checkout/idempotency, QR/PDF, booking cancellation, city transfer, support, reviews/moderation, admin operations, cinema editing, invitation and maintenance. The email completion test seeds synthetic token digests and clocks only in the QA database; actual email delivery is excluded. Full live mail delivery and all timing edge combinations require separate targeted execution. Backup and restore operations are tested against synthetic data in the disposable PostgreSQL service, and the runner verifies persisted backup/restore state rather than trusting HTTP 200. The SQL fixture shortcuts and DB time manipulation do not reproduce passage of 600 real seconds, so long-duration timing remains a separate exploratory check. No production sign-off, exact SRS/RTM requirement closure, or overall defect-free claim is inferred.

Release gate: all required functional/security cases pass on the exact intended application build; investigate every failure, retest after fixes, and record out-of-scope acceptance evidence. A failed API regression is useful QA evidence, not a reason to weaken expected assertions.
