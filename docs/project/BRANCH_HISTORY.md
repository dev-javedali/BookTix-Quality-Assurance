# Branch History

## Branch Register

Active and retained QA branches as of the B07 merge:

| Branch | Latest commit | Pull request | Status |
|---|---|---|---|
| `main` | `472ca15` | — | Current integration branch |
| `qa/api-testing` | `15adaa1` | None identified | Retained |
| `qa/black-box-testing` | `cb11967` | #1 | Open |
| `qa/white-box-testing` | `2702d64` | None identified | Retained |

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

No existing Branch Management Policy text or document was present in the repository when this history document was created. This history record does not establish or change branch-management policy.
