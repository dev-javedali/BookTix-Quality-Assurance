# BookTix Selenium UI automation — final execution report

**Date:** 25 December 2026 (PKT)  
**Branch:** `qa/selenium-testing`  
**Application revision:** `ae564d473cada21307c3b7777922ad12933b4bc0`  
**Tested QA revision:** `db437a51789f13172e81f5e88707f71988b383f9`  
**Run:** [GitHub Actions #3](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659925760) · **Chrome:** 159.0.8154.58 · **ChromeDriver:** 159.0.8154.59

## Executive summary

| Metric | Result |
|---|---:|
| Planned / recorded cases | 56 |
| Executed | 56 |
| Passed | 55 |
| Failed | 1 |
| Blocked | 0 |
| Executed pass rate | 98.21% |
| Executed coverage | 100% |
| Sum of testcase durations | 61.08 seconds |
| Workflow outcome | Failed — genuine checkout regression |
| Open high-severity product defects reproduced | 1 |

The real application was built and run with the local PostgreSQL service, Spring Boot, Vite frontend and Chrome. All 56 scenarios executed; no mocked API, no production/customer data and no real payments. The QA branch delivers the suite and reports; **the application is not release-ready based on this gate.** Retest the open checkout regression after a fix.

## Module results

| Module | Cases | Passed | Failed | Blocked |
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
| **Total** | **56** | **55** | **1** | **0** |

## Open defect

| ID | Case | Severity | Observation | Status |
|---|---|---|---|---|
| UI-DEF-001 | UI-PAY-01 | High | Replacing A01 with A03 while retaining A02 preserves the hold but checkout shows “Seat availability changed.” No confirmed booking receipt. | Open / reproduced twice |

The underlying behavior is consistent with the already documented API checkout-after-replacement defect. Fresh hold approval, decline/retry, booking history, QR, PDF, cancellation and support passed. Release of a hold was verified via actual inventory, empty selection and removed hold summary; its transient feedback text is recorded separately in the defect report.

## Run history

| Run | Passed | Failed | Blocked | Executed pass rate | Notes |
|---|---:|---:|---:|---:|---|
| [#1](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51658887746) | 49 | 5 | 2 | 90.74% | Initial navigation and session-refresh harness issues |
| [#2](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659470354) | 54 | 2 | 0 | 96.43% | Harness stabilized, true replacement regression reproduced; release feedback assertion reviewed |
| [#3](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659925760) | 55 | 1 | 0 | 98.21% | Actual release state verified; genuine checkout failure remains |

## Evidence and handover

- [Complete CSV case results](results.csv) · [JSON results](results.json) · [Static HTML dashboard](report.html)
- [Defect report and reproduction](defects.md)
- [Test scenario register](../../docs/selenium-testing/test-cases.csv) · [Run instructions](../../docs/selenium-testing/README.md)
- [Download real execution artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659925760/artifacts/17797479312) — contains HTML with screenshot links, CSV, JSON, screenshots, backend and frontend logs. Size 16.52 MiB; 30-day retention (expires 24 January 2027 PKT).
- Archived first and second runs: [initial](initial-run.md) · [second](second-run.md)

## Scope and release recommendation

Headless Chrome desktop and 390px responsive emulation, not cross-browser or real-device coverage. No actual SMTP delivery (synthetic verification token fixture), physical payment, exhaustive WCAG, transfer approvals, load testing, restore testing or production traffic. Reports reflect the specific pinned application revision only. Merge QA assets if the review accepts a deliberately red regression gate; do not promote the application as defect-free.
