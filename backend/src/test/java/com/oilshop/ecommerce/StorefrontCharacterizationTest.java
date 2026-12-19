package com.oilshop.ecommerce;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Inline test properties take precedence over machine environment variables.
// The fixed port and database name deliberately isolate schema creation from production.
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:postgresql://127.0.0.1:55432/psk_characterization",
        "spring.datasource.username=psk_test",
        "spring.datasource.password=psk-test-only",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "app.rate-limit.auth-max=300",
        "app.jwt.secret=cHNrLWNoYXJhY3Rlcml6YXRpb24tdGVzdC1vbmx5LWtleS0yMDI2"
})
@AutoConfigureMockMvc
@ActiveProfiles("characterization")
class StorefrontCharacterizationTest {

    private static final String TEST_PASSWORD = "fixture-password-2026";
    private static final String PHONE = "919000000000";
    private static final String ADDRESS = "Test-only delivery address";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    @Autowired
    private UserRepository users;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;

    @BeforeEach
    void createAdminFixture() throws Exception {
        String email = uniqueEmail();
        users.save(new User("Fixture Admin", email, passwordEncoder.encode(TEST_PASSWORD), Role.ADMIN, PHONE));
        adminToken = login(email, "ADMIN");
    }

    @Test
    void signupLoginAndDuplicateRegistration() throws Exception {
        String email = uniqueEmail();
        register(email);
        String token = login(email, "CUSTOMER");

        mvc.perform(authorized(get("/api/cart"), token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());

        mvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", email, "password", "incorrect"))))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void catalogFiltersProductsAndOnlyAdminsManageInventory() throws Exception {
        String customerToken = createCustomer();
        String name = "Fixture catalog " + UUID.randomUUID();
        long productId = createProduct(adminToken, name, 125.50, 8);

        mvc.perform(get("/api/products")
                        .param("search", name)
                        .param("category", "GROUNDNUT")
                        .param("page", "0")
                        .param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(productId))
                .andExpect(jsonPath("$.content[0].stockQuantity").value(8));

        mvc.perform(get("/api/products/{id}", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value(name));

        mvc.perform(authorized(patch("/api/admin/products/{id}/stock", productId), customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("stockQuantity", 5))))
                .andExpect(status().isForbidden());

        mvc.perform(get("/api/admin/dashboard/summary"))
                .andExpect(status().is4xxClientError());

        setStock(productId, 5);
        assertEquals(5, stockOf(productId));

        mvc.perform(authorized(delete("/api/admin/products/{id}", productId), adminToken))
                .andExpect(status().isOk());

        mvc.perform(get("/api/products").param("search", name))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void cartMergesQuantitiesAndRejectsAnotherCustomersChanges() throws Exception {
        String ownerToken = createCustomer();
        String otherToken = createCustomer();
        long productId = createProduct(adminToken, "Fixture cart " + UUID.randomUUID(), 80.0, 10);

        JsonNode first = addToCart(ownerToken, productId, 2);
        long itemId = first.path("items").get(0).path("id").asLong();

        mvc.perform(authorized(post("/api/cart"), ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("productId", productId, "quantity", 1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].id").value(itemId))
                .andExpect(jsonPath("$.items[0].quantity").value(3))
                .andExpect(jsonPath("$.totalAmount").value(240.0));

        mvc.perform(authorized(put("/api/cart/{id}", itemId), otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("quantity", 1))))
                .andExpect(status().is4xxClientError());

        mvc.perform(authorized(delete("/api/cart/{id}", itemId), otherToken))
                .andExpect(status().is4xxClientError());

        mvc.perform(authorized(put("/api/cart/{id}", itemId), ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("quantity", 11))))
                .andExpect(status().isBadRequest());

        mvc.perform(authorized(get("/api/cart"), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity").value(3));

        mvc.perform(authorized(put("/api/cart/{id}", itemId), ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("quantity", 4))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity").value(4))
                .andExpect(jsonPath("$.totalAmount").value(320.0));

        mvc.perform(authorized(delete("/api/cart/{id}", itemId), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());

        addToCart(ownerToken, productId, 1);
        mvc.perform(authorized(delete("/api/cart"), ownerToken))
                .andExpect(status().isOk());
        mvc.perform(authorized(get("/api/cart"), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());
    }

    @Test
    void checkoutDeductsStockClearsCartAndKeepsPriceSnapshot() throws Exception {
        String ownerToken = createCustomer();
        String otherToken = createCustomer();
        String name = "Fixture checkout " + UUID.randomUUID();
        long productId = createProduct(adminToken, name, 125.50, 10);
        addToCart(ownerToken, productId, 2);

        JsonNode order = read(mvc.perform(authorized(post("/api/orders"), ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.totalAmount").value(251.0))
                .andExpect(jsonPath("$.items[0].productId").value(productId))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andExpect(jsonPath("$.items[0].priceSnapshot").value(125.50))
                .andReturn());

        long orderId = order.path("id").asLong();
        assertEquals(8, stockOf(productId));
        mvc.perform(authorized(get("/api/cart"), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());

        mvc.perform(authorized(get("/api/orders/my"), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(orderId));
        mvc.perform(authorized(get("/api/orders/{id}", orderId), otherToken))
                .andExpect(status().isForbidden());
        mvc.perform(authorized(put("/api/orders/{id}/whatsapp", orderId), otherToken))
                .andExpect(status().isForbidden());

        mvc.perform(authorized(put("/api/orders/{id}/whatsapp", orderId), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.whatsappSent").value(true));

        mvc.perform(authorized(put("/api/admin/products/{id}", productId), adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(productBody(name + " updated", 180.0, 8))))
                .andExpect(status().isOk());

        mvc.perform(authorized(get("/api/orders/{id}", orderId), ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAmount").value(251.0))
                .andExpect(jsonPath("$.items[0].productName").value(name))
                .andExpect(jsonPath("$.items[0].priceSnapshot").value(125.50));

        mvc.perform(authorized(patch("/api/admin/orders/{id}/status", orderId), adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("status", "CONFIRMED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mvc.perform(authorized(get("/api/admin/orders").param("status", "CONFIRMED"), adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + orderId + ")]").isNotEmpty());
    }

    @Test
    void stockShortageRejectsCheckoutWithoutChangingStockOrCart() throws Exception {
        String customerToken = createCustomer();
        long available = createProduct(adminToken, "Fixture available " + UUID.randomUUID(), 50.0, 10);
        long scarce = createProduct(adminToken, "Fixture scarce " + UUID.randomUUID(), 100.0, 5);
        addToCart(customerToken, available, 3);
        addToCart(customerToken, scarce, 4);

        setStock(scarce, 2);

        mvc.perform(authorized(post("/api/orders"), customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        assertEquals(10, stockOf(available));
        assertEquals(2, stockOf(scarce));
        mvc.perform(authorized(get("/api/cart"), customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2));
        mvc.perform(authorized(get("/api/orders/my"), customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void rejectsEmptyCartCheckoutAndUnauthenticatedCartAccess() throws Exception {
        String customerToken = createCustomer();
        mvc.perform(get("/api/cart")).andExpect(status().is4xxClientError());
        mvc.perform(authorized(post("/api/orders"), customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isBadRequest());
        mvc.perform(authorized(get("/api/orders/my"), customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void concurrentCheckoutsCannotOversellLastUnit() throws Exception {
        String first = createCustomer();
        String second = createCustomer();
        long product = createProduct(adminToken, "Fixture last unit " + UUID.randomUUID(), 19.99, 1);
        addToCart(first, product, 1);
        addToCart(second, product, 1);

        ExecutorService executor = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        try {
            Future<Integer> firstResult = executor.submit(() -> checkoutAtSignal(first, ready, start));
            Future<Integer> secondResult = executor.submit(() -> checkoutAtSignal(second, ready, start));
            org.junit.jupiter.api.Assertions.assertTrue(ready.await(10, TimeUnit.SECONDS));
            start.countDown();
            int firstStatus = firstResult.get(30, TimeUnit.SECONDS);
            int secondStatus = secondResult.get(30, TimeUnit.SECONDS);
            assertEquals(200, Math.min(firstStatus, secondStatus));
            assertEquals(400, Math.max(firstStatus, secondStatus));
            assertEquals(0, stockOf(product));

            String winner = firstStatus == 200 ? first : second;
            String loser = firstStatus == 200 ? second : first;
            mvc.perform(authorized(get("/api/orders/my"), winner))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
            mvc.perform(authorized(get("/api/orders/my"), loser))
                    .andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
            mvc.perform(authorized(get("/api/cart"), loser))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].quantity").value(1));
        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }

    private int checkoutAtSignal(String token, CountDownLatch ready, CountDownLatch start) throws Exception {
        ready.countDown();
        if (!start.await(10, TimeUnit.SECONDS)) {
            throw new IllegalStateException("Checkout start signal timed out");
        }
        return mvc.perform(authorized(post("/api/orders"), token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andReturn().getResponse().getStatus();
    }

    @Test
    void decimalPricingPreservesCartAndOrderTotals() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture decimal " + UUID.randomUUID(), 0.10, 3);
        JsonNode cart = addToCart(customer, product, 3);
        assertEquals(0.30, cart.path("totalAmount").asDouble());

        mvc.perform(authorized(post("/api/orders"), customer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAmount").value(0.30))
                .andExpect(jsonPath("$.items[0].subtotal").value(0.30));
        assertEquals(0, stockOf(product));
    }

    @Test
    void repeatedCheckoutKeyReturnsSameOrderAndRejectsDifferentDetails() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture retry " + UUID.randomUUID(), 10.00, 5);
        addToCart(customer, product, 2);
        String key = UUID.randomUUID().toString();
        var first = read(mvc.perform(authorized(post("/api/orders"), customer)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andReturn());
        mvc.perform(authorized(post("/api/orders"), customer)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(first.path("id").asLong()));
        mvc.perform(authorized(post("/api/orders"), customer)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("deliveryAddress", "Changed address",
                                "phone", PHONE, "paymentMode", "COD"))))
                .andExpect(status().isConflict());
        assertEquals(3, stockOf(product));
        mvc.perform(authorized(get("/api/orders/my"), customer))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void cancellationRestoresStockOnceAndRejectsTerminalTransitions() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture cancellation " + UUID.randomUUID(), 10.00, 5);
        addToCart(customer, product, 2);
        long orderId = read(mvc.perform(authorized(post("/api/orders"), customer)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andReturn()).path("id").asLong();
        assertEquals(3, stockOf(product));
        changeStatus(orderId, "CONFIRMED").andExpect(status().isOk());
        changeStatus(orderId, "CANCELLED").andExpect(status().isOk());
        changeStatus(orderId, "CANCELLED").andExpect(status().isOk());
        assertEquals(5, stockOf(product));
        changeStatus(orderId, "PLACED").andExpect(status().isBadRequest());
        mvc.perform(authorized(get("/api/admin/products/{id}/inventory", product), adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andExpect(jsonPath("$.content[0].reason").value("CANCELLATION"))
                .andExpect(jsonPath("$.content[0].stockAfter").value(5))
                .andExpect(jsonPath("$.content[1].reason").value("CHECKOUT"))
                .andExpect(jsonPath("$.content[1].orderId").value(orderId))
                .andExpect(jsonPath("$.content[2].reason").value("INITIAL_STOCK"));
    }

    @Test
    void shippedOrderCannotBeCancelledOrSkipSteps() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture shipped " + UUID.randomUUID(), 10.00, 5);
        addToCart(customer, product, 1);
        long orderId = read(mvc.perform(authorized(post("/api/orders"), customer)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andReturn()).path("id").asLong();
        changeStatus(orderId, "SHIPPED").andExpect(status().isBadRequest());
        changeStatus(orderId, "CONFIRMED").andExpect(status().isOk());
        changeStatus(orderId, "PACKED").andExpect(status().isOk());
        changeStatus(orderId, "SHIPPED").andExpect(status().isOk());
        changeStatus(orderId, "CANCELLED").andExpect(status().isBadRequest());
        changeStatus(orderId, "DELIVERED").andExpect(status().isOk());
        assertEquals(4, stockOf(product));
    }

    private org.springframework.test.web.servlet.ResultActions changeStatus(long orderId, String target) throws Exception {
        return mvc.perform(authorized(patch("/api/admin/orders/{id}/status", orderId), adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("status", target))));
    }

    @Test
    void inventoryHistoryRecordsAdminUpdatesAndIsAdminOnly() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture inventory " + UUID.randomUUID(), 10.00, 5);
        setStock(product, 9);
        setStock(product, 9);
        mvc.perform(authorized(get("/api/admin/products/{id}/inventory", product), customer))
                .andExpect(status().isForbidden());
        mvc.perform(authorized(get("/api/admin/products/{id}/inventory", product), adminToken)
                        .param("size", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].reason").value("ADMIN_ADJUSTMENT"))
                .andExpect(jsonPath("$.content[0].stockBefore").value(5))
                .andExpect(jsonPath("$.content[0].stockAfter").value(9));
    }

    @Test
    void concurrentRetriesAndCancellationsMutateStockExactlyOnce() throws Exception {
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture concurrent retry " + UUID.randomUUID(), 10.00, 4);
        addToCart(customer, product, 2);
        String key = UUID.randomUUID().toString();

        var orders = concurrently(() -> read(mvc.perform(authorized(post("/api/orders"), customer)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andReturn()).path("id").asLong());
        assertEquals(orders.get(0), orders.get(1));
        assertEquals(2, stockOf(product));

        long id = orders.get(0);
        concurrently(() -> changeStatus(id, "CANCELLED").andExpect(status().isOk()).andReturn().getResponse().getStatus());
        assertEquals(4, stockOf(product));
        mvc.perform(authorized(get("/api/admin/products/{id}/inventory", product), adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andExpect(jsonPath("$.content[0].reason").value("CANCELLATION"))
                .andExpect(jsonPath("$.content[1].reason").value("CHECKOUT"));
    }

    private <T> java.util.List<T> concurrently(java.util.concurrent.Callable<T> operation) throws Exception {
        ExecutorService executor = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        java.util.concurrent.Callable<T> task = () -> {
            ready.countDown();
            if (!start.await(10, TimeUnit.SECONDS)) throw new IllegalStateException("Start signal timed out");
            return operation.call();
        };
        try {
            Future<T> first = executor.submit(task);
            Future<T> second = executor.submit(task);
            org.junit.jupiter.api.Assertions.assertTrue(ready.await(10, TimeUnit.SECONDS));
            start.countDown();
            return java.util.List.of(first.get(30, TimeUnit.SECONDS), second.get(30, TimeUnit.SECONDS));
        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }

    @Test
    void dashboardTotalsFollowOrderStatusWithoutChangingExistingRevenue() throws Exception {
        JsonNode before = dashboardSummary();
        String customer = createCustomer();
        long product = createProduct(adminToken, "Fixture dashboard " + UUID.randomUUID(), 25.50, 4);
        addToCart(customer, product, 2);
        long orderId = read(mvc.perform(authorized(post("/api/orders"), customer)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(orderBody())))
                .andExpect(status().isOk()).andReturn()).path("id").asLong();

        JsonNode placed = dashboardSummary();
        assertEquals(before.path("totalOrders").asLong() + 1, placed.path("totalOrders").asLong());
        assertEquals(before.path("pendingOrdersCount").asLong() + 1, placed.path("pendingOrdersCount").asLong());
        assertEquals(before.path("totalRevenue").asDouble() + 51.0, placed.path("totalRevenue").asDouble(), 0.001);

        changeStatus(orderId, "CONFIRMED").andExpect(status().isOk());
        JsonNode confirmed = dashboardSummary();
        assertEquals(before.path("pendingOrdersCount").asLong(), confirmed.path("pendingOrdersCount").asLong());
        assertEquals(placed.path("totalRevenue").asDouble(), confirmed.path("totalRevenue").asDouble(), 0.001);

        changeStatus(orderId, "CANCELLED").andExpect(status().isOk());
        JsonNode cancelled = dashboardSummary();
        assertEquals(placed.path("totalOrders").asLong(), cancelled.path("totalOrders").asLong());
        assertEquals(before.path("pendingOrdersCount").asLong(), cancelled.path("pendingOrdersCount").asLong());
        assertEquals(before.path("totalRevenue").asDouble(), cancelled.path("totalRevenue").asDouble(), 0.001);
    }

    private JsonNode dashboardSummary() throws Exception {
        return read(mvc.perform(authorized(get("/api/admin/dashboard/summary"), adminToken))
                .andExpect(status().isOk()).andReturn());
    }

    private String uniqueEmail() {
        return "fixture-" + UUID.randomUUID() + "@example.test";
    }

    private Map<String, Object> signupBody(String email) {
        return Map.of("name", "Fixture Customer", "email", email,
                "password", TEST_PASSWORD, "phone", PHONE);
    }

    private void register(String email) throws Exception {
        mvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    private String createCustomer() throws Exception {
        String email = uniqueEmail();
        register(email);
        return login(email, "CUSTOMER");
    }

    private String login(String email, String expectedRole) throws Exception {
        JsonNode response = read(mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", email, "password", TEST_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value(expectedRole))
                .andReturn());
        String token = response.path("token").asText();
        assertFalse(token.isBlank(), "Login must return a token");
        return token;
    }

    private Map<String, Object> productBody(String name, double price, int stock) {
        return Map.of("name", name, "description", "Characterization test product",
                "pricePerUnit", price, "unit", "1L", "stockQuantity", stock,
                "imageUrl", "https://example.test/product.png", "category", "GROUNDNUT",
                "isActive", true);
    }

    private long createProduct(String token, String name, double price, int stock) throws Exception {
        return read(mvc.perform(authorized(post("/api/admin/products"), token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(productBody(name, price, stock))))
                .andExpect(status().isOk())
                .andReturn()).path("id").asLong();
    }

    private JsonNode addToCart(String token, long productId, int quantity) throws Exception {
        return read(mvc.perform(authorized(post("/api/cart"), token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("productId", productId, "quantity", quantity))))
                .andExpect(status().isOk())
                .andReturn());
    }

    private void setStock(long productId, int stock) throws Exception {
        mvc.perform(authorized(patch("/api/admin/products/{id}/stock", productId), adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("stockQuantity", stock))))
                .andExpect(status().isOk());
    }

    private int stockOf(long productId) throws Exception {
        return read(mvc.perform(get("/api/products/{id}", productId))
                .andExpect(status().isOk())
                .andReturn()).path("stockQuantity").asInt();
    }

    private Map<String, String> orderBody() {
        return Map.of("deliveryAddress", ADDRESS, "phone", PHONE, "paymentMode", "COD");
    }

    private MockHttpServletRequestBuilder authorized(MockHttpServletRequestBuilder request, String token) {
        return request.header(AUTHORIZATION, "Bearer " + token);
    }

    private JsonNode read(MvcResult result) throws Exception {
        return mapper.readTree(result.getResponse().getContentAsString());
    }
}
