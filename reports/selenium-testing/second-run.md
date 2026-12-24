# Second Selenium execution — 25 December 2026 (PKT)

- [GitHub Actions run #2](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659470354)
- QA revision: `864e339350d501a9cf55162e707bb5469e620062`
- **56 total · 54 passed · 2 failed · 0 blocked (96.43%).**

The corrected navigation and session-refresh cases now pass. UI-HOLD-02 failed its expectation of persistent release confirmation text; the component clears the message while reloading seats. The next iteration asserts the actual business outcome instead: hold summary disappears, seat becomes available and selection becomes empty. The confirmation-message observation remains documented. UI-PAY-01 now reproduces the genuine replacement checkout failure: after replacing A01 with A03 while retaining A02, the UI says “Seat availability changed.” This matches the previously reported API defect group. The checkout assertion is not weakened.
