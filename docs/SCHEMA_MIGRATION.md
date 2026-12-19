# Schema migration

Phase B introduces Flyway to migrate the existing PostgreSQL database before Hibernate starts. Flyway baselines the previous Hibernate-managed schema at version 0 and runs migration V1. On an empty database, Hibernate creates the tables with the new types and constraints after Flyway initializes its history.

## Existing installations

1. Back up PostgreSQL and test the restore on a separate database.
2. Stop all previous application instances before starting the new version.
3. Start the new version against the restored database first. Review startup logs and confirm the Flyway migration succeeded.
4. Verify product prices, historical order totals and cart quantities. V1 rounds existing monetary fields to two decimal places and combines duplicate cart quantities, retaining the lowest cart-line ID. An integer overflow or out-of-range monetary value aborts the migration.
5. Repeat with the production database after reviewing the backup and staging results.

The API still returns numeric JSON fields. New product prices must be positive with at most two decimal places. Order totals, snapshots and subtotals use Java `BigDecimal` and PostgreSQL `numeric(30,2)`.

To roll back a failed migration, investigate the Flyway error before restarting the service. For a rollback after a successful migration, restore the backup because rounding and duplicate consolidation cannot be reconstructed from the new database alone.

## Verification

The CI suite exercises the PostgreSQL migration in a uniquely named temporary schema and verifies decimal checkout and simultaneous checkout requests. Run the repository's backend test workflow against the isolated characterization database.
