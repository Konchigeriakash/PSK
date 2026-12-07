package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.CartDTO;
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
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping
    public ResponseEntity<?> addItemToCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                           @RequestBody Map<String, Object> payload) {
        try {
            requireAuthenticatedUser(currentUser);
            Long productId = parseRequiredLong(payload, "productId");
            int quantity = parseRequiredInt(payload, "quantity");
            if (quantity <= 0) {
                throw new IllegalArgumentException("Quantity must be greater than 0");
            }
            CartDTO cartDTO = cartService.addItemToCart(currentUser.getId(), productId, quantity);
            return ResponseEntity.ok(cartDTO);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<?> updateItemQuantity(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable Long itemId,
                                                @RequestBody Map<String, Object> payload) {
        try {
            requireAuthenticatedUser(currentUser);
            int quantity = parseRequiredInt(payload, "quantity");
            CartDTO cartDTO = cartService.updateItemQuantity(currentUser.getId(), itemId, quantity);
            return ResponseEntity.ok(cartDTO);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<?> removeItemFromCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable Long itemId) {
        try {
            requireAuthenticatedUser(currentUser);
            CartDTO cartDTO = cartService.removeItemFromCart(currentUser.getId(), itemId);
            return ResponseEntity.ok(cartDTO);
        } catch (Exception e) {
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
        } catch (Exception e) {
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

    private Long parseRequiredLong(Map<String, Object> payload, String fieldName) {
        Object value = getRequiredPayloadValue(payload, fieldName);
        return Long.valueOf(value.toString());
    }

    private int parseRequiredInt(Map<String, Object> payload, String fieldName) {
        Object value = getRequiredPayloadValue(payload, fieldName);
        return Integer.parseInt(value.toString());
    }

    private Object getRequiredPayloadValue(Map<String, Object> payload, String fieldName) {
        if (payload == null || payload.get(fieldName) == null) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
        return payload.get(fieldName);
    }
}
