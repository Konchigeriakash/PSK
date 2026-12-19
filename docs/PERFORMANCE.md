# Dashboard performance

## Bottleneck

The admin dashboard originally counted all orders, loaded the complete order table twice to count pending orders and sum revenue in Java, and then queried products and top sellers. This transferred and hydrated every order entity for each dashboard request.

An initial measurement at commit [`dba532a`](https://github.com/Konchigeriakash/PSK/commit/dba532a7cb8910d9845ce78b50ee3271ef7e1880) confirmed 20,005 Hibernate entity loads and seven prepared statements per request. Median latency was 86.025 ms on that CI runner. [Baseline run](https://github.com/Konchigeriakash/PSK/actions/runs/50436979763).

## Optimization

`OrderRepository.findDashboardTotals()` now calculates total order count, pending count and non-cancelled revenue in one PostgreSQL aggregate query using conditional `FILTER` expressions. It returns one projected row. Product and top-seller queries are unchanged, and cancelled orders remain excluded from revenue.

## Measured comparison

Both versions ran sequentially on the same GitHub Actions Ubuntu runner and PostgreSQL 16 service. The baseline commit was checked out independently and the candidate was commit [`7a7a119`](https://github.com/Konchigeriakash/PSK/commit/7a7a1191d05b232911d7c48a2e4cb48b6499f83f). Each test created its own fresh schema, seeded 20,000 orders with five statuses and 20,000 order items, and authenticated as an administrator. Five warm-up requests preceded 20 timed requests to `GET /api/admin/dashboard/summary` using Spring MockMvc and the real PostgreSQL database. The benchmark asserts response totals and uses Hibernate statistics to count entity loads and prepared statements.

| Metric | Before | After |
| --- | ---: | ---: |
| p50 latency | 115.275 ms | 17.705 ms |
| p95 latency | 131.825 ms | 21.419 ms |
| Entity loads per request | 20,005 | 5 |
| Prepared statements per request | 7 | 5 |

Median latency decreased by approximately 84.6% (6.5× speedup). [Same-run comparison and raw samples](https://github.com/Konchigeriakash/PSK/actions/runs/50437193098).

These measurements include the in-process MVC request, security filters, ORM/database and response assertions. They use synthetic data and a single sequential client, without HTTP network latency or concurrent traffic. CI runner variation affects absolute latency; the same-run comparison reduces that source of variation.

## Reproduce

Start the disposable PostgreSQL test database as described in [TESTING.md](TESTING.md), then run from `backend`:

```bash
PSK_BENCHMARK=true mvn -B -Dtest=DashboardPerformanceTest test
```

On PowerShell, set `$env:PSK_BENCHMARK = 'true'` before the Maven command and remove it afterwards. The benchmark creates and drops the isolated characterization schema. Its output contains latency percentiles, sorted sample durations, entity loads and statement counts.

The [benchmark workflow](../.github/workflows/performance.yml) measures the pinned baseline and current branch against PostgreSQL 16. The normal regression suite independently verifies order totals before and after placement, confirmation and cancellation.
