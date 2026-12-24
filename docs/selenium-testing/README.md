# BookTix — Selenium UI automation

**Branch:** `qa/selenium-testing` · **Target:** application commit `ae564d473cada21307c3b7777922ad12933b4bc0`

Real browser acceptance and regression coverage against the BookTix React frontend, Spring Boot backend and PostgreSQL. No API mocking, production traffic, real payments or customer data.

## Test scope

| Area | Coverage |
|---|---|
| Public | Home, navigation, About, Contact |
| Catalogue / showtimes | Search, empty state, filters, detail, dates, branch, price, guest access |
| Identity | Registration validation, duplicate account, login, email verification expiry and replay |
| Account | Profile, sessions, booking history, password and sign-out |
| Booking | Seat states, price calculation, twelve-seat limit, holds, replacement and release |
| Checkout / tickets | Decline, retry, confirmed payments, QR image, actual PDF download |
| Aftercare | Cancellation, refund confirmation, branch support request |
| Admin / permissions | Password and OTP, global vs assigned branch, catalogue creation, staff booking restrictions |
| Responsive | 390px emulated viewport for catalogue, showtimes and login |

Case-level IDs, dependencies and assertions are maintained in `selenium_suite.py`. See `test-cases.csv` for the complete scenario register.

## Run in GitHub Actions

1. Open **Actions → BookTix Selenium UI regression**.
2. Select **Run workflow**, branch `qa/selenium-testing`; or push a change to the suite/workflow.
3. The runner checks out the pinned application, builds it, seeds a fresh PostgreSQL service, starts local backend and frontend, and runs actual headless Chrome via Selenium.
4. Download **booktix-selenium-evidence**: HTML and CSV reports, JSON, case screenshots and application logs. Evidence is retained for 30 days. The workflow fails on any failed/blocked case.

## Reproduce locally

Start the **pinned application revision** with its frontend Vite proxy and backend using the same environment as the workflow. Use a newly created local `booktix_api_qa` database and seed `docs/api-testing/qa-fixtures.sql` after synthetic demo admin bootstrap. Never use a real or previously populated instance. Install Python 3.12+, Chrome, compatible ChromeDriver, and `psql`.

```bash
python -m pip install -r docs/selenium-testing/requirements.txt
export BOOKTIX_QA_DISPOSABLE=true
export BOOKTIX_UI_BASE=http://127.0.0.1:5173
# Export the local database variables and synthetic admin fixture variables
# exactly as provided in .github/workflows/selenium-qa.yml.
python docs/selenium-testing/selenium_suite.py
```

The harness refuses a remote URL/database or missing disposable marker. It uses direct SQL only to read fixture show dates and inject a SHA-256 digest for an artificial verification link, replacing unavailable SMTP delivery. Actual verification is done through the UI. Ticket PDFs are intentionally removed after signature validation; all screenshots use synthetic data.

## Result definition

PASS = observed expected user-visible behavior (or native validation/download); FAIL = an assertion or Selenium interaction failed; BLOCKED = a declared prerequisite did not pass. Executed pass rate = PASS / (PASS + FAIL). Do not treat a Selenium locator/setup failure as a product defect until reviewed. No silent retries or fabricated pass status.

## Limitations

Chrome only; responsive emulation is not a physical phone. Email delivery, real payment, full accessibility audit, load/performance, transfer approvals, and disaster recovery are outside this suite. Existing independent API QA covers broader server-side cases. Do not merge based solely on an automation run; review open defects and rerun after fixes.
