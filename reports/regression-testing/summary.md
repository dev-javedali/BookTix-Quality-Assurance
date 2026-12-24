# Unified regression execution — final

**Date:** 25 December 2026 (PKT) · **Target:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA:** `e0c4f02d8b161ef1c56b414678d41362fe0db58b`  
**Workflow:** [Run #2](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662448595) · **Release gate: FAIL — reproducible application defects**

All four independent jobs executed against isolated services. The frontend built before its test (which reads generated dist assets); the initial incorrectly ordered run is preserved at [run #1](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662326603). The correction did not alter application code or expected assertions.

| Suite | Total | Pass | Fail | Blocked / skipped | Gate | Evidence |
|---|---:|---:|---:|---:|---|---|
| Independent API | 138 | 121 | 17 | 0 | Fail | [artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662448595/artifacts/17799373411) |
| Selenium UI | 56 | 55 | 1 | 0 | Fail | [artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662448595/artifacts/17799059975) |
| JUnit original application backend | 119 | 119 | 0 | 0 | Pass | [artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662448595/artifacts/17798394118) |
| Frontend catalogue test + production build | 1 | 1 | 0 | 0 | Pass | [artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662448595/artifacts/17799378232) |
| **Recorded executions** | **314** | **296** | **18** | **0** | **94.27%** | — |

Denominators count observed executions across suites; overlapping coverage and defects are not unique requirements or unique defects. JaCoCo base backend measured **81.24% lines** and **60.06% branches**; the white-box-specific branch additionally tests 16 QA-authored cases, so its numbers are distinct. Frontend production build succeeded before the catalogue check.

## Regression findings

| Defect family | API failed | UI failed | Status |
|---|---:|---:|---|
| Checkout after replacement | 1 | 1 | Open: HTTP 409 / visible seat availability changed |
| Incorrect HTTP business-error contract | 15 | 0 | Open: incorrect 403 |
| Restore drill unsuccessful despite HTTP 200 | 1 | 0 | Open: restore not established |
| **Total failed executions** | **17** | **1** | 3 known defect groups |

[Existing API defect log](../../docs/reports/API_Defect_Log.md) · [Existing Selenium defect register](../selenium-testing/defects.md). The first run's frontend failure was a harness build-order issue; second run corrects it and test passes. No assertion weakened.

## Evidence index

- [API case rows](api-results.csv), [UI case rows](ui-results.csv), [JUnit case rows](backend-results.csv)
- [Suite summary CSV](suite-results.csv), [structured results](results.json), [HTML dashboard](report.html)
- Retest after fixes; regression remains red. No changes to application repository, no production traffic, no PR or merge performed.

