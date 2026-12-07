package com.oilshop.ecommerce.dto;

import java.util.List;

public class CartDTO {
    private Long id;
    private List<CartItemDTO> items;
    private Double totalAmount;

    public CartDTO() {}

    public CartDTO(Long id, List<CartItemDTO> items, Double totalAmount) {
        this.id = id;
        this.items = items;
        this.totalAmount = totalAmount;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public List<CartItemDTO> getItems() { return items; }
    public void setItems(List<CartItemDTO> items) { this.items = items; }
    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
}
