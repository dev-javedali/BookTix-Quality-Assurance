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


## Control-flow graphs (CFG design)

### CFG-M05-01 — Create hold

```mermaid
flowchart TD
    A[Receive customer and seat IDs] --> B{IDs valid, unique, 1–12?}
    B -- No --> X[Reject 400; no mutation]
    B -- Yes --> C[Lock eligible future screening]
    C --> D{Screening and parent entities active?}
    D -- No --> Y[Reject unavailable]
    D -- Yes --> E[Expire stale holds]
    E --> F[Lock requested inventory rows]
    F --> G{Every seat exists, active and AVAILABLE?}
    G -- No --> Z[Reject conflict; rollback all]
    G -- Yes --> H[Compute LEAST DB now + 600 sec, show start]
    H --> I[Insert hold and hold lines]
    I --> J[Mark all seats HELD]
    J --> K[Return hold ID, expiry, total and seat IDs]
```

### CFG-M05-02 — Replace hold

```mermaid
flowchart TD
    A[Receive owner, hold ID and new seat IDs] --> B{IDs valid, unique, 1–12?}
    B -- No --> X[Reject 400; no mutation]
    B -- Yes --> C[Resolve owner hold and lock screening]
    C --> D{Show active and not started?}
    D -- No --> E[Expire if due; reject unavailable]
    D -- Yes --> F[Expire stale holds]
    F --> G[Lock owner hold row]
    G --> H{Hold ACTIVE and before original expiry?}
    H -- No --> I[Reject; preserve terminal state]
    H -- Yes --> J[Lock and validate every requested seat]
    J --> K{All seats available or already held by this hold?}
    K -- No --> L[Reject; transaction rollback]
    K -- Yes --> M[Release removed seats and lines]
    M --> N[Insert added lines and mark added seats HELD]
    N --> O[Keep hold ID, created_at and expires_at unchanged]
    O --> P[Return updated selection and remaining deadline]
```

CFGs are design artifacts. Update them if the implementation control flow changes; measured branch coverage must come from an actual coverage report.
