package com.oilshop.ecommerce;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.UUID;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class LegacySchemaMigrationTest {
    @Test
    void migratesExistingPricesAndCombinesDuplicateCartLines() throws Exception {
        String url = "jdbc:postgresql://127.0.0.1:55432/psk_characterization";
        String schema = "migration_" + UUID.randomUUID().toString().replace("-", "");
        try (var connection = DriverManager.getConnection(url, "psk_test", "psk-test-only");
             var statement = connection.createStatement()) {
            statement.execute("CREATE SCHEMA " + schema);
            try {
                statement.execute("SET search_path TO " + schema);
                statement.execute("CREATE TABLE products (id bigint PRIMARY KEY, stock_quantity integer, price_per_unit double precision)");
                statement.execute("CREATE TABLE orders (user_id bigint, total_amount double precision)");
                statement.execute("CREATE TABLE order_items (price_snapshot double precision, subtotal double precision)");
                statement.execute("CREATE TABLE cart_items (id bigint PRIMARY KEY, user_id bigint, product_id bigint, quantity integer)");
                statement.execute("INSERT INTO products VALUES (1, 8, 19.995)");
                statement.execute("INSERT INTO orders VALUES (2, 39.99)");
                statement.execute("INSERT INTO order_items VALUES (19.995, 39.99)");
                statement.execute("INSERT INTO cart_items VALUES (1, 2, 3, 2), (2, 2, 3, 4)");

                Flyway.configure().dataSource(url, "psk_test", "psk-test-only")
                        .schemas(schema).defaultSchema(schema).baselineOnMigrate(true)
                        .baselineVersion("0").load().migrate();

                try (var result = statement.executeQuery("SELECT price_per_unit FROM products")) {
                    assertTrue(result.next());
                    assertEquals(new BigDecimal("20.00"), result.getBigDecimal(1));
                }
                try (var result = statement.executeQuery("SELECT id, quantity FROM cart_items")) {
                    assertTrue(result.next());
                    assertEquals(1, result.getLong(1));
                    assertEquals(6, result.getInt(2));
                    assertFalse(result.next());
                }
                try (var result = statement.executeQuery("SELECT stock_after, reason FROM inventory_movements WHERE product_id = 1")) {
                    assertTrue(result.next());
                    assertEquals(8, result.getInt(1));
                    assertEquals("INITIAL_STOCK", result.getString(2));
                }
                assertThrows(SQLException.class, () -> statement.execute(
                        "INSERT INTO cart_items VALUES (3, 2, 3, 1)"));
            } finally {
                statement.execute("DROP SCHEMA " + schema + " CASCADE");
            }
        }
    }
}
