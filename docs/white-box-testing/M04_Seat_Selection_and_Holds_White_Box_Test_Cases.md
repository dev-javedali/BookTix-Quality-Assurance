# M04 White-Box Test Design — Seat Selection and Temporary Holds

**Pre-fix DEV baseline:** BookTix-Application main `4ff7c6cf936aa1696f564827a2f798f53db8462c`.  
**Post-fix DEV target:** PR [#14](https://github.com/dev-javedali/BookTix-Application/pull/14), merge `3be08c52bb3ba5a8c83967a50e676a34df4c8045`.  
**Execution status:** DESIGN ONLY / NOT RUN. Branch and condition coverage must be demonstrated by an isolated QA run; source inspection and DEV CI are not independent QA execution.

## Control-flow / branch test matrix
| ID | Method / decision | Condition to exercise | Expected true path | Expected false path / exception | Coverage objective | Status |
|---|---|---|---|---|---|---|
| M04-WB-001 | create() input validation | Null/empty list, >12, null/non-positive ID, duplicate ID | Reject before DB mutation | Valid list continues | Each validation predicate true and false | NOT RUN |
| M04-WB-002 | create() screening lookup | Screening exists and is eligible | Lock screening and continue | Missing/inactive/started screening rejected | Both lookup outcomes | NOT RUN |
| M04-WB-003 | create() seat availability | All requested seats AVAILABLE | Create hold and hold lines | Any unavailable seat causes conflict | Both outcomes; no partial hold | NOT RUN |
| M04-WB-004 | create() generated key | DB returns generated hold ID | Insert hold lines | Missing generated key raises failure | Success and defensive failure | NOT RUN |
| M04-WB-005 | create() inventory update | Update affects expected row count | Continue transaction | Unexpected row count conflicts and rolls back | Both branches and rollback | NOT RUN |
| M04-WB-006 | release() owner lookup | Hold belongs to caller | Continue to lifecycle processing | Unknown/foreign hold returns not found | Owner and non-owner | NOT RUN |
| M04-WB-007 | release() expiry processing | Hold expiry <= DB now() | Expiry cleanup marks EXPIRED and releases lines/seats | Unexpired hold remains eligible for manual release | Expired and unexpired paths | NOT RUN |
| M04-WB-008 | release() status guard | Status ACTIVE / EXPIRED / RELEASED | Active hold is released; expired result is reported | Non-active non-expired state conflicts | All lifecycle status branches | NOT RUN |
| M04-WB-009 | expire() seat update | HELD inventory row belongs to expired active line | Seat becomes AVAILABLE | Unrelated/unexpired states unchanged | True and false update conditions | NOT RUN |
| M04-WB-010 | expire() line update | Active hold line belongs to expired hold | Line becomes RELEASED | Other lines unchanged | Data consistency | NOT RUN |
| M04-WB-011 | expire() hold update | ACTIVE hold and expires_at <= DB now() | Hold becomes EXPIRED | Unexpired/non-active hold unchanged | Boundary and both branches | NOT RUN |
| M04-WB-012 | seats() call order | Inventory read occurs after expiry | Expiry cleanup precedes returned inventory | No stale expired HELD state returned | Call-order verification | NOT RUN |
| M04-WB-013 | transaction rollback | Failure part-way through multi-seat create | Entire transaction rolls back | Successful operation persists all requested rows | Atomicity / rollback | NOT RUN |
| M04-WB-014 | concurrency / row locking | Two transactions contend for same screening/seat | One transaction acquires effective reservation | Competing transaction sees conflict after lock | Race and serialization behavior | NOT RUN |
| M04-WB-015 | create() parent eligibility | Screen, branch, city and movie are active | Eligible screening continues to seat locking | Independently deactivate each parent entity and verify rejection | All four active/inactive predicates and no mutation | NOT RUN |

## Required evidence
- Test ID and source commit SHA.
- Test fixture and isolated DB identifier (no credentials).
- Branch/condition exercised and observed path.
- Request, response, relevant DB before/after state.
- Coverage report from the actual test run.
- PASS/FAIL/BLOCKED and defect reference.

## Safety and exit
Use a disposable QA database and synthetic accounts only. Do not manipulate developer or production data. White-box acceptance requires recorded branch/condition coverage, no unresolved Critical/High defects, retesting, and QA lead approval.
