# Interview preparation

## 25 likely questions

1. **What does PSK solve?** A small oil producer needs a catalog, customer ordering, stock control and WhatsApp delivery coordination.
2. **Who uses it?** Customers browse and place orders; administrators manage products, stock and fulfillment.
3. **Why Spring Boot?** It provides REST, validation, security, JPA integration and transaction boundaries.
4. **Why PostgreSQL?** Relational data and database transactions protect order and inventory consistency.
5. **How are layers separated?** Controllers validate and delegate, services apply business rules, repositories access entities.
6. **How does login work?** BCrypt verifies a stored password hash; login issues a short JWT and an HttpOnly session cookie.
7. **Where is the access token stored?** React holds it in memory; a refresh cookie obtains a replacement.
8. **How does logout revoke a session?** The server revokes the persisted session, which protected requests check.
9. **Why hash session secrets?** A database disclosure does not directly reveal the random bearer secret.
10. **How are admin endpoints protected?** Spring Security checks roles and services verify ownership for customer resources.
11. **Why is CORS configured explicitly?** Only configured frontend origins can make credentialed cross-origin requests.
12. **Why BigDecimal?** Currency decimal arithmetic avoids binary rounding errors; PostgreSQL stores numeric values.
13. **How do you avoid cart duplicates?** A composite user/product uniqueness constraint and serialized cart mutations.
14. **How does checkout avoid overselling?** Lock the customer, lock products in ID order, validate quantities and deduct within the transaction.
15. **Why lock products in ID order?** Consistent acquisition order reduces deadlock cycles across checkouts.
16. **What if checkout fails halfway?** The transaction rolls back the order, stock changes and ledger writes together.
17. **What is an idempotency key?** A customer-scoped identifier persisted with the order to return the existing order on a matching retry.
18. **How does order cancellation work?** Before shipment, cancellation locks the order and products and restores quantities once.
19. **Why retain order price snapshots?** Historical orders need their original sold price after product prices change.
20. **What does the inventory ledger store?** Stock before and after, reason, timestamp and order ID when applicable.
21. **What does Flyway do?** Runs versioned SQL migrations to round old amounts, combine duplicate cart lines and introduce new fields.
22. **What was the measured bottleneck?** The dashboard loaded every order into Java; a PostgreSQL aggregate projection reduced entity hydration.
23. **How did you measure performance?** MockMvc requests against synthetic PostgreSQL data, warmups, measured samples and Hibernate statistics.
24. **How do you verify concurrency?** PostgreSQL-backed integration tests race checkout and cancellation requests and assert stock and order outcomes.
25. **How do you run the application?** Docker Compose starts PostgreSQL, the API and an Nginx frontend with seeded local accounts.

## Five hardest questions

1. **Is checkout a payment processor?** No. It records the order and generates a WhatsApp summary. Razorpay mode is a label, with no verified payment integration.
2. **Does a cart reserve stock?** No. Inventory is checked and locked at checkout; cart quantities can become unavailable in the meantime.
3. **Can a retry key survive browser reload?** The server persists it, but the current UI retains it only while the checkout component is mounted. A client-side durable attempt record would improve uncertain-response recovery.
4. **Can you safely migrate production immediately?** Existing data requires backup, staging restore and migration checks, plus updated secrets and hosted cookie verification. The current upgrades have only been tested in isolated environments.
5. **What limits scaling?** Full order-list reads, process-local rate limiting and a single database/API deployment. The dashboard optimization was measured on synthetic data; further changes need workload evidence.
