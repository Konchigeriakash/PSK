ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS checkout_key varchar(64);
DO $$
BEGIN
    IF to_regclass('orders') IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = to_regclass('orders') AND conname = 'uk_order_user_checkout_key'
    ) THEN
        ALTER TABLE orders ADD CONSTRAINT uk_order_user_checkout_key UNIQUE (user_id, checkout_key);
    END IF;
END $$;
