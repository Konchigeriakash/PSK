package com.oilshop.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;

public class OrderRequest {
    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    @NotBlank(message = "Contact phone number is required")
    private String phone;

    private String paymentMode = "COD"; // default to COD

    public OrderRequest() {}

    public OrderRequest(String deliveryAddress, String phone, String paymentMode) {
        this.deliveryAddress = deliveryAddress;
        this.phone = phone;
        this.paymentMode = paymentMode;
    }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
}
