# M04 — Seat Selection and Temporary Holds API Test Cases

**Pre-fix DEV baseline:** main commit `4ff7c6cf936aa1696f564827a2f798f53db8462c`  
**Post-fix DEV target:** PR [#14](https://github.com/dev-javedali/BookTix-Application/pull/14), merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045`  
**M04 expiry correction:** PR [#8](https://github.com/dev-javedali/BookTix-Application/pull/8), merge `c688ac62bf42e7af50c1fbbc76ad80f52a1d3a79`.  
**DEV CI:** [run 50170921672](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170921672) — success.  
**QA execution:** API-021 independently verified by QA-owned isolated PostgreSQL integration workflow [50178502418](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/50178502418), 30/30 CinemaIntegrationTests passed against DEV merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045`. This does not mark the remaining API cases executed.

## Endpoints
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/v1/showtimes/{id}/seats | Public |
| POST | /api/v1/showtimes/{id}/holds | CUSTOMER + session/CSRF |
| DELETE | /api/v1/holds/{id} | Owning CUSTOMER + session/CSRF |

POST body: `{"seatIds":[101,102]}`; maximum 12 distinct positive seat IDs; hold duration eight minutes.

## Safe setup
Use a disposable QA database only, synthetic Customer A/B accounts, and a future scheduled screening with known price. Never reset or seed production/developer databases. Record all times in UTC and capture request/response and database state.

## Cases
| ID | Scenario | Expected result | Priority | Status |
|---|---|---|---|---|
| M04-API-001 | GET valid future screening inventory | 200; public seat ID, label, type, state only | Critical | NOT RUN |
| M04-API-002 | GET unknown screening | Safe not-found/empty result; no leakage | Medium | NOT RUN |
| M04-API-003 | GET started/inactive screening | No selectable inventory | High | NOT RUN |
| M04-API-004 | Customer creates one-seat hold | 200; hold ID/expiry/total; seat HELD | Critical | NOT RUN |
| M04-API-005 | Anonymous creates hold | 401 | High | NOT RUN |
| M04-API-006 | Non-customer role creates hold | 403 | High | NOT RUN |
| M04-API-007 | Missing/invalid CSRF token | Request rejected | High | NOT RUN |
| M04-API-008 | Hold 1, 2 and 12 distinct available seats | Accepted; correct seats HELD and total calculated | Critical | NOT RUN |
| M04-API-009 | Empty/null/zero/negative/duplicate/13 IDs | 400; no partial mutation | High | NOT RUN |
| M04-API-010 | BLOCKED/BOOKED/HELD/foreign-screen seat | Conflict/rejection; no partial hold | Critical | NOT RUN |
| M04-API-011 | Customer A releases Customer B hold | Safe 404/403; B hold unchanged | Critical | NOT RUN |
| M04-API-012 | Owner releases active hold | Hold/lines RELEASED; seats AVAILABLE | High | NOT RUN |
| M04-API-013 | Unknown/already released hold | Safe 404/409 | Medium | NOT RUN |
| M04-API-014 | Hold expires then inventory GET | Hold EXPIRED; lines RELEASED; seat AVAILABLE | Critical | NOT RUN |
| M04-API-015 | Two customers concurrently hold same seat | At most one succeeds | Critical | NOT RUN |
| M04-API-016 | Hold after screening starts | Rejected; no mutation | High | NOT RUN |
| M04-API-017 | Price snapshot and total | Line prices and total match screening price × seats | High | NOT RUN |
| M04-API-018 | Refresh inventory after state changes | API reflects persisted state | High | NOT RUN |
| M04-API-019 | DELETE expired hold before any inventory GET | Hold remains EXPIRED; lines RELEASED; seat AVAILABLE | Critical | NOT RUN |
| M04-API-020 | Compare expiry with DB clock | Approximately eight-minute lifetime | Medium | NOT RUN |
| M04-API-021 | Create hold when screen, branch, city or movie is inactive | 404/unavailable; no hold rows or inventory mutation | High | PASS — QA run 50178502418 |

## Execution evidence template
| Field | Value |
|---|---|
| Test ID / UTC timestamp | |
| QA environment / disposable DB | |
| Tester / role | |
| Request and payload (secrets redacted) | |
| Actual status and response | |
| DB state before / after | |
| Result: PASS / FAIL / BLOCKED / NOT RUN | |
| Evidence / defect ID | |

**Exit criteria:** execute all Critical/High cases with evidence, resolve and retest all Critical/High defects, verify concurrency and expiry, and obtain QA sign-off. DEV CI alone is not independent QA evidence.
