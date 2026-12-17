# M04 QA Status Report — Seat Selection and Temporary Holds

## Status: DEV VERIFIED; INDEPENDENT QA NOT EXECUTED; NOT SIGNED OFF

### Development evidence
- M04 implementation merge: `1b0041c27f4a696773019031b1aa869f9a2a1f82`.
- Expired-hold correction: [PR #8](https://github.com/dev-javedali/BookTix-Application/pull/8), merge `c688ac62bf42e7af50c1fbbc76ad80f52a1d3a79`.
- Correction CI: [50170160307](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170160307) — backend and frontend passed.
- Post-merge CI: [50170568035](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170568035) — backend and frontend passed.
- Main CI: [50170921672](https://github.com/dev-javedali/BookTix-Application/actions/runs/50170921672) — success, commit `38cf5881b082b77356f256ff140a5cbd84131a62`.
- Backend: 55 tests, 0 failures, 0 errors, 0 skipped; CinemaIntegrationTests: 18 tests, 0 failures.
- Frontend build and lint: passed.

### QA design artifacts
- API cases: 20 scenarios.
- Black-box cases: 20 scenarios.
- White-box cases: 14 branch/condition scenarios.
- Regression focus: direct DELETE after hold expiry must leave hold EXPIRED, hold lines RELEASED and seat AVAILABLE.

### Independent QA status
No separate QA application URL/runtime or disposable QA database was supplied/available for this work. Therefore API, UI/black-box, concurrency, role/CSRF and DB-state assertions have NOT RUN. DEV CI is not independent QA evidence.

### Remaining acceptance blockers
1. Provision a separate disposable QA deployment/database and synthetic CUSTOMER A/B plus admin test accounts.
2. Execute all Critical and High API/black-box/white-box cases and attach evidence.
3. Verify concurrency and expiry boundaries.
4. Log, fix and retest any defects.
5. QA lead signs the final report.

**Decision: M04 remains open. Do not start M05 until independent QA evidence and sign-off are complete.**
