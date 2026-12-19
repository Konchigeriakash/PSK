package com.oilshop.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public class OrderRequest {
    @NotBlank(message = "Delivery address is required")
    @Size(max = 1000)
    private String deliveryAddress;

    @NotBlank(message = "Contact phone number is required")
    @Size(max = 25)
    @Pattern(regexp = "[+0-9 ()-]{7,25}")
    private String phone;

    @Size(max = 20)
    @Pattern(regexp = "^ *(?:COD|RAZORPAY)? *$")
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
