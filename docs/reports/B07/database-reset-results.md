# B07 Database Reset Results

## Initial attempt

**Initial B07-SM-12 result: BLOCKED / NOT RUN.**

The first execution found no documented reset procedure for the B07 application database. No destructive operation was attempted in that initial run. This historical result is preserved; the follow-up below is a separate attempt.

## Follow-up verification

**Final B07-SM-12 result: PASS.**

- Execution date: 2026-12-17 (UTC+05:00).
- Tested DEV SHA: `87fc866f6847d616be6fee404d96cef6b2275850`.
- Dedicated container: `b07-reset-qa-20261217`, bound to `127.0.0.1:55432`.
- Target database: `booktix_b07_reset_qa`.
- Existing `booktix_db`, the PostgreSQL service on port 5432, and its persistent project volume were not used or modified.

### Scoped procedure and results

1. Started PostgreSQL 17 in a separately named disposable container. Confirmed its loopback port mapping and queried `current_database()` to verify the exact target name.
2. Started the application against `booktix_b07_reset_qa`. Flyway applied V1 successfully; the database contained 39 application tables and an application database session.
3. Inserted the synthetic QA fixture `B07 reset QA synthetic seed` into `public.city` and verified one active row.
4. Stopped the application. Rechecked the target database name and fixture row count before the reset.
5. From the container's administrative `postgres` database, dropped and recreated only `booktix_b07_reset_qa`. The recreated database returned `SELECT 1`, had the expected database identity, and had zero public tables before application startup.

The exact destructive statements, run only after confirming the dedicated target and stopping the application, were:

```sql
DROP DATABASE booktix_b07_reset_qa WITH (FORCE);
CREATE DATABASE booktix_b07_reset_qa OWNER postgres;
```

6. Restarted the application against the recreated database. Flyway recorded one successful V1 migration; the schema contained 39 application tables; 10 application database sessions were observed. The previous QA fixture was absent.
7. Reinserted the synthetic QA fixture and verified one active row. This confirms QA fixture initialization after reset; it does not claim an application-owned seed runner.

The application returned HTTP 401 for `/` under Spring Security. This was not used as health evidence; database sessions and successful startup/migration verified reconnection.

### Isolation and cleanup

All destructive SQL targeted only `booktix_b07_reset_qa`, after verifying the target identity and stopping the application. The PostgreSQL image created an anonymous container-scoped data volume; stopping the `--rm` test container removed it. The existing PostgreSQL service and developer database remained untouched.

## Conclusion

**B07-SM-12: PASS** for the dedicated disposable database. The reset, V1 reinitialization, synthetic QA fixture recreation, and application reconnection were verified. No general DEV reset feature or application seed mechanism was added or claimed.
