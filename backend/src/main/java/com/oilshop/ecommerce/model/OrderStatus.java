package com.oilshop.ecommerce.model;

public enum OrderStatus {
    PLACED,
    CONFIRMED,
    PACKED,
    SHIPPED,
    DELIVERED,
    CANCELLED;

    public boolean canTransitionTo(OrderStatus target) {
        if (this == target) return true;
        return switch (this) {
            case PLACED -> target == CONFIRMED || target == CANCELLED;
            case CONFIRMED -> target == PACKED || target == CANCELLED;
            case PACKED -> target == SHIPPED || target == CANCELLED;
            case SHIPPED -> target == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}
