package com.oilshop.ecommerce.model;

import org.junit.jupiter.api.Test;
import java.util.Map;
import java.util.Set;
import static com.oilshop.ecommerce.model.OrderStatus.*;
import static org.junit.jupiter.api.Assertions.assertEquals;

class OrderStatusTest {
    @Test
    void transitionMatrixMatchesFulfillmentRules() {
        Map<OrderStatus, Set<OrderStatus>> allowed = Map.of(
                PLACED, Set.of(PLACED, CONFIRMED, CANCELLED),
                CONFIRMED, Set.of(CONFIRMED, PACKED, CANCELLED),
                PACKED, Set.of(PACKED, SHIPPED, CANCELLED),
                SHIPPED, Set.of(SHIPPED, DELIVERED),
                DELIVERED, Set.of(DELIVERED),
                CANCELLED, Set.of(CANCELLED));

        for (OrderStatus source : OrderStatus.values()) {
            for (OrderStatus target : OrderStatus.values()) {
                assertEquals(allowed.get(source).contains(target), source.canTransitionTo(target),
                        source + " -> " + target);
            }
        }
    }
}
