# Black-box acceptance — current test run

**Application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA revision:** `01e652271e0e26f9c1a6f5fa8b8b45d12d0ee5f1`  
**Evidence:** [run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662295524) · [screenshots, raw CSV/JSON, HTML and application logs](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662295524/artifacts/17798464084)

| Execution category | Planned | Executed | Passed | Failed | Blocked |
|---|---:|---:|---:|---:|---:|
| Current UI black-box automated replay | 56 | 56 | 55 | 1 | 0 |
| Human-interactive manual acceptance register | 56 | 0 | — | — | — |
| Historic workbook | 366 | Not re-executed | — | — | — |

Automated replay pass rate: **98.21%**. The manual charter and manual execution register are ready for a human tester; this remote runner executed actual Chrome interactions programmatically, not a manual session. No manual statuses have been fabricated. The historic workbook is preserved, not asserted to be entirely executed.

## Module breakdown

| Area | Total | Passed | Failed | Blocked |
|---|---:|---:|---:|---:|
| Public | 3 | 3 | 0 | 0 |
| Catalogue | 5 | 5 | 0 | 0 |
| Showtimes | 5 | 5 | 0 | 0 |
| Authentication | 9 | 9 | 0 | 0 |
| Account | 6 | 6 | 0 | 0 |
| Seat map | 3 | 3 | 0 | 0 |
| Seat hold | 3 | 3 | 0 | 0 |
| Checkout | 4 | 3 | 1 | 0 |
| Tickets | 3 | 3 | 0 | 0 |
| Aftercare | 2 | 2 | 0 | 0 |
| Admin | 6 | 6 | 0 | 0 |
| Permissions | 5 | 5 | 0 | 0 |
| Responsive | 2 | 2 | 0 | 0 |

## Defect and release status

UI-PAY-01 failed again: after A01 is replaced by A03 while retaining A02 and the deadline, checkout displays “Seat availability changed.” Expected a confirmed booking of current seats. High severity, open; consistent with prior Selenium/API regression. [Detailed existing defect register](../selenium-testing/defects.md). Review before product release. No application code changes.

[Automated replay results](replay-results.csv) · [JSON](replay-results.json) · [Dashboard](report.html) · [Manual charter](../../docs/black-box-testing/manual-acceptance.md) · [Manual register](../../docs/black-box-testing/manual-execution-register.csv)
