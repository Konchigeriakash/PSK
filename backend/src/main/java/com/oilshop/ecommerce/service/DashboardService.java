package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.DashboardStatsDTO;
import com.oilshop.ecommerce.dto.ProductDTO;
import com.oilshop.ecommerce.model.OrderStatus;
import com.oilshop.ecommerce.repository.OrderItemRepository;
import com.oilshop.ecommerce.repository.OrderRepository;
import com.oilshop.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductService productService;

    @Autowired
    public DashboardService(OrderRepository orderRepository, ProductRepository productRepository, 
                            OrderItemRepository orderItemRepository, ProductService productService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
        this.productService = productService;
    }

    public DashboardStatsDTO getStats() {
        long totalOrders = orderRepository.count();
        
        long pendingOrdersCount = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() == OrderStatus.PLACED)
                .count();

        double totalRevenue = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .mapToDouble(o -> o.getTotalAmount())
                .sum();

        // Round to 2 decimal places
        totalRevenue = Math.round(totalRevenue * 100.0) / 100.0;

        // Threshold of 10 items considered low stock
        List<ProductDTO> lowStockProducts = productRepository.findAll().stream()
                .filter(p -> p.getIsActive() && p.getStockQuantity() < 10)
                .map(productService::convertToDTO)
                .collect(Collectors.toList());

        // Top 5 selling products
        List<Object[]> rawTopSelling = orderItemRepository.findTopSellingProducts(PageRequest.of(0, 5));
        List<DashboardStatsDTO.TopSellingProduct> topSellingProducts = rawTopSelling.stream()
                .map(row -> new DashboardStatsDTO.TopSellingProduct(
                        (String) row[0],
                        (Long) row[1]
                ))
                .collect(Collectors.toList());

        return new DashboardStatsDTO(totalRevenue, totalOrders, pendingOrdersCount, lowStockProducts, topSellingProducts);
    }
}
