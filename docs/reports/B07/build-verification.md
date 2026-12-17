# B07 Build Verification

## Build identity

| Item | Value |
|---|---|
| DEV repository | `dev-javedali/BookTix-Application` |
| Tested branch/revision | `main` at `87fc866f6847d616be6fee404d96cef6b2275850` |
| Commit | `docs(project): record B06 database foundation completion` |
| Commit date | 2026-12-17 22:09:01 +05:00 |
| B06 integration | DEV PR #3 merged; latest tested main includes merge and project-history documentation |
| Build date | 2026-12-17 |
| QA repository / branch | `dev-javedali/BookTix-Quality-Assurance` / `qa/smoke-setup` |
| QA base | `main` at `1254dec92ab44aa9d5a64499b81cdf6bc7799ce0` |

The DEV main SHA was verified after fetching `origin`. The candidate source was built from a separate temporary clone at that exact SHA. No DEV source files were edited.

## Environment

| Component | Observed version |
|---|---|
| OS | Microsoft Windows 11 Pro, x64 |
| Java | OpenJDK Temurin 21.0.13.1 |
| Maven | Wrapper distribution Apache Maven 3.10.2 |
| Spring Boot | 4.2.0 |
| Node.js | 24.20.0 |
| npm | 12.0.2 |
| Vite | 8.4.4 |
| Docker Engine | 29.10.2 |
| Docker Compose | 5.8.1 |
| PostgreSQL | 17.12, `postgres:17-alpine` |

## Backend

Command, from `backend`:

```powershell
.\mvnw.cmd -B clean verify
```

Result: **PASS**, `BUILD SUCCESS`; compilation and all existing tests completed. The suite reported 17 tests, 0 failures, 0 errors, and 0 skipped. The exact test details are in [backend-test-results.md](./backend-test-results.md).

Maven also emitted HTTP 401 warnings while checking metadata from optional remote repositories. They did not prevent dependency resolution or the successful build. Mockito/Byte Buddy emitted dynamic Java-agent warnings during tests; tests still passed.

## Frontend

Commands, from `frontend`:

```powershell
npm ci
npm run lint
npm run build
```

Result: **PASS** for all commands. `npm run build` runs `tsc -b && vite build`. The production preview returned HTTP 200 and served the generated HTML entry page. Details are in [frontend-test-results.md](./frontend-test-results.md).

## Configuration review

- Backend datasource URL, username, and password are read from environment variables; the checked-in `.env.example` uses placeholders.
- Compose specifies `postgres:17-alpine`, fixed host port 5432, a fixed container name, and a persistent named volume. Port 5432 was already occupied by the existing project PostgreSQL service, so B07 used a separately named ephemeral container from the same image on port 55432. The reset follow-up's image-created anonymous volume was removed with its disposable container. Compose and the existing container/volume were not changed.
- The backend server port is environment-configurable (`PORT`, default 8080).
- Frontend source contains no API base URL or API client. No backend REST controller or health endpoint is present.
- No production credentials were used, copied, or included in QA reports.

## Evidence and traceability

- Full DEV SHA, QA base SHA, tested environment, build commands, test counts, migration results, HTTP statuses, and database row-count results are recorded in the B07 report files.
- The temporary checkout, build output, and ephemeral test services were isolated from the QA worktree and existing DEV checkout.
- Final B07 smoke acceptance is **PASS** after the dedicated database reset follow-up; this does not establish broader release readiness. See [B07_Final_QA_Report.md](./B07_Final_QA_Report.md).
