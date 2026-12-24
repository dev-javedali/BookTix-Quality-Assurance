# Current API QA status
- Application target: `ae564d473cada21307c3b7777922ad12933b4bc0`
- QA scope: independent loopback HTTP API regression / PostgreSQL 17
- Execution: PENDING — the GitHub Actions workflow runs on push; consult its actual report and conclusion. Static code review is not execution evidence.
- Historical M04 evidence remains separate and must not be silently relabeled as current application evidence.

## Source-review risk to verify
The current `CheckoutService.pay` selects only ACTIVE hold lines but compares the count with **all** hold lines for the hold. The replacement service leaves prior seats as RELEASED hold lines. A hold that successfully replaces an existing seat may therefore be rejected at checkout despite valid current inventory. API-PAY-01 requires successful checkout of current active lines and correct persisted booking seats; this is a source-review hypothesis until independent HTTP execution confirms or refutes it.

## Known existing issue
[QA #9](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/9) concerns 600-second hold behavior and replacement. The current code includes a 10-minute cap and PUT hold replacement; the new suite re-tests these independently. Do not close #9 based solely on source review or older CI.

## Verification
Review the run artifact `booktix-api-evidence` for case-level outcomes. FAIL and BLOCKED cases must be investigated. Technical QA suite completion is distinct from release acceptance.

## Independent run 1 — actual evidence
- QA commit `63e83c7e72ad8b8e242fafddf9531356b56a747b`; application commit pinned above.
- [GitHub Actions run 51649374336](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649374336): backend build, startup and synthetic database seed all succeeded; API regression failed with 109 PASS, 9 FAIL, 1 BLOCKED.
- [Evidence artifact 17794640873](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51649374336/artifacts/17794640873); console-derived case summary is committed in `API_Regression_Run_51649374336.csv`.
- `API-PAY-01` reproduced checkout-after-replacement: expected 200, received 409. Product defect confirmed in disposable QA.
- Other negative paths returned 403 rather than the expected 400/404/409/503. The isolated rerun separates those cases to distinguish contract failures and ensure boundary/cleanup tests are not blocked by earlier failures.
- Updated runner adds positive backup/restore tests and splits grouped assertions to retain independent case results. No product assertions have been relaxed; the rerun is pending.
