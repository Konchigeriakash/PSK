package com.oilshop.ecommerce.dto;

import java.math.BigDecimal;

import java.time.LocalDateTime;
import java.util.List;

public class OrderResponse {
    private Long id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String status;
    private BigDecimal totalAmount;
    private String deliveryAddress;
    private String phone;
    private String paymentMode;
    private Boolean whatsappSent;
    private String customerName;
    private String customerEmail;
    private List<OrderItemResponse> items;

    public static class OrderItemResponse {
        private Long productId;
        private String productName;
        private String productUnit;
        private Integer quantity;
        private BigDecimal priceSnapshot;
        private BigDecimal subtotal;
        private String productImageUrl;
        private String category;

        public OrderItemResponse() {}

        public OrderItemResponse(Long productId, String productName, String productUnit, Integer quantity, BigDecimal priceSnapshot, BigDecimal subtotal, String productImageUrl, String category) {
            this.productId = productId;
            this.productName = productName;
            this.productUnit = productUnit;
            this.quantity = quantity;
            this.priceSnapshot = priceSnapshot;
            this.subtotal = subtotal;
            this.productImageUrl = productImageUrl;
            this.category = category;
        }

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public String getProductUnit() { return productUnit; }
        public void setProductUnit(String productUnit) { this.productUnit = productUnit; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public BigDecimal getPriceSnapshot() { return priceSnapshot; }
        public void setPriceSnapshot(BigDecimal priceSnapshot) { this.priceSnapshot = priceSnapshot; }
        public BigDecimal getSubtotal() { return subtotal; }
        public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
        public String getProductImageUrl() { return productImageUrl; }
        public void setProductImageUrl(String productImageUrl) { this.productImageUrl = productImageUrl; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
    }

    public OrderResponse() {}

    public OrderResponse(Long id, LocalDateTime createdAt, LocalDateTime updatedAt, String status, BigDecimal totalAmount, String deliveryAddress, String phone, String paymentMode, Boolean whatsappSent, String customerName, String customerEmail, List<OrderItemResponse> items) {
        this.id = id;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.status = status;
        this.totalAmount = totalAmount;
        this.deliveryAddress = deliveryAddress;
        this.phone = phone;
        this.paymentMode = paymentMode;
        this.whatsappSent = whatsappSent;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.items = items;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public Boolean getWhatsappSent() { return whatsappSent; }
    public void setWhatsappSent(Boolean whatsappSent) { this.whatsappSent = whatsappSent; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public List<OrderItemResponse> getItems() { return items; }
    public void setItems(List<OrderItemResponse> items) { this.items = items; }
}
