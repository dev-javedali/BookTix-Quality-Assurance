# Initial Selenium execution — 25 December 2026 (PKT)

- [GitHub Actions run #1](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51658887746)
- QA revision: `c0869fb27c5c0a3c1cab3f5b84cce70bdafd20af`
- **56 total · 49 passed · 5 failed · 2 blocked (90.74% of executed).**

Initial results are preserved for traceability, not the final release verdict. Inspection identified test-harness issues: the session panel requires its Refresh action, same-document/hash navigation can retain expanded seat details, and the city selector requires explicit option readiness. The second iteration corrects these without relaxing assertions and strengthens replacement checkout by removing an original seat before checkout. The prior add-only case is not equivalent to the API replacement defect.
