# M05 QA Status Report — Seat Holds and Inventory Integrity

## Current status

**Design prepared; independent QA execution not yet started.** Do not treat DEV CI as QA sign-off.

| Item | Current record |
|---|---|
| Milestone | M05 — Seat Holds |
| SRS scope | FR-03.01–FR-03.03 |
| DEV repository | [BookTix-Application](https://github.com/dev-javedali/BookTix-Application) |
| DEV branch | `feature/seat-holds` |
| QA repository | [BookTix-Quality-Assurance](https://github.com/dev-javedali/BookTix-Quality-Assurance) |
| QA branch | `qa/seat-holds` |
| DEV base | `3be08c52bb3ba5a8c83967a50e676a34df4c8045` |
| Candidate DEV SHA | Pending final DEV CI |
| QA workflow | `.github/workflows/m05-qa.yml` (manual-only until candidate is approved for independent retest) |
| Execution register | [M05_Execution_Register.csv](M05_Execution_Register.csv) |

## Test design inventory

| Suite | Designed cases | Execution |
|---|---:|---|
| API | 15 | NOT RUN |
| Black-box | 12 | NOT RUN |
| White-box | 12 | NOT RUN |
| **Total** | **39** | **NOT RUN** |

The API, black-box and white-box design documents are linked to FR-03.01–FR-03.03 in the M05 traceability matrix.

## Scope and acceptance criteria

1. Reserve a complete requested seat set or reject it without partial inventory mutation.
2. Use a server/database-authoritative 600-second hold deadline, capped at the screening start.
3. Allow the owning customer to replace the active held-seat set atomically.
4. Preserve the original hold ID and expiry during replacement; replacement must not extend the deadline.
5. Reject replacement if any requested seat is unavailable, belongs to another screening, is inactive, or is not part of the inventory.
6. Release all unconfirmed held seats at expiry or screening start.
7. Reject hold creation/replacement at or after the show start.
8. Preserve customer ownership, CSRF, screening-row serialization and database uniqueness protections.
9. Keep the customer UI countdown tied to the server-issued expiry and do not reset it after replacement.

## Required boundary and concurrency evidence

- 599 seconds: hold remains active before the deadline.
- 600 seconds: deadline reached; hold expires and all seats are released.
- 601 seconds: hold remains expired; inventory is available.
- Screening begins before 600 seconds: screening start is the effective deadline.
- Replacement conflict: old seat set and original expiry remain unchanged.
- PF-04: run 20 concurrent attempts for one screening/seat; exactly one hold may succeed.
- Verify all-or-nothing behavior by checking both HTTP responses and persisted `seat_hold`, `hold_line` and `screening_seat` state.

## Verification plan

1. DEV completes `./mvnw -B clean verify`, frontend lint and frontend build on `feature/seat-holds`.
2. Record the exact passing DEV SHA and workflow URL.
3. Update `m05-qa.yml` to pin that immutable SHA and enable the `qa/seat-holds` push trigger.
4. Run the QA-owned disposable PostgreSQL workflow and retain the Surefire artifact.
5. Execute the API cases supported by the integration suite; keep manual/browser-only and measured white-box coverage NOT RUN until separately evidenced.
6. Open linked QA defects for failures. DEV fixes them on focused branches; QA independently retests.
7. Prepare a QA PR only after evidence is complete. PR creation and merge are owned by the user.

## M04 boundary

M04 QA-007 is closed after its independent 30-test regression pass. Broader M04 external black-box and measured white-box coverage remains outstanding and is not silently carried as passed into M05.
