# M05 Seat Holds — White-Box Test Design

**Requirements:** FR-03.01–FR-03.03  
**Execution status:** NOT RUN — design only. CFG paths must be checked against the final DEV source before execution.

| ID | Method/path | Condition or branch | Test data | Expected result | Status |
|---|---|---|---|---|---|
| M05-WB-001 | create() request validation | null/empty/duplicate/non-positive/>12 seat IDs | Invalid ID lists | 400; no database mutation | NOT RUN |
| M05-WB-002 | create() show eligibility | show missing, inactive or started | Ineligible screening | 404; no hold rows | NOT RUN |
| M05-WB-003 | create() inventory validation | requested IDs all available vs one unavailable/missing | Mixed seat states | All succeed or all reject; no partial mutation | NOT RUN |
| M05-WB-004 | create() deadline | show starts after 600 seconds vs before 600 seconds | +20 min / +5 min show | Deadline is LEAST(database now + 600 sec, show start) | NOT RUN |
| M05-WB-005 | replace() ownership | owner matches vs different customer | Two customer IDs | Owner may replace; other customer receives not-found without disclosure | NOT RUN |
| M05-WB-006 | replace() hold state | ACTIVE vs EXPIRED/RELEASED/CONVERTED | Each hold state | Only ACTIVE hold may be replaced | NOT RUN |
| M05-WB-007 | replace() inventory | AVAILABLE, held by same hold, held by another, BOOKED, BLOCKED, missing/foreign | One of each state | Accept only available or same-hold seats | NOT RUN |
| M05-WB-008 | replace() atomicity | replacement contains one conflicting seat | Existing hold plus competing hold | Entire transaction rolls back; original seat set remains | NOT RUN |
| M05-WB-009 | replace() deadline preservation | successful replacement | Capture original expiry | Hold ID, created_at and expires_at unchanged | NOT RUN |
| M05-WB-010 | expire() time predicate | expiry <= DB now OR screening starts_at <= DB now | Boundary and early-start rows | Hold EXPIRED, lines RELEASED, seats AVAILABLE | NOT RUN |
| M05-WB-011 | concurrency | two transactions lock same screening and seat | Concurrent customers | Exactly one active hold for a seat | NOT RUN |
| M05-WB-012 | release() state handling | active vs expired vs released vs foreign | Hold lifecycle variants | Correct release/expiry response; no cross-owner mutation | NOT RUN |

Branch/condition coverage must be measured from the actual final code and reported separately from test count. Do not infer 100% coverage from the existence of these cases.
