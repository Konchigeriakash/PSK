package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.OrderRequest;
import com.oilshop.ecommerce.dto.OrderResponse;
import com.oilshop.ecommerce.security.UserPrincipal;
import com.oilshop.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(@AuthenticationPrincipal UserPrincipal currentUser,
                                        @Valid @RequestBody OrderRequest orderRequest) {
        try {
            OrderResponse orderResponse = orderService.placeOrder(currentUser.getId(), orderRequest);
            return ResponseEntity.ok(orderResponse);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getOrderHistory(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(orderService.getOrderHistory(currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderDetail(@AuthenticationPrincipal UserPrincipal currentUser,
                                            @PathVariable Long id) {
        try {
            String role = currentUser.getAuthorities().stream()
                    .map(a -> a.getAuthority().replace("ROLE_", ""))
                    .findFirst()
                    .orElse("CUSTOMER");
            OrderResponse orderResponse = orderService.getOrderDetail(id, currentUser.getId(), role);
            return ResponseEntity.ok(orderResponse);
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    @PutMapping("/{id}/whatsapp")
    public ResponseEntity<?> markWhatsappSent(@AuthenticationPrincipal UserPrincipal currentUser,
                                              @PathVariable Long id) {
        try {
            List<OrderResponse> userOrders = orderService.getOrderHistory(currentUser.getId());
            boolean ownsOrder = userOrders.stream().anyMatch(o -> o.getId().equals(id));
            if (!ownsOrder) {
                return ResponseEntity.status(403).body("Unauthorized access to this order");
            }
            OrderResponse orderResponse = orderService.markWhatsappSent(id);
            return ResponseEntity.ok(orderResponse);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
