package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.CartDTO;
import com.oilshop.ecommerce.dto.CartItemRequest;
import com.oilshop.ecommerce.dto.QuantityRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import com.oilshop.ecommerce.security.UserPrincipal;
import com.oilshop.ecommerce.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    @Autowired
    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<?> getCart(@AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            requireAuthenticatedUser(currentUser);
            return ResponseEntity.ok(cartService.getCartDTO(currentUser.getId()));
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping
    public ResponseEntity<?> addItemToCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                           @Valid @RequestBody CartItemRequest payload) {
        try {
            requireAuthenticatedUser(currentUser);
            CartDTO cartDTO = cartService.addItemToCart(currentUser.getId(), payload.productId(), payload.quantity());
            return ResponseEntity.ok(cartDTO);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<?> updateItemQuantity(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable @Positive Long itemId,
                                                @Valid @RequestBody QuantityRequest payload) {
        try {
            requireAuthenticatedUser(currentUser);
            CartDTO cartDTO = cartService.updateItemQuantity(currentUser.getId(), itemId, payload.quantity());
            return ResponseEntity.ok(cartDTO);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<?> removeItemFromCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable @Positive Long itemId) {
        try {
            requireAuthenticatedUser(currentUser);
            CartDTO cartDTO = cartService.removeItemFromCart(currentUser.getId(), itemId);
            return ResponseEntity.ok(cartDTO);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart(@AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            requireAuthenticatedUser(currentUser);
            cartService.clearCart(currentUser.getId());
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Cart cleared successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    private void requireAuthenticatedUser(UserPrincipal currentUser) {
        if (currentUser == null) {
            throw new IllegalArgumentException("Please login to use the shopping cart");
        }
    }

}
