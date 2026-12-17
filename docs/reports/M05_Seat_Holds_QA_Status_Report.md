# M05 QA Status — Seat Holds

## Current state
**IN PROGRESS — design prepared; DEV implementation and CI underway; QA execution NOT RUN.**

## Cross-repository tracking
- QA issue: [#9](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/9) — OPEN.
- DEV issue: [#15](https://github.com/dev-javedali/BookTix-Application/issues/15) — OPEN.
- DEV branch: `feature/seat-holds`.
- QA branch: `qa/seat-holds`.
- DEV baseline: `3be08c52bb3ba5a8c83967a50e676a34df4c8045`.

## Requirement baseline
SRS v1.3 FR-03.01–FR-03.03:
- Atomic seat selection and inventory validation.
- 600-second server deadline and replacement without deadline reset.
- Expiry at the earlier of hold deadline or screening start.

## Source-review findings at baseline
- Existing hold duration was eight minutes.
- No hold replacement endpoint existed.
- Expiry cleanup did not include screening start.
- Frontend had no replacement workflow or visible countdown.

## QA assets prepared
- API test design: 15 cases.
- Black-box test design: 12 cases.
- White-box test design: 12 cases.
- Requirements traceability: `docs/traceability/M05_Seat_Holds_Requirements_Traceability.md`.
- Execution register: `docs/reports/M05_Seat_Holds_Execution_Register.csv`.

All M05 QA execution register rows remain NOT RUN until a candidate DEV SHA is handed to QA and the QA-owned workflow completes.

## Exit criteria
1. DEV backend and frontend CI pass on the final candidate SHA.
2. QA-owned isolated PostgreSQL integration tests pass against that exact SHA.
3. API, black-box and white-box evidence is recorded without treating DEV CI as independent QA.
4. Critical defects are fixed and independently retested.
5. Project owner reviews and merges the DEV and QA PRs.

## Current implementation commits
- M05 design baseline: `a7d1788b98b87f9563a490d1ae0036926e3feab0`.
- 600-second deadline and replacement service: `bbbe931353bc36a3ed4b0624cd3b8c22dd1e8026`.
- show-start expiry and API endpoint: `a3f90d871c06d4e4a007d9d01c47feb0e07d36c5`.
- frontend replacement and countdown: `b349eb1c44a98adb0ead21565bc5527941c87d5d`.
- inactive-seat filtering: `74e6d58cd4995c681ce0b836456731803f4f382c`.
- additional inactive-seat regression: `ef7515ac5086a5e7014317db3eef51203e93dcab`.

Latest candidate CI: [50181705928](https://github.com/dev-javedali/BookTix-Application/actions/runs/50181705928) — frontend passed; backend job pending at last observation.
