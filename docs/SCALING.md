# Scaling

The current deployment is one Spring Boot API, PostgreSQL and a React frontend. The following scenarios are architectural projections, not measured capacity claims.

| Area | At 10× current traffic | At 100× current traffic |
| --- | --- | --- |
| Catalog | Measure query latency and page size; inspect category/search plans. | Tune indexes and search only after profiling; consider caching frequently read catalog pages if freshness permits. |
| Checkout | Monitor lock wait, stock conflicts and transaction duration. | Preserve lock ordering and database uniqueness across API replicas; partition workloads if lock contention concentrates on a few products. |
| Orders | History and admin lists can grow; add bounded pagination and indexed filters. | Use cursor pagination, archival policies and selective projections for large histories. |
| Dashboard | Aggregation reduces entity loads, but still scans orders. | Consider precomputed summaries only when repeated aggregations become a measured bottleneck. |
| Authentication | Database sessions are shared; the rate limiter is process-local. | Use shared rate limiting when multiple API replicas are necessary and verify trusted proxy identity. |
| Operations | Monitor database connections, disk and backups. | Add replicas, failover and deployment rollback based on observed availability needs. |

Start with API p50/p95/p99, database query plans, lock waits, connection pool saturation, error and retry rates. The synthetic benchmark measures a sequential dashboard workload, not production throughput.
