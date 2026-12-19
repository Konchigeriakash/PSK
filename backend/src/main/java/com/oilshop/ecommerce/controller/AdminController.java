package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.DashboardStatsDTO;
import com.oilshop.ecommerce.dto.OrderResponse;
import com.oilshop.ecommerce.dto.OrderStatusRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import com.oilshop.ecommerce.service.DashboardService;
import com.oilshop.ecommerce.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final OrderService orderService;
    private final DashboardService dashboardService;

    @Autowired
    public AdminController(OrderService orderService, DashboardService dashboardService) {
        this.orderService = orderService;
        this.dashboardService = dashboardService;
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders(@RequestParam(required = false) @Size(max = 32) String status) {
        return ResponseEntity.ok(orderService.getAllOrders(status));
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable @Positive Long id, @Valid @RequestBody OrderStatusRequest payload) {
        try {
            String status = payload.status();
            if (status == null || status.trim().isEmpty()) {
                throw new IllegalArgumentException("Status string is required");
            }
            OrderResponse orderResponse = orderService.updateOrderStatus(id, status);
            return ResponseEntity.ok(orderResponse);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }
}
