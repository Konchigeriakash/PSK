package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.CartDTO;
import com.oilshop.ecommerce.dto.CartItemRequest;
import com.oilshop.ecommerce.dto.QuantityRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import com.oilshop.ecommerce.security.UserPrincipal;
import com.oilshop.ecommerce.service.CartService;
import com.oilshop.ecommerce.service.BusinessRuleException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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
        requireAuthenticatedUser(currentUser);
        return ResponseEntity.ok(cartService.getCartDTO(currentUser.getId()));
    }

    @PostMapping
    public ResponseEntity<?> addItemToCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                           @Valid @RequestBody CartItemRequest payload) {
        requireAuthenticatedUser(currentUser);
        CartDTO cartDTO = cartService.addItemToCart(currentUser.getId(), payload.productId(), payload.quantity());
        return ResponseEntity.ok(cartDTO);
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<?> updateItemQuantity(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable @Positive Long itemId,
                                                @Valid @RequestBody QuantityRequest payload) {
        requireAuthenticatedUser(currentUser);
        CartDTO cartDTO = cartService.updateItemQuantity(currentUser.getId(), itemId, payload.quantity());
        return ResponseEntity.ok(cartDTO);
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<?> removeItemFromCart(@AuthenticationPrincipal UserPrincipal currentUser,
                                                @PathVariable @Positive Long itemId) {
        requireAuthenticatedUser(currentUser);
        CartDTO cartDTO = cartService.removeItemFromCart(currentUser.getId(), itemId);
        return ResponseEntity.ok(cartDTO);
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart(@AuthenticationPrincipal UserPrincipal currentUser) {
        requireAuthenticatedUser(currentUser);
        cartService.clearCart(currentUser.getId());
        return ResponseEntity.ok(Map.of("success", true, "message", "Cart cleared successfully"));
    }

    private void requireAuthenticatedUser(UserPrincipal currentUser) {
        if (currentUser == null) {
            throw new BusinessRuleException("Please login to use the shopping cart");
        }
    }

}
