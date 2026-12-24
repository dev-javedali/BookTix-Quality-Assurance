# Selenium defect register

**Tested application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **Evidence:** [Run #3](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659925760), [artifact](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51659925760/artifacts/17797479312)

## UI-DEF-001 — Checkout fails after replacing an already held seat

| Field | Value |
|---|---|
| Severity | High — core booking workflow fails |
| Priority | P1 — fix before release |
| Status | Open |
| Browser case | UI-PAY-01 |
| Related independent API case | API-PAY-01 |
| Reproducibility | Observed in runs #2 and #3 |
| Screenshot | `screenshots/UI-PAY-01-fail.png` in execution artifact |

### Reproduction steps

1. Sign in to a verified synthetic customer and open the QA Regression Film screening at QA Cinema North.
2. Select A01 (standard) and A02 (VIP), then hold both seats.
3. Remove A01, select A03 (premium), and update held seats.
4. Confirm that A01 becomes available, A02 and A03 remain selected, hold ID and deadline are unchanged, and total is PKR 2,800.00 (UI-HOLD-03 passes).
5. Check the branch confirmation and click Confirm booking.

**Expected:** A booking receipt for PKR 2,800.00, A02 and A03 booked, A01 available.

**Actual:** The UI displays “Seat availability changed.” The expected confirmation receipt does not appear within the explicit wait; test fails.

**Impact:** Customers who modify rather than merely append to an existing held selection may be unable to complete checkout. The independent API regression reproduced a 409 for replacement checkout; the browser test establishes the user-visible symptom, not a newly measured HTTP status or proven root cause.

**Suggested investigation:** Review whether checkout includes previously released hold lines rather than current active lines. Fix in the application repository and run UI-PAY-01, API-PAY-01 and the complete suites. Do not weaken the expected behavior.

## UI-OBS-001 — Release confirmation text is transient (observation, not a failed business case)

The second run waited for “Hold released.” but the application immediately reloads seat data and clears the status message. Run #3 confirms the actual seat release, removed hold summary and empty selection. Consider retaining a clear success announcement for users. This observation is not included in the high-severity defect count or final failure count.

## Automation-only issues resolved

The first run exposed retained hash-navigation/detail state, select-option readiness and a missing explicit session Refresh action. The second run corrected those test steps and retained the original evidence. The third run asserts release state rather than transient text. All those cases pass in the final execution.
