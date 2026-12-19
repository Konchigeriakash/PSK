package com.oilshop.ecommerce.service;

/** A business rule rejected a request with a client-safe message. */
public class BusinessRuleException extends IllegalArgumentException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
