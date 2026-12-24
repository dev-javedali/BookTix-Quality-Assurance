# BookTix unified regression gate

This branch orchestrates existing independent API and Selenium suites, the application's JUnit suite and frontend unit tests, with separate database services and independent jobs so a failure in one layer cannot skip the others. Pinned app revision `ae564d473cada21307c3b7777922ad12933b4bc0`; no product code changes. API and browser results are independent observations and must not be combined as unique underlying product requirements.

| Job | Suite | Evidence |
|---|---|---|
| API | Independent real HTTP regression | JSON/CSV, backend log |
| UI | Selenium Chrome acceptance | HTML/JSON/CSV, screenshots, logs |
| Backend | JUnit from application + coverage | JUnit XML and JaCoCo |
| Frontend | Node test runner and production build | TAP/log output |

Run **BookTix unified regression gate** on `qa/regression-testing`. Every suite runs on isolated runner; the gate is deliberately red if one fails. Triage known defects (replacement checkout, HTTP error contract, restore drill) and compare with previous executions against the exact same revision. Prioritize genuine product failures, do not silence failing assertions, and rerun after product fixes. No merge or application deployment is initiated by these jobs.
