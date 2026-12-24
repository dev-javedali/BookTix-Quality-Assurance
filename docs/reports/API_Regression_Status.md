# BookTix independent API QA — execution report

**Decision: QA execution complete for the defined suite; product release gate FAILED.** Do not misrepresent this as a defect-free release.

- Application baseline: [ae564d473cada21307c3b7777922ad12933b4bc0](https://github.com/dev-javedali/BookTix-Application/commit/ae564d473cada21307c3b7777922ad12933b4bc0).
- QA test-code commit: [c52d1175357170676c0986c8e3a76f0a6e599bdb](https://github.com/dev-javedali/BookTix-Quality-Assurance/commit/c52d1175357170676c0986c8e3a76f0a6e599bdb).
- Target environment: isolated CI, actual Spring Boot HTTP server, disposable PostgreSQL 17, synthetic customers and administrators, local simulated payment.
- Scope: 89 mapped method/path combinations; 138 case groups, including 70 protected-route authorization checks. 103-request Postman collection is separately importable; its generation and syntax were checked but the Postman UI/Newman was not executed.
- CI run: [51649994949](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649994949), completed with failure because test assertions detected defects.
- [JSON/CSV evidence artifact 17794560730](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649994949/artifacts/17794560730). Artifacts have limited retention; the console-derived case summary is retained in `API_Regression_Run_51649994949.csv` in this branch.

## Final execution results

| Result | Count |
|---|---:|
| PASS | 121 |
| FAIL | 17 |
| BLOCKED | 0 |
| NOT RUN | 0 |
| **Total** | **138** |
| Pass rate | 87.68% |

All 70 wrong-role access cases passed. The application built, started, migrated and seeded successfully. Positive checks for the public catalogue, account sessions, verification/reset token lifecycle, real TOTP/recovery codes, 12-seat boundary, 600-second hold duration, original deadline on replacement, show-start expiry, checkout/idempotency (without replacement), binary tickets, admission, cancellation, transfer, support, moderation, cinema and movie administration, staff invitation/move/deactivation, maintenance, backup creation and pre-migration backup passed.

## Verified defects (three groups)

| Finding | Failed cases | Impact |
|---|---:|---|
| API-D01 — replacement then checkout rejected | 1 | High: a legitimate checkout cannot complete after a seat replacement. |
| API-D02 — wrong HTTP error contract | 15 | High: authorized users receive misleading 403 for invalid/conflicting/unknown business requests and unavailable mail delivery; clients cannot reliably distinguish errors. |
| API-D03 — restore drill unsuccessful despite HTTP 200 | 1 | High: backup creation succeeds but recovery is not proved. |

See [API_Defect_Log.md](API_Defect_Log.md) for actual versus expected, reproduction, proposed investigation and retest references. No application changes were made on the QA branch and defects are not marked closed. Actual mail delivery remains untested, because credentials and external services were deliberately excluded. Real-time 600-second waiting and every possible boundary series are outside the accelerated isolated suite.

### Existing hold-lifecycle issue
[QA #9](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/9) covers duration/replacement. The current baseline independently passed the exact 600s deadline, preservation of original expiry on replacement, one-to-12 seat boundary, direct expired release and screening-start cap. Concurrent race produced one confirmed winner with no partial mutation; the loser returned 403 instead of 409. Do not close #9 automatically: error-contract and checkout-after-replacement problems still need DEV fix/retest and acceptance.

### Earlier execution (preserved)
[Run 51649374336](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649374336) on QA commit `63e83c7e72ad8b8e242fafddf9531356b56a747b` had 109 PASS, 9 FAIL, 1 BLOCKED (119 grouped cases). [Evidence artifact 17794640873](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649374336/artifacts/17794640873), and `API_Regression_Run_51649374336.csv` retain the actual first-run observations. The final run split grouped assertions, added independent boundary and recovery tests, and left no blocked cases. No failed product assertion was silently weakened.

Historical M04 regression workflow [51649995240](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649995240) passed, but tests its older pinned application baseline and is not evidence that the current application has no defects.

## Handoff
Review and merge the QA-only changes when appropriate. Fix the application defects in a separate DEV branch/PR, pin the exact fixed application SHA, rerun the independent workflow, and close findings only after passing retest. Release acceptance is pending; a QA lead should verify external mail and any remaining SRS-specific timing/traceability obligations.
