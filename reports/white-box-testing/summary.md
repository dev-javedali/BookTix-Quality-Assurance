# White-box execution — JUnit + JaCoCo

**Executed:** 25 December 2026 (PKT) · **Application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA revision:** `9cf993d1182b00b2ad50bed6447b6a83d1a76255`

[CI run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662311653) · [JUnit XML, native JaCoCo HTML/XML and CSV/JSON](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662311653/artifacts/17799741523)

| Result | Count |
|---|---:|
| Tests executed | 135 |
| Passed | 135 |
| Failed | 0 |
| Skipped | 0 |
| Pass rate | 100% |
| Supplemental QA tests | 16 |

## Actual measured coverage

| Counter | Covered | Missed | Coverage |
|---|---:|---:|---:|
| INSTRUCTION | 12550 | 2907 | 81.19% |
| BRANCH | 575 | 359 | 61.56% |
| LINE | 1990 | 435 | 82.06% |
| COMPLEXITY | 581 | 389 | 59.90% |
| METHOD | 411 | 90 | 82.04% |
| CLASS | 109 | 13 | 89.34% |

## Package coverage

| Package | Line | Branch | Instruction |
|---|---:|---:|---:|
| com/booktix | 33.33% | N/A | 37.50% |
| com/booktix/security | 91.86% | 79.79% | 93.81% |
| com/booktix/dev | 76.16% | 49.51% | 73.68% |
| com/booktix/cinema | 90.78% | 68.72% | 89.47% |
| com/booktix/identity | 81.99% | 57.84% | 82.84% |
| com/booktix/movie | 93.16% | 74.12% | 93.34% |
| com/booktix/admin | 48.99% | 23.21% | 39.87% |

**Gate:** passed. Not 100% branch coverage. The administrative package especially needs further negative-path coverage. Existing independently observed API/UI failures are not closed by JUnit success; application's own tests and this supplementary set do not assert every behavior. All 16 QA-authored cases pass. Source, app revision and test cases are unchanged in the application repository.

[Case-level results](results.csv) · [JSON](results.json) · [Dashboard](report.html)
