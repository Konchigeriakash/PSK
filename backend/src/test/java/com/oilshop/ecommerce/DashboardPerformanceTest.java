package com.oilshop.ecommerce;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Locale;
import java.util.Map;

import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:postgresql://127.0.0.1:55432/psk_characterization",
        "spring.datasource.username=psk_test",
        "spring.datasource.password=psk-test-only",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "spring.jpa.properties.hibernate.generate_statistics=true",
        "logging.level.org.hibernate.engine.internal.StatisticalLoggingSessionEventListener=OFF",
        "app.jwt.secret=cHNrLWNoYXJhY3Rlcml6YXRpb24tdGVzdC1vbmx5LWtleS0yMDI2"
})
@AutoConfigureMockMvc
@ActiveProfiles("characterization")
@EnabledIfEnvironmentVariable(named = "PSK_BENCHMARK", matches = "true")
class DashboardPerformanceTest {
    private static final int ORDERS = 20_000;
    private static final int WARMUP = 5;
    private static final int SAMPLES = 20;

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;
    @Autowired private UserRepository users;
    @Autowired private PasswordEncoder encoder;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private EntityManagerFactory entityManagerFactory;

    @Test
    void measureDashboardOnSeededPostgres() throws Exception {
        seedOrders();
        String password = "performance-fixture-2026";
        users.save(new User("Performance Admin", "benchmark@example.test", encoder.encode(password), Role.ADMIN, "919000000000"));
        var login = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", "benchmark@example.test", "password", password))))
                .andExpect(status().isOk()).andReturn();
        String token = mapper.readTree(login.getResponse().getContentAsString()).path("token").asText();

        for (int i = 0; i < WARMUP; i++) {
            dashboard(token);
        }

        var stats = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        stats.clear();
        double[] durations = new double[SAMPLES];
        for (int i = 0; i < SAMPLES; i++) {
            long start = System.nanoTime();
            dashboard(token);
            durations[i] = (System.nanoTime() - start) / 1_000_000.0;
        }
        Arrays.sort(durations);

        System.out.printf(Locale.ROOT,
                "PSK_BENCHMARK orders=%d order_items=%d warmup=%d samples=%d p50_ms=%.3f p95_ms=%.3f " +
                        "entity_loads_per_request=%.1f statements_per_request=%.1f%n",
                ORDERS, ORDERS, WARMUP, SAMPLES, percentile(durations, 0.50), percentile(durations, 0.95),
                (double) stats.getEntityLoadCount() / SAMPLES,
                (double) stats.getPrepareStatementCount() / SAMPLES);
        System.out.println("PSK_BENCHMARK sorted_ms=" + Arrays.toString(durations));
    }

    private void dashboard(String token) throws Exception {
        mvc.perform(get("/api/admin/dashboard/summary").header(AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(ORDERS))
                .andExpect(jsonPath("$.pendingOrdersCount").value(ORDERS / 5))
                .andExpect(jsonPath("$.totalRevenue").value(1_604_000.00))
                .andExpect(jsonPath("$.lowStockProducts").isNotEmpty())
                .andExpect(jsonPath("$.topSellingProducts.length()").value(5));
    }

    private void seedOrders() {
        jdbc.update("""
                INSERT INTO orders (total_amount, status, delivery_address, phone, payment_mode, created_at, updated_at, whatsapp_sent)
                SELECT 100.25,
                       CASE n % 5 WHEN 0 THEN 'CANCELLED' WHEN 1 THEN 'PLACED'
                            WHEN 2 THEN 'CONFIRMED' WHEN 3 THEN 'SHIPPED' ELSE 'DELIVERED' END,
                       'Benchmark fixture', '919000000000', 'COD', now(), now(), false
                FROM generate_series(1, ?) AS n
                """, ORDERS);
        jdbc.update("""
                INSERT INTO order_items (order_id, product_name_snapshot, price_snapshot, quantity, subtotal)
                SELECT id, 'Benchmark product ' || (id % 10), 100.25, 1, 100.25
                FROM orders
                """);
        jdbc.execute("ANALYZE orders");
        jdbc.execute("ANALYZE order_items");
    }

    private double percentile(double[] sorted, double fraction) {
        return sorted[(int) Math.ceil(sorted.length * fraction) - 1];
    }
}
