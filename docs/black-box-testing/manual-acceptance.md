# Manual black-box acceptance — test charter and procedures

**Scope:** current BookTix customer-facing portal and staff portal, pinned app SHA. **Precondition:** fresh synthetic QA database and frontend/backend started exactly as in the isolated UI workflow. Seed QA North/South, film, and future shows using the existing QA fixtures. A verified synthetic customer and branch/super administrator credentials are required. Never use real accounts or payments.

| Manual test | Technique | Steps | Expected result |
|---|---|---|---|
| MB-01 Public navigation | Equivalence | Open home; select Movies, Showtimes, About, Contact; return Home. | Each relevant page renders with working navigation. |
| MB-02 Catalogue filters | Equivalence | Search QA Regression Film; filter Drama/English; choose duration sort; open details; search impossible title; clear. | Matching film/detail, empty state, restored catalogue. |
| MB-03 Showtimes | Equivalence | Choose seeded North date, North city/branch and film; then South date and branch; search invalid title. | Correct scoped schedules, PKR price, clear empty-state message. |
| MB-04 Guest gate | Decision table | Signed out, expand Select seats. | Sign in is required; guest cannot hold. |
| MB-05 Registration | Boundary | Register synthetic account with short/valid password, try duplicate email. | Short/duplicate rejected; valid user created. |
| MB-06 Authentication | Equivalence | Sign in using wrong then correct credentials. | Safe rejection and customer dashboard. |
| MB-07 Verification | State transition | Attempt hold before verification; use expired then valid synthetic link; reopen used link. | Unverified hold disabled; expired/reused links refused; valid link enables booking. |
| MB-08 Profile | State transition | Edit name/phone, save, refresh; confirm email read-only; open Active sessions and Refresh. | Profile persists; active current device displayed. |
| MB-09 Inventory states | Decision table | Open North screening; inspect A01, A15, A16. | Available A01 enabled; booked A15 and blocked A16 disabled. |
| MB-10 Price / quota | Boundary | Select VIP A02 + premium A03; remove one; select 12 distinct seats and try 13th. | PKR 2,800 subtotal, recalculated PKR 1,200, maximum 12. |
| MB-11 Hold / release | State transition | Hold A01; inspect expiry and checkout confirmation; release. | Timer, confirmation gate; hold disappears and A01 returns AVAILABLE. |
| MB-12 Replacement checkout | State transition | Hold A01+A02; replace A01 with A03; confirm branch and pay. | Same hold ID/deadline, total PKR 2,800, only A02+A03 booked and receipt. Record any “Seat availability changed” failure. |
| MB-13 Decline and retry | Decision table | Fresh hold A04; confirm location; simulate decline; retry approval. | Decline without losing hold, approved retry confirms booking. |
| MB-14 Ticket | Equivalence | Fresh hold/checkout A05; open Booking history; expand QR; hide; download PDF. | Confirmed order, visible QR and valid downloaded PDF. |
| MB-15 Cancellation / support | State transition | Cancel eligible booking; open subject/message request for North branch. | Cancelled status and refund notice; support thread visible. |
| MB-16 Account session | State transition | Change password, logout, visit account directly, login with new password. | Password changed and account protected after sign-out; new login works. |
| MB-17 Admin role | Decision table | Login Super Admin with password then incorrect and valid OTP; view all branches; create synthetic movie. | No dashboard until OTP; both branches and add movie accessible. |
| MB-18 Branch scope | Decision table | Login assigned branch admin; view North then South, inspect catalogue, attempt seat booking. | North allowed; South blocked; no global create control or customer booking. |
| MB-19 Responsive layout | Boundary | Use real 390px viewport, visit catalogue, shows and login. | No horizontal overflow; controls visible and operable. |

The separate 56-case register gives individual scenario granularity. Manually mark each completed test PASS/FAIL/BLOCKED, record actual outcome and evidence, tester, time, browser and app SHA. Record unknown results as NOT RUN; never infer manual status from automated results. Reset fixtures between destructive state transitions to prevent false conflicts.
