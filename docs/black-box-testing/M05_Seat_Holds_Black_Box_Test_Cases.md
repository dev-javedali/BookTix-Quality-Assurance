# M05 Seat Holds — Black-Box Test Design

**Requirements:** SRS v1.3 FR-03.01–FR-03.03  
**Execution status:** NOT RUN — design only.

| ID | Scenario | Steps | Expected result | Priority | Status |
|---|---|---|---|---|---|
| M05-BB-001 | All-or-nothing selection | Select a mix of available and unavailable seats and submit | No partial reservation; original inventory unchanged | Critical | NOT RUN |
| M05-BB-002 | Successful seat replacement | Hold A1, replace with A2 | A1 becomes available, A2 held, same hold ID and deadline | Critical | NOT RUN |
| M05-BB-003 | Replacement conflict | Hold A1, have another customer hold A2, replace with A2 | Replacement rejected; A1 remains held | Critical | NOT RUN |
| M05-BB-004 | Deadline preservation | Replace seats repeatedly before expiry | Original deadline does not move | Critical | NOT RUN |
| M05-BB-005 | 599-second boundary | Attempt replacement just before deadline | Accepted if show has not started; original deadline preserved | Critical | NOT RUN |
| M05-BB-006 | 600-second boundary | Attempt replacement exactly at deadline | Hold expired; replacement rejected | Critical | NOT RUN |
| M05-BB-007 | 601-second boundary | Refresh inventory after deadline | All held seats available | Critical | NOT RUN |
| M05-BB-008 | Earlier show-start cutoff | Hold a show starting in less than 10 minutes | Hold expires at show start, not ten minutes later | Critical | NOT RUN |
| M05-BB-009 | Show already started | Attempt to create or replace a hold | Request rejected after expiry cleanup commits; no active hold/inventory mutation | Critical | RETEST PENDING |
| M05-BB-010 | Concurrent customers | Two customers submit the same seat simultaneously | Exactly one wins; no double hold | Critical | NOT RUN |
| M05-BB-011 | Owner isolation | Customer B tries to replace customer A's hold | No disclosure or mutation of A's hold | High | NOT RUN |
| M05-BB-012 | Timer presentation | Open seat selection and replace seats | UI countdown uses server expiry and does not reset | High | NOT RUN |

Initial QA candidate run found expiry-cleanup rollback defects; corrected candidate retest is pending. No case is marked PASS until executed against a named candidate build with evidence.
