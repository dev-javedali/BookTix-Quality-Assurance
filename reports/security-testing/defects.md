# Security findings register — review required

| ID | Risk | Alert | Disposition |
|---|---|---|---|
| SEC-Z01 | Medium | CSP header not set | Open — verify production frontend headers and test compatible directive set. |
| SEC-Z02 | Medium | Missing anti-clickjacking header | Open — inspect HTML instances and configure framing policy at deploy boundary. |

Both are passive observations in the local development frontend/proxy scan. No exploit attempt or verified exploitability. The direct backend anti-sniff and anti-framing functional check passed; do not assume the issue belongs to Spring Security. Consult the alert instances and confidence in the [native scan artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662316710/artifacts/17799517995). All lower-risk alerts are in zap-alerts.csv.
