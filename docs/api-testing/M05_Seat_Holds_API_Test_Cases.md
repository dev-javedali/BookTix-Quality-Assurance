# M05 Seat Holds — API Test Cases

**DEV baseline:** `3be08c52bb3ba5a8c83967a50e676a34df4c8045`  
**DEV branch:** `feature/seat-holds`  
**QA branch:** `qa/seat-holds`  
**Requirements:** SRS v1.3 FR-03.01–FR-03.03  
**Execution status:** Initial QA candidate run failed expiry-commit assertions; corrected candidate retest pending. See M05 QA status report.

| ID | Requirement | Scenario | Expected result | Priority | Status |
|---|---|---|---|---|---|
| M05-API-001 | FR-03.01 | Hold 1 available seat | Entire request succeeds; seat HELD | Critical | NOT RUN |
| M05-API-002 | FR-03.01 | Hold several available seats | All requested seats held in one transaction | Critical | NOT RUN |
| M05-API-003 | FR-03.01 | One requested seat unavailable | Entire request rejected; no partial hold or inventory change | Critical | NOT RUN |
| M05-API-004 | FR-03.01 | Blocked/inactive seat remains visibly BLOCKED but cannot be held; foreign/missing seat is rejected | No hold or inventory mutation | High | RETEST PENDING |
| M05-API-005 | FR-03.02 | Replace held seats with another available set | Same hold ID; old seats released; new seats held | Critical | NOT RUN |
| M05-API-006 | FR-03.02 | Replace with one conflicting seat | Reject entire replacement; original seats remain held | Critical | NOT RUN |
| M05-API-007 | FR-03.02 | Replace after 599 seconds | Accept only if still before effective deadline; original expiry unchanged | Critical | NOT RUN |
| M05-API-008 | FR-03.02 | Replace at/after 600 seconds | Reject; expire hold and release all seats | Critical | NOT RUN |
| M05-API-009 | FR-03.03 | Check expiry at 599/600/601 seconds | Active before deadline; expired at and after deadline | Critical | NOT RUN |
| M05-API-010 | FR-03.03 | Screening starts before 600 seconds | Effective deadline is show start; release at show start | Critical | NOT RUN |
| M05-API-011 | FR-03.03 | Create/replace at or after show start | Reject; no active hold remains | Critical | NOT RUN |
| M05-API-012 | FR-03.01–03 | Two customers contend for the same seat | Exactly one successful hold; no duplicate active reservation | Critical | NOT RUN |
| M05-API-013 | FR-03.02 | Another customer attempts to replace a hold | 404/not found; original hold unchanged | High | NOT RUN |
| M05-API-014 | FR-03.02 | Replacement request contains duplicate, null, negative or >12 seats | 400; original hold and inventory unchanged | High | NOT RUN |
| M05-API-015 | FR-03.01–03 | Anonymous/non-customer or missing CSRF request | Reject; no inventory mutation | High | NOT RUN |

## Execution evidence
Record tested DEV SHA, QA workflow URL, database version, test totals, request/response evidence and artifact links here after the QA-owned run. A DEV CI pass is not independent QA execution.
