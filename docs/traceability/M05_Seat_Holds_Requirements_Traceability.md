# M05 Requirements-to-Test Traceability — Seat Holds

**DEV baseline:** `3be08c52bb3ba5a8c83967a50e676a34df4c8045`  
**DEV branch:** `feature/seat-holds`  
**QA branch:** `qa/seat-holds`  
**Execution status:** Design prepared; execution NOT RUN.

| SRS requirement | Requirement summary | API cases | Black-box cases | White-box cases | Evidence required |
|---|---|---|---|---|---|
| FR-03.01 | Verify seats belong to the screening and are available; reserve the complete set or reject | M05-API-001–004, 012, 015 | M05-BB-001, 010 | M05-WB-001–003, 011 | HTTP response, hold/line rows and inventory before/after |
| FR-03.02 | Set 600-second deadline; show seats/total/time; validate replacement without resetting deadline | M05-API-005–008, 013–015 | M05-BB-002–006, 011–012 | M05-WB-005–009 | Same hold ID and expiry, old/new seat states, ownership and transaction rollback |
| FR-03.03 | Release unconfirmed seats at expiry and reject checkout/hold action after expiry | M05-API-009–011 | M05-BB-007–009 | M05-WB-004, 006, 010 | 599/600/601-second boundary, show-start cutoff and database state |

## Known implementation gaps at M05 start
- Existing DEV source sets an eight-minute hold, not the approved 600 seconds.
- Existing service has no hold replacement operation.
- Existing expiry cleanup uses hold expiry but does not release at show start.
- Existing frontend has no replacement workflow or visible countdown.

## Execution controls
- Record exact tested DEV SHA and QA workflow run.
- Keep each case NOT RUN until actually executed.
- DEV CI results are not independent QA results.
- Log defects in this QA repository and link the corresponding DEV fix issue/branch.
