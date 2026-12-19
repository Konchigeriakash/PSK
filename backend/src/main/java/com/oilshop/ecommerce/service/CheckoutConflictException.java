package com.oilshop.ecommerce.service;

public class CheckoutConflictException extends RuntimeException {
    public CheckoutConflictException(String message) {
        super(message);
    }
}
