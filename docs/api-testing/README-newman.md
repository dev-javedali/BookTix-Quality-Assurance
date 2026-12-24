# Postman collection executable verification

The prior independent API run (138 case groups) and generated 103-request collection remain intact. This supplementary workflow actually executes all collection folders using Newman, the Postman CLI runner, against a fresh local Spring Boot/PostgreSQL instance. The account is synthetic; a disposable verification token digest is seeded and completed via the real HTTP endpoint. A fresh TOTP is computed immediately before staff execution. The redacted result records request names, status codes, timing, assertion outcomes and failures; it deliberately excludes response bodies, cookies and tokens. Results are separate from the independent Node API regression and are not added together as unique test cases.

Run **BookTix Postman Newman verification** on `qa/api-testing`. Never point at production. No real mail, payments or accounts.
