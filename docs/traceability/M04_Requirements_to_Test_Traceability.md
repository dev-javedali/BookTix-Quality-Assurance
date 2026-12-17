# M04 Requirements-to-Test Traceability (feature-level)

This matrix maps M04 feature behaviors to the test cases authored in this QA repository. It intentionally uses feature-level requirement descriptions rather than inventing SRS identifiers. Link exact SRS IDs after checking the approved SRS revision.

| M04 behavior / requirement theme | API tests | Black-box tests | White-box tests | Evidence required |
|---|---|---|---|---|
| Public seat inventory and active parent-entity eligibility | API-001–003, API-018, API-021 | BB-001–004, BB-018, BB-021 | WB-002, WB-015 | Inventory and hold endpoint eligibility must agree; response plus persisted state |
| Customer-only hold creation and authorization | API-004–008 | BB-003, BB-016–017 | WB-001–005 | Request/response and role outcome |
| Seat ID validation and max 12 seats | API-008–010 | BB-005–011 | WB-001 | Validation response and no partial DB mutation |
| Seat availability and atomic reservation | API-010, API-015 | BB-004, BB-019 | WB-003–005, WB-013–014 | Competing requests and DB before/after |
| Hold ownership and release | API-011–013 | BB-013, BB-018 | WB-006–008 | Owner/non-owner responses and state |
| Eight-minute expiry and cleanup | API-014, API-019–020 | BB-014–015, BB-020 | WB-007–011 | DB-clock timestamps, status and seat state |
| Price snapshot and total | API-017 | BB-012 | WB-003–005 | Hold line price and calculated total |
| Inventory consistency after transitions | API-018–019 | BB-012–015 | WB-009–012 | API response compared with persisted state |

## Traceability caveat
This is feature-level traceability only. Do not mark the project RTM fully updated until each row is linked to the exact approved SRS requirement identifier and the approved RTM workbook is updated.
