# Apache JMeter performance testing

Only a disposable local Spring Boot/PostgreSQL application at the pinned commit. This test plan contains five read-only service, catalogue, movie detail, showtime and seat-inventory requests with 200 and successful JSON envelope assertions; no customer data, transaction writes or production stress.

| Profile | Virtual users | Loops per user | Samples | Ramp |
|---|---:|---:|---:|---:|
| Smoke | 1 | 3 | 15 | 1s |
| Baseline | 10 | 5 | 250 | 3s |
| Peak | 30 | 5 | 750 | 5s |

Each request has a 75ms think time, 5s connect and 10s response timeout. Proposed QA acceptance limits (not contractual SLA): exactly expected samples, error rate <=1%, p95 <=1.5s for each profile. The analysis summarizes measured latency percentiles, throughput and errors per phase and per endpoint. Different runner resources, dataset size, network and cold caches affect results. This short read-only ramp test is not a capacity certification; distributed, long-duration, write/concurrency and live-environment performance remain out of scope.

Run the **BookTix Apache JMeter performance** workflow on the branch. Download native JMeter JTL, HTML dashboards, CSV/JSON and logs. The fixed target in the JMX is 127.0.0.1:8080 and runner guard refuses non-QA variables. See https://jmeter.apache.org/usermanual/get-started.html for CLI documentation.
