# M04 Black-Box Test Design — Seat Selection and Temporary Holds

**Pre-fix DEV baseline:** BookTix-Application main `4ff7c6cf936aa1696f564827a2f798f53db8462c`.  
**Post-fix DEV target:** PR [#14](https://github.com/dev-javedali/BookTix-Application/pull/14), merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045`.  
**Execution status:** NOT RUN — independent QA deployment is not available. This is a design artifact, not evidence of passing tests.

## Techniques
- Equivalence partitioning: valid/invalid screening, seat state, role and ownership.
- Boundary-value analysis: seat count 0, 1, 12 and 13; positive/non-positive IDs; hold expiry boundary.
- State-transition testing: AVAILABLE → HELD → RELEASED / EXPIRED → AVAILABLE.
- Concurrency testing: two customers contend for one seat.

## Test cases
| ID | Technique | Input / action | Expected outcome | Priority | Status |
|---|---|---|---|---|---|
| M04-BB-001 | Equivalence | Existing future scheduled screening | Inventory returned | High | NOT RUN |
| M04-BB-002 | Equivalence | Unknown screening ID | Safe empty/not-found; no leakage | Medium | NOT RUN |
| M04-BB-003 | Equivalence | AVAILABLE seat | Hold accepted | Critical | NOT RUN |
| M04-BB-004 | Equivalence | HELD / BOOKED / BLOCKED seat | Hold rejected; no state change | Critical | NOT RUN |
| M04-BB-005 | Boundary | One available seat | Accepted | High | NOT RUN |
| M04-BB-006 | Boundary | Twelve available distinct seats | Accepted | Critical | NOT RUN |
| M04-BB-007 | Boundary | Thirteen seat IDs | Rejected; no partial hold | High | NOT RUN |
| M04-BB-008 | Boundary | Empty list | Rejected; no mutation | High | NOT RUN |
| M04-BB-009 | Equivalence | Null seat ID | Rejected | High | NOT RUN |
| M04-BB-010 | Equivalence | Zero and negative IDs | Rejected | High | NOT RUN |
| M04-BB-011 | Equivalence | Duplicate seat IDs | Rejected | High | NOT RUN |
| M04-BB-012 | State transition | Create valid hold | Seat AVAILABLE → HELD; hold ACTIVE | Critical | NOT RUN |
| M04-BB-013 | State transition | Owner releases active hold | Hold RELEASED; seat AVAILABLE | High | NOT RUN |
| M04-BB-014 | State transition | Hold expires and inventory is refreshed | Hold EXPIRED; seat AVAILABLE | Critical | NOT RUN |
| M04-BB-015 | State transition | DELETE expired hold before inventory GET | Hold remains EXPIRED; seat AVAILABLE | Critical | NOT RUN |
| M04-BB-016 | Role partition | Anonymous hold request | 401 | High | NOT RUN |
| M04-BB-017 | Role partition | Admin role attempts customer hold | 403 | High | NOT RUN |
| M04-BB-018 | Ownership | Customer A releases Customer B hold | Denied/not found; B hold unchanged | Critical | NOT RUN |
| M04-BB-019 | Concurrency | Customer A and B request same seat simultaneously | Only one hold succeeds | Critical | NOT RUN |
| M04-BB-020 | Time boundary | Check hold expiry timestamp | Approximately eight minutes | Medium | NOT RUN |
| M04-BB-021 | Eligibility | Deactivate screen, branch, city or movie after scheduling a future show; POST a hold directly | Rejected as unavailable; no hold or inventory mutation | High | NOT RUN |

## Execution evidence
For each case capture environment, synthetic account/role, request, response, UTC timestamp, before/after seat and hold state, PASS/FAIL/BLOCKED result, evidence link and defect ID.

## Safety and exit
Run only on a disposable QA database. Never run test setup or cleanup against production or developer data. Do not approve M04 until all Critical/High cases have evidence, defects are fixed and retested, and QA sign-off is recorded.
