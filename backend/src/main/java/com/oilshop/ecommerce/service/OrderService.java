package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.OrderRequest;
import com.oilshop.ecommerce.dto.OrderResponse;
import com.oilshop.ecommerce.model.*;
import com.oilshop.ecommerce.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;

    @Autowired
    public OrderService(OrderRepository orderRepository, CartService cartService,
                        ProductRepository productRepository, UserRepository userRepository, CartItemRepository cartItemRepository) {
        this.orderRepository = orderRepository;
        this.cartService = cartService;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.cartItemRepository = cartItemRepository;
    }

    @Transactional
    public OrderResponse placeOrder(Long userId, OrderRequest orderRequest) {
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Lock products in ID order before loading cart entities to prevent overselling and lock cycles.
        for (Long productId : cartItemRepository.findProductIdsByUserId(userId)) {
            productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        }

        List<CartItem> cartItems = cartService.getCartItemsForUser(userId);
        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cannot place order with an empty cart");
        }

        BigDecimal total = BigDecimal.ZERO;
        Map<Long, Long> requestedQuantities = new HashMap<>();
        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            long requested = requestedQuantities.merge(product.getId(), (long) item.getQuantity(), Long::sum);
            if (product.getStockQuantity() < requested) {
                throw new IllegalArgumentException("Insufficient stock for product: " + product.getName() +
                        " (Available: " + product.getStockQuantity() + ")");
            }
            total = total.add(BigDecimal.valueOf(product.getPricePerUnit())
                    .multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        double totalAmount = total.setScale(2, RoundingMode.HALF_UP).doubleValue();

        String pMode = orderRequest.getPaymentMode();
        if (pMode == null || pMode.trim().isEmpty()) {
            pMode = "COD";
        } else {
            pMode = pMode.trim();
            if (!pMode.equals("COD") && !pMode.equals("RAZORPAY")) {
                throw new IllegalArgumentException("Unsupported payment mode");
            }
        }

        Order order = new Order(user, totalAmount, orderRequest.getDeliveryAddress(), orderRequest.getPhone(), pMode);
        order.setStatus(OrderStatus.PLACED);

        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            
            // Deduct stock
            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            productRepository.save(product);

            // Create OrderItem with name and price snapshots
            OrderItem orderItem = new OrderItem(order, product, product.getName(), product.getPricePerUnit(), item.getQuantity());
            order.getItems().add(orderItem);
        }

        Order savedOrder = orderRepository.save(order);
        
        // Clear cart
        cartService.clearCart(userId);

        return convertToResponse(savedOrder);
    }

    public List<OrderResponse> getOrderHistory(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public OrderResponse getOrderDetail(Long orderId, Long userId, String userRole) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));
        
        // Owner or ADMIN only
        boolean isAdmin = "ADMIN".equalsIgnoreCase(userRole);
        boolean isOwner = order.getUser() != null && order.getUser().getId().equals(userId);
        
        if (!isAdmin && !isOwner) {
            throw new SecurityException("Unauthorized access to order details");
        }
        
        return convertToResponse(order);
    }

    public List<OrderResponse> getAllOrders(String statusStr) {
        if (statusStr != null && !statusStr.trim().isEmpty()) {
            try {
                OrderStatus status = OrderStatus.valueOf(statusStr.toUpperCase());
                return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                        .filter(o -> o.getStatus() == status)
                        .map(this::convertToResponse)
                        .collect(Collectors.toList());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid status filter: " + statusStr);
            }
        }
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, String statusStr) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));
        
        try {
            OrderStatus status = OrderStatus.valueOf(statusStr.toUpperCase());
            order.setStatus(status);
            Order updatedOrder = orderRepository.save(order);
            return convertToResponse(updatedOrder);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid order status: " + statusStr);
        }
    }

    @Transactional
    public OrderResponse markWhatsappSent(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new SecurityException("Unauthorized access to this order"));
        if (order.getUser() == null || !order.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized access to this order");
        }
        order.setWhatsappSent(true);
        return convertToResponse(orderRepository.save(order));
    }

    private OrderResponse convertToResponse(Order order) {
        List<OrderResponse.OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> new OrderResponse.OrderItemResponse(
                        item.getProduct() != null ? item.getProduct().getId() : null,
                        item.getProductNameSnapshot(),
                        item.getProduct() != null ? item.getProduct().getUnit() : "",
                        item.getQuantity(),
                        item.getPriceSnapshot(),
                        item.getSubtotal(),
                        item.getProduct() != null ? item.getProduct().getImageUrl() : null,
                        item.getProduct() != null ? item.getProduct().getCategory() : "Other"
                ))
                .collect(Collectors.toList());

        String customerName = order.getUser() != null ? order.getUser().getName() : "Deleted User";
        String customerEmail = order.getUser() != null ? order.getUser().getEmail() : "N/A";

        return new OrderResponse(
                order.getId(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getStatus().name(),
                order.getTotalAmount(),
                order.getDeliveryAddress(),
                order.getPhone(),
                order.getPaymentMode(),
                order.getWhatsappSent(),
                customerName,
                customerEmail,
                itemResponses
        );
    }
}
