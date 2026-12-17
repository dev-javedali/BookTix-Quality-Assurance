# B07 Backend Build and Test Results

## Candidate

- DEV `main` SHA: `87fc866f6847d616be6fee404d96cef6b2275850`
- Environment: Windows 11 Pro x64, Temurin Java 21.0.13.1, Maven Wrapper Apache Maven 3.10.2, PostgreSQL 17.12.
- Database: isolated `booktix_b06_test` on a separate local PostgreSQL container at host port 55432.

## Execution

1. `.\mvnw.cmd -B clean verify` from `backend`.
2. `.\mvnw.cmd -B test` from `backend`, against the same test database to check repeat execution.

No tests were disabled or modified.

## Results

| Run | Result | Tests | Failures | Errors | Skipped |
|---|---:|---:|---:|---:|---:|
| `clean verify` | PASS | 17 | 0 | 0 | 0 |
| Repeat `test` | PASS | 17 | 0 | 0 | 0 |

The first command compiled the application, ran the context-load test and database integration tests, packaged the JAR, and ended with `BUILD SUCCESS`. The second run validated the existing Flyway migration and reported the schema already at V1; it ended with `BUILD SUCCESS`.

The integration tests verified PostgreSQL connectivity, Flyway validation, expected schema configuration, 39 application tables, 66 foreign keys, 162 constraints, and database integrity/concurrency cases.

## Warnings

- Maven reported HTTP 401 while attempting to read metadata from two optional remote repositories; build and tests completed successfully.
- Mockito/Byte Buddy emitted dynamic Java-agent warnings. No test failed.

## Evidence

Captured test-run output reported 17/17 passing in both runs. Database and migration catalog results are in [database-smoke-results.md](./database-smoke-results.md). Data-residue verification is in [seed-isolation-results.md](./seed-isolation-results.md).
