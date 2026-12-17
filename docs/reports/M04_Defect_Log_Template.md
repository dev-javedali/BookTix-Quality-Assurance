# M04 Defect Log Template

Do not enter speculative findings as confirmed defects. Create a defect only after reproducible QA evidence.

| Field | Required information |
|---|---|
| Defect ID | Unique QA identifier |
| Summary | Short observable failure |
| Environment / build SHA | QA environment and exact build |
| Test case | M04 test case ID |
| Severity / priority | Critical / High / Medium / Low |
| Preconditions | Synthetic account, screening and seat setup |
| Steps to reproduce | Numbered reproducible steps |
| Expected result | Requirement-based behavior |
| Actual result | Observed behavior and status |
| Evidence | Redacted request/response, logs and DB state |
| Owner / status | Assigned owner and workflow status |
| Fix commit / PR | Exact DEV reference |
| Retest result | PASS / FAIL with evidence |
| Closure approval | QA reviewer and date |

## Severity guidance
- Critical: double booking, unauthorized release/access, corruption of seat/hold state, or production-data exposure.
- High: core hold creation/release/expiry fails or materially incorrect booking availability.
- Medium: recoverable functional inconsistency with workaround.
- Low: cosmetic or non-blocking documentation issue.
\n\n## Open defect register\n\n### QA-007 — Inactive cinema branch accepts direct seat-hold request\n- **QA issue:** https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/7\n- **DEV issue:** https://github.com/dev-javedali/BookTix-Application/issues/12\n- **Test case:** M04-API-021 / M04-BB-021 / M04-WB-015\n- **Severity:** High\n- **Detected in:** source review of DEV main `4ff7c6cf936aa1696f564827a2f798f53db8462c`\n- **Status:** OPEN — reproducible defect confirmed by failing pre-fix integration test; DEV fix CI pending; QA retest not run.\n- **Finding:** `seats()` filters inactive screen, branch, city and movie records, while `create()` originally checked only screening status and start time.\n- **Reproduction test:** `holdCreationRejectsScreeningWhenCinemaBranchIsInactive` on test-first commit `103e80a717f1d8f8e439e7607d6eb84dee463269`. Run [50176686849](https://github.com/dev-javedali/BookTix-Application/actions/runs/50176686849), attempt 2: expected HTTP 404, actual HTTP 200; 64 backend tests, 1 failure, 0 errors.\n- **Fix PR / commit:** Pending.\n- **Retest:** NOT RUN. QA issue remains open until the merged fix is independently retested.\n