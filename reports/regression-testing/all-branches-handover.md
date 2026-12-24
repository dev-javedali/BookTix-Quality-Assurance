# QA branch handover — 25 December 2026 (PKT)

All six requested QA branches have distinct commits, reproducible workflow and actual evidence or explicitly marked manual signoff pending. Existing Selenium branch was already merged through PR #11. Existing API coverage was preserved and supplementary Newman execution added. There is no PR creation or merge performed during this task. Current QA base main is `d85b628c75a7e311ff6f9725ce7720bbba31b8c8`; app target `ae564d473cada21307c3b7777922ad12933b4bc0`.

| Testing | Branch | Observed result |
|---|---|---|
| Black box | [qa/black-box-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/black-box-testing) | 56 automated replay: 55 pass, 1 fail; manual 56 prepared, 0 actually manually executed |
| White box | [qa/white-box-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/white-box-testing) | 135/135 JUnit; JaCoCo lines 82.06%, branches 61.56% |
| API / Postman | [qa/api-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/api-testing) | 103/103 Newman, 138/138 assertions; broader 121/138 API pass |
| Performance | [qa/performance-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/performance-testing) | 1,015 samples, 0 errors; 3/3 profiles |
| Security | [qa/security-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/security-testing) | 16/16 checks; ZAP 0 high, 2 medium, 5 low, 5 info |
| Regression | [qa/regression-testing](https://github.com/dev-javedali/BookTix-Quality-Assurance/tree/qa/regression-testing) | 296/314 executions; 18 fail, 0 blocked |

## Review guidance
QA deliverables are ready for review. The application is **not release-ready** because the independent API and UI regression gates are red and medium ZAP findings require triage; manual signoff remains pending. Evidence artifacts have retention limits; case tables, JSON and reports are persisted in each branch. Merge optional QA branches only after reviewing expected failing gates; do not suppress failures or misrepresent manual or security coverage. No production deploy.

