# Design decisions

| Decision | Alternative considered | Reason and trade-off |
| --- | --- | --- |
| React and REST with Spring Boot | Server-rendered templates | Interactive cart and admin screens share client state; the API remains independently testable. |
| Controller, service and JPA repository layers | Business logic in controllers | HTTP concerns stay separate from transactional stock rules and persistence. |
| PostgreSQL | Document storage | Orders, cart lines, users and products have relational constraints; transactions and row locks protect checkout. |
| BigDecimal and numeric(30,2) | Binary floating point | Exact decimal arithmetic keeps prices and order totals consistent. Existing data needs a migration, not a silent conversion. |
| Flyway migration plus existing Hibernate schema setup | Relying entirely on automatic update | Versioned migrations explicitly transform old amounts and duplicate carts; the remaining baseline is still Hibernate-managed. |
| User and product row locks | Optimistic retries for checkout | Simultaneous orders serialize inventory changes. Ordered product locking reduces lock cycles. Cart items do not reserve stock. |
| Persisted idempotency key | Browser-only disabled submit button | Safe retry survives an uncertain response and is scoped to the customer. The database enforces uniqueness. |
| Explicit order transitions | Arbitrary status edits | Pre-shipment cancellation restores stock once; terminal statuses cannot be reopened. |
| Transactional inventory ledger | Reconstruct changes from current stock | Opening balances and new adjustments explain current inventory; historical movements before migration cannot be recovered. |
| Short access JWT plus revocable session cookie | Long-lived JWT in local storage | The token stays in memory, and a hashed server-side session can be revoked. |
| Database-side dashboard projection | Loading all order objects and summing in Java | Fewer rows, statements and allocations, as measured in [PERFORMANCE.md](PERFORMANCE.md). |
| Single API instance and Docker Compose | Microservices or distributed cache | Current small-business workload has no demonstrated need for additional infrastructure. |

The alternatives describe design trade-offs, not measured comparisons except where the performance report provides evidence.
