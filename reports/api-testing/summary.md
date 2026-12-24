# Postman / Newman execution report

**Application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA revision:** `e94ef277b9d7fdec17475ba2df7b9dfd5396632a` · **Executed:** 25 December 2026 (PKT)

| Independent suite | Executed | Passed | Failed | Blocked | Pass rate |
|---|---:|---:|---:|---:|---:|
| Postman collection via Newman | 103 requests | 103 | 0 | 0 | 100% |
| Independent Node HTTP regression | 138 case groups | 121 | 17 | 0 | 87.68% |

Newman ran every collection folder against a real disposable Spring Boot server. 138 assertions executed, 0 failed. No real credentials, production, mail or payments. **The suites overlap; these are separate denominators.** The collection is narrower than the independent suite: passing Newman does not clear API regression defects.

- [Newman run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662308916) · [Newman artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662308916/artifacts/17798852232)
- [Independent HTTP run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662308802) · [Independent evidence](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662308802/artifacts/17797829180)
- [Newman results](newman-results.csv), [JSON](newman-results.json), [Independent results](independent-results.csv), [dashboard](report.html)

## Product defect groups remain open

| ID | Cases | Result |
|---|---:|---|
| API-D01 | 1 | Checkout after replacing held seats returns 409 |
| API-D02 | 15 | Error contract incorrectly returns 403 on authorized business errors |
| API-D03 | 1 | Restore drill fails despite HTTP 200 |

Refer to [existing API defect log](../../docs/reports/API_Defect_Log.md) for detailed reproduction and remediation. Release gate failed for broader independent regression. Newman reports no failures within its own selected collection.
