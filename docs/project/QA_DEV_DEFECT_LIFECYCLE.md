# QA ↔ DEV Defect Lifecycle

## Purpose
Keep the BookTix Quality Assurance and BookTix Application repositories separate while preserving a traceable, reviewable defect lifecycle. QA records what failed and the evidence. DEV owns implementation and code changes.

## Repository ownership

| Work item | Owning repository | What belongs there |
|---|---|---|
| Test plans, API/black-box/white-box cases, RTM, execution register | BookTix-Quality-Assurance | Test design and traceability |
| Defect report and QA retest evidence | BookTix-Quality-Assurance | Reproduction, expected/actual result, severity, evidence and closure decision |
| Development issue and implementation | BookTix-Application | Fix scope, code changes, migrations and regression tests |
| Code review and CI | BookTix-Application | Feature/fix branches, commits, PRs and automated checks |

Do not commit production application code to the QA repository. Do not use the QA repository to conceal or replace a DEV defect.

## Required defect lifecycle

1. **Detect (QA):** Execute a test or review the implementation. Record exact build SHA, test ID, environment, preconditions, request, expected result, actual result and evidence. Do not mark a suspected issue as confirmed until it is reproducible.
2. **Report (QA):** Open a QA issue with a concise title, severity, reproducible steps, expected/actual behavior, impact and acceptance criteria. Keep it open.
3. **Track (DEV):** Open a linked issue in BookTix-Application. Include the QA issue URL and the same acceptance criteria. The DEV issue owns the code fix.
4. **Implement (DEV):** Create a focused branch from current `main`, for example `fix/M04-inactive-parent-hold-eligibility`. Add a regression test, make the smallest safe fix, and use meaningful commits.
5. **Review (DEV):** Open a PR that links the DEV issue and references the QA issue. CI must pass. Review the diff and confirm no unrelated changes before merge.
6. **Retest (QA):** Pin the QA-owned isolated test workflow to the exact merged DEV commit. Run the relevant regression and attach the run URL, test totals, artifact and source SHA to the QA issue and execution register.
7. **Close (QA):** Close the QA issue only after the acceptance criteria pass in the QA-owned workflow. If retest fails, keep/reopen the QA issue and create a linked DEV follow-up.

## Naming and commit conventions

| Type | Branch example | Commit example |
|---|---|---|
| QA test design/evidence | `qa/<module>-<scope>` | `test(qa): add M04 inactive-branch case` |
| DEV feature | `feat/<module>-<scope>` | `feat(M04): add seat hold lifecycle` |
| DEV defect fix | `fix/<module>-<scope>` | `fix(M04): reject holds for inactive branches` |
| DEV regression test | `test/<module>-<scope>` | `test(M04): reproduce inactive-branch hold defect` |
| Documentation | Relevant QA or DEV branch | `docs(qa): record M04 retest evidence` |

Use Conventional Commit style: `type(scope): imperative summary`. Keep commits focused and explain behavior, not just file names.

## Evidence and status rules

- Always record full commit SHA, not only a branch name.
- Distinguish DEV CI from QA-owned verification. A passing DEV pipeline is not independent QA sign-off.
- Distinguish automated integration tests from external staging, browser, manual black-box and measured white-box coverage.
- Do not mark a test PASS solely because a related method was executed. State exactly what was asserted.
- Record failing pre-fix evidence and passing post-fix evidence separately.
- Keep QA and DEV issue links in both issue descriptions and PR descriptions.
- Keep QA defects open until the QA retest is complete; merging a DEV PR does not automatically resolve a QA issue.
- Use synthetic accounts and disposable databases only. Redact credentials, session cookies and personal data.

## M04 example

- QA defect: [QA-007](https://github.com/dev-javedali/BookTix-Quality-Assurance/issues/7)
- DEV implementation issue: [Application #12](https://github.com/dev-javedali/BookTix-Application/issues/12)
- QA test IDs: M04-API-021, M04-BB-021 and M04-WB-015
- QA defect remains open until the fix is merged and the QA-owned isolated workflow passes against the merged commit.
