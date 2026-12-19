package com.oilshop.ecommerce.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_movements", indexes = @Index(name = "idx_inventory_product_id", columnList = "product_id,id"))
public class InventoryMovement {
    public enum Reason { INITIAL_STOCK, ADMIN_ADJUSTMENT, CHECKOUT, CANCELLATION }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false, updatable = false)
    private Long productId;

    @Column(name = "order_id", updatable = false)
    private Long orderId;

    @Column(name = "stock_before", nullable = false, updatable = false)
    private int stockBefore;

    @Column(name = "stock_after", nullable = false, updatable = false)
    private int stockAfter;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 32)
    private Reason reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected InventoryMovement() {}

    public InventoryMovement(Long productId, Long orderId, int stockBefore, int stockAfter, Reason reason) {
        this.productId = productId;
        this.orderId = orderId;
        this.stockBefore = stockBefore;
        this.stockAfter = stockAfter;
        this.reason = reason;
        this.createdAt = LocalDateTime.now(java.time.Clock.systemUTC());
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public Long getOrderId() { return orderId; }
    public int getStockBefore() { return stockBefore; }
    public int getStockAfter() { return stockAfter; }
    public Reason getReason() { return reason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
