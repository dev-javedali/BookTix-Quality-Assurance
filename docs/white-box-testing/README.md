# Independent white-box execution — JUnit + JaCoCo

Pinned application revision: `ae564d473cada21307c3b7777922ad12933b4bc0`. Existing white-box workbook and CFG diagrams are retained.

The CI job checks out the application, copies QA-owned Java tests into the runner's temporary checkout (no application repository changes), provisions PostgreSQL 17 `booktix_b06_test`, executes the application's JUnit suites plus the supplementary tests, and generates real JaCoCo line, branch, method and instruction counts. The extra tests target decision branches in TOTP input validation/window/encoding/cryptography and movie filtering, trailer validation, duplicate handling, status and scheduled-duration guards. Existing integration tests cover database constraints, identity, cinema/holds, movie catalogue, backup and admission.

Run **BookTix White Box JUnit JaCoCo** on this branch. Download JUnit XML, JaCoCo HTML/XML and summarized CSV/JSON evidence. A failed or skipped test, or missing coverage report, fails the gate. Coverage is measured, not assumed and not claimed as 100%; package coverage can be uneven. Coverage describes execution, not proof of correctness.
