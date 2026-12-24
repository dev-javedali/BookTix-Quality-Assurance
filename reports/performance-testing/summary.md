# Apache JMeter — measured performance report

**Application:** `ae564d473cada21307c3b7777922ad12933b4bc0` · **QA revision:** `7c51b6987e13bbcae1c4ee39951104ff4e08237d` · **Tool:** JMeter 5.6.3  
[CI run](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662330937) · [JTL, native JMeter HTML dashboards and logs](https://github.com/dev-javedali/BookTix-Quality-Assurance/actions/runs/51662330937/artifacts/17800205247)

**Result:** all three bounded profiles passed; 1,015 requests, 0 errors, no dropped/missing expected samples.

| Profile | Users | Samples | Errors | Avg (ms) | p95 (ms) | p99 (ms) | Throughput (req/s) | Result |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| smoke | 1 | 15 | 0 | 9.73 | 25 | 25 | 12.44 | PASS |
| baseline | 10 | 250 | 0 | 3.44 | 6 | 9 | 55.1 | PASS |
| peak | 30 | 750 | 0 | 2.36 | 4 | 7 | 112.93 | PASS |

## Endpoint results

| Profile | Endpoint | Samples | Errors | p95 (ms) | Throughput (req/s) |
|---|---|---:|---:|---:|---:|
| smoke | Movie catalogue | 3 | 0 | 25 | 3.49 |
| smoke | Movie details | 3 | 0 | 8 | 3.58 |
| smoke | Seat inventory | 3 | 0 | 12 | 3.6 |
| smoke | Service status | 3 | 0 | 23 | 3.42 |
| smoke | Showtimes | 3 | 0 | 14 | 3.58 |
| baseline | Movie catalogue | 50 | 0 | 4 | 11.91 |
| baseline | Movie details | 50 | 0 | 4 | 11.92 |
| baseline | Seat inventory | 50 | 0 | 8 | 11.92 |
| baseline | Service status | 50 | 0 | 5 | 11.85 |
| baseline | Showtimes | 50 | 0 | 6 | 11.92 |
| peak | Movie catalogue | 150 | 0 | 3 | 23.79 |
| peak | Movie details | 150 | 0 | 3 | 23.79 |
| peak | Seat inventory | 150 | 0 | 6 | 23.81 |
| peak | Service status | 150 | 0 | 4 | 23.71 |
| peak | Showtimes | 150 | 0 | 4 | 23.79 |

Proposed QA limits: <=1% errors, p95 <=1,500 ms and all expected samples. Each sample tested HTTP 200 and successful JSON response. No failure within this design. The load generator and target ran on the same ephemeral runner with small seeded data. These very low local response times are **not** user-facing internet latency, production capacity, or a contractual SLA. No write load, endurance, contention, or distributed capacity certification was performed.

[Profiles CSV](profiles.csv) · [Endpoint CSV](endpoints.csv) · [JSON](results.json) · [Dashboard](report.html)
