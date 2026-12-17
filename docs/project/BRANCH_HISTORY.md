# Branch History

## Branch Register

Active and retained QA branches as of the B07 merge:

| Branch | Latest commit | Pull request | Status |
|---|---|---|---|
| `main` | `085c210` | — | Current integration branch; QA-007 defect report and M04 evidence follow-up merged |
| `qa/api-testing` | `549e7b2` | #3, #5, #6 (merged) | Retained — M04 API suite, pinned isolated PostgreSQL QA workflow, 26-test QA pass, mapped execution register and status report |
| `qa/black-box-testing` | `4481a61` | #1 (merged) | Retained — M04 black-box cases added; independent execution remains pending |
| `qa/white-box-testing` | `b336cde` | #4 (merged) | Retained — M04 white-box control-flow design; measured branch coverage remains pending |\n| `qa/seat-holds` | `7831dfd` | Not created — owner creates PR | M05 API, black-box, white-box, traceability and execution register prepared; execution pending DEV candidate |
| `qa/defect-007-inactive-branch-holds` | `43ee060` | #8 (open; user review/merge pending) | QA-007 closed; latest branch CI pending; final isolated retest passed 30/30; defect evidence and cross-repository workflow documented |

Merged branches are recorded under Completed Branch Records rather than as active work.

## Completed Branch Records

### B07 — Initial Application Build and QA Smoke Verification

| Field | Record |
|---|---|
| Branch | `qa/smoke-setup` |
| Latest commit | `85e63e8` (`85e63e858131e3821400602654b871fdd9a42eff`) |
| Pull request | [#2](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/2) |
| Merge commit | `472ca15` (`472ca15a4559be764032a73bea57d9d59131657d`) |
| Target | `main` |
| Status | Successfully merged |
| Verification | GitHub reported 0 check runs and 0 commit statuses for the PR head. Four successful CI checks could not be confirmed. |
| Final smoke acceptance | 11 PASS, 2 N/A, 0 BLOCKED, 0 FAIL |

The two N/A results are the dedicated health endpoint and API connectivity, both outside the approved B07 scope. The database-reset follow-up passed against a dedicated disposable test database.

## Prior Milestone Records

No B05 or B06 QA branch-history entries were present in the repository tree or available branch history when this document was created. The B06 references in the B07 QA reports identify the tested DEV database foundation, not a QA branch record. No earlier milestone record was removed or rewritten.

Existing QA feature branches and their GitHub PR state are retained in the Branch Register above.

## Branch Management Policy

The cross-repository QA/DEV defect workflow is documented in [QA ↔ DEV Defect Lifecycle](QA_DEV_DEFECT_LIFECYCLE.md). It defines repository ownership, branch/commit naming, issue cross-linking, CI evidence and QA closure rules.

## M04 — Seat Selection and Temporary Holds QA Design

| Field | Record |
|---|---|
| DEV implementation | Merged to `BookTix-Application/main`; original M04 and expiry correction retained in DEV history |
| DEV correction PR | [BookTix-Application PR #8](https://github.com/dev-javedali/BookTix-Application/pull/8) |
| DEV verification | Correction CI and post-merge main CI passed; see M04 QA status report |
| API branch | `qa/api-testing` — API test cases, Postman collection, isolated QA runbook, feature-level traceability, defect log template and QA status report |
| Black-box branch | `qa/black-box-testing` — 20 M04 black-box scenarios |
| White-box branch | `qa/white-box-testing` — 14 M04 control-flow/condition scenarios |
| QA-owned isolated regression | Workflow [50173327315](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50173327315) — running against a fresh disposable PostgreSQL 17 database; reports will be retained as an artifact |
| External QA/staging execution | Not run; no external QA URL/runtime or synthetic customer accounts are configured |
| Acceptance | Not signed off; do not start M05 until independent QA evidence and approval are recorded |

The M04 traceability document is feature-level only. Exact SRS requirement IDs must be checked against the approved SRS before claiming full RTM coverage.

QA-owned isolated regression: [run 50174090433](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174090433) passed 21 CinemaIntegrationTests with 0 failures, 0 errors and 0 skipped against disposable PostgreSQL 17. Artifact: [Surefire reports](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174090433/artifacts/17170608826). External staging/browser/API testing, simultaneous HTTP concurrency testing and QA sign-off remain outstanding. A service-layer two-transaction concurrency test passed in DEV CI and the QA-owned pinned rerun [50174771916](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174771916): 22 CinemaIntegrationTests, 0 failures, 0 errors, 0 skipped. Artifact: [Surefire reports](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50174771916/artifacts/17172162116).

M04 QA PRs merged: [Black-box #1](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/1), [API #3](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/3), [White-box #4](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/4), [API evidence #5](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/5), and [validation evidence #6](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/6). [QA-007 documentation and retest PR #8](https://github.com/dev-javedali/BookTix-Quality-Assurance/pull/8) is open pending final QA verification.

### M04 Defect QA-007 — Inactive parent entity eligibility

| Field | Record |
|---|---|
| QA issue | [#7](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/7) |
| DEV issue | [#12](https://github.com/dev-javedali/BookTix-Application/issues/12) |
| QA branch | `qa/defect-007-inactive-branch-holds` |
| DEV branch | `fix/M04-inactive-parent-hold-eligibility` plus `test/M04-inactive-parent-eligibility-matrix` |
| DEV fix | [PR #13](https://github.com/dev-javedali/BookTix-Application/pull/13), merge `87e6240a20065e5f76d2ef1fa58d060e4f5d4f44` |
| Expanded matrix | [PR #14](https://github.com/dev-javedali/BookTix-Application/pull/14), merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045` |
| QA retest | [Run 50178502418](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418): 30 CinemaIntegrationTests passed, 0 failures/errors/skips; artifact [17174520673](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418/artifacts/17174520673) |
| QA retest | [Run 50178502418](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418): 30 CinemaIntegrationTests passed, 0 failures/errors/skips; artifact [17174520673](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418/artifacts/17174520673) |
| Status | QA-007 closed after independent retest; broader M04 external QA sign-off remains outstanding |



## M05 — Seat Holds QA Work

- QA branch: `qa/seat-holds`
- DEV branch: `feature/seat-holds`
- QA issue: [#9](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/9)
- DEV issue: [#15](https://github.com/dev-javedali/BookTix-Application/issues/15)
- Requirements: SRS v1.3 FR-03.01–FR-03.03.
- Test design: 15 API cases, 12 black-box cases and 12 white-box cases; all execution statuses remain NOT RUN.
- PR: not created; project owner creates the QA PR after independent verification.
