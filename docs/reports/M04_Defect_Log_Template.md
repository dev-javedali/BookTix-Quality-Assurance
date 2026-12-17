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
