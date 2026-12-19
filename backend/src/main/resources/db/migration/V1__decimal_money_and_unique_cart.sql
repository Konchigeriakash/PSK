-- Existing installations have Hibernate-created tables. On a new database,
-- Hibernate creates these tables with the same types and constraints after Flyway.
ALTER TABLE IF EXISTS products ALTER COLUMN price_per_unit TYPE numeric(30,2) USING round(price_per_unit::numeric, 2);
ALTER TABLE IF EXISTS orders ALTER COLUMN total_amount TYPE numeric(30,2) USING round(total_amount::numeric, 2);
ALTER TABLE IF EXISTS order_items ALTER COLUMN price_snapshot TYPE numeric(30,2) USING round(price_snapshot::numeric, 2),
    ALTER COLUMN subtotal TYPE numeric(30,2) USING round(subtotal::numeric, 2);

DO $$
BEGIN
    IF to_regclass('cart_items') IS NOT NULL THEN
        LOCK TABLE cart_items IN ACCESS EXCLUSIVE MODE;
        -- Preserve the oldest line and its total requested quantity. Overflow aborts the migration.
        WITH grouped AS (
            SELECT min(id) AS keep_id, sum(quantity) AS total
            FROM cart_items GROUP BY user_id, product_id HAVING count(*) > 1
        )
        UPDATE cart_items c SET quantity = g.total::integer
        FROM grouped g WHERE c.id = g.keep_id;

        DELETE FROM cart_items c USING cart_items earlier
        WHERE c.user_id = earlier.user_id AND c.product_id = earlier.product_id AND c.id > earlier.id;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint
                       WHERE conrelid = 'cart_items'::regclass AND conname = 'uk_cart_user_product') THEN
            ALTER TABLE cart_items ADD CONSTRAINT uk_cart_user_product UNIQUE (user_id, product_id);
        END IF;
    END IF;
END $$;
