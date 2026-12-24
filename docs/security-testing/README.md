# BookTix security QA — OWASP ZAP + bounded functional checks

Only an authorized disposable loopback application is assessed. The GitHub runner starts the pinned application revision and synthetic PostgreSQL fixtures. ZAP baseline scans the frontend and the public catalogue API through the same loopback proxy, performs passive observation and produces native HTML/JSON/Markdown. No active exploit scanning, production hosts, credential guessing beyond the single synthetic negative login case, real identities, external services or payment processing. The container image digest and ZAP version are retained.

The independent functional script checks authentication, authorization, CSRF, input validation, security headers, cookie flags, staff MFA stage and logout. It records results without logging credentials, session IDs, or tokens. HTTP Secure cookie and HSTS must be evaluated in a separate TLS deployment; this is deliberately local HTTP.

Alerts are **potential findings**, not automatically confirmed vulnerabilities. Medium/high ZAP findings trigger a review gate; functional expectation failures fail CI. Low/informational findings are retained. Unauthenticated passive discovery is not authenticated DAST, penetration testing, dependency scanning, or proof of security. Distinguish development-server headers from actual production deployment behavior.

Run **BookTix OWASP ZAP security verification** on this branch. Evidence includes ZAP reports, alert CSV/JSON, functional JSON, logs, image digest and scan status. Reference: https://www.zaproxy.org/docs/docker/baseline-scan/.
