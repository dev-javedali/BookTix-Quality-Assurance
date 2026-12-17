# B07 Application Startup and Health Results

## Backend startup

Candidate: DEV `87fc866f6847d616be6fee404d96cef6b2275850`.

Command: `java -jar target\booktix-backend-0.0.1-SNAPSHOT.jar` from the exact-SHA temporary checkout, with environment configuration selecting `booktix_b07_qa` and port 18080.

**Startup: PASS.** Spring Boot 4.2.0 initialized Tomcat, connected to PostgreSQL 17.12, validated and applied Flyway V1, initialized Hibernate, and started on port 18080. A subsequent restart completed and re-established database connections; the isolated database remained at V1.

## Health endpoint

The source has no controller or Actuator dependency, so no application health endpoint is implemented. An unauthenticated HTTP probe returned:

| Request | Actual response |
|---|---|
| `GET http://127.0.0.1:18080/` | HTTP 401 |
| `GET http://127.0.0.1:18080/actuator/health` | HTTP 401 |

Spring Security's default behavior intercepted these unauthenticated requests. The HTTP responses do not establish a healthy endpoint, and the source contains no health endpoint to exercise. A development-only generated credential warning appeared in startup output; its value was not recorded or used.

**Health check: NOT APPLICABLE for B07.** The approved STP does not require a dedicated health endpoint. The project owner accepts its absence as a limitation; the recorded HTTP 401 responses are not represented as a healthy endpoint response. See the disposition in [defects.md](./defects.md).

## Frontend availability and API connectivity

The production frontend preview served `GET /` with HTTP 200 and a non-empty HTML document. No frontend API client/base URL or backend route exists in this revision, so API connectivity is **not applicable under the approved B07 scope**.

## Restart

The backend process was stopped and relaunched against the same isolated database and port. The service returned an HTTP response after restart, and PostgreSQL reported application connections to `booktix_b07_qa`. The application database remained at V1 with no application rows. Restart/reconnect: **PASS**.

## Reset follow-up application reconnection

After the dedicated `booktix_b07_reset_qa` database was recreated, the packaged application was restarted against it. Startup completed, Flyway applied V1, 39 application tables were present, and 10 application database sessions were observed. The HTTP 401 response from `/` was due to Spring Security and was not used as health evidence. Reconnection after database recreation: **PASS**.
