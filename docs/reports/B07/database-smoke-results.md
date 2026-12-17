# B07 PostgreSQL and Flyway Results

## Isolation

The existing project PostgreSQL container was healthy on host port 5432 and used the existing persistent project volume. It was not stopped, reconfigured, or used by B07. The repository Compose file also fixes that port and container name, so it could not safely host a second instance.

B07 therefore used a separate ephemeral container from the configured `postgres:17-alpine` image, without a persistent volume, bound only to `127.0.0.1:55432`. The isolated cluster hosted:

- `booktix_b06_test` for backend integration tests.
- `booktix_b07_qa` for the application startup/restart smoke test.

The developer database `booktix_db` was not connected to or modified. No database dump was created.

## Results

| Check | `booktix_b06_test` | `booktix_b07_qa` |
|---|---:|---:|
| PostgreSQL identity | PostgreSQL 17.12 | PostgreSQL 17.12 |
| `SELECT 1` connectivity | PASS | PASS |
| Flyway V1 history row, success | 1 | 1 |
| Application tables (excluding Flyway history) | 39 | 39 |
| Foreign keys | 66 | 66 |
| Constraints | 162 | 162 |
| Application rows after test | 0 | 0 |

The Maven suite validated Flyway on the fresh test database and applied V1. The backend then started against the separately created, initially empty `booktix_b07_qa` database; Flyway validated and applied V1 at startup. Hibernate initialized with `ddl-auto=validate`. After the repeat test run and application restart, both databases still had zero rows across the 39 application tables.

## Procedure deviation

The shared Compose service was not started because its fixed container name and host port were already in use, and its configured volume is persistent. Reusing the image in a separately named ephemeral container on an unused port kept B07 isolated without changing project configuration or consuming the developer database.

## Database reset follow-up

The reset check used a separate target, `booktix_b07_reset_qa`, in container `b07-reset-qa-20261217`, bound only to `127.0.0.1:55432`. After verifying the target identity, QA dropped and recreated only that database. PostgreSQL `SELECT 1` passed; the database was empty before application startup; Flyway V1 then succeeded and restored 39 application tables. The application reconnected, with 10 database sessions observed. The prior synthetic QA fixture was cleared and a new fixture was initialized and read back.

The PostgreSQL image created an anonymous container-scoped volume for its data directory. It was removed with the disposable `--rm` container. The existing port-5432 service, its persistent volume, and `booktix_db` were not touched. See [database-reset-results.md](./database-reset-results.md) for the scoped procedure.

## Evidence

The exact database names were queried inside the isolated container before reporting results. Catalog counts and successful Flyway V1 history were checked in both databases. Reset follow-up evidence is recorded in [database-reset-results.md](./database-reset-results.md).
