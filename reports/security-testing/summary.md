# OWASP ZAP security assessment

**Application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA revision:** `db2309171e5c7df15f7a1a900e5da2a17bcc32dd` · **ZAP:** 2.17.1, 2.17.1  
[CI run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662316710) · [Native reports, alert evidence, functional results and image digest](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662316710/artifacts/17799517995)

| Functional checks | Total | Pass | Fail |
|---|---:|---:|---:|
| Authentication, authorization, CSRF, validation, headers, cookies, staff MFA, logout | 16 | 16 | 0 |

| Unique ZAP alert type severity | Count |
|---|---:|
| High | 0 |
| Medium | 2 |
| Low | 5 |
| Informational | 5 |
| **Unique types** | **12** |
| Observed alert groups across two scans | 22 |

## Medium-risk review items

| Alert | Scope | Review |
|---|---|---|
| Content Security Policy header not set | Local frontend and catalogue-target scan | Configure appropriately for deployed frontend; verify response origins and production headers. |
| Missing anti-clickjacking header | Local frontend and catalogue-target scan | Evaluate frame-ancestors or X-Frame-Options on HTML responses and retest in production-like TLS environment. |

These are **passive scanner findings, not confirmed exploits**. Both ZAP runs use the Vite loopback proxy and spider discovery can include frontend resources, so alert scope names do **not** prove every API response lacks the header. Direct Spring Boot API header checks (SEC-13) passed. Inspect instance URLs in native ZAP report before assigning fixes. Five low and five informational types are retained for triage. No high-risk alert was observed in this bounded unauthenticated scan; that does not establish absence of high-risk vulnerabilities. No active authenticated penetration testing or production TLS evidence.

**Gate:** failed by design on medium findings; functional suite passed. Review findings, configure deploy-time headers, and repeat scan. 
[Functional results](functional-results.csv) · [Alerts CSV](zap-alerts.csv) · [JSON](results.json) · [Dashboard](report.html)
