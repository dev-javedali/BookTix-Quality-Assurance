# BookTix black-box acceptance pack

The existing 366-case workbook and earlier M04 design remain preserved; the historic workbook is not silently marked passed. The current application revision is `ae564d473cada21307c3b7777922ad12933b4bc0`.

- `manual-acceptance.md`: repeatable steps, test data, expected outcomes and recording instructions for manual acceptance, using equivalence partitions, boundary values, state transitions and decision tables.
- `manual-execution-register.csv`: 56 current user-visible scenarios mapped 1:1 to browser replay tests. **Manual status is NOT RUN until a tester performs and records actual manual interaction.**
- The **BookTix black-box acceptance replay** workflow independently runs the real Selenium UI acceptance suite against fresh local PostgreSQL, frontend and backend. It uses external behavior, not implementation internals, and creates actual execution results/screenshots as *automated black-box evidence*. This is not a human manual execution or coverage of all 366 historic cases.

Run the workflow or follow the manual acceptance instructions using a disposable local app seeded with `docs/api-testing/qa-fixtures.sql`. Use synthetic accounts, test seats and simulated payments. Screenshots, manual notes, tester, timestamp and environment belong in the execution register. Do not use production or convert automated evidence to manual pass status.
